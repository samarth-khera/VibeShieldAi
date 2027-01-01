import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Footer } from "./footer";
import { ButterSiteFrame } from "./butter-site-frame";
import { Logo } from "./logo";
import { StoryMotion } from "./story-motion";
import "@/app/home.css";
import "@/app/story.css";

const links = [
  { href: "/product", label: "Product" },
  { href: "/how-it-works", label: "How it works" },
  { href: "/launch-tools", label: "Launch tools" },
  { href: "/testing", label: "Testing" },
  { href: "/about", label: "About" },
] as const;

export function MarketingShell({ route, children }: { route: string; children: React.ReactNode }) {
  if (route !== "/") return <ButterSiteFrame route={route}><StoryMotion>{children}</StoryMotion></ButterSiteFrame>;
  return (
    <>
      <header className="launch-topbar">
        <nav className="launch-wrap launch-nav story-nav" aria-label="Primary">
          <Logo />
          <ul className="launch-nav-links">
            {links.map(({ href, label }) => (
              <li key={href}><Link href={href} aria-current={href === route ? "page" : undefined}>{label}</Link></li>
            ))}
          </ul>
          <Link className="release-github-button release-github-compact story-nav-scan" href="/scan">Start a scan <ArrowRight size={15} aria-hidden /></Link>
        </nav>
      </header>
      <StoryMotion>{children}</StoryMotion>
      <Footer className="mt-0" marketing />
    </>
  );
}

export function StoryLink({ href, children }: { href: string; children: React.ReactNode }) {
  return <Link className="launch-text-link" href={href}>{children} <ArrowRight size={16} aria-hidden /></Link>;
}

export function StartScanning({ title = "Ready to scan a repository?" }: { title?: string }) {
  return (
    <section className="story-start" aria-labelledby="start-scan-title">
      <div className="launch-wrap story-start-inner" data-story-reveal>
        <div>
          <h2 id="start-scan-title" className="story-heading">{title}</h2>
          <p>Connect GitHub to select a repository or start with the URL of a public repo.</p>
        </div>
        <Link className="release-github-button" href="/scan">Start a scan <ArrowRight size={17} aria-hidden /></Link>
      </div>
    </section>
  );
}
