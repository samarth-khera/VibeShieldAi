import type { ReleaseCheck, ReleaseCheckRun } from "@/lib/release-checks";
import type { FetchLike } from "../github";

type GithubCheck = {
  id: number;
  name: string;
  app?: { slug?: string } | null;
  status: string;
  conclusion: string | null;
};

function checkState(check: GithubCheck): ReleaseCheck["state"] {
  if (check.status !== "completed") return "pending";
  switch (check.conclusion) {
    case "success": return "passed";
    case "skipped": return "skipped";
    case "neutral": return "neutral";
    default: return "failed";
  }
}

/** Only GitHub's checks for this exact commit. No CI is dispatched by this request. */
export async function readReleaseCheckRun(
  owner: string,
  repository: string,
  sha: string,
  fetchImpl: FetchLike,
  privateToken?: string,
): Promise<{ run: ReleaseCheckRun } | { status: number }> {
  const path = [owner, repository].map(encodeURIComponent).join("/");
  const url = `https://api.github.com/repos/${path}/commits/${sha}/check-runs?filter=latest&per_page=100`;
  const headers: Record<string, string> = {
    Accept: "application/vnd.github+json",
    "User-Agent": "VibeShield-AI",
    "X-GitHub-Api-Version": "2022-11-28",
  };
  if (privateToken) headers.Authorization = `Bearer ${privateToken}`;
  try {
    const response = await fetchImpl(url, {
      headers,
      redirect: "error",
      cache: "no-store",
      signal: AbortSignal.timeout(12_000),
    });
    if (!response.ok) {
      const limited = response.status === 429 || response.headers.get("x-ratelimit-remaining") === "0";
      return { status: limited ? 429 : response.status };
    }
    const body = await response.json() as { check_runs?: GithubCheck[]; total_count?: number };
    if (!Array.isArray(body?.check_runs)) return { status: 502 };
    const checks = body.check_runs.map((check) => ({
      id: check.id,
      name: check.name,
      source: check.app?.slug ?? "GitHub",
      state: checkState(check),
    }));
    return { run: { sha, checks, truncated: (body.total_count ?? 0) > checks.length } };
  } catch {
    return { status: 502 };
  }
}
