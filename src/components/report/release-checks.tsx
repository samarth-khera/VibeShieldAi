"use client";

import { useId, useState } from "react";
import { ArrowUpRight, CircleCheck, RotateCw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { fetchReleaseChecks } from "@/lib/scan-client";
import type { ReleaseCheck, ReleaseChecks } from "@/lib/release-checks";

const labels: Record<ReleaseCheck["state"], string> = {
  passed: "Passed",
  failed: "Failed",
  pending: "Pending",
  skipped: "Skipped",
  neutral: "Neutral",
};

function keyFor(check: ReleaseCheck) {
  return JSON.stringify([check.source, check.name]);
}

function resultsFor(checks: ReleaseCheck[], key: string) {
  const matching = checks.filter((check) => keyFor(check) === key);
  return matching.length ? matching.map((check) => labels[check.state]).join(", ") : "No result";
}

export function ReleaseChecksPanel({
  jobId,
  repositoryUrl,
  fixId,
}: {
  jobId: string;
  repositoryUrl: string;
  fixId?: string;
}) {
  const id = useId();
  const [checks, setChecks] = useState<ReleaseChecks | null>(null);
  const [excluded, setExcluded] = useState<string[]>([]);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function load() {
    setBusy(true);
    setError(null);
    try {
      setChecks(await fetchReleaseChecks(jobId, fixId));
    } catch (problem) {
      setChecks(null);
      setError(problem instanceof Error ? problem.message : "Could not load GitHub checks.");
    } finally {
      setBusy(false);
    }
  }

  const all = new Map<string, ReleaseCheck>();
  for (const check of [...(checks?.baseline.checks ?? []), ...(checks?.fix?.checks ?? [])]) all.set(keyFor(check), check);
  const visible = [...all].filter(([key]) => !excluded.includes(key));

  return (
    <section aria-labelledby={id} className="mt-5 rounded-2xl border border-line bg-surface p-4 sm:p-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 id={id} className="flex items-center gap-2 text-lg font-semibold tracking-tight">
            <CircleCheck className="size-5" aria-hidden />
            {fixId ? "Before and after CI checks" : "Release checks"}
          </h2>
          <p className="mt-1 max-w-xl text-sm text-muted">
            {fixId
              ? "Compare checks reported by GitHub for the scanned commit and the published fix."
              : "Choose which GitHub CI results to review for this exact commit. Build, lint, tests, and staging checks appear when your repository publishes them."}
          </p>
        </div>
        <Button variant="secondary" disabled={busy} onClick={() => void load()}>
          <RotateCw aria-hidden className={`size-4${busy ? " animate-spin" : ""}`} />
          {busy ? "Loading checks…" : checks ? "Refresh checks" : "Load GitHub checks"}
        </Button>
      </div>

      {error && <p className="mt-3 text-sm text-sev-critical" role="alert">{error}</p>}

      {checks && all.size === 0 && (
        <p className="mt-3 text-sm text-muted">GitHub has reported no checks for {checks.fix ? "these commits" : "this commit"} yet.</p>
      )}

      {checks && all.size > 0 && (
        <>
          <details className="mt-4 rounded-lg border border-line px-3 py-2">
            <summary className="cursor-pointer text-sm font-semibold">Choose checks ({visible.length} of {all.size} shown)</summary>
            <fieldset className="mt-2 flex flex-wrap gap-x-4 gap-y-2 border-0 p-0">
              <legend className="sr-only">Checks to include in the results</legend>
              {[...all].map(([key, check]) => (
                <label key={key} className="flex cursor-pointer items-start gap-2 text-sm">
                  <input
                    type="checkbox"
                    className="mt-0.5 accent-accent"
                    checked={!excluded.includes(key)}
                    onChange={(e) => {
                      setExcluded(e.target.checked ? excluded.filter((item) => item !== key) : [...excluded, key]);
                    }}
                  />
                  <span className="break-all">{check.name} <span className="text-muted">· {check.source}</span></span>
                </label>
              ))}
            </fieldset>
          </details>
          {visible.length > 0 ? (
            <div className="mt-4 overflow-x-auto">
              <table className="w-full border-collapse text-left text-sm">
                <thead className="text-muted">
                  <tr>
                    <th scope="col" className="py-2 pr-3 font-medium">Check</th>
                    <th scope="col" className="py-2 pr-3 font-medium">{checks.fix ? "Before" : "Result"}</th>
                    {checks.fix && <th scope="col" className="py-2 font-medium">After</th>}
                  </tr>
                </thead>
                <tbody>
                  {visible.map(([key, check]) => (
                    <tr className="border-t border-line" key={key}>
                      <th scope="row" className="break-all py-2.5 pr-3 font-medium">{check.name} <span className="text-xs font-normal text-muted">{check.source}</span></th>
                      <td className="py-2.5 pr-3">{resultsFor(checks.baseline.checks, key)}</td>
                      {checks.fix && <td className="py-2.5">{resultsFor(checks.fix.checks, key)}</td>}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : <p className="mt-3 text-sm text-muted">Select a check to show its result.</p>}
        </>
      )}

      {checks && (
        <div className="mt-3 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-muted">
          {checks.baseline.truncated || checks.fix?.truncated ? <p>Showing up to 100 GitHub checks per commit.</p> : null}
          {[checks.baseline, ...(checks.fix ? [checks.fix] : [])].map((run) => (
            <a
              key={run.sha}
              href={`${repositoryUrl}/commit/${run.sha}/checks`}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1 underline underline-offset-2"
            >
              GitHub check logs · {run.sha.slice(0, 7)} <ArrowUpRight aria-hidden size={13} />
            </a>
          ))}
        </div>
      )}
    </section>
  );
}
