"use client";

import Link from "next/link";
import { useEffect, useId, useRef, useState } from "react";
import { ArrowRight, ClipboardCheck, FileSearch, GitBranch, GitCompareArrows, Plus, SearchCode, Sparkles } from "lucide-react";
import { LayoutGroup, motion, useReducedMotion } from "motion/react";
import { Button } from "@/components/ui/button";
import type { LaunchMode } from "@/lib/launch-tools";
import { reportIdFrom, useRecentScanIds } from "@/lib/recent-scans";
import { fetchScan, type PublicScanJob } from "@/lib/scan-client";
import { ChecklistTool } from "./checklist";
import { DebugTool, DeployTool, FeatureTool } from "./repository-tools";
import { field, muted, textLink } from "./shared";

const tools = [
  { mode: "checklist", label: "Tell Me What to Test", icon: ClipboardCheck, Panel: ChecklistTool },
  { mode: "feature", label: "Check a Feature", icon: FileSearch, Panel: FeatureTool },
  { mode: "debug", label: "Help Me Debug", icon: SearchCode, Panel: DebugTool },
  { mode: "deploy", label: "Check My Deploy", icon: GitCompareArrows, Panel: DeployTool },
];

export function LaunchWorkspace({ initialReport, initialMode = "checklist" }: { initialReport: string; initialMode?: LaunchMode }) {
  const [active, setActive] = useState(() => Math.max(0, tools.findIndex(({ mode }) => mode === initialMode)));
  const [reportId, setReportId] = useState(initialReport);
  const [input, setInput] = useState(initialReport);
  const [loadAttempt, setLoadAttempt] = useState(0);
  const [selectionError, setSelectionError] = useState("");
  const [selection, setSelection] = useState<{ id: string; job?: PublicScanJob; error?: string } | null>(null);
  const recent = useRecentScanIds();
  const tabRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const id = useId();
  const reduced = useReducedMotion();

  useEffect(() => {
    if (!reportId) return;
    let mounted = true;
    void fetchScan(reportId).then(
      (job) => { if (mounted) setSelection({ id: reportId, job }); },
      (error: unknown) => { if (mounted) setSelection({ id: reportId, error: error instanceof Error ? error.message : "Could not open this report." }); },
    );
    return () => { mounted = false; };
  }, [reportId, loadAttempt]);

  const current = selection?.id === reportId ? selection : null;
  const job = current?.job;
  const canRun = Boolean(job?.viewer?.isOwner && job.repository.commitSha);
  const checklistReady = canRun && (job?.status === "completed" || job?.status === "completed_with_warnings");

  function choose(value: string) {
    const parsed = reportIdFrom(value);
    setSelectionError(parsed ? "" : "Enter a VibeShield report link or report ID.");
    if (parsed) {
      setInput(parsed);
      setReportId(parsed);
      setSelection(null);
      setLoadAttempt((previous) => previous + 1);
    }
  }

  function onKey(event: React.KeyboardEvent, index: number) {
    const last = tools.length - 1;
    const next = { ArrowLeft: index === 0 ? last : index - 1, ArrowRight: index === last ? 0 : index + 1, Home: 0, End: last }[event.key];
    if (next === undefined) return;
    event.preventDefault();
    setActive(next);
    tabRefs.current[next]?.focus();
  }

  return (
    <div className="bb-launch-grid">
      <LayoutGroup id={id}>
        <div role="tablist" aria-label="Launch tools" className="bb-launch-tabs workroom-launch-tabs grid grid-cols-2 gap-1 rounded-2xl border border-line bg-elevated p-2 lg:grid-cols-1">
          {tools.map(({ label, icon: Icon }, index) => (
            <button key={label} id={`${id}-tab-${index}`} type="button" role="tab"
              aria-controls={`${id}-panel-${index}`} aria-selected={index === active} tabIndex={index === active ? 0 : -1}
              ref={(node) => { tabRefs.current[index] = node; }}
              onKeyDown={(event) => onKey(event, index)} onClick={() => setActive(index)}
              className="relative isolate flex min-h-12 cursor-pointer items-center gap-2 rounded-xl px-2.5 py-2 text-left text-sm font-semibold text-muted aria-selected:text-foreground sm:px-4">
              {index === active && <motion.span layoutId={reduced ? undefined : "launch-tool"} aria-hidden
                className="absolute inset-0 -z-10 rounded-xl border border-line bg-brand-lime" transition={{ duration: reduced ? 0 : 0.2, ease: "easeOut" }} />}
              <Icon size={17} className="shrink-0" aria-hidden />{label}
            </button>
          ))}
        </div>
      </LayoutGroup>

      <div className="bb-launch-content min-w-0">
      <details open={Boolean(reportId) || active !== 0 || undefined} className="workroom-launch-context mb-5 rounded-2xl">
        <summary className="flex min-h-13 cursor-pointer flex-wrap items-center justify-between gap-2 rounded-2xl px-5 py-3 sm:px-7">
          <span className="inline-flex items-center gap-2 font-display text-lg font-bold">
            <GitBranch size={18} className="text-brand-lime" aria-hidden /> {reportId || active !== 0 ? "Repository report" : "Attach a scan report"}
          </span>
          {checklistReady && active === 0 && (
            <span className="inline-flex items-center gap-1.5 rounded-full bg-brand-lime px-2.5 py-1 text-xs font-semibold text-foreground"><Sparkles size={13} aria-hidden /> AI checklist available</span>
          )}
          <Plus size={17} className="workroom-context-toggle text-brand-lime" aria-hidden />
        </summary>
        <div className="px-5 pb-5 sm:px-7">
          <p className={`mt-1 ${muted}`}>{active === 0 ? "Open a completed scan you started to tailor a test checklist with AI." : "Open a report from a scan you started to use evidence from that commit."}</p>
          <form className="mt-3 flex flex-wrap items-end gap-2" onSubmit={(event) => { event.preventDefault(); choose(input); }}>
            <label className="min-w-40 flex-1 text-sm font-semibold">Report link or ID
              <input className={`block ${field}`} value={input} onChange={(event) => setInput(event.target.value)} placeholder="/report/…" maxLength={240} />
            </label>
            <Button type="submit" size="lg" className="border border-white/30 bg-white/12 text-white hover:bg-white/20">Open report <ArrowRight size={15} aria-hidden /></Button>
            {recent.length > 0 && <label className="min-w-36 flex-1 text-sm font-semibold">Recent reports
              <select className={`block ${field}`} value={recent.includes(reportId) ? reportId : ""} onChange={(event) => choose(event.target.value)}>
                <option disabled value="">Choose a report</option>
                {recent.map((item) => <option key={item} value={item}>Report {item.slice(0, 8)}</option>)}
              </select>
            </label>}
          </form>
          {(selectionError || current?.error) && <p role="alert" className="mt-2 text-sm !text-[#ffafb5]">{selectionError || current?.error}</p>}
          {reportId && !current && <p role="status" className={`mt-2 ${muted}`}>Loading the report…</p>}
          {job && <p role="status" className={`mt-2 wrap-anywhere ${muted}`}>
            <Link href={`/report/${reportId}`} className={textLink}>{job.repository.owner}/{job.repository.name}</Link>
            {job.repository.commitSha && ` · ${job.repository.commitSha.slice(0, 8)}`}
            {!job.viewer?.isOwner ? " · Open this in the browser that started the scan to run tools." :
              !job.repository.commitSha ? " · Wait for the scan to identify a commit." :
              active === 0 && !checklistReady ? " · Open this report again after the scan completes to use AI." : ""}
          </p>}
          {!reportId && <Link className={`mt-2 inline-flex min-h-9 items-center text-sm ${textLink}`} href="/scan">Start a repository scan</Link>}
        </div>
      </details>

      {tools.map(({ Panel }, index) => (
        <div key={index} role="tabpanel" id={`${id}-panel-${index}`} aria-labelledby={`${id}-tab-${index}`} hidden={active !== index}>
          <div className="grid items-start gap-5 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.02fr)]">
            <Panel key={reportId} reportId={reportId} canRun={index === 0 ? checklistReady : canRun} />
          </div>
        </div>
      ))}
      </div>
    </div>
  );
}
