import type { Metadata } from "next";
import { ArrowDown, ArrowRight, FileDiff, GitFork, ShieldCheck, Workflow } from "lucide-react";
import { EditorialHero } from "@/components/site/editorial-hero";
import { MarketingShell, StartScanning, StoryLink } from "@/components/site/marketing-shell";
import "../editorial.css";

export const metadata: Metadata = {
  title: "How it works | VibeShield AI",
  description: "Follow the VibeShield workflow from selecting a GitHub repository to checking release readiness.",
};

const steps = [
  { id: "select", icon: GitFork, title: "Select a repository", text: "Connect GitHub to choose a repository you’ve authorized, or paste a public repository URL. Start a scan to analyze a specific commit.", outcome: "The report identifies the repository and commit that were scanned.", href: "/scan", action: "Open Scan" },
  { id: "review", icon: ShieldCheck, title: "Read the report", text: "Check scanner coverage and sort findings by severity. Inspect the file and evidence to decide what needs attention first.", outcome: "Each finding records its severity, evidence, and source when available.", href: "/demo-report", action: "Read a sample report" },
  { id: "verify", icon: FileDiff, title: "Approve and verify a fix", text: "For supported findings, request a patch and review the diff. Approve the exact changes for verification before deciding whether to open a pull request.", outcome: "Review the patch alongside the results of the before-and-after scans.", href: "/product#fixes", action: "Explore fix review" },
  { id: "check", icon: Workflow, title: "Check the release", text: "Run your chosen smoke checks on a deployed staging page. Open Repository CI to see what GitHub reported for the commit in your scan.", outcome: "Compare the page response with the CI results GitHub published.", href: "/testing", action: "Open Testing" },
];

export default function HowItWorksPage() {
  return (
    <MarketingShell route="/how-it-works">
      <EditorialHero
        title="From repo to release."
        description="Follow one commit from the first scan to the final checks. At every step, see the evidence that informs your next decision."
        image="/workflow-review.webp"
        actions={<>
          <a href="#workflow-steps" className="release-github-button editorial-primary">Walk through the steps <ArrowDown size={16} aria-hidden /></a>
          <StoryLink href="/scan">Start a scan</StoryLink>
        </>}
      />

      <section className="story-section story-tinted" id="workflow-steps" aria-labelledby="steps-title">
        <div className="launch-wrap" data-story-ledger>
          <h2 id="steps-title" className="story-heading" data-story-reveal>Four steps to a reviewed release.</h2>
          <div className="workflow-grid">
            <nav className="workflow-nav" aria-label="Workflow steps">
              <ol>
                {steps.map(({ id, title }, index) => (
                  <li key={id}><a href={`#${id}`} aria-current={index === 0 ? "location" : undefined}><span>{index + 1}</span>{title}<ArrowRight size={15} aria-hidden /></a></li>
                ))}
              </ol>
            </nav>
            <div className="workflow-steps">
              <span className="workflow-rail" aria-hidden="true"><span data-story-ledger-fill /></span>
              <ol>
                {steps.map(({ id, icon: Icon, title, text, outcome, href, action }) => (
                  <li key={id} id={id} className="workflow-entry" data-story-step>
                    <span className="workflow-marker" aria-hidden="true"><Icon size={19} strokeWidth={1.65} /></span>
                    <div data-story-reveal>
                      <h3>{title}</h3>
                      <p>{text}</p>
                      <div className="workflow-outcome"><strong>What you get</strong><p>{outcome}</p></div>
                      <StoryLink href={href}>{action}</StoryLink>
                    </div>
                  </li>
                ))}
              </ol>
            </div>
          </div>
        </div>
      </section>

      <section className="story-section editorial-fix" aria-labelledby="prep-title">
        <div className="launch-wrap story-split" data-story-reveal>
          <div><h2 className="story-heading" id="prep-title">What to have ready.</h2></div>
          <dl className="story-definitions">
            <div><dt>For scanning</dt><dd>Bring a public GitHub URL or a repository you can grant the VibeShield GitHub App access to.</dd></div>
            <div><dt>For release checks</dt><dd>Bring a deployed page whose response your browser can read. For Repository CI, use a VibeShield report whose commit has checks on GitHub.</dd></div>
          </dl>
        </div>
      </section>
      <StartScanning />
    </MarketingShell>
  );
}
