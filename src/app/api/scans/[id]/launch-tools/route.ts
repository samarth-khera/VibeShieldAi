import { z } from "zod";
import { checklistFocuses } from "@/lib/launch-tools";
import { fail, ok } from "@/server/api";
import { readReleaseCheckRun } from "@/server/auth/release-checks";
import { requireJobOwner } from "@/server/auth/owner-gate";
import { checkJobAccess } from "@/server/auth/repository-access";
import { getAuthDeps, getScanDeps } from "@/server/deps";
import { JOB_ID_RE } from "@/server/job-store";
import { tailorChecklist } from "@/server/launch-tools/checklist";
import { compareDeploy, diagnoseError, readDebugCommits } from "@/server/launch-tools/diagnostics";
import { inspectFeature } from "@/server/launch-tools/feature";
import { createEvidenceReader, GithubEvidenceError, readBoundedText, shaPattern } from "@/server/launch-tools/github";
import { clientKey } from "@/server/rate-limit";

export const maxDuration = 45;

const featureName = z.string().trim().min(2).max(200);
const requests = z.discriminatedUnion("mode", [
  z.object({ mode: z.literal("checklist"), feature: featureName, focus: z.enum(Object.keys(checklistFocuses) as [
    keyof typeof checklistFocuses, ...(keyof typeof checklistFocuses)[],
  ]) }),
  z.object({ mode: z.literal("feature"), feature: featureName, path: z.string().trim().min(1).max(220)
    .regex(/^[\w@().-]+(?:\/[\w@().-]+)*$/).refine((path) => !path.split("/").some((part) => part === "." || part === "..")).optional() }),
  z.object({ mode: z.literal("debug"), error: z.string().trim().min(3).max(1600), previous: z.string().trim().max(1600).optional() }),
  z.object({ mode: z.literal("deploy"), environment: z.string().trim().min(1).max(70), observedSha: z.string().regex(shaPattern).optional() }),
]);

export async function POST(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!JOB_ID_RE.test(id)) return fail(404, "not_found", "Scan job not found.");
  const owner = requireJobOwner(req, id);
  if (!owner.ok) return owner.response;
  let input: z.infer<typeof requests>;
  try {
    input = requests.parse(JSON.parse(await readBoundedText(req, 5000)));
  } catch {
    return fail(400, "invalid_input", "Check the values entered and try again.");
  }

  try {
    const job = await getScanDeps().store.get(id);
    if (!job) return fail(404, "not_found", "Scan job not found.");
    const auth = getAuthDeps();
    const access = await checkJobAccess(req, auth, job, { live: true });
    if (access.denied) return access.denied;
    if (!job.commitSha || !shaPattern.test(job.commitSha)) {
      return fail(409, "commit_unavailable", "Wait for the scan to identify a GitHub commit.");
    }
    if (input.mode === "checklist") {
      return ok(await tailorChecklist(input.focus, input.feature, clientKey(req.headers), id));
    }

    const sha = job.commitSha;
    const repository = `${job.owner}/${job.repo}`;
    const read = createEvidenceReader(auth.fetchImpl, job.owner, job.repo, access.privateToken);

    if (input.mode === "feature") return ok(await inspectFeature(read, repository, sha, input.feature, input.path));
    if (input.mode === "deploy") {
      if (!job.defaultBranch) return fail(409, "branch_unavailable", "This report does not identify a default branch.");
      return ok(await compareDeploy(read, repository, job.defaultBranch, sha, input.environment, input.observedSha));
    }

    const [ci, commits] = await Promise.all([
      readReleaseCheckRun(job.owner, job.repo, sha, auth.fetchImpl, access.privateToken),
      readDebugCommits(read, sha),
    ]);
    return ok({
      ...diagnoseError(input.error, input.previous),
      repository, sha, commits,
      failedChecks: "run" in ci ? ci.run.checks.filter(({ state }) => state === "failed").map(({ name }) => name).slice(0, 8) : null,
    });
  } catch (error) {
    if (error instanceof GithubEvidenceError && error.status === 429) {
      return fail(429, "rate_limited", "GitHub’s rate limit was reached. Try again later.");
    }
    if (error instanceof GithubEvidenceError && error.status === 404 && input.mode === "feature" && input.path) {
      return fail(404, "file_unavailable", "A supported source file could not be read at that path in the scanned commit.");
    }
    return fail(502, "evidence_unavailable", "Could not retrieve evidence from GitHub. Check repository access and try again.");
  }
}
