import type { FetchLike } from "../github";

export const shaPattern = /^[a-f0-9]{40}$/i;

export class GithubEvidenceError extends Error {
  constructor(readonly status: number) {
    super("GitHub evidence could not be read.");
  }
}

export function createEvidenceReader(fetchImpl: FetchLike, owner: string, repo: string, token?: string) {
  const path = [owner, repo].map(encodeURIComponent).join("/");
  const headers: Record<string, string> = {
    Accept: "application/vnd.github+json",
    "User-Agent": "VibeShield-AI",
    "X-GitHub-Api-Version": "2022-11-28",
  };
  if (token) headers.Authorization = `Bearer ${token}`;

  return async function read(suffix: string, raw = false) {
    let response: Response;
    try {
      response = await fetchImpl(`https://api.github.com/repos/${path}/${suffix}`, {
        headers: raw ? { ...headers, Accept: "application/vnd.github.raw+json" } : headers,
        redirect: "error",
        cache: "no-store",
        signal: AbortSignal.timeout(8500),
      });
    } catch {
      throw new GithubEvidenceError(502);
    }

    if (!response.ok) {
      await response.body?.cancel().catch(() => undefined);
      const limited = response.status === 429 || response.headers.get("x-ratelimit-remaining") === "0";
      throw new GithubEvidenceError(limited ? 429 : response.status);
    }

    const text = await readBoundedText(response, raw ? 80_000 : 8_000_000);
    if (raw) return text;
    try {
      return JSON.parse(text) as unknown;
    } catch {
      throw new GithubEvidenceError(502);
    }
  };
}

export async function readBoundedText(response: Request | Response, maxBytes: number): Promise<string> {
  if (!response.body) return "";
  const reader = response.body.getReader();
  const decoder = new TextDecoder();
  let data = "";
  let bytes = 0;
  try {
    for (let chunk = await reader.read(); !chunk.done; chunk = await reader.read()) {
      bytes += chunk.value.byteLength;
      if (bytes > maxBytes) {
        await reader.cancel().catch(() => undefined);
        throw new GithubEvidenceError(413);
      }
      data += decoder.decode(chunk.value, { stream: true });
    }
    return data + decoder.decode();
  } finally {
    reader.releaseLock();
  }
}

export type EvidenceReader = ReturnType<typeof createEvidenceReader>;
