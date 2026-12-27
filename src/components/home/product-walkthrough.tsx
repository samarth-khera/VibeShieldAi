"use client";

import { useId, useRef, useState } from "react";
import Link from "next/link";
import { ArrowUpRight, ClipboardCheck, GitPullRequest, ScanLine, Workflow } from "lucide-react";
import { AnimatePresence, motion, useIsPresent, useReducedMotion } from "motion/react";
import { ProductPreview } from "./product-preview";

const steps = [
  {
    scene: "scan",
    icon: ScanLine,
    label: "Scan",
    title: "See what needs attention.",
    text: "Find exposed credentials, risky code, and vulnerable dependencies for the commit you scanned.",
    link: "Open Scan",
    href: "/scan",
  },
  {
    scene: "fix",
    icon: GitPullRequest,
    label: "Review a fix",
    title: "Know what the patch changes.",
    text: "Compare the proposed diff and review the findings before and after the verification scan.",
    link: "See a sample report",
    href: "/demo-report",
  },
  {
    scene: "test",
    icon: Workflow,
    label: "Release checks",
    title: "Check the release evidence.",
    text: "Look at the staging page and review GitHub CI checks for the commit in your report.",
    link: "Open Testing",
    href: "/testing",
  },
  {
    scene: "plan",
    icon: ClipboardCheck,
    label: "Plan tests",
    title: "Know what to test next.",
    text: "Describe a feature and get a checklist you can run, mark, and download.",
    link: "Build a checklist",
    href: "/launch-tools?tool=checklist",
  },
] as const;

type Step = (typeof steps)[number];

function PreviewSlide({ step, immediate = false, direction }: { step: Step; immediate?: boolean; direction: number }) {
  const present = useIsPresent();

  return (
    <motion.div
      className="launch-story-slide"
      custom={direction}
      aria-hidden={!present || undefined}
      inert={!present}
      variants={{
        enter: (travel: number) => ({ opacity: 0, x: travel * 18 }),
        show: {
          opacity: 1,
          x: 0,
          transition: {
            duration: 0.24,
            ease: [0.22, 1, 0.36, 1],
            opacity: { duration: 0.2, ease: "easeInOut" },
          },
        },
        exit: (travel: number) => ({
          opacity: 0,
          x: -travel * 12,
          transition: {
            duration: 0.16,
            ease: [0.55, 0, 1, 0.45],
            opacity: { duration: 0.12, ease: "easeOut" },
          },
        }),
      }}
      initial={immediate ? false : "enter"}
      animate="show"
      exit="exit"
    >
      <div className="launch-slide-copy">
        <h4>{step.title}</h4>
        <p>{step.text}</p>
        <Link href={step.href} className="launch-text-link">
          {step.link} <ArrowUpRight size={16} aria-hidden />
        </Link>
      </div>
      <div className="launch-preview-stack">
        <ProductPreview scene={step.scene} />
      </div>
    </motion.div>
  );
}

export function ProductWalkthrough() {
  const [active, setActive] = useState(0);
  const [direction, setDirection] = useState(1);
  const [keyboard, setKeyboard] = useState(false);
  const reduced = useReducedMotion() === true;
  const tabs = useRef<(HTMLButtonElement | null)[]>([]);
  const id = useId();

  function choose(index: number, fromKeyboard: boolean) {
    if (index === active) return;
    setKeyboard(fromKeyboard);
    setDirection(index > active ? 1 : -1);
    setActive(index);
  }

  function onKey(event: React.KeyboardEvent, position: number) {
    const next = {
      ArrowLeft: (position + steps.length - 1) % steps.length,
      ArrowRight: (position + 1) % steps.length,
      Home: 0,
      End: steps.length - 1,
    }[event.key];
    if (next === undefined) return;
    event.preventDefault();
    choose(next, true);
    tabs.current[next]?.focus();
  }

  return (
    <>
      <div className="launch-console-bar">
        <h3 id="walkthrough-title"><Workflow size={17} aria-hidden /> Release walkthrough</h3>
        <div className="launch-tabs" role="tablist" aria-label="Release workflow">
          {steps.map(({ icon: Icon, label }, index) => (
            <button
              key={label}
              ref={(node) => { tabs.current[index] = node; }}
              type="button"
              role="tab"
              aria-selected={index === active}
              aria-controls={`${id}-panel`}
              id={`${id}-tab-${index}`}
              tabIndex={index === active ? 0 : -1}
              onClick={(event) => choose(index, event.detail === 0)}
              onKeyDown={(event) => onKey(event, index)}
            >
              <Icon size={16} aria-hidden /> {label}
            </button>
          ))}
        </div>
      </div>
      <div className="launch-story-panel" role="tabpanel" id={`${id}-panel`} aria-labelledby={`${id}-tab-${active}`}>
        {reduced || keyboard ? (
          <PreviewSlide key={steps[active].scene} step={steps[active]} immediate direction={direction} />
        ) : (
          <AnimatePresence initial={false} custom={direction}>
            <PreviewSlide key={steps[active].scene} step={steps[active]} direction={direction} />
          </AnimatePresence>
        )}
      </div>
    </>
  );
}
