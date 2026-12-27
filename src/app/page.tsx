import Link from "next/link";
import { ArrowDown, ArrowUpRight, ClipboardCheck, FileSearch, GitCompareArrows, GitPullRequest, ScanLine, SearchCode, Workflow } from "lucide-react";
import { GithubConnect, GithubSession } from "@/components/home/github-session";
import { HeroScene } from "@/components/home/hero-scene";
import { ProductWalkthrough } from "@/components/home/product-walkthrough";
import { MarketingShell, StoryLink } from "@/components/site/marketing-shell";
import { StoryFaq } from "@/components/site/story-faq";

const capabilities = [
  { icon: ScanLine, title: "Scan the repo", description: "Find exposed credentials, risky code patterns, and vulnerable dependencies in a report tied to a commit.", href: "/product#scan", link: "Explore scanning" },
  { icon: GitPullRequest, title: "Review the patch", description: "Read the proposed diff, approve the exact change, and review the rescan before opening a pull request.", href: "/product#fixes", link: "Explore fix review" },
  { icon: Workflow, title: "Check the release", description: "Run website smoke checks and see the GitHub CI results for the commit you scanned.", href: "/product#release-checks", link: "Explore release checks" },
];

const tools = [
  { icon: ClipboardCheck, title: "Tell Me What to Test", description: "Turn a feature into a practical checklist. Tailor it with AI and record what passed.", mode: "checklist" },
  { icon: FileSearch, title: "Check a Feature", description: "Find source evidence for what a form, page, or button actually does.", mode: "feature" },
  { icon: SearchCode, title: "Help Me Debug", description: "Use an error and recent GitHub changes to decide what to inspect next.", mode: "debug" },
  { icon: GitCompareArrows, title: "Check My Deploy", description: "Compare GitHub’s default branch with an available deployment commit.", mode: "deploy" },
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
            <h1 id="hero-title">Ship with <span>proof.</span></h1>
            <div className="launch-intro-detail">
              <p>Find security issues in your GitHub repo, review the fix, and check your release before it goes live.</p>
              <div className="launch-actions">
                <Link href="/scan" className="release-github-button launch-primary">Start a scan <ArrowUpRight size={17} aria-hidden /></Link>
                <a href="#how-it-works" className="launch-text-link">Try the walkthrough <ArrowDown size={16} aria-hidden /></a>
              </div>
            </div>
          </div>
          <HeroScene><ProductWalkthrough /></HeroScene>
        </div>
      </section>

      <section className="story-section story-tinted" aria-labelledby="home-capabilities">
        <div className="launch-wrap">
          <div className="story-section-head home-section-head" data-story-reveal>
            <h2 id="home-capabilities" className="story-heading">Know what you’re shipping.</h2>
            <p>Follow the evidence from the original finding to the release you’re about to deploy.</p>
          </div>
          <div className="story-card-grid home-capability-grid" data-story-reveal>
            {capabilities.map(({ icon: Icon, title, description, href, link }) => (
              <article className="story-card" key={title}>
                <span className="home-capability-icon"><Icon size={22} strokeWidth={1.6} aria-hidden /></span>
                <h3>{title}</h3>
                <p>{description}</p>
                <StoryLink href={href}>{link}</StoryLink>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="story-section" aria-labelledby="home-tools">
        <div className="launch-wrap home-tool-grid">
          <div className="home-tool-intro" data-story-reveal>
            <h2 id="home-tools" className="story-heading">Get unstuck before release.</h2>
            <p>Use Launch Tools to decide what to test, understand a feature, or trace a deployment.</p>
            <StoryLink href="/launch-tools">Open Launch Tools</StoryLink>
          </div>
          <ul className="home-tool-list" data-story-reveal>
            {tools.map(({ icon: Icon, title, description, mode }) => (
              <li key={mode}>
                <Link href={`/launch-tools?tool=${mode}`}>
                  <span className="home-tool-icon"><Icon size={21} strokeWidth={1.7} aria-hidden /></span>
                  <span><strong>{title}</strong><span className="home-tool-description">{description}</span></span>
                  <ArrowUpRight className="home-tool-arrow" size={18} aria-hidden />
                </Link>
              </li>
            ))}
          </ul>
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
              <Link className="launch-text-link" href="/scan">Use a public URL <ArrowUpRight size={16} aria-hidden /></Link>
            </div>
          </div>
        </section>
      </GithubSession>
    </MarketingShell>
  );
}
