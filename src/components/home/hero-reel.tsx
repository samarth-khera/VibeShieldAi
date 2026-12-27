"use client";

import { useEffect, useId, useRef, useState } from "react";
import Image from "next/image";
import { ArrowLeft, ArrowRight, Check, ClipboardCheck, GitBranch, GitPullRequest, Pause, Play, ScanLine } from "lucide-react";
import { AnimatePresence, motion, useInView, useIsPresent, useReducedMotion } from "motion/react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";

gsap.registerPlugin(useGSAP);

const scenes = [
  {
    label: "Repository scan", icon: ScanLine, headline: "2 findings to review",
    rows: [["Dependencies", "1 finding"], ["Secrets", "1 finding"], ["Code patterns", "Passed"]],
    note: "Findings tied to the scanned commit", look: { scale: 1, x: 0, y: 0 },
  },
  {
    label: "Patch review", icon: GitPullRequest, headline: "Patch verified",
    rows: [["Diff", "Reviewed"], ["Rescan", "Finding cleared"], ["Pull request", "Not opened"]],
    note: "You choose whether to open a pull request", look: { scale: 1.13, x: 14, y: 13 },
  },
  {
    label: "Release checklist", icon: ClipboardCheck, headline: "Save profile changes",
    rows: [["Submit valid details", "Passed"], ["Check after refresh", "Not run"], ["Try a failed request", "Not run"]],
    note: "Mark the outcome of each check you run", look: { scale: 1.07, x: -16, y: 7 },
  },
] as const;

type Scene = (typeof scenes)[number];

function ReelSlide({ scene, reduced }: { scene: Scene; reduced: boolean }) {
  const present = useIsPresent();
  const Icon = scene.icon;

  return (
    <motion.div className="field-reel-slide" aria-hidden={!present || undefined} inert={!present}
      initial={{ opacity: 0, y: reduced ? 0 : 13 }}
      animate={{ opacity: 1, y: 0, transition: { duration: reduced ? .14 : .27, ease: [.22, 1, .36, 1] } }}
      exit={{ opacity: 0, y: reduced ? 0 : -7, transition: { duration: .13 } }}>
      <div className="field-reel-card">
        <p className="field-reel-type"><Icon size={15} aria-hidden />{scene.label}</p>
        <h3>{scene.headline}</h3>
        <dl>
          {scene.rows.map(([key, value]) => <div key={key}><dt>{key}</dt><dd>{value}</dd></div>)}
        </dl>
      </div>
      <p className="field-reel-note"><Check size={15} aria-hidden />{scene.note}</p>
    </motion.div>
  );
}

export function HeroReel() {
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);
  const reel = useRef<HTMLElement>(null);
  const art = useRef<HTMLDivElement>(null);
  const label = useId();
  const reduced = useReducedMotion() === true;
  const visible = useInView(reel, { amount: 0.3 });
  const rotating = visible && !reduced && !paused && !hovered && !focused;
  const SceneIcon = scenes[index].icon;

  useEffect(() => {
    if (!rotating) return;
    const timer = window.setTimeout(() => setIndex((active) => (active + 1) % scenes.length), 7300);
    return () => window.clearTimeout(timer);
  }, [index, rotating]);

  useGSAP(() => {
    const region = reel.current;
    const image = art.current;
    if (!region || !image) return;
    const media = gsap.matchMedia();
    media.add("(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)", () => {
      const moveX = gsap.quickTo(image, "x", { duration: 0.6, ease: "power3.out" });
      const moveY = gsap.quickTo(image, "y", { duration: 0.6, ease: "power3.out" });
      function move(event: PointerEvent) {
        if (!region) return;
        const rect = region.getBoundingClientRect();
        moveX((event.clientX - rect.left - rect.width / 2) * 0.029);
        moveY((event.clientY - rect.top - rect.height / 2) * 0.029);
      }
      function reset() { moveX(0); moveY(0); }
      region.addEventListener("pointermove", move);
      region.addEventListener("pointerleave", reset);
      return () => {
        region.removeEventListener("pointermove", move);
        region.removeEventListener("pointerleave", reset);
      };
    });
    return () => media.revert();
  }, { scope: reel });

  function turn(delta: number) {
    setPaused(true);
    setIndex((active) => (active + delta + scenes.length) % scenes.length);
  }

  return (
    <section className="field-reel" data-scene={index} aria-labelledby={label} ref={reel}
      onMouseEnter={() => setHovered(true)} onMouseLeave={() => setHovered(false)}
      onFocusCapture={() => setFocused(true)}
      onBlurCapture={(event) => { if (!event.currentTarget.contains(event.relatedTarget)) setFocused(false); }}>
      <div className="field-reel-art" ref={art} aria-hidden="true">
        <motion.div className="field-reel-image" initial={false}
          animate={reduced ? { scale: 1, x: 0, y: 0 } : scenes[index].look}
          transition={{ duration: reduced ? 0 : .62, ease: [.22, 1, .36, 1] }}>
          <Image src="/release-lab.webp" alt="" fill sizes="(max-width: 860px) 93vw, 614px" preload />
        </motion.div>
      </div>
      <div className="field-reel-emblems" aria-hidden="true">
        <AnimatePresence initial={false}>
          <motion.span key={index} initial={{ opacity: 0, scale: reduced ? 1 : .84 }}
            animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0 }} transition={{ duration: reduced ? .12 : .23 }}>
            <SceneIcon size={36} strokeWidth={1.4} />
          </motion.span>
        </AnimatePresence>
      </div>
      <header className="field-reel-header">
        <h2 id={label}><GitBranch size={15} aria-hidden /> demo / storefront</h2><span>Example</span>
      </header>
      <div className="field-reel-screen" aria-live={rotating ? "off" : "polite"} aria-atomic="true">
        <AnimatePresence initial={false}>
          <ReelSlide key={index} scene={scenes[index]} reduced={reduced} />
        </AnimatePresence>
      </div>
      <div className="field-reel-controls">
        <div className="field-reel-steps" aria-label="Choose an example">
          {scenes.map(({ label }, step) => (
            <button key={label} aria-label={label} aria-pressed={index === step} type="button"
              onClick={() => { setPaused(true); setIndex(step); }}><span /></button>
          ))}
        </div>
        <div className="field-reel-arrows">
          <button className="field-reel-autoplay" type="button" aria-label={paused ? "Play examples" : "Pause examples"}
            onClick={() => setPaused((value) => !value)}>{paused ? <Play size={16} aria-hidden /> : <Pause size={16} aria-hidden />}</button>
          <button type="button" aria-label="Previous example" onClick={() => turn(-1)}><ArrowLeft size={18} aria-hidden /></button>
          <button type="button" aria-label="Next example" onClick={() => turn(1)}><ArrowRight size={18} aria-hidden /></button>
        </div>
      </div>
    </section>
  );
}
