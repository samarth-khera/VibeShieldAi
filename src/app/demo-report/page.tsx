import type { Metadata } from "next";
import { ButterSiteFrame } from "@/components/site/butter-site-frame";
import { ReportView } from "@/components/report/report-view";

export const metadata: Metadata = {
  title: "Demo report — VibeShield AI",
  description: "An interactive sample security report using illustrative demo data.",
};

export default function DemoReportPage() {
  return (
    <ButterSiteFrame route="/reports">
      <main id="main-content" tabIndex={-1} className="bb-report-detail flex-1">
        <ReportView />
      </main>
    </ButterSiteFrame>
  );
}
