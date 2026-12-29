import type { Metadata } from "next";
import Link from "next/link";
import { ArrowDown, ArrowUpRight, KeyRound, Package, Plus, ShieldCheck } from "lucide-react";
import { ProductPreview } from "@/components/home/product-preview";
import { EditorialHero } from "@/components/site/editorial-hero";
import { MarketingShell, StartScanning, StoryLink } from "@/components/site/marketing-shell";
import "../editorial.css";

export const metadata: Metadata = {
  title: "Product | VibeShield AI",
  description: "Explore repository scanning, AI-assisted fix review, and release checks in VibeShield AI.",
};

const coverage = [
  { icon: KeyRound, title: "Exposed secrets", scanner: "Gitleaks", text: "Flags patterns that look like credentials. The report redacts the detected values and shows where the scanner found them." },
  { icon: ShieldCheck, title: "Risky code patterns", scanner: "Semgrep", text: "Checks supported source files against security rules. Review the finding and the relevant file and line when available." },
  { icon: Package, title: "Dependency vulnerabilities", scanner: "OSV-Scanner", text: "Checks supported dependency files against published vulnerability records. Review the scanner coverage and the package versions in the report." },
];

export default function ProductPage() {
  return (
    <MarketingShell route="/product">
      <EditorialHero
        title="From findings to fixes."
        description="Scan a GitHub commit, review the evidence, and decide what to fix before you release."
        image="/product-review.webp"
        actions={<>
          <a href="#scan" className="release-github-button editorial-primary">Explore the scan <ArrowDown size={16} aria-hidden /></a>
          <StoryLink href="/demo-report">See a sample report</StoryLink>
        </>}
      />

      <section className="story-section story-tinted" id="scan" aria-labelledby="product-scan">
        <div className="launch-wrap">
          <div className="editorial-section-lead" data-story-reveal>
            <h2 className="story-heading" id="product-scan">See what the scan covered.</h2>
            <p>Each report links back to the commit it analyzed. Open a scanner below to see what its findings can tell you.</p>
          </div>
          <div className="editorial-feature-grid">
            <div className="editorial-disclosures">
              {coverage.map(({ icon: Icon, title, scanner, text }, index) => (
                <details key={title} open={index === 0}>
                  <summary><Icon size={22} strokeWidth={1.65} aria-hidden /> <span>{title}</span><Plus size={18} className="editorial-plus" aria-hidden /></summary>
                  <div><strong>{scanner}</strong><p>{text}</p></div>
                </details>
              ))}
            </div>
            <div className="story-preview-frame editorial-preview" data-story-preview><ProductPreview scene="scan" /></div>
          </div>
        </div>
      </section>

      <section className="story-section editorial-fix" id="fixes" aria-labelledby="product-fixes">
        <div className="launch-wrap story-split story-centered">
          <div data-story-reveal>
            <h2 className="story-heading" id="product-fixes">Read the diff. Make the call.</h2>
            <p>For supported findings, inspect the exact files and lines a proposed fix would change. Approve the patch for an isolated rescan, then review the result before opening a pull request.</p>
            <StoryLink href="/how-it-works#verify">See how verification works</StoryLink>
          </div>
          <div data-story-preview><ProductPreview scene="fix" /></div>
        </div>
      </section>

      <section className="story-section" id="release-checks" aria-labelledby="product-checks">
        <div className="launch-wrap story-split" data-story-reveal>
          <div>
            <h2 className="story-heading" id="product-checks">Check the release from both sides.</h2>
            <p>Test what a deployed page returns, then see what GitHub CI reported for the commit you scanned.</p>
            <StoryLink href="/launch-tools">Explore Launch Tools</StoryLink>
          </div>
          <div className="editorial-destinations">
            <Link href="/testing">
              <strong>Website checks</strong>
              <span>Check HTTPS, HTML, visible security headers, or response time for a deployed page.</span>
              <span className="editorial-destination-action">Open Testing <ArrowUpRight size={15} aria-hidden /></span>
            </Link>
            <Link href="/testing?mode=ci">
              <strong>Repository CI</strong>
              <span>See the results your repository published to GitHub for the scanned commit.</span>
              <span className="editorial-destination-action">Open Repository CI <ArrowUpRight size={15} aria-hidden /></span>
            </Link>
          </div>
        </div>
      </section>
      <StartScanning />
    </MarketingShell>
  );
}
