import type { Metadata } from "next";
import Link from "next/link";
import { ArrowUpRight, Package, ShieldCheck, KeyRound, GitFork } from "lucide-react";
import { GithubSession } from "@/components/home/github-session";
import { ScanForm } from "@/components/home/scan-form";
import { WorkspacePage } from "@/components/workspace/workspace-page";
import "../home.css";

export const metadata: Metadata = { title: "Scan a repository | VibeShield AI" };

const scanners = [
  { icon: KeyRound, name: "Secrets", detail: "Exposed keys and credentials", engine: "Gitleaks" },
  { icon: ShieldCheck, name: "Code patterns", detail: "Risky patterns in source code", engine: "Semgrep" },
  { icon: Package, name: "Dependencies", detail: "Known package vulnerabilities", engine: "OSV-Scanner" },
];

export default function ScanPage() {
  return (
    <WorkspacePage route="/scan" title="Scan a repository." description="Connect GitHub to choose an authorized repo, or scan a public repository by URL. Each report is tied to the commit we analyze."
      action={<Link className="inline-flex min-h-11 items-center gap-2 text-sm font-semibold underline underline-offset-4" href="/reports">View recent reports <ArrowUpRight size={15} aria-hidden /></Link>}>
      <div className="grid items-start gap-5 lg:grid-cols-[minmax(0,1fr)_minmax(0,0.62fr)]">
        <section aria-labelledby="repo-title" className="min-w-0 rounded-2xl border border-line bg-surface p-5 sm:p-8">
          <div className="mb-6 flex items-center gap-3 border-b border-line pb-5">
            <span className="grid size-10 place-items-center rounded-lg bg-elevated"><GitFork size={21} aria-hidden /></span>
            <h2 id="repo-title" className="text-2xl font-semibold tracking-tight">Repository source</h2>
          </div>
          <GithubSession><ScanForm /></GithubSession>
        </section>
        <aside aria-labelledby="scope-title" className="rounded-2xl bg-accent p-5 text-accent-fg sm:p-8">
          <h2 id="scope-title" className="text-2xl font-semibold tracking-tight">What we scan</h2>
          <ul className="mt-4 divide-y divide-accent-fg/20">
            {scanners.map(({ icon: Icon, name, detail, engine }) => (
              <li key={name} className="grid grid-cols-[auto_1fr] gap-3 py-4 text-sm">
                <Icon className="mt-0.5 size-5" aria-hidden />
                <div>
                  <div className="flex flex-wrap items-baseline justify-between gap-x-3">
                    <strong>{name}</strong>
                    <span className="font-mono text-[11px] text-accent-fg/80">{engine}</span>
                  </div>
                  <p className="mt-1 text-accent-fg/85">{detail}</p>
                </div>
              </li>
            ))}
          </ul>
        </aside>
      </div>
      <section aria-labelledby="after-scan-title" className="mt-12 border-t border-line pt-8 sm:mt-16 sm:pt-12">
        <h2 id="after-scan-title" className="text-3xl font-semibold tracking-tight sm:text-4xl">After you start a scan.</h2>
        <dl className="mt-6 grid gap-6 sm:grid-cols-3">
          <div><dt className="font-semibold">Check the scanned commit</dt><dd className="mt-2 text-sm leading-relaxed text-muted">The report identifies the commit analyzed and summarizes the scanner coverage.</dd></div>
          <div><dt className="font-semibold">Review the evidence</dt><dd className="mt-2 text-sm leading-relaxed text-muted">Read findings by severity, then inspect the relevant file and details before deciding what to fix.</dd></div>
          <div><dt className="font-semibold">Decide what to do next</dt><dd className="mt-2 text-sm leading-relaxed text-muted">Review a proposed patch for supported findings or open Testing when you have a release to check.</dd></div>
        </dl>
        <Link className="mt-5 inline-flex min-h-11 items-center gap-2 text-sm font-semibold underline-offset-4 hover:underline" href="/how-it-works">Read the full workflow <ArrowUpRight size={15} aria-hidden /></Link>
      </section>
    </WorkspacePage>
  );
}
