import { describe, expect, it, vi } from "vitest";
import { checkLibrary, templateChecklist } from "@/lib/launch-tools";
import { collectEvidence, inspectFeature } from "@/server/launch-tools/feature";
import { compareDeploy, diagnoseError } from "@/server/launch-tools/diagnostics";
import { createEvidenceReader, GithubEvidenceError, readBoundedText } from "@/server/launch-tools/github";

const sha = "a".repeat(40);
const old = "b".repeat(40);

describe("launch checklists", () => {
  it("offers a persistence check for save workflows and uses only supported checks", () => {
    const plan = templateChecklist("save");
    expect(plan.source).toBe("template");
    expect(plan.checks).toContain("refresh");
    expect(plan.checks.every((id) => Object.hasOwn(checkLibrary, id))).toBe(true);
  });
});

describe("source evidence", () => {
  it("shows matching file and line signals without asserting that a backend call ran", () => {
    const text = [
      'export function ProfileForm() {',
      '  function saveProfile() {',
      '    localStorage.setItem("name", "Example");',
      '    toast.success("Saved");',
      '  }',
      '  return <button onClick={saveProfile}>Save Profile</button>;',
      '}',
    ].join("\n");
    const data = collectEvidence("ProfileForm.tsx", text, "Save Profile", false);
    expect(data).toEqual(expect.arrayContaining([
      expect.objectContaining({ line: 3, signal: "browser-storage" }),
      expect.objectContaining({ line: 4, signal: "success" }),
    ]));
    expect(data.some(({ signal }) => signal === "backend")).toBe(false);
    expect(collectEvidence("Other.tsx", text, "Recent invoices", false)).toEqual([]);
  });

  it("pins content reads to the scanned commit and excludes test fixtures", async () => {
    const read = vi.fn(async (path: string) => path.startsWith("git/trees") ? {
      tree: [
        { path: "src/Profile.tsx", type: "blob", size: 200 },
        { path: "src/Profile.test.tsx", type: "blob", size: 100 },
      ],
    } : 'export const Profile = <button onClick={() => {}}>Save Profile</button>;');

    const result = await inspectFeature(read, "example/app", sha, "Save Profile");
    expect(read.mock.calls).toEqual([
      [`git/trees/${sha}?recursive=1`],
      [`contents/src/Profile.tsx?ref=${sha}`, true],
    ]);
    expect(result.filesRead).toBe(1);
    expect(result.evidence.some(({ signal }) => signal === "empty-handler")).toBe(true);
    await expect(inspectFeature(read, "example/app", sha, "Save Profile", "missing.tsx")).rejects.toMatchObject({ status: 404 });
  });
});

describe("debug and deploy evidence", () => {
  it("flags a repeated error and chooses a relevant debugging step", () => {
    const error = "Cannot find module './ProfileCard'\n    at route.ts";
    expect(diagnoseError(error, "  Cannot find module './ProfileCard' ")).toMatchObject({
      category: "Import or dependency", repeated: true,
    });
    expect(diagnoseError("A new error", error).repeated).toBe(false);
  });

  it("separates a failed deployment attempt from the latest reported success", async () => {
    const updated_at = "2026-01-01T00:00:00Z";
    const read = vi.fn(async (path: string) => {
      if (path.startsWith("commits/")) return { sha };
      if (path.startsWith("deployments?")) return [{ id: 2, sha }, { id: 1, sha: old }];
      return [{ state: path.includes("/2/") ? "failure" : "success", updated_at }];
    });
    const result = await compareDeploy(read, "example/app", "main", old, "Production");
    expect(result).toMatchObject({
      headSha: sha, inSync: false, evidence: "github",
      attempt: { sha, state: "failure" },
      successful: { sha: old, state: "success" },
    });
  });

  it("labels user-supplied evidence and leaves missing deployment evidence unconfirmed", async () => {
    const read = vi.fn(async (path: string) => path.startsWith("commits/") ? { sha } : []);
    expect(await compareDeploy(read, "example/app", "main", old, "Production")).toMatchObject({ evidence: "missing", inSync: null });
    expect(await compareDeploy(read, "example/app", "main", old, "Production", sha)).toMatchObject({ evidence: "reported", inSync: true });
    expect(read).toHaveBeenCalledTimes(3);
  });

  it("rejects excessive response bodies and prevents redirects on private GitHub reads", async () => {
    await expect(readBoundedText(new Response("A".repeat(11)), 10)).rejects.toBeInstanceOf(GithubEvidenceError);
    const fetchImpl = vi.fn(async () => Response.json({ sha }));
    const read = createEvidenceReader(fetchImpl, "example", "app", "test-fixture-value");
    await read("commits/main");
    expect(fetchImpl).toHaveBeenCalledWith("https://api.github.com/repos/example/app/commits/main",
      expect.objectContaining({ redirect: "error", headers: expect.objectContaining({ Authorization: "Bearer test-fixture-value" }) }));
  });
});
