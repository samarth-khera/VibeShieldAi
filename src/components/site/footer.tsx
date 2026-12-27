import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { Logo } from "./logo";
import { cn } from "@/lib/utils";

export const REPO_URL = "https://github.com/samarth-khera/VibeShieldAi";

const linkGroups = [
  { label: "Product", links: [
    { href: "/product", label: "Overview" },
    { href: "/how-it-works", label: "How it works" },
    { href: "/demo-report", label: "Sample report" },
  ] },
  { label: "Workspaces", links: [
    { href: "/scan", label: "Scan a repository" },
    { href: "/testing", label: "Testing" },
    { href: "/launch-tools", label: "Launch Tools" },
    { href: "/reports", label: "Reports" },
  ] },
  { label: "VibeShield", links: [
    { href: "/about", label: "About" },
    { href: "/#faq", label: "Common questions" },
  ] },
];

function RepositoryLink() {
  return <a className="inline-flex items-center gap-1 hover:underline" href={REPO_URL} target="_blank" rel="noreferrer">
    GitHub repository <ArrowUpRight size={14} aria-hidden />
  </a>;
}

export function Footer({ className, marketing = false }: { className?: string; marketing?: boolean }) {
  if (marketing) return (
    <footer className={cn("border-t border-white/15 bg-[#1e2118] text-[#faf8ec]", className)}>
      <div className="launch-wrap grid gap-8 py-12 md:grid-cols-[1fr_1.3fr] md:gap-12 md:py-16">
        <div>
          <Logo className="text-2xl focus-visible:outline-brand-lime" />
          <p className="mt-3 max-w-70 text-sm leading-relaxed text-[#d5d6c7]">Security findings, reviewed fixes, and release checks for GitHub projects.</p>
        </div>
        <nav aria-label="Footer" className="grid grid-cols-2 gap-6 sm:grid-cols-3">
          {linkGroups.map(({ label, links }) => (
            <div key={label}>
              <h2 className="mb-2 text-sm font-semibold">{label}</h2>
              <ul className="space-y-1 text-sm leading-relaxed text-[#d5d6c7] [&_a]:inline-flex [&_a]:min-h-8 [&_a]:items-center [&_a:focus-visible]:outline-brand-lime">
                {links.map(({ href, label: linkLabel }) => <li key={href}><Link className="hover:underline" href={href}>{linkLabel}</Link></li>)}
                {label === "VibeShield" && <li><RepositoryLink /></li>}
              </ul>
            </div>
          ))}
        </nav>
      </div>
    </footer>
  );

  return (
    <footer className={cn("mt-20 border-t border-line bg-void", className)}>
      <div className="mx-auto flex max-w-[83rem] flex-wrap items-center justify-between gap-5 px-6 py-8">
        <Logo />
        <nav aria-label="Footer" className="flex flex-wrap items-center gap-x-6 gap-y-3 text-sm text-muted">
          {linkGroups.flatMap(({ links }) => links).filter(({ href }) => href !== "/#faq").map(({ href, label }) => (
            <Link key={href} className="hover:underline" href={href}>{label}</Link>
          ))}
          <RepositoryLink />
        </nav>
      </div>
    </footer>
  );
}
