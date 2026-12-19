import type { Metadata } from "next";
import Link from "next/link";
import { ArrowDown, FileDiff, GitFork, ShieldCheck, Workflow } from "lucide-react";
import { MarketingShell, StartScanning, StoryLink } from "@/components/site/marketing-shell";

export const metadata: Metadata = {
  title: "How it works | VibeShield AI",
  description: "Follow the VibeShield workflow from selecting a GitHub repository to checking release readiness.",
};

const steps = [
  { id: "select", icon: GitFork, title: "Select a repository", text: "Connect GitHub to choose a repository you’ve authorized, or paste a public repository URL. Start a scan to analyze a specific commit.", outcome: "A scan tied to the repository and commit you selected.", href: "/scan", action: "Open Scan" },
  { id: "review", icon: ShieldCheck, title: "Read the report", text: "Check scanner coverage, then sort through the findings by severity. Inspect the location and evidence so you can decide what needs attention first.", outcome: "A record of findings, supporting evidence, and what the scanners covered.", href: "/demo-report", action: "Read a sample report" },
  { id: "verify", icon: FileDiff, title: "Approve and verify a fix", text: "For supported findings, ask for a proposed fix and review the diff. Approve the exact patch to trigger verification. You can open a pull request after you review the rescan and have the required permissions.", outcome: "A reviewed patch with a before-and-after security scan.", href: "/product#fixes", action: "Explore fix review" },
  { id: "check", icon: Workflow, title: "Check the release", text: "Open Testing to run selected smoke checks on your deployed staging page. Use Repository CI to see the GitHub check results for the commit in your report.", outcome: "Website check results and a view of the CI evidence GitHub published.", href: "/testing", action: "Open Testing" },
];

export default function HowItWorksPage() {
  return (
    <MarketingShell route="/how-it-works">
      <section className="story-section story-hero" aria-labelledby="workflow-title">
        <div className="launch-wrap story-split story-hero-grid">
          <div>
            <h1 className="story-title" id="workflow-title">From repo to release.</h1>
            <p>Start with your code, follow the findings through review, and check what’s ready to ship. Each step gives you evidence for the next decision.</p>
            <a href="#workflow-steps" className="release-github-button">Walk through the steps <ArrowDown size={16} aria-hidden /></a>
          </div>
          <nav className="story-index" aria-label="Workflow steps">
            <ol>
              {steps.map(({ id, title }) => <li key={id}><Link href={`#${id}`}>{title} <ArrowDown size={15} aria-hidden /></Link></li>)}
            </ol>
          </nav>
        </div>
      </section>

      <section className="story-section story-tinted" id="workflow-steps" aria-labelledby="steps-title">
        <div className="launch-wrap">
          <h2 id="steps-title" className="story-heading">The workflow, step by step.</h2>
          <ol className="story-steps">
            {steps.map(({ id, icon: Icon, title, text, outcome, href, action }) => (
              <li key={id} id={id} data-story-reveal>
                <div className="story-step-main">
                  <h3>{title}</h3>
                  <p>{text}</p>
                  <StoryLink href={href}>{action}</StoryLink>
                </div>
                <div className="story-step-note">
                  <Icon size={23} strokeWidth={1.5} aria-hidden />
                  <p>{outcome}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="story-section story-dark" aria-labelledby="prep-title">
        <div className="launch-wrap story-split" data-story-reveal>
          <div><h2 className="story-heading" id="prep-title">What to have ready.</h2></div>
          <dl className="story-definitions">
            <div><dt>For scanning</dt><dd>Bring a public GitHub URL or a repository you can grant the VibeShield GitHub App access to.</dd></div>
            <div><dt>For release checks</dt><dd>Bring a deployed page whose response your browser is allowed to read. For CI results, make sure GitHub has checks for the scanned commit.</dd></div>
          </dl>
        </div>
      </section>
      <StartScanning />
    </MarketingShell>
  );
}
