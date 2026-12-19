import { z } from "zod";
import type { DebugResult, Deployment, DeployResult } from "@/lib/launch-tools";
import { redactText } from "../scanners/redact";
import { type EvidenceReader, GithubEvidenceError, shaPattern } from "./github";

const commitSchema = z.object({ sha: z.string().regex(shaPattern), commit: z.object({ message: z.string() }) });

const diagnoses = [
  [/missing (?:required )?(?:environment|env)|environment variable.*(?:required|not defined|missing)|process\.env.*undefined/i, "Environment configuration", "Compare the required variable names in the repo with the names configured for the failed environment. Use names only, then rebuild once."],
  [/cannot find module|module not found|failed to resolve import|can't resolve/i, "Import or dependency", "Check the first file named in the error. Confirm the import spelling and file case match GitHub, then run a clean install with the repository lockfile."],
  [/type error|is not assignable|\bTS\d{4}\b/i, "Type check", "Run the repository’s type-check command and fix the first error in application code. Re-run the same command before changing other files."],
  [/cannot (?:read|set) propert|is not a function|referenceerror|hydration failed/i, "App runtime", "Find the first stack frame in your app and inspect what it received. Repeat the same action with test data after changing that code."],
  [/exit code|command not found|command failed/i, "Build or command failure", "Open the failed job and find the first error above the exit message. Run that specific command against the same commit."],
] as const;

function signature(value: string) {
  const line = redactText(value).split(/\r?\n/).map((item) => item.trim()).find(Boolean);
  return (line ?? "").toLowerCase().replace(/\s+/g, " ");
}

export function diagnoseError(error: string, previous?: string) {
  const match = diagnoses.find(([expression]) => expression.test(error));
  const current = signature(error);
  return {
    category: match?.[1] ?? "Cause needs confirmation",
    nextStep: match?.[2] ?? "Capture the first error and note the exact action that triggers it. Compare the relevant files in the recent commits below.",
    repeated: Boolean(current && previous && current === signature(previous)),
  };
}

export async function readDebugCommits(read: EvidenceReader, sha: string): Promise<DebugResult["commits"]> {
  try {
    return z.array(commitSchema).parse(await read(`commits?sha=${sha}&per_page=5`)).slice(0, 5).map(({ sha: id, commit }) => ({
      sha: id,
      message: redactText(commit.message.split(/\r?\n/)[0]).slice(0, 150),
    }));
  } catch {
    return null;
  }
}

const deploySchema = z.array(z.object({ id: z.number().int().positive(), sha: z.string().regex(shaPattern) }));
const statusSchema = z.array(z.object({ state: z.string().max(45), updated_at: z.iso.datetime({ offset: true }) }));

async function readDeployment(read: EvidenceReader, { id, sha }: z.infer<typeof deploySchema>[number]): Promise<Deployment> {
  const [status] = statusSchema.parse(await read(`deployments/${id}/statuses?per_page=1`));
  return { sha, state: status?.state ?? "not reported", updatedAt: status?.updated_at ?? "" };
}

export async function compareDeploy(
  read: EvidenceReader, repository: string, branch: string, scannedSha: string, environment: string, observedSha?: string,
): Promise<DeployResult> {
  const current = await read(`commits/${encodeURIComponent(branch)}`);
  const headSha = z.object({ sha: z.string().regex(shaPattern) }).parse(current).sha;
  const result: DeployResult = { repository, branch, headSha, scannedSha, attempt: null, successful: null, inSync: null, evidence: "missing" };
  if (observedSha) return {
    ...result,
    observedSha,
    inSync: headSha.toLowerCase() === observedSha.toLowerCase(),
    evidence: "reported",
  };

  try {
    const records = deploySchema.parse(await read(`deployments?environment=${encodeURIComponent(environment)}&per_page=6`)).slice(0, 6);
    const statuses = await Promise.allSettled(records.map((record) => readDeployment(read, record)));
    const [latest] = statuses;
    result.attempt = latest?.status === "fulfilled" ? latest.value : null;
    result.successful = statuses.flatMap((status) => status.status === "fulfilled" ? [status.value] : [])
      .find(({ state }) => state === "success") ?? null;
    result.evidence = result.attempt || result.successful ? "github" : "missing";
    result.inSync = result.successful ? headSha.toLowerCase() === result.successful.sha.toLowerCase() : null;
    if (statuses.some((status) => status.status === "rejected")) result.note = "Some deployment statuses could not be read.";
    return result;
  } catch (error) {
    if (error instanceof GithubEvidenceError && error.status === 429) throw error;
    return { ...result, note: "GitHub deployment records were unavailable. A commit from your hosting dashboard can still be compared." };
  }
}
