import Link from "next/link";
import { Brackets } from "lucide-react";
import { cn } from "@/lib/utils";

export function Logo({ className }: { className?: string }) {
  return (
    <Link href="/" className={cn("inline-flex items-center gap-2 whitespace-nowrap text-lg font-bold tracking-tight", className)}>
      <Brackets size={24} strokeWidth={2.4} aria-hidden />
      VibeShield AI
    </Link>
  );
}
