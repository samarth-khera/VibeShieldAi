import type { Metadata } from "next";
import Image from "next/image";
import { ArrowUpRight } from "lucide-react";
import { REPO_URL } from "@/components/site/footer";
import { MarketingShell, StartScanning, StoryLink } from "@/components/site/marketing-shell";

export const metadata: Metadata = {
  title: "About | VibeShield AI",
  description: "Learn why VibeShield AI brings security evidence, developer approval, and release checks together.",
};

export default function AboutPage() {
  return (
    <MarketingShell route="/about">
      <section className="story-section story-hero" aria-labelledby="about-title">
        <div className="launch-wrap story-split story-hero-grid">
          <div>
            <h1 className="story-title" id="about-title">Built for developers who ship.</h1>
            <p>VibeShield AI helps developers understand a finding, decide on a fix, and check the release from one workflow.</p>
            <StoryLink href="/product">Explore the product</StoryLink>
          </div>
          <figure className="story-art">
            <Image src="/release-review.webp" alt="" fill sizes="(max-width: 760px) 92vw, 48vw" preload data-story-image />
          </figure>
        </div>
      </section>

      <section className="story-section story-tinted" aria-labelledby="mission-title">
        <div className="launch-wrap story-split" data-story-reveal>
          <div><h2 id="mission-title" className="story-heading">Why VibeShield exists.</h2></div>
          <div className="story-prose">
            <p>When a finding arrives just before deployment, it can be hard to tell whether it applies to the release you’re about to ship. You need to know which commit was scanned, what the finder saw, and whether the proposed change addresses it.</p>
            <p>VibeShield organizes that evidence around the repository and commit. Developers can review a finding, compare the proposed diff with the rescan, and check what GitHub CI reported before deciding what to ship.</p>
            <StoryLink href="/how-it-works">Follow the full workflow</StoryLink>
          </div>
        </div>
      </section>

      <section className="story-section story-dark" aria-labelledby="control-about-title">
        <div className="launch-wrap story-split" data-story-reveal>
          <div>
            <h2 id="control-about-title" className="story-heading">You control access and changes.</h2>
            <p>Review the GitHub permissions you grant and the exact patch you approve.</p>
          </div>
          <dl className="story-definitions">
            <div><dt>Choose repository access</dt><dd>Use a public URL or connect GitHub and select a repository the app is authorized to access.</dd></div>
            <div><dt>Decide what gets proposed</dt><dd>Read the diff before approving the change for verification. Opening a pull request is a separate action.</dd></div>
            <div><dt>See what was checked</dt><dd>Review the scanner coverage and individual check results to understand the evidence behind a report.</dd></div>
          </dl>
        </div>
      </section>

      <section className="story-section" aria-labelledby="source-title">
        <div className="launch-wrap story-split" data-story-reveal>
          <div><h2 id="source-title" className="story-heading">See how it’s built.</h2></div>
          <div>
            <p>The VibeShield repository is public. Read the code, see how the scanners are integrated, and follow changes on GitHub.</p>
            <a href={REPO_URL} className="launch-text-link" target="_blank" rel="noreferrer">View the GitHub repository <ArrowUpRight size={16} aria-hidden /></a>
          </div>
        </div>
      </section>
      <StartScanning />
    </MarketingShell>
  );
}
