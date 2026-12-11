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
    </WorkspacePage>
  );
}
