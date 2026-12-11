import type { Metadata } from "next";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { ReportHistory } from "@/components/workspace/report-history";
import { WorkspacePage } from "@/components/workspace/workspace-page";

export const metadata: Metadata = { title: "Reports | VibeShield AI" };

export default function ReportsPage() {
  return (
    <WorkspacePage route="/reports" title="Reports." description="Reopen a security scan, review findings and fixes, or take a scanned commit into Testing.">
      <section aria-labelledby="recent-reports">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
          <h2 id="recent-reports" className="text-xl font-semibold tracking-tight">Recent scans</h2>
          <Link href="/demo-report" className="inline-flex items-center gap-1 text-sm font-semibold underline underline-offset-4">Open sample report <ArrowUpRight size={15} aria-hidden /></Link>
        </div>
        <ReportHistory />
      </section>
    </WorkspacePage>
  );
}
