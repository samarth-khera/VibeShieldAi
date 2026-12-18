"use client";

import { useId, useRef, useState } from "react";
import Link from "next/link";
import { ArrowRight, GitPullRequest, ScanLine, Workflow } from "lucide-react";
import { AnimatePresence, motion, useIsPresent, useReducedMotion } from "motion/react";
import { ProductPreview } from "./product-preview";

const steps = [
  {
    scene: "scan",
    icon: ScanLine,
    label: "Scan",
    title: "See what needs attention.",
    text: "Bring exposed secrets, risky code patterns, and vulnerable dependencies into one report.",
    link: "Open Scan",
    href: "/scan",
  },
  {
    scene: "fix",
    icon: GitPullRequest,
    label: "Review a fix",
    title: "Know what the patch changes.",
    text: "Read the proposed diff and compare the findings before and after the security rescan.",
    link: "See a sample report",
    href: "/demo-report",
  },
  {
    scene: "test",
    icon: Workflow,
    label: "Test",
    title: "Check your release.",
    text: "Run website checks and see the GitHub CI results for the commit you scanned.",
    link: "Open Testing",
    href: "/testing",
  },
] as const;

type Step = (typeof steps)[number];

function PreviewSlide({ step, reduced, direction }: { step: Step; reduced: boolean; direction: number }) {
  const present = useIsPresent();

  return (
    <motion.div
      className="launch-story-slide"
      custom={direction}
      aria-hidden={!present || undefined}
      inert={!present}
      variants={{
        enter: (direction: number) => ({ opacity: 0, x: reduced ? 0 : direction * 24 }),
        show: {
          opacity: 1,
          x: 0,
          transition: {
            duration: 0.24,
            ease: [0.22, 1, 0.36, 1],
            opacity: { duration: reduced ? 0.14 : 0.2, ease: "easeInOut" },
          },
        },
        exit: (direction: number) => ({
          opacity: 0,
          x: reduced ? 0 : -direction * 16,
          transition: {
            duration: 0.16,
            ease: [0.55, 0, 1, 0.45],
            opacity: { duration: 0.12, ease: "easeOut" },
          },
        }),
      }}
      initial="enter"
      animate="show"
      exit="exit"
    >
      <div className="launch-slide-copy">
        <h3>{step.title}</h3>
        <p>{step.text}</p>
        <Link href={step.href} className="launch-text-link">
          {step.link} <ArrowRight size={16} aria-hidden />
        </Link>
      </div>
      <ProductPreview scene={step.scene} />
    </motion.div>
  );
}

export function ProductWalkthrough() {
  const [active, setActive] = useState(0);
  const [direction, setDirection] = useState(1);
  const reduced = useReducedMotion() === true;
  const tabs = useRef<(HTMLButtonElement | null)[]>([]);
  const id = useId();

  function choose(index: number) {
    if (index === active) return;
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
    choose(next);
    tabs.current[next]?.focus();
  }

  return (
    <>
      <h2 id="walkthrough-title" className="sr-only">From repo to release</h2>
      <div className="launch-tabs" role="tablist" aria-label="Product walkthrough">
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
            onClick={() => choose(index)}
            onKeyDown={(event) => onKey(event, index)}
          >
            <Icon size={17} aria-hidden /> {label}
          </button>
        ))}
      </div>
      <div className="launch-story-panel" role="tabpanel" id={`${id}-panel`} aria-labelledby={`${id}-tab-${active}`}>
        <AnimatePresence initial={false} custom={direction}>
          <PreviewSlide key={steps[active].scene} step={steps[active]} reduced={reduced} direction={direction} />
        </AnimatePresence>
      </div>
    </>
  );
}
