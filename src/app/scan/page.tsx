import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight, Package, ShieldCheck, KeyRound } from "lucide-react";
import { GithubSession } from "@/components/home/github-session";
import { ScanForm } from "@/components/home/scan-form";
import { WorkspacePage } from "@/components/workspace/workspace-page";
import "../home.css";
import "../workrooms.css";

export const metadata: Metadata = { title: "Scan a repository | VibeShield AI" };

const scanners = [
  { icon: KeyRound, name: "Secrets", detail: "Exposed keys and credentials", engine: "Gitleaks" },
  { icon: ShieldCheck, name: "Code patterns", detail: "Risky patterns in source code", engine: "Semgrep" },
  { icon: Package, name: "Dependencies", detail: "Known package vulnerabilities", engine: "OSV-Scanner" },
];

export default function ScanPage() {
  return (
    <WorkspacePage route="/scan" className="workroom" compact title="Scan a repository"
      description="Connect GitHub to choose a repository you’ve authorized, or start with a public GitHub URL."
      action={<Link className="workroom-action" href="/reports">View recent reports <ArrowUpRight size={15} aria-hidden /></Link>}>
      <div className="grid items-start gap-5 lg:grid-cols-[minmax(0,1.2fr)_minmax(0,.8fr)]">
        <section aria-labelledby="repo-title" className="workroom-panel min-w-0 rounded-2xl border border-line bg-surface p-5 sm:p-8">
          <div className="mb-5 border-b border-line pb-4">
            <h2 id="repo-title" className="font-display text-2xl font-bold tracking-tight">Choose a repository</h2>
            <p className="mt-1 text-sm leading-relaxed text-muted">The report records the exact commit that was scanned.</p>
          </div>
          <GithubSession><ScanForm /></GithubSession>
        </section>
        <aside aria-labelledby="scope-title" className="scan-scope rounded-2xl p-5 sm:p-7">
          <h2 id="scope-title" className="font-display text-2xl font-bold tracking-tight">What we look for</h2>
          <ul className="mt-4 divide-y divide-accent-fg/20">
            {scanners.map(({ icon: Icon, name, detail, engine }) => (
              <li key={name} className="grid grid-cols-[auto_1fr] gap-3 py-3.5 text-sm">
                <Icon className="mt-0.5 size-5" aria-hidden />
                <div>
                  <div className="flex flex-wrap items-baseline justify-between gap-x-3">
                    <strong>{name}</strong>
                    <span className="font-mono text-xs text-accent-fg/80">{engine}</span>
                  </div>
                  <p className="mt-1 text-accent-fg/85">{detail}</p>
                </div>
              </li>
            ))}
          </ul>
        </aside>
      </div>
      <section aria-labelledby="after-scan-title" className="scan-next mt-12 grid items-start gap-6 border-t border-line py-8 sm:mt-16 sm:py-12 lg:grid-cols-[1fr_.88fr] lg:gap-14">
        <div>
          <h2 id="after-scan-title" className="text-3xl font-bold tracking-tight sm:text-4xl">What to do with your report</h2>
          <dl className="mt-4 grid gap-4">
            <div><dt>Check the coverage</dt><dd className="mt-1 text-sm leading-relaxed text-muted">See which scanners finished and which commit they looked at.</dd></div>
            <div><dt>Review findings and plan tests</dt><dd className="mt-1 text-sm leading-relaxed text-muted">Use the report to review proposed fixes, open Testing, or bring the commit into Launch Tools for an AI checklist.</dd></div>
          </dl>
          <Link className="workroom-action mt-2" href="/how-it-works">Read the full workflow <ArrowUpRight size={15} aria-hidden /></Link>
        </div>
        <div className="workspace-photo" data-workroom-motion aria-hidden="true">
          <Image src="/scan-workspace.webp" alt="" fill loading="eager" sizes="(max-width: 1024px) 100vw, 45vw" />
        </div>
      </section>
    </WorkspacePage>
  );
}
