"use client";

import { useState } from "react";
import { ArrowUpRight } from "lucide-react";
import type { DebugResult, DeployResult, FeatureResult, FeatureSignal } from "@/lib/launch-tools";
import { CommitLink, field, muted, ToolForm, ToolOutput, ToolSubmit, useTool, type ToolContext } from "./shared";

const evidenceLabels: Record<FeatureSignal, string> = {
  label: "Feature reference",
  backend: "Possible backend call",
  "browser-storage": "Browser storage",
  success: "Success feedback",
  "mock-data": "Possible demo data",
  "empty-handler": "Empty handler",
};

function featureTakeaway(evidence: FeatureResult["evidence"]) {
  const signals = new Set(evidence.map(({ signal }) => signal));
  if (signals.has("empty-handler")) return "The reviewed code contains an empty click or submit handler. Open the linked line to see which control uses it.";
  if (signals.has("mock-data")) return "The reviewed code references possible demo data. Try a distinctive test record and see whether the screen displays it.";
  if (signals.has("browser-storage")) return "The reviewed code writes to browser storage. Using a different browser can help you check whether the change also gets saved to your account.";
  if (signals.has("backend")) return "A possible backend call appears in the reviewed code. Confirm the expected result with test data.";
  return "There are references to this feature. The reviewed lines do not establish what happens after the action.";
}

export function FeatureTool({ reportId, canRun }: ToolContext) {
  const [feature, setFeature] = useState("");
  const [path, setPath] = useState("");
  const { result, error, busy, run } = useTool<FeatureResult>(reportId);

  return (
    <>
      <ToolForm id="feature-title" title="Check a Feature" description="Look for evidence of what a form, page, or button does in the scanned commit." onSubmit={(event) => {
        event.preventDefault();
        if (canRun) void run({ mode: "feature", feature: feature.trim(), path: path.trim() || undefined });
      }}>
        <label className="text-sm font-semibold">Feature name
          <input className={field} required minLength={2} maxLength={200} placeholder="e.g. Save Profile" value={feature} onChange={(event) => setFeature(event.target.value)} />
        </label>
        <label className="text-sm font-semibold">Source file <span className="font-normal text-muted">(optional)</span>
          <input className={field} maxLength={220} placeholder="e.g. src/components/ProfileForm.tsx" value={path} onChange={(event) => setPath(event.target.value)} />
        </label>
        <ToolSubmit label="Check source" busy={busy} disabled={!canRun || feature.trim().length < 2} />
      </ToolForm>
      <ToolOutput title="Source evidence" empty="Check a feature to see matching files and lines here." busy={busy} error={error}>
        {result && <>
          <p className={muted}>{result.filesRead} source {result.filesRead === 1 ? "file" : "files"} reviewed at <CommitLink {...result} />. This is a source review. Confirm behavior in your deployed app.</p>
          {result.evidence.length > 0 && <p className="mt-3 rounded-xl border border-line bg-elevated p-3 text-sm leading-relaxed">{featureTakeaway(result.evidence)}</p>}
          {result.partial && <p className={`mt-2 ${muted}`}>This was a limited search. Add the source file path to focus on the relevant component.</p>}
          {!result.evidence.length && <p className="mt-4 text-sm font-semibold">No matching code was found in the files read.</p>}
          <ul className="mt-3 divide-y divide-line">
            {result.evidence.map((item) => (
              <li key={`${item.path}:${item.line}:${item.signal}`} className="py-3">
                <p className="text-sm font-semibold">{evidenceLabels[item.signal]}</p>
                <a className="mt-1 inline-flex min-h-9 max-w-full items-baseline gap-1 wrap-anywhere font-mono text-xs underline underline-offset-4" target="_blank" rel="noreferrer"
                  href={`https://github.com/${result.repository.split("/").map(encodeURIComponent).join("/")}/blob/${result.sha}/${item.path.split("/").map(encodeURIComponent).join("/")}#L${item.line}`}>
                  {item.path}:{item.line}<ArrowUpRight size={12} className="shrink-0" aria-hidden />
                </a>
                <code className="block rounded-lg bg-elevated p-2 wrap-anywhere text-xs">{item.text}</code>
              </li>
            ))}
          </ul>
        </>}
      </ToolOutput>
    </>
  );
}

