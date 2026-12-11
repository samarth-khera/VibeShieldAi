import type { Metadata } from "next";
import { Suspense } from "react";
import { WorkspacePage } from "@/components/workspace/workspace-page";
import { TestingWorkspace } from "@/components/workspace/testing-workspace";

export const metadata: Metadata = { title: "Testing | VibeShield AI" };

async function TestingContent({ query }: { query: Promise<{ report?: string | string[] }> }) {
  const { report } = await query;
  const id = typeof report === "string" && /^[A-Za-z0-9_-]{32}$/.test(report) ? report : "";
  return <TestingWorkspace key={id} initialReport={id} />;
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
