import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { Logo } from "./logo";
import { cn } from "@/lib/utils";

export const REPO_URL = "https://github.com/samarth-khera/VibeShieldAi";

export function Footer({ className }: { className?: string }) {
  return (
    <footer className={cn("mt-20 border-t border-line bg-void", className)}>
      <div className="mx-auto flex max-w-[83rem] flex-wrap items-center justify-between gap-5 px-6 py-8">
        <Logo />
        <nav aria-label="Footer" className="flex flex-wrap items-center gap-x-6 gap-y-3 text-sm text-muted">
          <Link className="hover:underline" href="/product">Product</Link>
          <Link className="hover:underline" href="/how-it-works">How it works</Link>
          <Link className="hover:underline" href="/about">About</Link>
          <Link className="hover:underline" href="/scan">Scan a repository</Link>
          <Link className="hover:underline" href="/testing">Testing</Link>
          <Link className="hover:underline" href="/launch-tools">Launch tools</Link>
          <Link className="hover:underline" href="/reports">Reports</Link>
          <Link className="hover:underline" href="/demo-report">Sample report</Link>
          <a className="inline-flex items-center gap-1 hover:underline" href={REPO_URL} target="_blank" rel="noreferrer">
            GitHub repository <ArrowUpRight size={14} aria-hidden />
          </a>
        </nav>
      </div>
    </footer>
  );
}
