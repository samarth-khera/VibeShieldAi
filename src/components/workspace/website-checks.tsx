"use client";

import { useId, useState } from "react";
import { motion, useReducedMotion } from "motion/react";
import { Activity, ArrowDown, ArrowRight, Brackets, Check, Globe, Loader2, Play, ShieldCheck, Timer } from "lucide-react";
import { Button } from "@/components/ui/button";
import { parseWebsiteTarget, runWebsiteChecks, websiteChecks, type WebsiteCheckId, type WebsiteResult } from "@/lib/website-checks";

const labels = { passed: "Passed", failed: "Failed", attention: "Review" } as const;
const icons = { availability: Globe, html: Brackets, headers: ShieldCheck, timing: Timer };
const starterChecks: WebsiteCheckId[] = ["availability", "html"];
const starterBudget = 1500;

export function WebsiteChecks() {
  const id = useId();
  const reduced = useReducedMotion();
  const [url, setUrl] = useState("");
  const [authorized, setAuthorized] = useState(false);
  const [selected, setSelected] = useState(starterChecks);
  const [budget, setBudget] = useState(starterBudget);
  const [result, setResult] = useState<{ target: string; checks: WebsiteResult[] } | null>(null);
  const [running, setRunning] = useState<WebsiteCheckId[] | null>(null);
  const busy = running !== null;
  const [error, setError] = useState<string | null>(null);

  async function runChecks(target: URL, checks: WebsiteCheckId[], timingBudget: number) {
    if (busy) return;
    setRunning(checks);
    setError(null);
    try {
      const results = await runWebsiteChecks(target, checks, timingBudget);
      setResult({ target: target.href, checks: results });
    } catch (problem) {
      setError(problem instanceof Error ? problem.message : "Could not run the website checks.");
    } finally {
      setRunning(null);
    }
  }

  function run(event: React.FormEvent) {
    event.preventDefault();
    if (!authorized || !selected.length || busy) return;
    try {
      const target = parseWebsiteTarget(url);
      void runChecks(target, selected, budget);
    } catch (problem) {
      setError(problem instanceof Error ? problem.message : "Enter a complete HTTPS website URL.");
    }
  }

  const outputStatus = busy
    ? "Waiting for the page to respond…"
    : error
      ? "This run did not complete."
      : result
        ? "Checks completed."
        : "Your results will appear here after a run.";

  return (
    <div className="grid items-start gap-5 lg:grid-cols-[minmax(0,1fr)_minmax(0,0.68fr)]">
      <section aria-labelledby={`${id}-title`} className="min-w-0 rounded-2xl border border-line bg-surface p-5 sm:p-8">
        <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1">
          <h2 id={`${id}-title`} className="text-2xl font-semibold tracking-tight">Website smoke checks</h2>
          <div className="flex flex-wrap items-center gap-x-3">
            <button type="button" disabled={busy}
              onClick={() => void runChecks(new URL("/", window.location.origin), starterChecks, starterBudget)}
              className="inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-lg bg-brand-lime px-3 text-sm font-semibold transition-colors hover:bg-[#e8fa9c] disabled:cursor-not-allowed disabled:opacity-60">
              <Play size={15} aria-hidden /> Run live example
            </button>
            {result && <a href={`#${id}-output`} className="testing-guide-link lg:hidden">View results <ArrowDown size={15} aria-hidden /></a>}
          </div>
        </div>
        <p className="mt-2 max-w-lg text-sm leading-relaxed text-muted">Check a deployed page or try HTTPS and HTML checks on VibeShield itself.</p>
        <form onSubmit={(event) => void run(event)} className="mt-6">
          <label className="text-sm font-semibold" htmlFor={`${id}-url`}>Website URL</label>
          <div className="mt-2 flex items-center gap-2 rounded-xl border border-line-bright bg-background px-3 focus-within:border-accent focus-within:ring-1 focus-within:ring-accent">
            <Globe size={18} className="shrink-0 text-muted" aria-hidden />
            <input id={`${id}-url`} type="url" autoComplete="url" spellCheck={false} required maxLength={500} value={url} disabled={busy}
              onChange={(event) => { setUrl(event.target.value); setAuthorized(false); setError(null); }}
              placeholder="https://staging.yoursite.com"
              className="min-h-12 min-w-0 flex-1 bg-transparent text-base outline-none placeholder:text-muted/70 sm:text-sm"
              aria-describedby={error ? `${id}-error` : undefined} />
          </div>
          {error && <p id={`${id}-error`} role="alert" className="mt-2 text-sm text-sev-critical">{error}</p>}

          <fieldset className="mt-5 grid gap-2 sm:grid-cols-2" disabled={busy}>
            <legend className="mb-2 text-sm font-semibold">Choose checks</legend>
            {websiteChecks.map((check) => {
              const Icon = icons[check.id];
              return (
                <label key={check.id} className="testing-check-option relative grid cursor-pointer grid-cols-[auto_1fr] items-start gap-2.5 rounded-xl border border-line p-3 has-checked:border-line-bright has-checked:bg-elevated has-focus-visible:outline-2 has-focus-visible:outline-offset-2">
                  <span className="grid size-7 place-items-center rounded-lg border border-line bg-surface"><Icon size={15} aria-hidden /></span>
                  <span className="min-w-0 pr-4"><span className="block text-sm font-semibold">{check.label}</span><span className="mt-1 block text-xs leading-relaxed text-muted">{check.description}</span></span>
                  <input type="checkbox" className="absolute right-3 top-3 size-3.5 accent-accent" checked={selected.includes(check.id)}
                    onChange={(event) => setSelected((previous) => event.target.checked ? [...previous, check.id] : previous.filter((value) => value !== check.id))} />
                </label>
              );
            })}
            {selected.includes("timing") && (
              <label className="col-span-full flex flex-wrap items-center gap-2 py-2 text-sm">Response budget (ms)
                <input type="number" min={100} max={9000} step={50} required value={Number.isNaN(budget) ? "" : budget}
                  onChange={(event) => setBudget(event.target.valueAsNumber)}
                  className="w-28 rounded-lg border border-line-bright bg-background p-2" />
              </label>
            )}
          </fieldset>
          <label className="mt-3 flex min-h-11 cursor-pointer items-center gap-2 text-sm text-muted">
            <input type="checkbox" checked={authorized} disabled={busy} onChange={(event) => setAuthorized(event.target.checked)} className="shrink-0 accent-accent" />
            I own this site or have permission to run these checks.
          </label>
          <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-2">
            <Button type="submit" size="lg" disabled={!url || !authorized || !selected.length || busy} className="max-sm:w-full">
              {busy ? <><Loader2 className="size-4 animate-spin motion-reduce:animate-none" aria-hidden /> Running checks…</> : <>Run website checks <ArrowRight size={16} aria-hidden /></>}
            </Button>
            <p className="text-sm tabular-nums text-muted">{selected.length} of {websiteChecks.length} checks selected</p>
            {result && <a href={`#${id}-output`} className="testing-guide-link lg:hidden">Jump to results <ArrowDown size={15} aria-hidden /></a>}
          </div>
        </form>
        <details className="mt-6 border-t border-line pt-4 text-xs leading-relaxed text-muted">
          <summary className="min-h-11 cursor-pointer py-3 font-medium text-foreground">Set up a staging site</summary>
          <p className="mt-2">For a page on another origin, allow this VibeShield origin with <code className="wrap-anywhere">Access-Control-Allow-Origin</code>. For the header check, list those headers in <code className="wrap-anywhere">Access-Control-Expose-Headers</code>. Enter the final HTTPS URL after any redirects.</p>
        </details>
      </section>

      <section id={`${id}-output`} aria-labelledby={`${id}-results`} className="min-w-0 scroll-mt-28 overflow-hidden rounded-2xl border border-line bg-surface lg:sticky lg:top-24">
        <div className="flex items-center justify-between gap-3 bg-accent px-5 py-4 text-accent-fg sm:px-7">
          <h2 id={`${id}-results`} className="text-xl font-semibold tracking-tight">Test output</h2>
          <Activity size={19} className="text-brand-lime" aria-hidden />
        </div>
        <div className="px-5 py-5 sm:px-7 sm:py-6">
          <p role="status" className="text-sm leading-relaxed text-muted">{outputStatus}</p>
          {result ? (
            <motion.div
              key={result.target}
              initial={reduced ? false : { opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: reduced ? 0 : 0.24, ease: [0.22, 1, 0.36, 1] }}
              className="mt-4"
            >
              <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1">
                <p className="text-xs font-semibold">Last completed run</p>
                <p className="text-xs font-medium tabular-nums text-muted">{result.checks.filter((check) => check.state === "passed").length} of {result.checks.length} passed</p>
              </div>
              <p className="mt-1 wrap-anywhere font-mono text-xs text-muted">{result.target}</p>
              <ul className="mt-3 divide-y divide-line border-t border-line">
                {result.checks.map((check) => (
                  <li key={check.id} className="flex items-start justify-between gap-2 py-3">
                    <span className="min-w-0"><strong className="block text-sm">{websiteChecks.find((item) => item.id === check.id)?.label}</strong><span className="wrap-anywhere text-xs text-muted">{check.details}</span></span>
                    <span data-state={check.state} className="inline-flex shrink-0 items-center gap-1 rounded-full bg-elevated px-2 py-1 text-xs font-semibold data-[state=passed]:bg-[#e5efc8] data-[state=passed]:text-[#303e1a] data-[state=failed]:text-sev-critical data-[state=attention]:text-sev-high">
                      {check.state === "passed" && <Check size={12} aria-hidden />} {labels[check.state]}
                    </span>
                  </li>
                ))}
              </ul>
            </motion.div>
          ) : (
            <ul className="mt-4 divide-y divide-line border-t border-line">
              {websiteChecks.filter((check) => (running ?? selected).includes(check.id)).map((check) => {
                const Icon = icons[check.id];
                return <li key={check.id} className="flex items-center gap-2 py-3 text-sm"><Icon size={15} aria-hidden /><span>{check.label}</span><span className="ml-auto text-xs text-muted">{busy ? "Running" : "Selected"}</span></li>;
              })}
            </ul>
          )}
        </div>
      </section>
    </div>
  );
}
