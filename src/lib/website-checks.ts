export const websiteChecks = [
  { id: "availability", label: "HTTPS response", description: "Checks that the URL returns a successful status without a redirect." },
  { id: "html", label: "HTML response", description: "Checks that the response declares an HTML content type." },
  { id: "headers", label: "Visible security headers", description: "Looks for HSTS, CSP, and X-Content-Type-Options in the response." },
  { id: "timing", label: "Response time", description: "Measures one request from this browser against your time budget." },
] as const;

export type WebsiteCheckId = (typeof websiteChecks)[number]["id"];
export type WebsiteResult = {
  id: WebsiteCheckId;
  state: "passed" | "failed" | "attention";
  details: string;
};

const securityHeaders = ["Strict-Transport-Security", "Content-Security-Policy", "X-Content-Type-Options"] as const;

export function parseWebsiteTarget(input: string): URL {
  let url: URL;
  try {
    url = new URL(input.trim());
  } catch {
    throw new Error("Enter a complete HTTPS URL, including the hostname.");
  }
  const host = url.hostname;
  const publicName = /^(?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z][a-z0-9-]{1,62}$/i.test(host);
  if (url.protocol !== "https:" || url.username || url.password || url.port || url.search || url.hash ||
    !publicName || /\.(?:localhost|local|internal|test|invalid|example)$/i.test(host)) {
    throw new Error("Use a public HTTPS hostname and optional path. Remove credentials, query strings, fragments, and custom ports.");
  }
  return url;
}

export async function runWebsiteChecks(target: URL, checks: WebsiteCheckId[], budget: number): Promise<WebsiteResult[]> {
  const start = performance.now();
  let response: Response;
  try {
    response = await fetch(target, {
      method: "GET",
      mode: "cors",
      credentials: "omit",
      redirect: "error",
      cache: "no-store",
      signal: AbortSignal.timeout(9000),
      headers: target.origin === window.location.origin ? undefined : { "X-VibeShield-Test": "1" },
    });
  } catch {
    throw new Error("The browser could not read this URL. Check the address, redirects, TLS, and CORS settings and try again.");
  }
  const duration = Math.round(performance.now() - start);
  // Only response headers and status are needed.
  void response.body?.cancel().catch(() => {});

  return checks.map((id) => {
    switch (id) {
      case "availability":
        return { id, state: response.ok ? "passed" : "failed", details: `HTTP ${response.status}` };
      case "html": {
        const type = response.headers.get("content-type")?.split(";")[0].trim().toLowerCase();
        const html = type === "text/html" || type === "application/xhtml+xml";
        return { id, state: response.ok && html ? "passed" : "failed", details: `HTTP ${response.status} · ${type ?? "No visible content type"}` };
      }
      case "headers": {
        const missing = securityHeaders.filter((header) => !response.headers.has(header));
        return missing.length
          ? { id, state: "attention", details: `Missing or hidden by CORS: ${missing.join(", ")}.` }
          : { id, state: "passed", details: "All three headers are visible." };
      }
      case "timing":
        return { id, state: duration <= budget ? "passed" : "failed", details: `${duration} ms to headers · budget ${budget} ms` };
    }
  });
}
