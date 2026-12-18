import Link from "next/link";
import { ArrowDown, GitPullRequest, ScanLine, Workflow } from "lucide-react";
import { GithubConnect, GithubSession } from "@/components/home/github-session";
import { HeroScene } from "@/components/home/hero-scene";
import { ProductWalkthrough } from "@/components/home/product-walkthrough";
import { MarketingShell, StoryLink } from "@/components/site/marketing-shell";
import { StoryFaq } from "@/components/site/story-faq";

const capabilities = [
  { icon: ScanLine, title: "Find what needs attention", description: "Scan a GitHub repository for exposed credentials, risky code patterns, and known dependency vulnerabilities. See what was found and where.", href: "/product#scan", link: "Explore scanning" },
  { icon: GitPullRequest, title: "Review the proposed change", description: "For supported findings, inspect an AI-assisted fix, approve the exact diff, and compare the security findings after verification.", href: "/product#fixes", link: "Explore fix review" },
  { icon: Workflow, title: "Check before release", description: "Run selected smoke checks on a deployed page and see the GitHub CI checks associated with the commit you scanned.", href: "/product#release-checks", link: "Explore release checks" },
];

const questions = [
  { question: "Do I need to connect GitHub to get started?", answer: "You can scan a public repository by URL. Connect GitHub to choose repositories that you have authorized, including eligible private repositories." },
  { question: "Will VibeShield change my repository automatically?", answer: "You review and approve the exact proposed patch. After verification, you can choose to open a pull request when you have the required repository permissions." },
  { question: "What does the Testing workspace check?", answer: "You can select browser-based checks for HTTPS, HTML, visible security headers, or response time. The Repository CI view can show the checks GitHub reports for the scanned commit." },
];

export default function Home() {
  return (
    <MarketingShell route="/">
      <section className="launch-hero" aria-labelledby="hero-title">
        <div className="launch-wrap">
          <div className="launch-intro">
            <h1 id="hero-title">Ship with proof.</h1>
            <p>VibeShield AI is a security review workspace for GitHub projects. Find issues, review proposed fixes, and check your release before it goes live.</p>
            <div className="launch-actions">
              <a href="#how-it-works" className="release-github-button">Explore VibeShield <ArrowDown size={16} aria-hidden /></a>
              <StoryLink href="/demo-report">See a sample report</StoryLink>
            </div>
          </div>
          <HeroScene><ProductWalkthrough /></HeroScene>
        </div>
      </section>

      <section className="story-section story-tinted" aria-labelledby="home-capabilities">
        <div className="launch-wrap">
          <div className="story-section-head" data-story-reveal>
            <h2 id="home-capabilities" className="story-heading">A clearer path from code to release.</h2>
            <p>Go from a repository URL to a report tied to a real commit. Follow the evidence through the proposed fix and release checks.</p>
          </div>
          <div className="story-card-grid" data-story-reveal>
            {capabilities.map(({ icon: Icon, title, description, href, link }) => (
              <article className="story-card" key={title}>
                <Icon size={28} strokeWidth={1.5} aria-hidden />
                <h3>{title}</h3>
                <p>{description}</p>
                <StoryLink href={href}>{link}</StoryLink>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="launch-control" aria-labelledby="control-title">
        <div className="launch-wrap launch-control-grid" data-story-reveal>
          <div>
            <h2 id="control-title">Your code.<br />Your call.</h2>
            <p>Review the exact patch and security rescan before opening a pull request. You decide what moves forward.</p>
            <StoryLink href="/how-it-works">Walk through the workflow</StoryLink>
          </div>
          <div className="launch-approval">
            <GitPullRequest size={32} strokeWidth={1.4} aria-hidden />
            <h3>From patch to pull request</h3>
            <ol>
              <li><span>Review the proposed diff</span></li>
              <li><span>Approve and verify the exact patch</span></li>
              <li><span>Open a pull request</span></li>
            </ol>
          </div>
        </div>
      </section>

      <section className="story-section" aria-labelledby="home-faq">
        <div className="launch-wrap story-split" data-story-reveal>
          <div><h2 id="home-faq" className="story-heading">Before your first scan.</h2></div>
          <StoryFaq items={questions} />
        </div>
      </section>

      <GithubSession>
        <section className="story-start" aria-labelledby="home-start">
          <div className="launch-wrap story-start-inner" data-story-reveal>
            <div>
              <h2 id="home-start" className="story-heading">Scan your first repo.</h2>
              <p>Choose a repository you can access, or start with a public GitHub URL.</p>
            </div>
            <div className="story-actions">
              <GithubConnect />
              <Link className="launch-text-link" href="/scan">Use a public URL</Link>
            </div>
          </div>
        </section>
      </GithubSession>
    </MarketingShell>
  );
}
