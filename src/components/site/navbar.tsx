import Link from "next/link";
import { ArrowUpRight, ClipboardCheck, FileText, ScanLine, Workflow } from "lucide-react";
import { Logo } from "./logo";
import { cn } from "@/lib/utils";

const links = [
  { href: "/scan", label: "Scan", icon: ScanLine },
  { href: "/testing", label: "Testing", icon: Workflow },
  { href: "/reports", label: "Reports", icon: FileText },
  { href: "/launch-tools", label: "Launch tools", icon: ClipboardCheck },
] as const;

export type WorkspaceRoute = (typeof links)[number]["href"];

export function Navbar({ activeRoute }: { activeRoute: WorkspaceRoute }) {
  return (
    <header className="sticky top-0 z-40 border-b border-line bg-background/95 backdrop-blur-md">
      <nav aria-label="Primary" className="mx-auto grid min-h-[4.25rem] w-[min(calc(100%_-_2.5rem),80rem)] grid-cols-[auto_1fr] items-center gap-x-4 gap-y-1 py-2 sm:grid-cols-[1fr_auto_1fr] sm:gap-5">
        <Logo className="justify-self-start max-sm:col-span-2" />
        <ul className="flex flex-wrap items-center gap-1 max-sm:col-span-2 max-sm:justify-between">
          {links.map(({ href, label, icon: Icon }) => {
            const active = activeRoute === href;
            return (
              <li key={href}>
                <Link href={href} aria-current={active ? "page" : undefined} className={cn(
                  "inline-flex min-h-11 items-center gap-2 rounded-lg px-1.5 text-[.8rem] font-medium transition-colors sm:px-4 sm:text-sm",
                  active ? "bg-brand-lime text-foreground" : "text-muted hover:bg-elevated hover:text-foreground",
                )}><Icon size={16} aria-hidden className="hidden sm:block" /> {label}</Link>
              </li>
            );
          })}
        </ul>
        <Link href="/" className="hidden min-h-11 items-center gap-1.5 justify-self-end text-sm font-medium text-muted underline-offset-4 hover:underline sm:inline-flex">
          Product home <ArrowUpRight size={14} aria-hidden />
        </Link>
      </nav>
    </header>
  );
}
