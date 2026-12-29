import { Footer } from "@/components/site/footer";
import { Navbar, type WorkspaceRoute } from "@/components/site/navbar";

export function WorkspacePage({ route, title, description, children, action, compact = false, className = "" }: {
  route: WorkspaceRoute;
  title: string;
  description: string;
  children: React.ReactNode;
  action?: React.ReactNode;
  compact?: boolean;
  className?: string;
}) {
  return (
    <>
      <Navbar activeRoute={route} />
      <main id="main-content" tabIndex={-1} className={`flex-1 ${className}`}>
        <header className="workspace-header relative isolate border-b border-line bg-elevated">
          <div className="bg-grid pointer-events-none absolute inset-0 -z-10" aria-hidden />
          <div className={`mx-auto flex w-[min(calc(100%_-_2.5rem),80rem)] flex-wrap items-end justify-between gap-4 ${compact ? "py-6 sm:py-9" : "py-11 sm:py-15 lg:py-18"}`}>
            <div>
              <h1 className={`text-balance font-display font-bold leading-none tracking-[-0.065em] ${compact ? "text-[clamp(2.1rem,4.7vw,3.5rem)]" : "text-[clamp(2.65rem,6.7vw,5.65rem)]"}`}>{title}</h1>
              <p className={`max-w-xl leading-relaxed text-muted ${compact ? "mt-2 text-sm sm:text-base" : "mt-4 text-base sm:text-lg"}`}>{description}</p>
            </div>
            {action}
          </div>
        </header>
        <div className="mx-auto w-[min(calc(100%_-_2.5rem),80rem)] pb-8 pt-6 sm:pt-9">{children}</div>
      </main>
      <Footer />
    </>
  );
}
