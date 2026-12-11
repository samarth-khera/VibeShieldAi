import type { Metadata } from "next";
import { Suspense } from "react";
import { WorkspacePage } from "@/components/workspace/workspace-page";
import { CiChecks } from "@/components/workspace/ci-checks";
import { WebsiteChecks } from "@/components/workspace/website-checks";

export const metadata: Metadata = { title: "Testing | VibeShield AI" };

async function RepositoryTesting({ query }: { query: Promise<{ report?: string | string[] }> }) {
  const { report } = await query;
  const id = typeof report === "string" && /^[A-Za-z0-9_-]{32}$/.test(report) ? report : "";
  return <CiChecks initialReport={id} />;
}

export default function TestingPage({ searchParams }: { searchParams: Promise<{ report?: string | string[] }> }) {
  return (
    <WorkspacePage route="/testing" title="Release testing." description="Run quick checks against an HTTPS page you control, and review GitHub CI results for the exact commit you scanned.">
      <div className="grid items-start gap-6 xl:grid-cols-2">
        <WebsiteChecks />
        <Suspense fallback={<p role="status" className="text-sm text-muted">Loading the CI workspace…</p>}>
          <RepositoryTesting query={searchParams} />
        </Suspense>
      </div>
    </WorkspacePage>
  );
}
