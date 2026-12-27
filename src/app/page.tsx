import Image from "next/image";
import Link from "next/link";
import { ArrowDown, ArrowRight, ArrowUpRight, Check, ClipboardCheck, FileSearch, GitBranch, GitCompareArrows, GitPullRequest, ScanLine, SearchCode, Terminal, Workflow } from "lucide-react";
import { GithubConnect, GithubSession } from "@/components/home/github-session";
import { GithubMark } from "@/components/home/github-mark";
import { HeroReel } from "@/components/home/hero-reel";
import { HeroScene } from "@/components/home/hero-scene";
import { ProductWalkthrough } from "@/components/home/product-walkthrough";
import { MarketingShell, StoryLink } from "@/components/site/marketing-shell";
import { StoryFaq } from "@/components/site/story-faq";
import "./field.css";

const offering = [
  { icon: ScanLine, title: "Scan your GitHub repo", description: "Spot exposed credentials, risky code patterns, and dependencies with known vulnerabilities. See the file, evidence, and commit behind each finding.", href: "/scan", link: "Scan a repository" },
  { icon: GitPullRequest, title: "Review fixes before you merge", description: "For supported findings, ask for a patch, inspect the lines it changes, and compare the rescan. Open a pull request when you’re ready.", href: "/demo-report", link: "See a sample report" },
  { icon: Workflow, title: "Check the release", description: "Run website smoke checks, read GitHub CI results for the scanned commit, and use a test checklist to cover the flows that matter to your users.", href: "/testing", link: "Explore release checks" },
];

const tools = [
  { icon: ClipboardCheck, title: "Tell Me What to Test", description: "Turn a feature into a checklist. Tailor it with AI and mark what passed or failed.", mode: "checklist" },
  { icon: FileSearch, title: "Check a Feature", description: "Find source evidence for what a form, page, or button actually does.", mode: "feature" },
  { icon: SearchCode, title: "Help Me Debug", description: "Use an error, failed checks, and recent commits to find what to inspect next.", mode: "debug" },
  { icon: GitCompareArrows, title: "Check My Deploy", description: "Compare your default branch with an available deployment commit.", mode: "deploy" },
];

const questions = [
  { question: "Do I need to connect GitHub to get started?", answer: "You can scan a public repository by URL. Connect GitHub to choose repositories that you have authorized, including eligible private repositories." },
  { question: "Do I have to let AI edit my code?", answer: "You can review every finding and fix the code yourself. If you request a supported AI patch, you review and approve the exact change and decide whether to open a pull request." },
  { question: "What does the Testing workspace check?", answer: "Choose browser-based checks for HTTPS, HTML, visible security headers, or response time. The Repository CI view shows the checks GitHub reports for the scanned commit." },
  { question: "Can I plan tests before I scan a repository?", answer: "Yes. Open Launch Tools and start with a checklist template. Connect a scan report you own to tailor the checklist with AI." },
  { question: "Does a clean report mean my app is ready?", answer: "The report shows the issues and results from the checks that ran. Review its coverage and use your own tests for critical user flows and release requirements." },
];

