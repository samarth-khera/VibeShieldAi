import type { Metadata } from "next";
import { Suspense } from "react";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { LaunchWorkspace } from "@/components/launch-tools/workspace";
import { modes } from "@/lib/launch-tools";
import { WorkspacePage } from "@/components/workspace/workspace-page";
import "../workrooms.css";

export const metadata: Metadata = {
  title: "Launch tools | VibeShield AI",
  description: "Plan a test checklist, review feature evidence, debug an error, and compare deployment commits.",
};

type ToolsQuery = { report?: string | string[]; tool?: string | string[] };

async function ToolsContent({ query }: { query: Promise<ToolsQuery> }) {
  const { report, tool } = await query;
  const id = typeof report === "string" && /^[A-Za-z0-9_-]{32}$/.test(report) ? report : "";
  const initialMode = modes.find((mode) => mode === tool) ?? "checklist";
  return <LaunchWorkspace key={`${id}:${initialMode}`} initialReport={id} initialMode={initialMode} />;
}

export default function LaunchToolsPage({ searchParams }: { searchParams: Promise<ToolsQuery> }) {
  return (
    <WorkspacePage route="/launch-tools" compact className="workroom" title="Launch Tools"
      description="Plan feature tests, trace behavior to the code, investigate an error, or compare deployed commits."
      action={<Link className="workroom-action" href="/reports">Find a scan report <ArrowUpRight size={15} aria-hidden /></Link>}>
      <Suspense fallback={<p role="status" className="text-sm text-muted">Loading launch tools…</p>}>
        <ToolsContent query={searchParams} />
      </Suspense>
    </WorkspacePage>
  );
}
