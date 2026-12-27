import { Brackets, Check, CircleAlert, ClipboardCheck, FileDiff, GitBranch, GitPullRequest, Globe, KeyRound, ListChecks, Package, RotateCcw, ShieldCheck } from "lucide-react";

export type PreviewScene = "scan" | "fix" | "test" | "plan";

const previewTitles = { scan: "Repository scan", fix: "Fix review", test: "Release checks", plan: "Test checklist" } as const;

function ScanPreview() {
  return (
    <>
      <div className="preview-main-heading">
        <div><p>Security report</p><p className="preview-title">Scan complete.</p></div>
        <span className="preview-tag"><CircleAlert size={13} aria-hidden /> 2 findings</span>
      </div>
      <ul className="preview-rows">
        <li><Package aria-hidden /><span>Dependencies</span><strong>1 finding</strong></li>
        <li><KeyRound aria-hidden /><span>Secrets</span><strong>1 finding</strong></li>
        <li><ShieldCheck aria-hidden /><span>Code patterns</span><strong>Passed</strong></li>
      </ul>
    </>
  );
}

function FixPreview() {
  return (
    <>
      <div className="preview-main-heading">
        <div><p>Dependency finding</p><p className="preview-title">Review the diff.</p></div>
        <span className="preview-tag preview-tag-success"><Check size={13} aria-hidden /> Verified</span>
      </div>
      <div className="preview-diff-file"><FileDiff size={15} aria-hidden /> package.json</div>
      <div className="preview-diff" aria-label="Example dependency patch">
        <code className="preview-remove">− &quot;shared-library&quot;: &quot;1.2.0&quot;</code>
        <code className="preview-add">+ &quot;shared-library&quot;: &quot;1.2.1&quot;</code>
      </div>
      <div className="preview-bottom-proof">
        <span><small>Before</small> Finding reported</span>
        <span><small>After</small> Finding cleared</span>
      </div>
    </>
  );
}

function TestPreview() {
  return (
    <>
      <div className="preview-main-heading">
        <div><p>Staging website</p><p className="preview-title">Release checks.</p></div>
        <span className="preview-tag preview-tag-success"><Check size={13} aria-hidden /> 3 passed</span>
      </div>
      <ul className="preview-rows">
        <li><Globe aria-hidden /><span>HTTPS response</span><strong>200 OK</strong></li>
        <li><Brackets aria-hidden /><span>HTML response</span><strong>Passed</strong></li>
        <li><GitPullRequest aria-hidden /><span>Unit tests</span><strong>Passed</strong></li>
      </ul>
    </>
  );
}

function PlanPreview() {
  return (
    <>
      <div className="preview-main-heading">
        <div><p>AI-tailored checklist</p><p className="preview-title">Save profile changes</p></div>
        <span className="preview-tag preview-tag-success"><ClipboardCheck size={13} aria-hidden /> 3 checks</span>
      </div>
      <ul className="preview-rows">
        <li><Check aria-hidden /><span>Save valid profile details</span><strong>Passed</strong></li>
        <li><RotateCcw aria-hidden /><span>Confirm changes after refresh</span><strong>Not run</strong></li>
        <li><ListChecks aria-hidden /><span>Verify duplicate submissions</span><strong>Not run</strong></li>
      </ul>
    </>
  );
}

export function ProductPreview({ scene }: { scene: PreviewScene }) {
  return (
    <div className="product-preview" role="group" aria-label={`Example ${previewTitles[scene].toLowerCase()}`}>
      <div className="preview-toolbar">
        <span><GitBranch size={14} aria-hidden /> demo / storefront</span>
        <span className="preview-example">Example</span>
      </div>
      <div className="preview-body">
        {scene === "scan" ? <ScanPreview /> : scene === "fix" ? <FixPreview /> : scene === "plan" ? <PlanPreview /> : <TestPreview />}
      </div>
    </div>
  );
}
