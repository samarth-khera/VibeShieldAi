import { beforeEach, describe, expect, it, vi } from "vitest";
import { GET } from "@/app/api/scans/[id]/checks/route";

const fixtures = vi.hoisted(() => ({
  getJob: vi.fn(),
  getRemediation: vi.fn(),
  gate: vi.fn(),
  fetch: vi.fn(),
}));

vi.mock("@/server/deps", () => ({
  getScanDeps: () => ({ store: { get: fixtures.getJob, getRemediation: fixtures.getRemediation } }),
  getAuthDeps: () => ({ fetchImpl: fixtures.fetch }),
}));
vi.mock("@/server/auth/repository-access", () => ({
  checkJobAccess: fixtures.gate,
}));
vi.mock("@/server/remediation/service", () => ({
  pullRequestStateOf: (state: unknown) => state,
}));

const jobId = "abcdefghijklmnopqrstuvwxyzABCDEF";
const fixId = "f17d7519-3524-48c8-b1a5-112608f82df5";
const baseline = "a".repeat(40);
const fix = "b".repeat(40);

function request(query = "") {
  return GET(new Request(`https://vibeshield.example/api/scans/${jobId}/checks${query}`), { params: Promise.resolve({ id: jobId }) });
}

describe("release check evidence", () => {
  beforeEach(() => {
    vi.resetAllMocks();
    fixtures.getJob.mockResolvedValue({ id: jobId, owner: "example", repo: "web", commitSha: baseline });
    fixtures.gate.mockResolvedValue({ denied: null });
  });

  it("does not read GitHub checks when the private scan is inaccessible", async () => {
    fixtures.gate.mockResolvedValue({ denied: new Response(null, { status: 404 }) });
    expect((await request()).status).toBe(404);
    expect(fixtures.fetch).not.toHaveBeenCalled();
  });

  it("only compares the stored scan and published fix commits", async () => {
    fixtures.gate.mockResolvedValue({ denied: null, privateToken: "mock-token" });
    fixtures.getRemediation.mockResolvedValue({ commitSha: baseline, approvedOperations: { status: "created", headSha: fix } });
    fixtures.fetch.mockImplementation(async (url: string) => Response.json({
      check_runs: [{
        id: 17, name: "unit tests", app: { slug: "github-actions" }, status: "completed",
        conclusion: url.includes(fix) ? "failure" : "success",
      }],
      total_count: 1,
    }));

    const response = await request(`?fix=${fixId}&sha=${"c".repeat(40)}`);
    expect(response.status).toBe(200);
    expect(await response.json()).toMatchObject({
      data: {
        baseline: { sha: baseline, checks: [{ name: "unit tests", state: "passed" }] },
        fix: { sha: fix, checks: [{ name: "unit tests", state: "failed" }] },
      },
    });
    expect(fixtures.fetch.mock.calls.map(([url]) => url)).toEqual([baseline, fix].map(
      (sha) => `https://api.github.com/repos/example/web/commits/${sha}/check-runs?filter=latest&per_page=100`,
    ));
    expect(fixtures.fetch.mock.calls[0][1]).toMatchObject({ headers: { Authorization: "Bearer mock-token" } });
  });

  it("reports an unpublished fix without asking GitHub to look up an unverified revision", async () => {
    fixtures.getRemediation.mockResolvedValue({ commitSha: baseline, approvedOperations: { status: "in_progress", headSha: fix } });
    expect((await request(`?fix=${fixId}`)).status).toBe(409);
    expect(fixtures.fetch).not.toHaveBeenCalled();
  });
});
