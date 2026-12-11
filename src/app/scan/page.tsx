import type { Metadata } from "next";
import Link from "next/link";
import { ArrowUpRight, Package, ShieldCheck, KeyRound } from "lucide-react";
import { GithubSession } from "@/components/home/github-session";
import { ScanForm } from "@/components/home/scan-form";
import { WorkspacePage } from "@/components/workspace/workspace-page";
import "../home.css";

export const metadata: Metadata = { title: "Scan a repository | VibeShield AI" };

const scanners = [
  { icon: KeyRound, name: "Gitleaks", detail: "Exposed credentials and secrets" },
  { icon: ShieldCheck, name: "Semgrep", detail: "Risky patterns in source code" },
  { icon: Package, name: "OSV-Scanner", detail: "Known vulnerabilities in dependencies" },
];

export default function ScanPage() {
  return (
    <WorkspacePage route="/scan" title="Scan a repository." description="Choose a repository from GitHub or paste a public URL. Security scans are tied to the commit VibeShield analyzes.">
      <div className="grid items-start gap-6 lg:grid-cols-[1fr_0.56fr]">
        <section aria-labelledby="repo-title" className="min-w-0 rounded-3xl border border-line bg-surface p-5 sm:p-7">
          <h2 id="repo-title" className="mb-5 text-xl font-semibold tracking-tight">Repository</h2>
          <GithubSession><ScanForm /></GithubSession>
        </section>
        <aside aria-labelledby="scope-title" className="rounded-3xl border border-line bg-elevated p-5 sm:p-7">
          <h2 id="scope-title" className="text-xl font-semibold tracking-tight">What we scan</h2>
          <ul className="mt-3 divide-y divide-line">
            {scanners.map(({ icon: Icon, name, detail }) => (
              <li key={name} className="flex gap-3 py-3 text-sm">
                <Icon className="mt-0.5 size-5 shrink-0" aria-hidden />
                <div><strong>{name}</strong><p className="mt-0.5 text-muted">{detail}</p></div>
              </li>
            ))}
          </ul>
          <Link className="mt-2 inline-flex items-center gap-1 text-sm font-semibold underline underline-offset-4" href="/testing">
            Go to testing <ArrowUpRight size={15} aria-hidden />
          </Link>
        </aside>
      </div>
    </WorkspacePage>
  );
}
