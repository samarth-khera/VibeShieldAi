"use client";

import { useId, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { ArrowRight, Globe, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { parseWebsiteTarget, runWebsiteChecks, websiteChecks, type WebsiteCheckId, type WebsiteResult } from "@/lib/website-checks";

const resultLabels = { passed: "Passed", failed: "Failed", attention: "Review" } as const;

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
    <section aria-labelledby={`${id}-title`} className="min-w-0 rounded-3xl border border-line bg-surface p-5 sm:p-7">
      <h2 id={`${id}-title`} className="flex items-center gap-2 text-2xl font-semibold tracking-tight"><Globe className="size-5" aria-hidden /> Website smoke checks</h2>
      <p className="mt-2 text-sm leading-relaxed text-muted">Choose what to check on a deployed page. VibeShield makes one browser request and shows the result here.</p>
      <form onSubmit={(event) => void run(event)} className="mt-5 space-y-5">
        <div>
          <label className="text-sm font-medium" htmlFor={`${id}-url`}>Website URL</label>
          <input
            id={`${id}-url`} type="url" required maxLength={500} value={url}
            onChange={(event) => { setUrl(event.target.value); setAuthorized(false); }}
            placeholder="https://staging.yoursite.com"
            className="mt-2 w-full rounded-xl border border-line-bright bg-background px-3 py-2.5 text-sm"
          />
        </div>
        <fieldset className="space-y-2">
          <legend className="mb-2 text-sm font-semibold">Choose checks</legend>
          {websiteChecks.map((check) => (
            <label key={check.id} className="flex cursor-pointer items-start gap-3 rounded-xl border border-line px-3 py-2.5 has-checked:bg-elevated">
              <input type="checkbox" className="mt-1 accent-accent" checked={selected.includes(check.id)}
                onChange={(event) => setSelected((previous) => event.target.checked ? [...previous, check.id] : previous.filter((value) => value !== check.id))} />
              <span><span className="block text-sm font-semibold">{check.label}</span><span className="block text-xs leading-relaxed text-muted">{check.description}</span></span>
            </label>
          ))}
          {selected.includes("timing") && (
            <label className="flex flex-wrap items-center gap-2 py-2 text-sm">Response budget (ms)
              <input type="number" min={100} max={9000} step={50} required value={Number.isNaN(budget) ? "" : budget}
                onChange={(event) => setBudget(event.target.valueAsNumber)}
                className="w-28 rounded-lg border border-line-bright bg-background p-2" />
            </label>
          )}
        </fieldset>
        <label className="flex cursor-pointer items-start gap-2 text-sm text-muted">
          <input type="checkbox" checked={authorized} onChange={(event) => setAuthorized(event.target.checked)} className="mt-1 accent-accent" />
          I own this site or have permission to run these checks.
        </label>
        <Button type="submit" disabled={!url || !authorized || !selected.length || busy}>
          {busy ? <><Loader2 className="size-4 animate-spin" aria-hidden /> Running checks…</> : <>Run website checks <ArrowRight size={16} aria-hidden /></>}
        </Button>
      </form>
      {error && <p role="alert" className="mt-4 text-sm text-sev-critical">{error}</p>}
      <AnimatePresence>
        {result && (
          <motion.div
            initial={reduced ? false : { opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={reduced ? undefined : { opacity: 0 }}
            transition={{ duration: reduced ? 0 : 0.26 }}
            className="mt-5 rounded-2xl bg-accent p-4 text-accent-fg" aria-live="polite"
          >
            <p className="wrap-anywhere font-mono text-xs text-accent-fg/80">{result.target}</p>
            <ul className="mt-2 divide-y divide-accent-fg/20">
              {result.checks.map((check) => (
                <li key={check.id} className="flex items-start justify-between gap-2 py-2.5">
                  <span><strong className="block text-sm">{websiteChecks.find((item) => item.id === check.id)?.label}</strong><span className="text-xs text-accent-fg/85">{check.details}</span></span>
                  <span className="rounded-full border border-accent-fg/30 px-2 py-1 text-xs font-semibold">{resultLabels[check.state]}</span>
                </li>
              ))}
            </ul>
          </motion.div>
        )}
      </AnimatePresence>
      <details className="mt-5 border-t border-line pt-4 text-xs leading-relaxed text-muted">
        <summary className="cursor-pointer font-medium text-foreground">Set up a staging site</summary>
        <p className="mt-2">Allow the VibeShield origin in your staging site’s CORS settings. Allow GET and the <code>X-VibeShield-Test</code> request header. Expose the three security response headers if you want VibeShield to read them. Use the final URL after any redirects.</p>
      </details>
    </section>
  );
}