export default function Home() {
  return (
    <MarketingShell route="/">
      <section className="field-hero" aria-labelledby="hero-title">
        <div className="launch-wrap field-hero-layout">
          <div className="field-hero-copy">
            <p className="field-category"><span /> GitHub security &amp; release testing</p>
            <h1 id="hero-title">Build fast.<br />Ship with <span>proof.</span></h1>
            <p className="field-hero-summary">VibeShield helps you find security issues, review fixes, and test what you’re about to ship. Start with a GitHub repository and see what needs your attention.</p>
            <div className="field-actions">
              <Link href="/scan" className="release-github-button field-primary"><GithubMark size={19} /> Scan a repository <ArrowRight size={17} aria-hidden /></Link>
              <a href="#how-it-works" className="launch-text-link">See how it works <ArrowDown size={16} aria-hidden /></a>
            </div>
          </div>
          <HeroReel />
        </div>
      </section>

      <div className="field-anchor-strip">
        <nav className="launch-wrap" aria-label="Explore the homepage">
          <a href="#mission"><GitBranch size={17} aria-hidden /> Our purpose <ArrowDown size={15} aria-hidden /></a>
          <a href="#capabilities"><ScanLine size={17} aria-hidden /> What we offer <ArrowDown size={15} aria-hidden /></a>
          <a href="#audience"><Terminal size={17} aria-hidden /> Who it’s for <ArrowDown size={15} aria-hidden /></a>
          <a href="#launch-tools"><ClipboardCheck size={17} aria-hidden /> Launch Tools <ArrowDown size={15} aria-hidden /></a>
        </nav>
      </div>

      <section id="mission" className="field-section" aria-labelledby="mission-title">
        <div className="launch-wrap field-statement" data-story-reveal>
          <h2 id="mission-title" className="story-heading">Make the release decision clearer.</h2>
          <div className="field-statement-copy">
            <p>A scanner can flag a problem. A passing build can tell you the code compiles. When it’s time to ship, you still need to know what changed, what was checked, and what needs a human decision.</p>
            <p>Our goal is to give developers evidence they can act on. VibeShield ties findings to a commit, shows the changes a proposed fix would make, and gives you ways to check the release yourself.</p>
            <StoryLink href="/about">Why we built VibeShield</StoryLink>
          </div>
        </div>
      </section>

      <section id="capabilities" className="field-section field-offering" aria-labelledby="capabilities-title">
        <div className="launch-wrap">
          <div className="field-section-head" data-story-reveal>
            <h2 id="capabilities-title" className="story-heading">From source code to a release you can review.</h2>
            <p>Bring the scan, patch, and final checks together so you can follow the evidence through each decision.</p>
          </div>
          <div className="field-offering-grid" data-story-reveal>
            {offering.map(({ icon: Icon, title, description, href, link }) => (
              <article key={title} className="field-offering-item">
                <Icon size={27} strokeWidth={1.55} aria-hidden />
                <h3>{title}</h3>
                <p>{description}</p>
                <StoryLink href={href}>{link}</StoryLink>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section id="audience" className="field-section" aria-labelledby="audience-title">
        <div className="launch-wrap">
          <div className="field-section-head" data-story-reveal>
            <h2 id="audience-title" className="story-heading">Built for the people shipping the code.</h2>
            <p>Use VibeShield when you’re preparing your first AI-built app or making the next release on a team.</p>
          </div>
          <div className="field-audience" data-story-reveal>
            <article className="field-audience-builder">
              <Image src="/release-night.webp" alt="" fill sizes="(max-width: 760px) 92vw, 560px" loading="lazy" />
              <div>
                <h3>Building with AI?</h3>
                <p>Ask what to test, see what a button actually does in the code, and investigate the errors you hit along the way.</p>
                <StoryLink href="/launch-tools">Try Launch Tools</StoryLink>
              </div>
            </article>
            <article className="field-audience-team">
              <GitPullRequest size={29} strokeWidth={1.6} aria-hidden />
              <h3>Shipping as a team?</h3>
              <p>Trace a finding to its commit, review the proposed diff, and take the fix into your usual GitHub pull request workflow.</p>
              <StoryLink href="/how-it-works">See the release workflow</StoryLink>
            </article>
          </div>
        </div>
      </section>

      <section className="field-section field-walkthrough" aria-labelledby="walkthrough-intro">
        <div className="launch-wrap">
          <div className="field-section-head" data-story-reveal>
            <h2 id="walkthrough-intro" className="story-heading">Try the workflow.</h2>
            <p>Explore a sample repository, from the first scan to the checks you’d make before release.</p>
          </div>
          <HeroScene><ProductWalkthrough /></HeroScene>
        </div>
      </section>

      <section id="launch-tools" className="field-section" aria-labelledby="home-tools">
        <div className="launch-wrap home-tool-grid">
          <div className="home-tool-intro" data-story-reveal>
            <h2 id="home-tools" className="story-heading">Get unstuck before release.</h2>
            <p>Pick the tool that answers the question you have right now.</p>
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

      <section className="field-section field-control" aria-labelledby="control-title">
        <div className="launch-wrap field-statement" data-story-reveal>
          <h2 id="control-title" className="story-heading">You decide what ships.</h2>
          <ul>
            <li><Check size={20} aria-hidden /><span>Choose which repository VibeShield can access.</span></li>
            <li><Check size={20} aria-hidden /><span>Review and approve the proposed code before verification.</span></li>
            <li><Check size={20} aria-hidden /><span>Open a pull request when you’re ready to share the fix.</span></li>
          </ul>
        </div>
      </section>

      <section className="field-section" id="faq" aria-labelledby="home-faq">
        <div className="launch-wrap story-split" data-story-reveal>
          <div><h2 id="home-faq" className="story-heading">Before your first scan.</h2></div>
          <StoryFaq items={questions} />
        </div>
      </section>

      <GithubSession>
        <section className="field-section field-cta" aria-labelledby="home-start">
          <div className="launch-wrap story-start-inner" data-story-reveal>
            <div>
              <h2 id="home-start" className="story-heading">Give your next release a closer look.</h2>
              <p>Connect GitHub to select a repository, or start with a public GitHub URL.</p>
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
