import Link from "next/link";
import { ArrowDown } from "lucide-react";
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
        <main className="release-home flex-1" id="main-content" tabIndex={-1}>
          <section className="release-hero" aria-labelledby="hero-title">
            <HeroScene />
            <header className="release-topbar">
              <nav aria-label="Primary" className="release-nav">
                <Logo className="release-brand" />
                <div className="release-nav-actions">
                  <Link href="/scan" className="release-nav-link">Scan</Link>
                  <Link href="/testing" className="release-nav-link">Testing</Link>
                  <Link href="/reports" className="release-nav-link">Reports</Link>
                  <GithubConnect compact />
                </div>
              </nav>
            </header>
            <div className="release-hero-inner">
              <div className="release-hero-copy">
                <h1 id="hero-title"><span>Know what</span><span>you’re shipping.</span></h1>
                <p>VibeShield finds security issues in your GitHub repo, helps you review fixes, and checks your release before it goes live.</p>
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
        </main>
      </GithubSession>
      <Footer />
    </>
  );
}
