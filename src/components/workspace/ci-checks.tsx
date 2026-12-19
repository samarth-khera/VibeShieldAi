"use client";

import { useEffect, useState, useId } from "react";
import Link from "next/link";
import { ArrowUpRight, GitBranch } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ReleaseChecksPanel } from "@/components/report/release-checks";
import { reportIdFrom, useRecentScanIds } from "@/lib/recent-scans";
import { fetchScan, type PublicScanJob } from "@/lib/scan-client";

export function CiChecks({ initialReport }: { initialReport: string }) {
  const id = useId();
  const recent = useRecentScanIds();
  const [input, setInput] = useState(initialReport);
  const [report, setReport] = useState(initialReport);
  const [attempt, setAttempt] = useState(0);
  const [selectionError, setSelectionError] = useState<string | null>(null);
  const [result, setResult] = useState<{ report: string; attempt: number; job?: PublicScanJob; error?: string } | null>(null);

  useEffect(() => {
    if (!report) return;
    let active = true;
    void fetchScan(report)
      .then((job) => { if (active) setResult({ report, attempt, job }); })
      .catch((error: unknown) => {
        if (active) setResult({ report, attempt, error: error instanceof Error ? error.message : "Could not load the report." });
      });
    return () => { active = false; };
  }, [report, attempt]);

  const current = result?.report === report && result.attempt === attempt ? result : null;
  const job = current?.job;
  const loading = Boolean(report && !current);

  function open(value: string) {
    const parsed = reportIdFrom(value);
    setSelectionError(parsed ? null : "Enter a VibeShield report link or report ID.");
    if (parsed) {
      setReport(parsed);
      setAttempt(attempt + 1);
    }
  }

  return (
    <section aria-labelledby={`${id}-title`} className="min-w-0 max-w-4xl rounded-2xl border border-line bg-surface p-5 sm:p-8">
      <h2 id={`${id}-title`} className="flex items-center gap-2 text-2xl font-semibold tracking-tight"><GitBranch size={20} aria-hidden /> Repository CI</h2>
      <p className="mt-2 max-w-xl text-sm leading-relaxed text-muted">Review build, lint, unit, integration, and other checks your repository publishes to GitHub for the scanned commit.</p>
      <form className="mt-5" onSubmit={(event) => { event.preventDefault(); open(input); }}>
        <label className="text-sm font-medium" htmlFor={id}>Report link or ID</label>
        <div className="mt-2 flex flex-wrap gap-2">
          <input id={id} value={input} onChange={(event) => setInput(event.target.value)} maxLength={250}
            className="min-h-12 min-w-0 flex-1 rounded-xl border border-line-bright bg-background px-3 py-2 text-base sm:text-sm"
            placeholder="/report/…" />
          <Button type="submit" size="lg">Open report</Button>
        </div>
      </form>
      {recent.length > 0 && (
        <label className="mt-3 flex flex-wrap items-center gap-2 text-sm text-muted">Or choose a recent report
          <select className="max-w-full rounded-lg border border-line-bright bg-background p-2 text-foreground"
            value={recent.includes(report) ? report : ""}
            onChange={(event) => { setInput(event.target.value); open(event.target.value); }}>
            <option value="" disabled>Choose a report</option>
            {recent.map((item) => <option key={item} value={item}>Report {item.slice(0, 8)}</option>)}
          </select>
        </label>
      )}
      {loading && <p role="status" className="mt-4 text-sm text-muted">Loading report…</p>}
      {(selectionError ?? current?.error) && <p role="alert" className="mt-4 text-sm text-sev-critical">{selectionError ?? current?.error}</p>}
      {job && (
        <>
          <div className="mt-5 flex flex-wrap items-center justify-between gap-2 border-t border-line pt-4 text-sm">
            <p className="break-all font-semibold">{job.repository.owner}/{job.repository.name}{job.repository.commitSha && ` · ${job.repository.commitSha.slice(0, 7)}`}</p>
            <Link href={`/report/${job.id}`} className="inline-flex items-center gap-1 underline underline-offset-4">Scan report <ArrowUpRight size={14} aria-hidden /></Link>
          </div>
          {job.repository.commitSha ? (
            <>
              <ReleaseChecksPanel key={job.id} jobId={job.id} repositoryUrl={job.repository.url} />
              <a href={`https://github.com/${encodeURIComponent(job.repository.owner)}/${encodeURIComponent(job.repository.name)}/actions`} target="_blank" rel="noreferrer"
                className="mt-4 inline-flex items-center gap-1 text-sm font-medium underline underline-offset-4">Open GitHub Actions <ArrowUpRight size={14} aria-hidden /></a>
            </>
          ) : <p className="mt-3 text-sm text-muted">CI evidence will be available once the scan identifies a commit.</p>}
        </>
      )}
    </section>
  );
}
