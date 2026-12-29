import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { Suspense } from "react";
import { ArrowDown, ArrowUpRight } from "lucide-react";
import { WorkspacePage } from "@/components/workspace/workspace-page";
import { TestingWorkspace } from "@/components/workspace/testing-workspace";
import "./testing.css";

export const metadata: Metadata = {
  title: "Testing | VibeShield AI",
  description: "Run browser smoke checks on a deployed page or inspect GitHub CI for the commit you scanned.",
};

type TestingQuery = { report?: string | string[]; mode?: string | string[] };

async function TestingContent({ query }: { query: Promise<TestingQuery> }) {
  const { report, mode } = await query;
  const id = typeof report === "string" && /^[A-Za-z0-9_-]{32}$/.test(report) ? report : "";
  const startInCi = Boolean(id) || mode === "ci";
  return <TestingWorkspace key={`${id}:${startInCi}`} initialReport={id} startInCi={startInCi} />;
}

export default function TestingPage({ searchParams }: { searchParams: Promise<TestingQuery> }) {
  return (
    <WorkspacePage route="/testing" compact className="testing-editorial" title="Release testing"
      description="Check a deployed page or inspect GitHub CI results for the commit you scanned."
      action={<a href="#testing-guide" className="testing-guide-link">Understand results <ArrowDown size={16} aria-hidden /></a>}>
      <Suspense fallback={<p role="status" className="text-sm text-muted">Loading the testing workspace…</p>}>
        <TestingContent query={searchParams} />
      </Suspense>

      <section id="testing-guide" className="testing-guide" aria-labelledby="testing-guide-title">
        <div className="testing-guide-photo" aria-hidden="true">
          <Image src="/testing-devices.webp" alt="" fill sizes="(max-width: 760px) 100vw, 50vw" />
        </div>
        <div className="testing-guide-copy">
          <h2 id="testing-guide-title">Read the result before you ship.</h2>
          <p>These smoke checks tell you whether the browser can read a page and what its response contains. Use your own test suite to check critical user flows.</p>
          <dl>
            <div><dt>Passed</dt><dd>The page response met the condition for that check.</dd></div>
            <div><dt>Failed</dt><dd>The response missed the condition. Read the status, content type, or timing next to the result.</dd></div>
            <div><dt>Review</dt><dd>A header was missing or the target didn’t expose it to the browser.</dd></div>
          </dl>
          <Link href="/how-it-works#check" className="testing-guide-link">See where testing fits <ArrowUpRight size={16} aria-hidden /></Link>
        </div>
      </section>
    </WorkspacePage>
  );
}
