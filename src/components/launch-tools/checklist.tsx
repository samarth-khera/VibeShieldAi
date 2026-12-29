"use client";

import { useState, useSyncExternalStore } from "react";
import { Sparkles } from "lucide-react";
import { checkLibrary, checklistFocuses, templateChecklist, type CheckId, type ChecklistResult } from "@/lib/launch-tools";
import { Button } from "@/components/ui/button";
import { field, muted, ToolForm, ToolOutput, ToolSubmit, useTool, type ToolContext } from "./shared";

type Focus = keyof typeof checklistFocuses;
type Outcome = "pass" | "fail";
type Plan = ChecklistResult & { feature: string; outcomes: Partial<Record<CheckId, Outcome>> };

const storage = "vibeshield.launch-checklist";
const storageEvent = "vibeshield-checklist-changed";

function subscribe(listener: () => void) {
  window.addEventListener(storageEvent, listener);
  window.addEventListener("storage", listener);
  return () => {
    window.removeEventListener(storageEvent, listener);
    window.removeEventListener("storage", listener);
  };
}

function deserialize(raw: string): Plan | null {
  try {
    const plan = JSON.parse(raw) as Plan | null;
    if (!plan || typeof plan.feature !== "string" || !Array.isArray(plan.checks) || !plan.outcomes ||
        !plan.checks.every((id) => Object.hasOwn(checkLibrary, id))) return null;
    return plan;
  } catch {
    return null;
  }
}

export function ChecklistTool({ reportId, canRun }: ToolContext) {
  const [feature, setFeature] = useState("");
  const [focus, setFocus] = useState<Focus>("save");
  const [sessionPlan, setSessionPlan] = useState<Plan | null>(null);
  const [storageError, setStorageError] = useState(false);
  const request = useTool<ChecklistResult>(reportId);
  const key = `${storage}:${reportId || "standalone"}`;
  const raw = useSyncExternalStore(subscribe, () => {
    try { return window.localStorage.getItem(key) ?? ""; } catch { return ""; }
  }, () => "");
  const plan = storageError ? sessionPlan : deserialize(raw);

  function save(next: Plan) {
    try {
      window.localStorage.setItem(key, JSON.stringify(next));
      window.dispatchEvent(new Event(storageEvent));
      setStorageError(false);
    } catch {
      setSessionPlan(next);
      setStorageError(true);
    }
  }

  async function create(useAi: boolean) {
    const name = feature.trim();
    if (name.length < 2 || request.busy || (useAi && !canRun)) return;
    const generated = useAi ? await request.run({ mode: "checklist", feature: name, focus }) : templateChecklist(focus);
    if (generated) save({ ...generated, feature: name, outcomes: {} });
  }

  function download(current: Plan) {
    const content = [
      `Test checklist for ${current.feature}`, "",
      ...current.checks.map((id) => {
        const outcome = current.outcomes[id];
        return `- [${outcome === "pass" ? "x" : " "}] ${checkLibrary[id][0]} — ${outcome === "pass" ? "Passed" : outcome === "fail" ? "Failed" : "Not run"}\n  ${checkLibrary[id][1]}`;
      }),
    ].join("\n");
    const url = URL.createObjectURL(new Blob([content], { type: "text/markdown;charset=utf-8" }));
    const link = document.createElement("a");
    link.href = url;
    link.download = "vibeshield-test-checklist.md";
    link.click();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  return (
    <>
      <ToolForm id="checklist-title" title="Tell Me What to Test" description="Describe a feature and get a short, runnable checklist. Mark the results as you try each check." onSubmit={(event) => { event.preventDefault(); void create(canRun); }}>
        <label className="text-sm font-semibold">Feature to test
          <input className={field} required minLength={2} maxLength={200} placeholder="e.g. Saving profile changes" value={feature} onChange={(event) => setFeature(event.target.value)} />
        </label>
        <label className="text-sm font-semibold">Type of feature
          <select className={field} value={focus} onChange={(event) => setFocus(event.target.value as Focus)}>
            {Object.entries(checklistFocuses).map(([value, item]) => <option key={value} value={value}>{item.label}</option>)}
          </select>
        </label>
        <p className={muted}>{canRun ? "AI uses the feature description to select and order checks." : "Open a completed scan you started to unlock AI. You can create a checklist from a template now."}</p>
        {request.error && <p role="alert" className="text-sm text-sev-critical">{request.error}</p>}
        <div className="flex flex-wrap items-center gap-2">
          <ToolSubmit label={canRun ? "Generate AI checklist" : "Create checklist"} busy={request.busy} disabled={feature.trim().length < 2} />
          {canRun && <Button type="button" variant="secondary" size="lg" disabled={feature.trim().length < 2 || request.busy} onClick={() => void create(false)}>Use template</Button>}
        </div>
      </ToolForm>
      <ToolOutput title="Your test checklist" empty="Create a checklist to see the actions to try and mark their results." busy={request.busy}>
        {plan && <>
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <p className="wrap-anywhere text-lg font-semibold">{plan.feature}</p>
            <span className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold ${plan.source === "ai" ? "bg-brand-lime text-foreground" : "bg-elevated"}`}>
              {plan.source === "ai" && <Sparkles size={13} aria-hidden />}
              {plan.source === "ai" ? "AI-tailored" : "Template"}
            </span>
          </div>
          {plan.note && <p role="status" className={`mt-2 ${muted}`}>{plan.note}</p>}
          <p className={`mt-2 ${muted}`}>{plan.checks.filter((id) => plan.outcomes[id]).length} of {plan.checks.length} checks marked</p>
          <ol className="mt-3 divide-y divide-line border-t border-line">
            {plan.checks.map((id) => (
              <li key={id} className="grid gap-3 py-3 sm:grid-cols-[minmax(0,1fr)_auto]">
                <div><strong className="text-sm">{checkLibrary[id][0]}</strong><p className={muted}>{checkLibrary[id][1]}</p></div>
                <select aria-label={`Result for ${checkLibrary[id][0]}`}
                  className="h-10 rounded-lg border border-line-bright bg-background px-2 text-sm"
                  value={plan.outcomes[id] ?? ""}
                  onChange={(event) => {
                    const outcome = event.target.value;
                    const outcomes = { ...plan.outcomes };
                    if (outcome === "pass" || outcome === "fail") outcomes[id] = outcome;
                    else delete outcomes[id];
                    save({ ...plan, outcomes });
                  }}>
                  <option value="">Not run</option><option value="pass">Passed</option><option value="fail">Failed</option>
                </select>
              </li>
            ))}
          </ol>
          <div className="mt-3 flex flex-wrap items-center gap-3">
            <Button variant="secondary" type="button" onClick={() => download(plan)}>Download checklist</Button>
            <span className="text-xs text-muted">{storageError ? "Saved for this session" : "Saved in this browser"}</span>
          </div>
        </>}
      </ToolOutput>
    </>
  );
}
