import { afterEach, describe, expect, it, vi } from "vitest";
import { parseWebsiteTarget, runWebsiteChecks } from "@/lib/website-checks";

afterEach(() => vi.unstubAllGlobals());

describe("website smoke checks", () => {
  it.each([
    "http://staging.acme.dev",
    "https://localhost/",
    "https://127.0.0.1/",
    "https://[::1]/",
    "https://user:pass@staging.acme.dev/",
    "https://staging.acme.dev:8080/",
    "https://staging.acme.dev/?key=example",
  ])("rejects unsupported targets %s", (input) => {
    expect(() => parseWebsiteTarget(input)).toThrow("Use a public HTTPS hostname");
  });

  it("evaluates only the selected checks from a single credential-free response", async () => {
    vi.stubGlobal("window", { location: { origin: "https://vibeshield.ai" } });
    const fetch = vi.fn().mockResolvedValue(new Response("hello", {
      status: 200,
      headers: { "Content-Type": "text/plain" },
    }));
    vi.stubGlobal("fetch", fetch);
    const target = parseWebsiteTarget("https://staging.acme.dev/health");
    expect(await runWebsiteChecks(target, ["availability", "html", "headers"], 1500)).toEqual([
      { id: "availability", state: "passed", details: "HTTP 200" },
      { id: "html", state: "failed", details: "HTTP 200 · text/plain" },
      { id: "headers", state: "attention", details: expect.stringContaining("Missing or hidden by CORS") },
    ]);
    expect(fetch).toHaveBeenCalledTimes(1);
    expect(fetch).toHaveBeenCalledWith(target, expect.objectContaining({
      mode: "cors", credentials: "omit", redirect: "error", headers: { "X-VibeShield-Test": "1" },
    }));
  });

  it("reports a blocked response when the browser has no evidence", async () => {
    vi.stubGlobal("window", { location: { origin: "https://vibeshield.ai" } });
    vi.stubGlobal("fetch", vi.fn().mockRejectedValue(new TypeError("Failed to fetch")));
    await expect(runWebsiteChecks(parseWebsiteTarget("https://staging.acme.dev/"), ["availability"], 1500))
      .rejects.toThrow("The browser could not read");
  });
});
