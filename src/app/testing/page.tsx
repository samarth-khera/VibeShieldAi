import type { Metadata } from "next";
import { Suspense } from "react";
import Link from "next/link";
import { WorkspacePage } from "@/components/workspace/workspace-page";
import { TestingWorkspace } from "@/components/workspace/testing-workspace";

export const metadata: Metadata = { title: "Testing | VibeShield AI" };

async function TestingContent({ query }: { query: Promise<{ report?: string | string[] }> }) {
  const { report } = await query;
  const id = typeof report === "string" && /^[A-Za-z0-9_-]{32}$/.test(report) ? report : "";
  return (
    <>
      <Link href={id ? `/launch-tools?report=${id}` : "/launch-tools"} className="mb-5 inline-flex min-h-11 items-center rounded-full border border-line-bright bg-surface px-4 text-sm font-semibold underline-offset-4 hover:underline">
        Need a test plan? Tell me what to test
      </Link>
      <TestingWorkspace key={id} initialReport={id} />
    </>
  );
}

export default function TestingPage({ searchParams }: { searchParams: Promise<{ report?: string | string[] }> }) {
  return (
    <WorkspacePage route="/testing" title="Release testing." description="Check a deployed website or inspect GitHub CI results for the exact commit you scanned.">
      <Suspense fallback={<p role="status" className="text-sm text-muted">Loading the testing workspace…</p>}>
        <TestingContent query={searchParams} />
      </Suspense>
    </WorkspacePage>
  );
}
