"use client";

import { useId, useRef, useState } from "react";
import Link from "next/link";
import { ArrowRight, GitPullRequest, ScanLine, Workflow } from "lucide-react";
import { AnimatePresence, LayoutGroup, motion, useReducedMotion } from "motion/react";
import { ProductPreview, type PreviewScene } from "./product-preview";

const steps = [
  {
    scene: "scan", icon: ScanLine, label: "Scan",
    text: "Find exposed secrets, risky code patterns, and vulnerable dependencies in one report.",
    link: "Open Scan", href: "/scan",
  },
  {
    scene: "fix", icon: GitPullRequest, label: "Review a fix",
    text: "Inspect the proposed changes and compare what the scanners found before and after.",
    link: "See a sample report", href: "/demo-report",
  },
  {
    scene: "test", icon: Workflow, label: "Test",
    text: "Run website checks and review the GitHub CI results for the commit you scanned.",
    link: "Open Testing", href: "/testing",
  },
] as const satisfies ReadonlyArray<{ scene: PreviewScene; icon: typeof ScanLine; label: string; text: string; link: string; href: string }>;

export function ProductWalkthrough() {
  const [active, setActive] = useState(1);
  const [direction, setDirection] = useState(1);
  const reduced = useReducedMotion();
  const tabs = useRef<(HTMLButtonElement | null)[]>([]);
  const id = useId();
  const step = steps[active];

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
    <section id="how-it-works" className="launch-story" aria-labelledby="walkthrough-title">
      <div className="launch-wrap">
        <div className="launch-story-heading">
          <h2 id="walkthrough-title">From repo<br />to release.</h2>
          <p>Follow a finding from its first scan to a fix you can review and a release you can test.</p>
        </div>
        <LayoutGroup id={id}>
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
                {index === active && <motion.span className="launch-tab-marker" layoutId="selected"
                  transition={{ duration: reduced ? 0 : 0.24, ease: [0.2, 0.8, 0.2, 1] }} />}
                <Icon size={17} aria-hidden /> {label}
              </button>
            ))}
          </div>
        </LayoutGroup>
        <div className="launch-story-panel" role="tabpanel" id={`${id}-panel`} aria-labelledby={`${id}-tab-${active}`}>
          <AnimatePresence mode="wait" initial={false} custom={direction}>
            <motion.div
              key={step.scene}
              custom={direction}
              className="launch-story-slide"
              variants={{
                enter: (travel: number) => ({ opacity: 0, x: reduced ? 0 : travel * 24 }),
                show: { opacity: 1, x: 0 },
                exit: (travel: number) => ({ opacity: 0, x: reduced ? 0 : -travel * 14 }),
              }}
              initial="enter" animate="show" exit="exit"
              transition={{ duration: reduced ? 0 : 0.2, ease: [0.2, 0.8, 0.2, 1] }}
            >
              <div className="launch-slide-copy">
                <h3>{step.label}</h3>
                <p>{step.text}</p>
                <Link href={step.href} className="launch-text-link">{step.link} <ArrowRight size={16} aria-hidden /></Link>
              </div>
              <ProductPreview scene={step.scene} />
            </motion.div>
          </AnimatePresence>
        </div>
      </div>
    </section>
  );
}
