import type { Metadata } from "next";
import { Suspense } from "react";
import { LaunchWorkspace } from "@/components/launch-tools/workspace";
import { WorkspacePage } from "@/components/workspace/workspace-page";

export const metadata: Metadata = {
  title: "Launch tools | VibeShield AI",
  description: "Plan a test checklist, review feature evidence, debug an error, and compare deployment commits.",
};

async function ToolsContent({ query }: { query: Promise<{ report?: string | string[] }> }) {
  const { report } = await query;
  const id = typeof report === "string" && /^[A-Za-z0-9_-]{32}$/.test(report) ? report : "";
  return <LaunchWorkspace key={id} initialReport={id} />;
}

export default function LaunchToolsPage({ searchParams }: { searchParams: Promise<{ report?: string | string[] }> }) {
  return (
    <WorkspacePage route="/launch-tools" title="Know what to check." description="Plan practical tests for a feature, inspect what its code does, diagnose an error, or see which commit was deployed.">
      <Suspense fallback={<p role="status" className="text-sm text-muted">Loading launch tools…</p>}>
        <ToolsContent query={searchParams} />
      </Suspense>
    </WorkspacePage>
  );
}
