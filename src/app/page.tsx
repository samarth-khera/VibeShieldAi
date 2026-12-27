import Image from "next/image";
import Link from "next/link";
import { ArrowDown, ArrowRight, ArrowUpRight, Check, ClipboardCheck, FileSearch, GitCompareArrows, GitPullRequest, ScanLine, SearchCode, Workflow } from "lucide-react";
import { GithubConnect, GithubSession } from "@/components/home/github-session";
import { GithubMark } from "@/components/home/github-mark";
import { HeroScene } from "@/components/home/hero-scene";
import { ProductWalkthrough } from "@/components/home/product-walkthrough";
import { MarketingShell, StoryLink } from "@/components/site/marketing-shell";
import { StoryFaq } from "@/components/site/story-faq";
import "./field.css";

const capabilities = [
  { icon: ScanLine, title: "Find risks in your code.", description: "See exposed credentials, risky code patterns, and vulnerable dependencies, with the files and commit behind each finding.", href: "/scan", link: "Scan a repository" },
  { icon: GitPullRequest, title: "Review the exact fix.", description: "Compare a proposed patch against the original code. For supported findings, verify the fix before opening a GitHub pull request.", href: "/demo-report", link: "See a sample report" },
  { icon: Workflow, title: "Test the release.", description: "Choose smoke checks for a deployed page, inspect GitHub CI for your commit, and make a checklist for the flows your users rely on.", href: "/testing", link: "Open Testing" },
];

const tools = [
  { icon: ClipboardCheck, title: "Tell me what to test", description: "Turn a feature into a checklist you can run and track.", mode: "checklist" },
  { icon: FileSearch, title: "Check a feature", description: "Find the code behind a page, form, or button.", mode: "feature" },
  { icon: SearchCode, title: "Help me debug", description: "Use errors, failed checks, and commits to narrow down what to inspect.", mode: "debug" },
  { icon: GitCompareArrows, title: "Check my deploy", description: "Compare an available deployment commit with your default branch.", mode: "deploy" },
];

const questions = [
  { question: "Do I need to connect GitHub to get started?", answer: "You can scan a public repository by URL. Connect GitHub to choose repositories you’ve authorized, including eligible private repositories." },
  { question: "Can I fix a finding myself?", answer: "Yes. Use the evidence in the report to make your own changes. If you ask for a supported AI patch, you can inspect the exact diff and choose whether to approve it and open a pull request." },
  { question: "What does the Testing workspace check?", answer: "Choose browser-based checks for HTTPS availability, HTML, visible security headers, and response time. Repository CI shows the checks GitHub reports for the scanned commit." },
  { question: "Can I plan tests before I scan a repository?", answer: "Yes. Launch Tools can build a checklist from a template. Select a completed scan report you own to tailor the checklist with AI." },
  { question: "Does a clean report mean my app is ready?", answer: "Each report shows the scope and results of the checks that ran. Use that evidence alongside your own tests for critical flows and release requirements." },
];

