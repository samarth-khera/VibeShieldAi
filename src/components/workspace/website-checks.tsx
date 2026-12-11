"use client";

import { useId, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { Activity, ArrowRight, Brackets, Check, Globe, Loader2, ShieldCheck, Timer } from "lucide-react";
import { Button } from "@/components/ui/button";
import { parseWebsiteTarget, runWebsiteChecks, websiteChecks, type WebsiteCheckId, type WebsiteResult } from "@/lib/website-checks";

const labels = { passed: "Passed", failed: "Failed", attention: "Review" } as const;
const icons = { availability: Globe, html: Brackets, headers: ShieldCheck, timing: Timer };

export function WebsiteChecks() {
  const id = useId();
  const reduced = useReducedMotion();
  const [url, setUrl] = useState("");
  const [authorized, setAuthorized] = useState(false);
  const [selected, setSelected] = useState<WebsiteCheckId[]>(["availability", "html"]);
  const [budget, setBudget] = useState(1500);
  const [result, setResult] = useState<{ target: string; checks: WebsiteResult[] } | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function run(event: React.FormEvent) {
    event.preventDefault();
    if (!authorized || !selected.length || busy) return;
    setBusy(true);
    setResult(null);
    setError(null);
    try {
      const target = parseWebsiteTarget(url);
      const checks = await runWebsiteChecks(target, selected, budget);
      setResult({ target: target.href, checks });
    } catch (problem) {
      setError(problem instanceof Error ? problem.message : "Could not run the website checks.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="grid items-start gap-5 lg:grid-cols-[minmax(0,1fr)_minmax(0,0.68fr)]">
      <section aria-labelledby={`${id}-title`} className="min-w-0 rounded-2xl border border-line bg-surface p-5 sm:p-8">
        <h2 id={`${id}-title`} className="text-2xl font-semibold tracking-tight">Website smoke checks</h2>
        <p className="mt-2 max-w-lg text-sm leading-relaxed text-muted">Choose checks for one deployed page. VibeShield reads the response in your browser.</p>
        <form onSubmit={(event) => void run(event)} className="mt-6">
          <label className="text-sm font-semibold" htmlFor={`${id}-url`}>Website URL</label>
          <div className="mt-2 flex items-center gap-2 rounded-xl border border-line-bright bg-background px-3 focus-within:border-accent">
            <Globe size={18} className="shrink-0 text-muted" aria-hidden />
            <input id={`${id}-url`} type="url" required maxLength={500} value={url} disabled={busy}
              onChange={(event) => { setUrl(event.target.value); setAuthorized(false); }}
              placeholder="https://staging.yoursite.com"
              className="min-h-12 min-w-0 flex-1 bg-transparent text-base outline-none placeholder:text-muted/70 sm:text-sm"
              aria-describedby={error ? `${id}-error` : undefined} />
          </div>
          {error && <p id={`${id}-error`} role="alert" className="mt-2 text-sm text-sev-critical">{error}</p>}

          <fieldset className="mt-6 grid gap-2 sm:grid-cols-2" disabled={busy}>
            <legend className="mb-2 text-sm font-semibold">Choose checks</legend>
            {websiteChecks.map((check) => {
              const Icon = icons[check.id];
              return (
                <label key={check.id} className="relative grid cursor-pointer grid-cols-[auto_1fr] items-start gap-2.5 rounded-xl border border-line p-3 transition-colors has-checked:border-line-bright has-checked:bg-elevated has-focus-visible:outline-2 has-focus-visible:outline-offset-2">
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
          <label className="mt-5 flex min-h-11 cursor-pointer items-center gap-2 text-sm text-muted">
            <input type="checkbox" checked={authorized} disabled={busy} onChange={(event) => setAuthorized(event.target.checked)} className="shrink-0 accent-accent" />
            I own this site or have permission to run these checks.
          </label>
          <Button type="submit" size="lg" disabled={!url || !authorized || !selected.length || busy} className="mt-3 max-sm:w-full">
            {busy ? <><Loader2 className="size-4 animate-spin" aria-hidden /> Running checks…</> : <>Run website checks <ArrowRight size={16} aria-hidden /></>}
          </Button>
        </form>
        <details className="mt-6 border-t border-line pt-4 text-xs leading-relaxed text-muted">
          <summary className="cursor-pointer py-1 font-medium text-foreground">Set up a staging site</summary>
          <p className="mt-2">Allow the VibeShield origin in your staging site’s CORS settings. Allow GET and the <code>X-VibeShield-Test</code> request header. Expose the security response headers for the header check. Use the final URL after any redirects.</p>
        </details>
      </section>

      <section aria-labelledby={`${id}-results`} className="min-w-0 rounded-2xl bg-accent p-5 text-accent-fg sm:p-8" aria-busy={busy}>
        <div className="flex flex-wrap items-start justify-between gap-3">
          <h2 id={`${id}-results`} className="text-2xl font-semibold tracking-tight">Test output</h2>
          <Activity size={19} className="mt-1 text-accent-fg/85" aria-hidden />
        </div>
        <AnimatePresence mode="wait" initial={false}>
          {result ? (
            <motion.div key="result" initial={reduced ? false : { opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }} transition={{ duration: reduced ? 0 : 0.2 }} className="mt-3" aria-live="polite">
              <p className="wrap-anywhere font-mono text-xs text-accent-fg/82">{result.target}</p>
              <ul className="mt-5 divide-y divide-accent-fg/20 border-t border-accent-fg/20">
                {result.checks.map((check) => (
                  <li key={check.id} className="flex items-start justify-between gap-2 py-3">
                    <span className="min-w-0"><strong className="block text-sm">{websiteChecks.find((item) => item.id === check.id)?.label}</strong><span className="wrap-anywhere text-xs text-accent-fg/85">{check.details}</span></span>
                    <span className="inline-flex shrink-0 items-center gap-1 rounded-full border border-accent-fg/30 px-2 py-1 text-xs font-semibold">
                      {check.state === "passed" && <Check size={12} aria-hidden />} {labels[check.state]}
                    </span>
                  </li>
                ))}
              </ul>
            </motion.div>
          ) : (
            <motion.div key="waiting" initial={false} exit={{ opacity: 0 }} transition={{ duration: reduced ? 0 : 0.15 }} className="mt-3">
              <p role="status" className="text-sm leading-relaxed text-accent-fg/84">
                {busy ? "Waiting for the page to respond…" : error ? "The browser could not complete this run." : "Your results will appear here after a run."}
              </p>
              <ul className="mt-5 divide-y divide-accent-fg/20 border-t border-accent-fg/20">
                {websiteChecks.filter((check) => selected.includes(check.id)).map((check) => {
                  const Icon = icons[check.id];
                  return <li key={check.id} className="flex items-center gap-2 py-3 text-sm"><Icon size={15} aria-hidden /><span>{check.label}</span><span className="ml-auto text-xs text-accent-fg/80">{busy ? "Running" : "Selected"}</span></li>;
                })}
              </ul>
            </motion.div>
          )}
        </AnimatePresence>
      </section>
    </div>
  );
}
