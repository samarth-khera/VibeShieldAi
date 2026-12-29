import type { Metadata } from "next";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { ReportHistory } from "@/components/workspace/report-history";
import { WorkspacePage } from "@/components/workspace/workspace-page";
import "../workrooms.css";

export const metadata: Metadata = { title: "Reports | VibeShield AI" };

export default function ReportsPage() {
  return (
    <WorkspacePage route="/reports" className="workroom" compact title="Scan reports"
      description="Reopen a GitHub scan, check its coverage, or use the same commit in Testing and Launch Tools."
      action={<Link className="workroom-action" href="/scan">Start a new scan <ArrowUpRight size={15} aria-hidden /></Link>}>
      <section aria-labelledby="recent-reports">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 id="recent-reports" className="font-display text-2xl font-bold tracking-tight">Recent scans</h2>
            <p className="mt-1 text-sm text-muted">Scan links are saved in this browser.</p>
          </div>
          <Link className="workroom-action" href="/demo-report">Open sample report <ArrowUpRight size={15} aria-hidden /></Link>
        </div>
        <ReportHistory />
      </section>
    </WorkspacePage>
  );
}
