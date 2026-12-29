"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight, FileSearch, GitBranch, Search } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useRecentScanIds } from "@/lib/recent-scans";
import { fetchScan, reportStateOf, type PublicScanJob, type ReportState } from "@/lib/scan-client";

const reportLabels: Record<ReportState, string> = {
  complete: "Complete",
  partial: "Partial coverage",
  in_progress: "In progress",
  failed: "Failed",
  cancelled: "Cancelled",
};

export function ReportHistory() {
  const key = useRecentScanIds().join(",");
  const [query, setQuery] = useState("");
  const [attempt, setAttempt] = useState(0);
  const [result, setResult] = useState<{ key: string; attempt: number; jobs: PublicScanJob[]; unavailable: number } | null>(null);

  useEffect(() => {
    if (!key) return;
    let current = true;
    void Promise.allSettled(key.split(",").map(fetchScan)).then((runs) => {
      if (!current) return;
      const jobs = runs.flatMap((run) => run.status === "fulfilled" ? [run.value] : []);
      setResult({ key, attempt, jobs, unavailable: runs.length - jobs.length });
    });
    return () => { current = false; };
  }, [key, attempt]);

  if (!key) {
    return (
      <div className="workroom-panel grid items-center gap-5 rounded-2xl border border-line bg-surface p-5 sm:p-7 lg:grid-cols-[1.1fr_.9fr] lg:gap-9">
        <div className="sm:px-3">
          <FileSearch size={27} strokeWidth={1.65} aria-hidden />
          <h3 className="mt-3 font-display text-3xl font-bold tracking-tight">No recent scans</h3>
          <p className="mt-2 max-w-sm text-sm leading-relaxed text-muted">Run a repository scan to start tracking findings and checks for a specific commit.</p>
          <Button href="/scan" size="lg" className="mt-4 bg-brand-lime text-foreground hover:bg-[var(--brand-lime-hover)]">
            Scan a repository <ArrowUpRight size={15} aria-hidden />
          </Button>
        </div>
        <div className="workspace-photo" aria-hidden="true">
          <Image src="/release-review.webp" alt="" fill loading="eager" sizes="(max-width: 1024px) 100vw, 42vw" />
        </div>
      </div>
    );
  }

  if (result?.key !== key || result.attempt !== attempt) {
    return <p role="status" className="workroom-panel rounded-2xl border border-line bg-surface p-6 text-sm text-muted">Loading recent reports…</p>;
  }

  const term = query.trim().toLowerCase();
  const reports = result.jobs.filter(({ repository }) => (
    `${repository.owner}/${repository.name} ${repository.commitSha ?? ""}`.toLowerCase().includes(term)
  ));

  return (
    <div className="workroom-panel overflow-hidden rounded-2xl border border-line bg-surface">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line bg-elevated px-4 py-3 sm:px-7">
        <label className="flex min-h-11 w-full max-w-sm items-center gap-2 rounded-lg border border-line-bright bg-surface px-3 focus-within:ring-1 focus-within:ring-accent">
          <Search size={17} className="shrink-0 text-muted" aria-hidden />
          <span className="sr-only">Filter by repository or commit</span>
          <input type="search" placeholder="Filter by repository or commit" value={query} onChange={(event) => setQuery(event.target.value)}
            className="min-h-11 w-full min-w-0 bg-transparent text-sm outline-none" />
        </label>
        <p role="status" className="text-sm tabular-nums text-muted">{reports.length} of {result.jobs.length} shown</p>
      </div>
      <ul className="divide-y divide-line">
        {reports.map((job) => {
          const state = reportStateOf(job);
          const hasCommit = Boolean(job.repository.commitSha);
          const finished = job.status === "completed" || job.status === "completed_with_warnings";
          return (
            <li key={job.id} className="workroom-report-row">
              <div className="flex min-w-0 items-start gap-3">
                <span className="grid size-10 shrink-0 place-items-center rounded-lg bg-elevated"><GitBranch size={18} aria-hidden /></span>
                <div className="min-w-0">
                  <h3 className="wrap-anywhere font-semibold">{job.repository.owner}/{job.repository.name}</h3>
                  <p className="mt-1 flex flex-wrap gap-x-2 text-sm text-muted">
                    <span className="workroom-report-status" data-state={state}>{reportLabels[state]}</span>
                    {job.repository.commitSha && <span className="font-mono text-xs">{job.repository.commitSha.slice(0, 8)}</span>}
                    {job.summary && <span>{job.summary.total} {job.summary.total === 1 ? "finding" : "findings"}</span>}
                  </p>
                </div>
              </div>
              <div className="workroom-report-links">
                <Link className="workroom-action" href={`/report/${job.id}`}>View report <ArrowUpRight size={14} aria-hidden /></Link>
                {hasCommit && <Link className="workroom-action" href={`/testing?report=${job.id}`}>Testing</Link>}
                {hasCommit && finished && job.viewer?.isOwner && (
                  <Link className="workroom-action" href={`/launch-tools?report=${job.id}&tool=checklist`}>AI checklist</Link>
                )}
              </div>
            </li>
          );
        })}
      </ul>
      {reports.length === 0 && <p className="px-4 py-5 text-sm text-muted sm:px-7">{term && result.jobs.length ? "No reports match this filter." : "No recent reports could be opened."}</p>}
      {result.unavailable > 0 && (
        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-line px-4 py-3 sm:px-7">
          <p className="text-sm text-muted">{result.unavailable} recent {result.unavailable === 1 ? "report is" : "reports are"} unavailable.</p>
          <Button type="button" variant="secondary" onClick={() => setAttempt((n) => n + 1)}>Retry loading</Button>
        </div>
      )}
    </div>
  );
}
