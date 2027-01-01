import { mkdir, open, type FileHandle } from "node:fs/promises";
import path from "node:path";
import { type Readable, Transform } from "node:stream";
import { pipeline } from "node:stream/promises";
import { createGunzip } from "node:zlib";
import { Parser } from "tar";
import { RetrievalError } from "./errors";

export type ArchiveLimits = { maxArchiveBytes: number; maxUnpackedBytes: number; maxFileCount: number };
export type ArchiveStats = { fileCount: number; unpackedBytes: number; skippedLinks: number };

const reject = (category: string, message: string) => new RetrievalError("rejected_by_limits", category, message);

/**
 * Returns the safe relative path inside `root` for an archive entry (dropping GitHub's single top-level
 * directory), or throws for anything that could escape the workspace.
 */
export function safeEntryPath(root: string, entryPath: string): string | null {
  if (entryPath.includes("\0") || entryPath.includes("\\") || entryPath.includes(":")) {
    throw reject("unsafe_path", "Archive contains an unsafe path.");
  }
  if (entryPath.startsWith("/") || /^[A-Za-z]:/.test(entryPath)) throw reject("unsafe_path", "Archive contains an unsafe path.");
  const parts = entryPath.split("/").filter((p) => p !== "" && p !== ".");
  if (parts.some((p) => p === "..") || path.normalize(entryPath).split(path.sep).includes("..")) {
    throw reject("unsafe_path", "Archive contains an unsafe path.");
  }
  const rel = parts.slice(1); // strip "<owner>-<repo>-<sha>/"
  if (rel.length === 0) return null;
  const resolved = path.resolve(root, ...rel);
  if (resolved !== root && !resolved.startsWith(root + path.sep)) {
    throw reject("unsafe_path", "Archive contains an unsafe path.");
  }
  return resolved;
}

function counter(max: number, category: string, message: string): Transform {
  let total = 0;
  return new Transform({
    transform(chunk: Buffer, _enc, cb) {
      total += chunk.length;
      if (total > max) return cb(reject(category, message));
      cb(null, chunk);
    },
  });
}

/**
 * Streams a .tar.gz into `root` with hard limits. Only regular files and directories are written;
 * symlinks/hardlinks are skipped, device/fifo entries are rejected. File modes are never preserved.
 * Nothing in the archive is ever executed.
 */
export async function extractArchiveSafely(source: Readable, root: string, limits: ArchiveLimits): Promise<ArchiveStats> {
  await mkdir(root, { recursive: true, mode: 0o700 });
  const stats: ArchiveStats = { fileCount: 0, unpackedBytes: 0, skippedLinks: 0 };
  const parser = new Parser({ strict: false });
  let file: FileHandle | undefined;

  async function writeEntries() {
    for (let event; (event = parser.next()); ) {
      if (event.type === "entryEnd") {
        const completed = file;
        file = undefined;
        await completed?.close();
      } else if (event.type === "body") {
        await file?.writeFile(event.data);
      } else if (event.type === "entry") {
        const { type, path: entryPath, size } = event.entry;
        if (type === "SymbolicLink" || type === "Link") {
          stats.skippedLinks++;
          continue;
        }
        if (type !== "File" && type !== "OldFile" && type !== "ContiguousFile" && type !== "Directory") {
          throw reject("unsafe_entry", "Archive contains an unsupported entry type.");
        }
        const dest = safeEntryPath(root, entryPath);
        if (!dest || event.entry.ignore) continue;
        if (type === "Directory") {
          await mkdir(dest, { recursive: true, mode: 0o700 });
          continue;
        }
        if (++stats.fileCount > limits.maxFileCount) throw reject("file_count", "Repository has too many files.");
        stats.unpackedBytes += size;
        if (stats.unpackedBytes > limits.maxUnpackedBytes) throw reject("unpacked_size", "Repository is too large once unpacked.");
        await mkdir(path.dirname(dest), { recursive: true, mode: 0o700 });
        file = await open(dest, "wx", 0o600);
      }
    }
  }

  try {
    await pipeline(
      source,
      counter(limits.maxArchiveBytes, "archive_too_large", "Repository archive exceeds the size limit."),
      createGunzip(),
      // Count archive headers and padding as well as file bodies.
      counter(limits.maxUnpackedBytes + 64 * 1024 * 1024, "unpacked_size", "Repository is too large once unpacked."),
      async (chunks: AsyncIterable<Uint8Array>) => {
        for await (const chunk of chunks) {
          parser.push(chunk);
          await writeEntries();
        }
        parser.end();
        await writeEntries();
      },
    );
  } catch (error) {
    if (error instanceof RetrievalError) throw error;
    throw new RetrievalError("download_failed", "archive_corrupt", "Repository archive could not be read.");
  } finally {
    await file?.close().catch(() => undefined);
  }
  return stats;
}
