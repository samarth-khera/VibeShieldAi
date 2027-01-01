import { ButterSiteFrame } from "@/components/site/butter-site-frame";
import type { WorkspaceRoute } from "@/components/site/navbar";
import { ClipboardCheck, FileText, FlaskConical, ScanLine } from "lucide-react";

const workspaceIcon = {"/scan":ScanLine, "/testing":FlaskConical, "/reports":FileText, "/launch-tools":ClipboardCheck};

export function WorkspacePage({ route, title, description, children, action, className = "" }: {
  route: WorkspaceRoute;
  title: string;
  description: string;
  children: React.ReactNode;
  action?: React.ReactNode;
  compact?: boolean;
  className?: string;
}) {
  const Icon = workspaceIcon[route];
  return <ButterSiteFrame route={route}>
    <main id="main-content" tabIndex={-1} className={`bb-workspace ${className}`}>
      <header className="bb-workspace-header">
        <div className="bb-width bb-workspace-heading">
          <div><h1>{title}</h1><p>{description}</p>{action && <div className="bb-heading-action">{action}</div>}</div>
          <div className="bb-stamp" aria-hidden="true"><Icon size={64} strokeWidth={1.7}/></div>
        </div>
      </header>
      <div className="bb-width bb-workspace-content">{children}</div>
    </main>
  </ButterSiteFrame>;
}
