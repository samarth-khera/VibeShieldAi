"use client";

import Link from "next/link";
import { useId, useRef, useState } from "react";
import { ArrowUpRight, ClipboardCheck, GitBranch, Globe } from "lucide-react";
import { LayoutGroup, motion, useReducedMotion } from "motion/react";
import { CiChecks } from "./ci-checks";
import { WebsiteChecks } from "./website-checks";

const modes = [
  { label: "Website checks", icon: Globe },
  { label: "Repository CI", icon: GitBranch },
] as const;

export function TestingWorkspace({ initialReport, startInCi }: { initialReport: string; startInCi: boolean }) {
  const [active, setActive] = useState(startInCi ? 1 : 0);
  const id = useId();
  const reduced = useReducedMotion();
  const buttons = useRef<(HTMLButtonElement | null)[]>([]);

  function onKey(event: React.KeyboardEvent, index: number) {
    const next = { ArrowLeft: 1 - index, ArrowRight: 1 - index, Home: 0, End: 1 }[event.key];
    if (next === undefined) return;
    event.preventDefault();
    setActive(next);
    buttons.current[next]?.focus();
  }

  return (
    <div>
      <div className="testing-navigation mb-5 flex flex-wrap items-center justify-between gap-x-4 gap-y-1">
        <LayoutGroup id={id}>
          <div role="tablist" aria-label="Testing mode" className="flex w-fit max-w-full gap-1 rounded-xl border border-line bg-elevated p-1">
            {modes.map(({ label, icon: Icon }, index) => (
              <button
                key={label}
                ref={(element) => { buttons.current[index] = element; }}
                role="tab" type="button"
                id={`${id}-tab-${index}`} aria-controls={`${id}-pane-${index}`}
                aria-selected={active === index} tabIndex={active === index ? 0 : -1}
                onClick={() => setActive(index)} onKeyDown={(event) => onKey(event, index)}
                className="relative isolate inline-flex min-h-11 cursor-pointer items-center gap-1.5 rounded-lg px-2.5 text-sm font-semibold text-muted outline-offset-2 hover:text-foreground aria-selected:text-foreground sm:px-4"
              >
                {active === index && <motion.span layoutId={reduced ? undefined : "active-mode"} className="absolute inset-0 -z-10 rounded-lg bg-brand-lime"
                  transition={{ duration: reduced ? 0 : 0.2, ease: "easeOut" }} />}
                <Icon size={16} aria-hidden /> {label}
              </button>
            ))}
          </div>
        </LayoutGroup>
        <Link href={initialReport ? `/launch-tools?report=${initialReport}&tool=checklist` : "/launch-tools?tool=checklist"}
          className="inline-flex min-h-11 items-center gap-2 text-sm font-semibold underline-offset-4 hover:underline">
          <ClipboardCheck size={16} aria-hidden /> Plan a test checklist <ArrowUpRight size={14} aria-hidden />
        </Link>
      </div>
      <div role="tabpanel" id={`${id}-pane-0`} aria-labelledby={`${id}-tab-0`} hidden={active !== 0}><WebsiteChecks /></div>
      <div role="tabpanel" id={`${id}-pane-1`} aria-labelledby={`${id}-tab-1`} hidden={active !== 1}><CiChecks initialReport={initialReport} /></div>
    </div>
  );
}
