import Link from "next/link";
import { Logo } from "./logo";
import { cn } from "@/lib/utils";

const links = [
  { href: "/scan", label: "Scan" },
  { href: "/testing", label: "Testing" },
  { href: "/reports", label: "Reports" },
] as const;

export type WorkspaceRoute = (typeof links)[number]["href"];

export function Navbar({ activeRoute }: { activeRoute: WorkspaceRoute }) {
  return (
    <header className="sticky top-0 z-40 border-b border-line bg-background/90 backdrop-blur-md">
      <nav aria-label="Primary" className="mx-auto flex min-h-16 max-w-6xl flex-wrap items-center justify-between gap-x-4 gap-y-1 px-5 py-2 sm:px-8">
        <Logo />
        <ul className="flex flex-wrap items-center gap-1 sm:gap-2">
          {links.map(({ href, label }) => {
            const active = activeRoute === href;
            return (
              <li key={href}>
                <Link href={href} aria-current={active ? "page" : undefined} className={cn(
                  "inline-flex min-h-11 items-center rounded-full px-3 text-sm font-medium transition-colors sm:px-4",
                  active ? "bg-accent text-accent-fg" : "text-muted hover:bg-elevated hover:text-foreground",
                )}>{label}</Link>
              </li>
            );
          })}
        </ul>
      </nav>
    </header>
  );
}
