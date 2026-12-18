import Link from "next/link";
import { ArrowDown, ArrowUpRight, GitPullRequest } from "lucide-react";
import { GithubConnect, GithubSession } from "@/components/home/github-session";
import { HeroScene } from "@/components/home/hero-scene";
import { ProductWalkthrough } from "@/components/home/product-walkthrough";
import { Logo } from "@/components/site/logo";
import { Footer } from "@/components/site/footer";
import "./home.css";

export default function Home() {
  return (
    <>
      <GithubSession>
        <header className="launch-topbar">
          <nav className="launch-wrap launch-nav" aria-label="Primary">
            <Logo />
            <div className="launch-nav-links">
              <Link href="/scan">Scan</Link>
              <Link href="/testing">Testing</Link>
              <Link href="/reports">Reports</Link>
            </div>
            <div className="launch-nav-cta"><GithubConnect compact /></div>
          </nav>
        </header>
        <main className="launch-home flex-1" id="main-content" tabIndex={-1}>
          <section className="launch-hero" aria-labelledby="hero-title">
            <div className="launch-wrap">
              <div className="launch-intro">
                <h1 id="hero-title">Ship with proof.</h1>
                <p>Find security issues in your GitHub repo, review the fix, and test your release before it goes live.</p>
                <div className="launch-actions">
                  <GithubConnect />
                  <a href="#how-it-works" className="launch-text-link">Explore the product <ArrowDown size={16} aria-hidden /></a>
                </div>
              </div>
              <HeroScene><ProductWalkthrough /></HeroScene>
            </div>
          </section>

          <section className="launch-control" aria-labelledby="control-title">
            <div className="launch-wrap launch-control-grid">
              <div>
                <h2 id="control-title">Your code.<br />Your call.</h2>
                <p>Review the exact AI patch and the security rescan before opening a pull request. You decide what moves forward.</p>
                <Link href="/scan" className="launch-text-link">Scan a repository <ArrowUpRight size={16} aria-hidden /></Link>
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
        </main>
      </GithubSession>
      <Footer className="mt-0" />
    </>
  );
}
