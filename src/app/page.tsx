import Link from "next/link";
import { ArrowDown, ArrowUpRight } from "lucide-react";
import { GithubConnect, GithubSession } from "@/components/home/github-session";
import { HeroScene } from "@/components/home/hero-scene";
import { ProductWalkthrough } from "@/components/home/product-walkthrough";
import { ScanForm } from "@/components/home/scan-form";
import { Logo } from "@/components/site/logo";
import "./home.css";

export default function Home() {
  return (
    <GithubSession>
      <main className="release-home flex-1" id="main-content">
        <section className="release-hero" aria-labelledby="hero-title">
          <HeroScene />
          <header className="release-topbar">
            <nav aria-label="Primary" className="release-nav">
              <Logo className="release-brand" />
              <div className="release-nav-actions">
                <a href="#how-it-works" className="release-nav-link">How it works</a>
                <GithubConnect compact />
              </div>
            </nav>
          </header>
          <div className="release-hero-inner">
            <div className="release-hero-copy">
              <h1 id="hero-title">
                <span>Know what</span>
                <span>you’re shipping.</span>
              </h1>
              <p>Scan your GitHub repo for security issues, review AI fixes, and check your release before you deploy.</p>
              <div className="release-hero-actions">
                <GithubConnect />
                <a href="#how-it-works" className="release-walkthrough-link">
                  <ArrowDown size={17} aria-hidden /> See how it works
                </a>
              </div>
            </div>
          </div>
        </section>

        <ProductWalkthrough />

        <section id="scan" className="release-workspace" aria-labelledby="scan-title">
          <div className="release-shell release-workspace-grid">
            <div className="release-reveal">
              <h2 id="scan-title">Start with your repo.</h2>
              <p>Connect GitHub to select an authorized repository, or paste a public repository link to start a scan.</p>
            </div>
            <div className="release-scan-card release-reveal">
              <ScanForm />
            </div>
          </div>
        </section>

        <footer className="release-footer">
          <div className="release-shell">
            <Logo className="release-brand" />
            <Link href="/demo-report">Sample report <ArrowUpRight size={16} aria-hidden /></Link>
          </div>
        </footer>
      </main>
    </GithubSession>
  );
}
