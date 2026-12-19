import type { Metadata } from "next";
import { ArrowDown, KeyRound, Package, ShieldCheck } from "lucide-react";
import { ProductPreview } from "@/components/home/product-preview";
import { MarketingShell, StartScanning, StoryLink } from "@/components/site/marketing-shell";

export const metadata: Metadata = {
  title: "Product | VibeShield AI",
  description: "Explore repository scanning, AI-assisted fix review, and release checks in VibeShield AI.",
};

const coverage = [
  { icon: KeyRound, title: "Exposed secrets", text: "Gitleaks flags patterns that look like credentials in a repository. Findings redact the detected values." },
  { icon: ShieldCheck, title: "Risky code patterns", text: "Semgrep checks supported source files against security rules. Findings point to the relevant file and location when available." },
  { icon: Package, title: "Dependency vulnerabilities", text: "OSV-Scanner checks supported dependency files against published vulnerability records. The report shows what the scanner covered." },
];

export default function ProductPage() {
  return (
    <MarketingShell route="/product">
      <section className="story-section story-hero" aria-labelledby="product-title">
        <div className="launch-wrap story-split story-hero-grid">
          <div>
            <h1 id="product-title" className="story-title">From findings to fixes.</h1>
            <p>VibeShield brings repository scans, AI-assisted patch review, and release checks together. You can follow each finding from the scanned commit to the proposed change.</p>
            <div className="story-actions">
              <a href="#scan" className="release-github-button">Explore features <ArrowDown size={16} aria-hidden /></a>
              <StoryLink href="/demo-report">See a sample report</StoryLink>
            </div>
          </div>
          <div className="story-preview-frame"><ProductPreview scene="scan" /></div>
        </div>
      </section>

      <section className="story-section story-tinted" id="scan" aria-labelledby="product-scan">
        <div className="launch-wrap">
          <div className="story-section-head" data-story-reveal>
            <h2 className="story-heading" id="product-scan">What the scan looks for.</h2>
            <p>Every report points back to the commit it analyzed. Check the coverage summary before relying on the findings.</p>
          </div>
          <div className="story-card-grid" data-story-reveal>
            {coverage.map(({ icon: Icon, title, text }) => (
              <article key={title} className="story-card">
                <Icon size={26} strokeWidth={1.5} aria-hidden />
                <h3>{title}</h3>
                <p>{text}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="story-section story-dark" id="fixes" aria-labelledby="product-fixes">
        <div className="launch-wrap story-split story-centered" data-story-reveal>
          <div>
            <h2 className="story-heading" id="product-fixes">Read the diff. Make the call.</h2>
            <p>For supported findings, request a proposed fix and inspect the exact files and lines it would change. Approve the patch to verify it in an isolated rescan, then review the result before opening a pull request.</p>
            <StoryLink href="/how-it-works#verify">See how verification works</StoryLink>
          </div>
          <ProductPreview scene="fix" />
        </div>
      </section>

      <section className="story-section" id="release-checks" aria-labelledby="product-checks">
        <div className="launch-wrap story-split" data-story-reveal>
          <div>
            <h2 className="story-heading" id="product-checks">Check a release in two ways.</h2>
            <p>Run a smoke check against a deployed page, or check what GitHub CI reported for your scanned commit.</p>
            <div className="story-actions mt-3">
              <StoryLink href="/launch-tools">Explore Launch Tools</StoryLink>
              <StoryLink href="/testing">Open the Testing workspace</StoryLink>
            </div>
          </div>
          <dl className="story-definitions">
            <div><dt>Website checks</dt><dd>Choose HTTPS response, HTML content type, visible security headers, and single-request timing. Your browser must be able to read the target’s response.</dd></div>
            <div><dt>Repository CI</dt><dd>See check results published to GitHub for the scanned commit. Build, unit, browser, and load tests run through your repository’s own CI configuration.</dd></div>
          </dl>
        </div>
      </section>
      <StartScanning />
    </MarketingShell>
  );
}
