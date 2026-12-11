import { fail, ok } from "@/server/api";
import { getAuthDeps, getScanDeps } from "@/server/deps";
import { checkJobAccess } from "@/server/auth/repository-access";
import { readReleaseCheckRun } from "@/server/auth/release-checks";
import { JOB_ID_RE } from "@/server/job-store";
import { pullRequestStateOf } from "@/server/remediation/service";

const COMMIT = /^[a-f0-9]{40}$/i;
const REMEDIATION_ID = /^[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}$/i;

export async function GET(req: Request, ctx: { params: Promise<{ id: string }> }) {
  const { id } = await ctx.params;
  if (!JOB_ID_RE.test(id)) return fail(404, "not_found", "Scan job not found.");
  const { store } = getScanDeps();
  const job = await store.get(id);
  if (!job) return fail(404, "not_found", "Scan job not found.");
  const auth = getAuthDeps();
  const gate = await checkJobAccess(req, auth, job, { live: true });
  if (gate.denied) return gate.denied;
  if (!job.commitSha || !COMMIT.test(job.commitSha)) {
    return fail(409, "commit_unavailable", "GitHub checks are available once the scanned commit is known.");
  }

  const remediationId = new URL(req.url).searchParams.get("fix");
  let fixSha: string | null = null;
  if (remediationId !== null) {
    if (!REMEDIATION_ID.test(remediationId)) return fail(404, "not_found", "Fix not found.");
    const fix = await store.getRemediation(id, remediationId);
    if (!fix || fix.commitSha !== job.commitSha) return fail(404, "not_found", "Fix not found.");
    const pr = pullRequestStateOf(fix.approvedOperations);
    const head = pr?.headSha;
    if (!pr || !["created", "exists"].includes(pr.status) || !head || !COMMIT.test(head)) {
      return fail(409, "fix_unpublished", "Publish the verified fix to GitHub before comparing its CI checks.");
    }
    fixSha = head;
  }

  const read = (sha: string) => readReleaseCheckRun(job.owner, job.repo, sha, auth.fetchImpl, gate.privateToken);
  const [baseline, fix] = await Promise.all([read(job.commitSha), fixSha ? read(fixSha) : null]);
  const problem = "status" in baseline ? baseline.status : fix && "status" in fix ? fix.status : null;
  if (problem === 429) return fail(429, "rate_limited", "GitHub rate limit reached. Refresh the checks later.");
  if (problem === 403 || problem === 404) {
    return fail(problem, "checks_unavailable", gate.privateToken
      ? "GitHub checks are unavailable. The GitHub App needs Checks read permission for private repositories."
      : "GitHub did not return checks for this commit. Check whether the commit is still available.");
  }
  if ("status" in baseline || (fix && "status" in fix)) {
    return fail(502, "github_unavailable", "Could not load release checks from GitHub. Try again.");
  }
  return ok({ baseline: baseline.run, fix: fix?.run ?? null });
}
