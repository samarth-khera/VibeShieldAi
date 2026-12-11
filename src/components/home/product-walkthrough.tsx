"use client";

import { useId, useRef, useState } from "react";
import Link from "next/link";
import { AnimatePresence, LayoutGroup, motion, useReducedMotion } from "motion/react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { ArrowUpRight, Check, CircleDot, FileCode2, GitPullRequest, KeyRound, Package, ShieldCheck } from "lucide-react";

gsap.registerPlugin(ScrollTrigger, useGSAP);

const steps = [
  {
    label: "Scan",
    title: "See what needs attention.",
    detail: "Find exposed credentials, risky code patterns, and dependencies with known vulnerabilities in one report.",
    link: "Open Scan",
    href: "/scan",
  },
  {
    label: "Review a fix",
    title: "See exactly what changes.",
    detail: "Fix the finding yourself or review the proposed AI patch. VibeShield reruns the security scanners before publishing an approved fix.",
    link: "Open a sample report",
    href: "/demo-report",
  },
  {
    label: "Test a release",
    title: "Test the page before it ships.",
    detail: "Run selected smoke checks against a deployed page and review CI evidence for the same commit you scanned.",
    link: "Open Testing",
    href: "/testing",
  },
] as const;

const scannerExamples = [
  { Icon: KeyRound, name: "Secrets", result: "1 finding" },
  { Icon: FileCode2, name: "Code patterns", result: "Complete" },
  { Icon: Package, name: "Dependencies", result: "1 finding" },
];

function SampleScan() {
  return (
    <div className="release-paper">
      <div className="release-paper-heading"><ShieldCheck aria-hidden size={21} /> Security report</div>
      {scannerExamples.map(({ Icon, name, result }) => (
        <div className="release-paper-row" key={name}>
          <Icon aria-hidden size={17} />
          <span>{name}</span>
          <span className="release-paper-result">{result}</span>
        </div>
      ))}
    </div>
  );
}

function SampleFix() {
  return (
    <div className="release-paper release-paper-fix">
      <div className="release-paper-heading"><GitPullRequest aria-hidden size={21} /> Update flagged dependency</div>
      <div className="release-file-label"><FileCode2 aria-hidden size={15} /> package.json</div>
      <div className="release-diff" aria-label="Example code change">
        <code className="release-diff-remove">− &quot;shared-library&quot;: &quot;1.2.0&quot;</code>
        <code className="release-diff-add">+ &quot;shared-library&quot;: &quot;1.2.1&quot;</code>
      </div>
      <div className="release-proof">
        <span><CircleDot size={15} aria-hidden /> Before <strong>Finding reported</strong></span>
        <span><Check size={15} aria-hidden /> After <strong>Finding cleared</strong></span>
      </div>
    </div>
  );
}

function SampleChecks() {
  return (
    <div className="release-paper">
      <div className="release-paper-heading"><Check aria-hidden size={20} /> Release checks</div>
      {[
        ["HTTPS response", "Passed"],
        ["HTML response", "Passed"],
        ["Response time", "384 ms"],
        ["GitHub CI", "4 checks"],
      ].map(([name, value]) => (
        <div key={name} className="release-paper-row">
          <Check size={16} aria-hidden />
          <span>{name}</span>
          <span className="release-paper-result">{value}</span>
        </div>
      ))}
    </div>
  );
}

export function ProductWalkthrough() {
  const [active, setActive] = useState(0);
  const [direction, setDirection] = useState(1);
  const reduced = useReducedMotion();
  const tabs = useRef<(HTMLButtonElement | null)[]>([]);
  const section = useRef<HTMLElement>(null);
  const id = useId();
  const step = steps[active];

  useGSAP(() => {
    const media = gsap.matchMedia();
    media.add("(prefers-reduced-motion: no-preference)", () => {
      gsap.fromTo(".walkthrough-sweep",
        { scaleX: 0.08 },
        {
          scaleX: 1,
          ease: "none",
          scrollTrigger: { trigger: section.current, start: "top 90%", end: "center center", scrub: 0.5 },
        },
      );
      gsap.fromTo(".walkthrough-title", { y: 24, opacity: 0.55 }, {
        y: 0, opacity: 1, duration: 0.65, ease: "power2.out",
        scrollTrigger: { trigger: section.current, start: "top 76%", once: true },
      });
    });
    return () => media.revert();
  }, { scope: section });

  function choose(index: number) {
    if (index === active) return;
    setDirection(index > active ? 1 : -1);
    setActive(index);
  }

  function onTabKey(event: React.KeyboardEvent, tab: number) {
    const next = {
      ArrowLeft: (tab + steps.length - 1) % steps.length,
      ArrowRight: (tab + 1) % steps.length,
      Home: 0,
      End: steps.length - 1,
    }[event.key];
    if (next === undefined) return;
    event.preventDefault();
    choose(next);
    tabs.current[next]?.focus();
  }

  return (
    <section ref={section} id="how-it-works" className="release-story" aria-labelledby="walkthrough-title">
      <div className="release-shell">
        <h2 id="walkthrough-title" className="walkthrough-title">From repo to release.</h2>
        <LayoutGroup id={id}>
          <div className="release-tabs" role="tablist" aria-label="Product walkthrough">
            {steps.map(({ label }, index) => (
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
                onKeyDown={(event) => onTabKey(event, index)}
              >
                {index === active && <motion.span className="walkthrough-tab-pill" layoutId="active" transition={reduced ? { duration: 0 } : { type: "spring", stiffness: 300, damping: 28 }} />}
                <span className="relative">{label}</span>
              </button>
            ))}
          </div>
        </LayoutGroup>
        <div className="walkthrough-frame" role="tabpanel" id={`${id}-panel`} aria-labelledby={`${id}-tab-${active}`}>
          <span className="walkthrough-sweep" aria-hidden />
          <AnimatePresence mode="wait" initial={false} custom={direction}>
            <motion.div
              key={active}
              className="release-story-stage"
              custom={direction}
              variants={{
                enter: (dir: number) => ({ opacity: 0, x: reduced ? 0 : dir * 32 }),
                visible: { opacity: 1, x: 0 },
                leave: (dir: number) => ({ opacity: 0, x: reduced ? 0 : dir * -22 }),
              }}
              initial="enter"
              animate="visible"
              exit="leave"
              transition={{ duration: reduced ? 0 : 0.22, ease: [0.25, 0.82, 0.25, 1] }}
            >
              <div className="release-story-copy">
                <h3>{step.title}</h3>
                <p>{step.detail}</p>
                <Link href={step.href}>{step.link} <ArrowUpRight size={15} aria-hidden /></Link>
              </div>
              <motion.div className="release-exhibit" initial={reduced ? false : { y: 18 }}
                animate={{ y: 0 }} transition={{ duration: reduced ? 0 : 0.34, ease: "easeOut" }}>
                <span className="release-example-label">Example</span>
                {active === 0 ? <SampleScan /> : active === 1 ? <SampleFix /> : <SampleChecks />}
              </motion.div>
            </motion.div>
          </AnimatePresence>
        </div>
      </div>
    </section>
  );
}