export function DebugTool({ reportId, canRun }: ToolContext) {
  const [errorText, setErrorText] = useState("");
  const [priorText, setPriorText] = useState("");
  const { result, error, busy, run } = useTool<DebugResult>(reportId);

  return (
    <>
      <ToolForm id="debug-title" title="Help Me Debug" description="Match the first error to a next step and review recent commits and CI from your report." onSubmit={(event) => {
        event.preventDefault();
        if (canRun) void run({ mode: "debug", error: errorText.trim(), previous: priorText.trim() || undefined });
      }}>
        <label className="text-sm font-semibold">Current error
          <textarea className={field} required minLength={3} maxLength={1600} rows={4} placeholder="Paste the first error and its relevant context. Remove credentials." value={errorText} onChange={(event) => setErrorText(event.target.value)} />
        </label>
        <label className="text-sm font-semibold">Previous error <span className="font-normal text-muted">(optional)</span>
          <textarea className={field} maxLength={1600} rows={2} placeholder="Paste the previous attempt’s first error to compare." value={priorText} onChange={(event) => setPriorText(event.target.value)} />
        </label>
        <ToolSubmit label="Find the next step" busy={busy} disabled={!canRun || errorText.trim().length < 3} />
      </ToolForm>
      <ToolOutput title="Debugging notes" empty="Add an error to get a debugging step and related GitHub context." busy={busy} error={error}>
        {result && <>
          <p className="text-lg font-semibold">{result.category}</p>
          <p className={`mt-2 ${muted}`}>{result.nextStep}</p>
          {result.repeated && <p className="mt-3 rounded-lg border border-line bg-elevated p-3 text-sm">Both attempts show the same first error.</p>}
          <h4 className="mt-5 text-sm font-semibold">Failed CI checks at <CommitLink {...result} /></h4>
          {result.failedChecks?.length ? <ul className="mt-2 list-inside list-disc text-sm">{result.failedChecks.map((name, index) => <li key={`${name}:${index}`} className="wrap-anywhere">{name}</li>)}</ul>
            : <p className={`mt-1 ${muted}`}>{result.failedChecks === null ? "GitHub checks were unavailable." : "GitHub listed no failed checks."}</p>}
          <h4 className="mt-5 text-sm font-semibold">Recent commits leading to this scan</h4>
          {result.commits?.length ? <ul className="mt-2 divide-y divide-line">
            {result.commits.map(({ sha, message }) => <li key={sha} className="flex flex-wrap items-baseline gap-2 py-2 text-sm"><CommitLink repository={result.repository} sha={sha} /><span className="wrap-anywhere">{message}</span></li>)}
          </ul> : <p className={`mt-1 ${muted}`}>Recent commits were unavailable.</p>}
        </>}
      </ToolOutput>
    </>
  );
}

export function DeployTool({ reportId, canRun }: ToolContext) {
  const [environment, setEnvironment] = useState("Production");
  const [observed, setObserved] = useState("");
  const [target, setTarget] = useState("");
  const { result, error, busy, run } = useTool<DeployResult>(reportId);
  const head = observed.trim();
  const valid = !head || /^[a-f\d]{40}$/i.test(head);

  return (
    <>
      <ToolForm id="deploy-title" title="Check My Deploy" description="Compare the latest GitHub commit with the deployment evidence available for an environment." onSubmit={(event) => {
        event.preventDefault();
        if (!canRun || !valid || !environment.trim()) return;
        setTarget(environment.trim());
        void run({ mode: "deploy", environment: environment.trim(), observedSha: head || undefined });
      }}>
        <label className="text-sm font-semibold">GitHub environment
          <input className={field} maxLength={70} required value={environment} onChange={(event) => setEnvironment(event.target.value)} placeholder="Production" />
        </label>
        <label className="text-sm font-semibold">Commit from your hosting dashboard <span className="font-normal text-muted">(optional)</span>
          <input className={field} aria-invalid={!valid || undefined} maxLength={40} value={observed} onChange={(event) => setObserved(event.target.value)} placeholder="Full 40-character commit SHA" />
          <span className={`mt-1 block ${muted}`}>{valid ? "Use this when your hosting provider does not publish deployments to GitHub." : "Enter a full 40-character Git commit SHA."}</span>
        </label>
        <ToolSubmit label="Compare commits" busy={busy} disabled={!canRun || !valid || !environment.trim()} />
      </ToolForm>
      <ToolOutput title="Deployment comparison" empty="Select an environment and compare its deployment with the repository." busy={busy} error={error}>
        {result && <>
          <p className="text-lg font-semibold">{result.inSync === null ? "Deployment commit unavailable" : result.inSync ? "Commits match" : "Commits differ"}</p>
          <p className={`mt-2 ${muted}`}>{result.evidence === "reported" ? "Compared with the commit you supplied." :
            `Compared with successful deployments reported to GitHub for ${target}. GitHub records may not reflect what is currently live.`}</p>
          {result.note && <p className={`mt-2 ${muted}`}>{result.note}</p>}
          <dl className="mt-4 divide-y divide-line border-t border-line text-sm [&>div]:flex [&>div]:flex-wrap [&>div]:items-baseline [&>div]:justify-between [&>div]:gap-2 [&>div]:py-2.5">
            <div><dt>Latest on <code className="wrap-anywhere">{result.branch}</code></dt><dd><CommitLink repository={result.repository} sha={result.headSha} /></dd></div>
            <div><dt>Scanned commit</dt><dd><CommitLink repository={result.repository} sha={result.scannedSha} /></dd></div>
            {result.evidence === "reported" && result.observedSha && <div><dt>Commit you provided</dt><dd><CommitLink repository={result.repository} sha={result.observedSha} /></dd></div>}
            {result.evidence !== "reported" && <>
              <div><dt>Latest recorded attempt</dt><dd>{result.attempt ? <>{result.attempt.state} · <CommitLink repository={result.repository} sha={result.attempt.sha} /></> : "Unavailable"}</dd></div>
              <div><dt>Latest reported success</dt><dd>{result.successful ? <CommitLink repository={result.repository} sha={result.successful.sha} /> : "Unavailable"}</dd></div>
            </>}
          </dl>
        </>}
      </ToolOutput>
    </>
  );
}
