"use client";

import { useRef, useState, type ReactNode } from "react";
import { motion, useReducedMotion } from "motion/react";
import { Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { LaunchRequest } from "@/lib/launch-tools";
import { runLaunchTool } from "@/lib/scan-client";

export const field = "mt-2 min-h-12 w-full min-w-0 rounded-xl border border-line-bright bg-background px-3 py-2.5 text-base placeholder:text-muted/75 sm:text-sm";
export const muted = "text-sm leading-relaxed text-muted";
export const textLink = "font-semibold underline underline-offset-4";

export type ToolContext = { reportId: string; canRun: boolean };

export function useTool<T>(reportId: string) {
  const [result, setResult] = useState<T | null>(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const inFlight = useRef(false);

  async function run(body: LaunchRequest) {
    if (inFlight.current) return null;
    inFlight.current = true;
    setBusy(true);
    setError("");
    setResult(null);
    try {
      const data = await runLaunchTool<T>(reportId, body);
      setResult(data);
      return data;
    } catch (problem) {
      setError(problem instanceof Error ? problem.message : "Could not complete this check.");
      return null;
    } finally {
      inFlight.current = false;
      setBusy(false);
    }
  }

  return { result, error, busy, run };
}

export function ToolForm({ id, title, description, onSubmit, children }: {
  id: string; title: string; description: string; onSubmit: React.FormEventHandler<HTMLFormElement>; children: ReactNode;
}) {
  return (
    <form aria-labelledby={id} onSubmit={onSubmit} className="workroom-panel min-w-0 rounded-2xl border border-line bg-surface p-5 sm:p-7">
      <h2 id={id} className="font-display text-2xl font-bold tracking-tight">{title}</h2>
      <p className={`mt-2 ${muted}`}>{description}</p>
      <div className="mt-5 grid gap-4">{children}</div>
    </form>
  );
}

export function ToolSubmit({ label, disabled, busy }: { label: string; disabled: boolean; busy: boolean }) {
  return (
    <Button className="w-fit max-w-full bg-brand-lime text-foreground hover:bg-[var(--brand-lime-hover)]" size="lg" type="submit" disabled={disabled || busy}>
      {busy && <Loader2 size={16} className="motion-safe:animate-spin" aria-hidden />}{label}
    </Button>
  );
}

export function ToolOutput({ title, empty, busy, error, children }: {
  title: string; empty: string; busy?: boolean; error?: string; children?: ReactNode;
}) {
  const reduced = useReducedMotion();
  return (
    <section aria-label={title} aria-busy={busy || undefined} className="workroom-panel min-w-0 overflow-hidden rounded-2xl border border-line bg-surface">
      <h3 className="bg-accent px-5 py-4 font-display text-lg font-bold text-accent-fg sm:px-7">{title}</h3>
      <div className="p-5 sm:p-7">
        {busy && <p role="status" className={muted}>Working on your request…</p>}
        {error && <p role="alert" className="text-sm text-sev-critical">{error}</p>}
        {!busy && !error && (children ? (
          <motion.div initial={reduced ? false : { opacity: 0, y: 5 }} animate={{ opacity: 1, y: 0 }}
            transition={{ duration: reduced ? 0 : 0.22, ease: "easeOut" }}>{children}</motion.div>
        ) : <p className={muted}>{empty}</p>)}
      </div>
    </section>
  );
}

export function CommitLink({ repository, sha }: { repository: string; sha: string }) {
  const path = repository.split("/").map(encodeURIComponent).join("/");
  return <a className="font-mono text-xs underline underline-offset-4" href={`https://github.com/${path}/commit/${encodeURIComponent(sha)}`} target="_blank" rel="noreferrer" title={sha}>{sha.slice(0, 8)}</a>;
}
