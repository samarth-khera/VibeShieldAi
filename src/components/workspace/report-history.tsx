"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowUpRight, Clock3, FileText } from "lucide-react";
import { useRecentScanIds } from "@/lib/recent-scans";
import { fetchScan, type PublicScanJob } from "@/lib/scan-client";

export function ReportHistory() {
  const key = useRecentScanIds().join(",");
  const [result, setResult] = useState<{ key: string; jobs: PublicScanJob[]; unavailable: number } | null>(null);

  useEffect(() => {
    if (!key) return;
    let current = true;
    void Promise.allSettled(key.split(",").map(fetchScan)).then((runs) => {
      if (!current) return;
      const jobs = runs.flatMap((run) => run.status === "fulfilled" ? [run.value] : []);
      setResult({ key, jobs, unavailable: runs.length - jobs.length });
    });
    return () => { current = false; };
  }, [key]);

  if (!key) {
    return (
      <div className="rounded-2xl border border-line bg-surface px-6 py-12 sm:px-10 sm:py-16">
        <span className="grid size-12 place-items-center rounded-2xl bg-elevated"><Clock3 className="size-6 text-muted" aria-hidden /></span>
        <h3 className="mt-4 text-2xl font-semibold tracking-tight">No recent scans.</h3>
        <p className="mt-2 max-w-lg text-sm leading-relaxed text-muted">Start a scan to revisit its findings and see release checks for the same commit. Recent links are saved in this browser.</p>
        <Link href="/scan" className="mt-5 inline-flex items-center gap-1 text-sm font-semibold underline underline-offset-4">
          Scan a repository <ArrowUpRight size={15} aria-hidden />
        </Link>
      </div>
    );
  }

  if (result?.key !== key) return <p role="status" className="text-sm text-muted">Loading recent reports…</p>;

  return (
    <div className="rounded-2xl border border-line bg-surface px-5 py-2 sm:px-7">
      <ul className="divide-y divide-line">
        {result.jobs.map((job) => (
          <li key={job.id} className="flex flex-wrap items-center justify-between gap-4 py-4">
            <div className="flex min-w-0 items-center gap-3">
              <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-elevated"><FileText size={19} aria-hidden /></span>
              <div className="min-w-0">
                <h3 className="wrap-anywhere font-semibold">{job.repository.owner}/{job.repository.name}</h3>
                <p className="mt-1 text-sm capitalize text-muted">{job.status.replaceAll("_", " ")}{job.summary && ` · ${job.summary.total} findings`}</p>
              </div>
            </div>
            <div className="flex flex-wrap gap-4 text-sm font-semibold">
              <Link className="underline underline-offset-4" href={`/report/${job.id}`}>View report</Link>
              {job.repository.commitSha && <Link className="underline underline-offset-4" href={`/testing?report=${job.id}`}>Testing</Link>}
            </div>
          </li>
        ))}
      </ul>
      {result.unavailable > 0 && <p className="py-3 text-sm text-muted">{result.unavailable} recent {result.unavailable === 1 ? "report is" : "reports are"} expired or unavailable.</p>}
    </div>
  );
}
