import { Footer } from "@/components/site/footer";
import { Navbar, type WorkspaceRoute } from "@/components/site/navbar";

export function WorkspacePage({ route, title, description, children }: {
  route: WorkspaceRoute;
  title: string;
  description: string;
  children: React.ReactNode;
}) {
  return (
    <>
      <Navbar activeRoute={route} />
      <main id="main-content" tabIndex={-1} className="mx-auto w-full max-w-6xl flex-1 px-5 pb-8 pt-10 sm:px-8 sm:pt-16">
        <header className="max-w-3xl border-b border-line pb-8">
          <h1 className="text-balance text-5xl font-semibold leading-none tracking-[-0.075em] sm:text-7xl">{title}</h1>
          <p className="mt-4 max-w-xl text-base leading-relaxed text-muted sm:text-lg">{description}</p>
        </header>
        <div className="mt-8">{children}</div>
      </main>
      <Footer />
    </>
  );
}