export default function Home() {
  return (
    <MarketingShell route="/">
      <section className="field-hero" aria-labelledby="hero-title">
        <div className="field-hero-art" aria-hidden="true">
          <div className="field-hero-optic" data-field-optic>
            <Image src="/release-optics.webp" alt="" fill sizes="(max-width: 760px) 100vw, 72vw" preload />
          </div>
          <div className="field-hero-veil" />
        </div>
        <div className="launch-wrap field-hero-layout">
          <div className="field-hero-copy">
            <h1 id="hero-title">Build fast.<br />Ship with <span>proof.</span></h1>
            <p>Scan your GitHub repo for security issues, review fixes, and test your release before you ship.</p>
            <div className="field-actions">
              <Link href="/scan" className="release-github-button field-primary"><GithubMark size={19} /> Scan a repository <ArrowRight size={17} aria-hidden /></Link>
              <a href="#how-it-works" className="launch-text-link">Try the walkthrough <ArrowDown size={16} aria-hidden /></a>
            </div>
          </div>
          <p className="field-hero-caption">Public GitHub URLs supported</p>
        </div>
      </section>

      <div className="field-index">
        <nav className="launch-wrap" aria-label="Explore the homepage">
          <a href="#how-it-works">Try the workflow <ArrowDown size={16} aria-hidden /></a>
          <a href="#capabilities">What we check <ArrowDown size={16} aria-hidden /></a>
          <a href="#launch-tools">Launch Tools <ArrowDown size={16} aria-hidden /></a>
        </nav>
      </div>

      <section className="field-section field-walkthrough" aria-labelledby="walkthrough-intro">
        <div className="launch-wrap">
          <div className="field-section-head" data-story-reveal>
            <h2 id="walkthrough-intro" className="story-heading">Follow the evidence.</h2>
            <p>Open a sample scan, inspect a patch, and see what you can check before a release.</p>
          </div>
          <HeroScene><ProductWalkthrough /></HeroScene>
        </div>
      </section>

      <section id="capabilities" className="field-section field-capabilities" aria-labelledby="capabilities-title">
        <div className="launch-wrap field-capabilities-layout">
          <div className="field-capabilities-lead" data-story-reveal>
            <h2 id="capabilities-title" className="story-heading">From repo to release.</h2>
            <p>VibeShield brings code scanning, patch review, and pre-launch testing into one workflow.</p>
            <StoryLink href="/product">Explore the product</StoryLink>
          </div>
          <ol className="field-capabilities-list">
            {capabilities.map(({ icon: Icon, title, description, href, link }) => (
              <li key={title}>
                <Icon size={26} strokeWidth={1.6} aria-hidden />
                <div><h3>{title}</h3><p>{description}</p><StoryLink href={href}>{link}</StoryLink></div>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section id="launch-tools" className="field-section field-tools" aria-labelledby="home-tools">
        <div className="launch-wrap home-tool-grid">
          <div className="home-tool-intro" data-story-reveal>
            <h2 id="home-tools" className="story-heading">What’s blocking your release?</h2>
            <p>Start with the question you need answered. These tools help you inspect the code, plan tests, or trace a deployment.</p>
            <StoryLink href="/launch-tools">Open Launch Tools</StoryLink>
          </div>
          <ul className="home-tool-list">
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

      <section id="mission" className="field-section field-mission" aria-labelledby="mission-title">
        <div className="launch-wrap field-mission-layout">
          <div className="field-mission-image">
            <Image src="/release-night.webp" alt="" fill sizes="(max-width: 760px) 100vw, 50vw" />
          </div>
          <div className="field-mission-copy" data-story-reveal>
            <h2 id="mission-title" className="story-heading">You decide what ships.</h2>
            <p>We built VibeShield for developers shipping their first AI-built app and teams reviewing their next release. Our goal is to give you enough evidence to make that call yourself.</p>
            <ul>
              <li><Check size={18} aria-hidden /> Choose which repositories to share.</li>
              <li><Check size={18} aria-hidden /> Review proposed changes before approving them.</li>
              <li><Check size={18} aria-hidden /> Open a pull request when you’re ready.</li>
            </ul>
            <StoryLink href="/about">Why we built VibeShield</StoryLink>
          </div>
        </div>
      </section>

      <section className="field-section field-faq" id="faq" aria-labelledby="home-faq">
        <div className="launch-wrap story-split">
          <div><h2 id="home-faq" className="story-heading">Before your first scan.</h2></div>
          <StoryFaq items={questions} />
        </div>
      </section>

      <GithubSession>
        <section className="field-section field-cta" aria-labelledby="home-start">
          <div className="launch-wrap story-start-inner">
            <div>
              <h2 id="home-start" className="story-heading">Start with a repository.</h2>
              <p>Connect GitHub to select a repo, or scan a public GitHub URL.</p>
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
