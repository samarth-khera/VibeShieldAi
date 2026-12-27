"use client";

import { useRef } from "react";
import Image from "next/image";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";

gsap.registerPlugin(ScrollTrigger, useGSAP);

export function HeroScene({ children }: { children: React.ReactNode }) {
  const stage = useRef<HTMLElement>(null);

  useGSAP(() => {
    const media = gsap.matchMedia();
    media.add("(min-width: 768px) and (prefers-reduced-motion: no-preference)", () => {
      gsap.fromTo(".launch-stage-image", { scale: 1.02, yPercent: -2 }, {
        scale: 1.13,
        yPercent: 4,
        ease: "none",
        scrollTrigger: { trigger: stage.current, start: "top 88%", end: "bottom 40%", scrub: 0.65 },
      });
    });
    return () => media.revert();
  }, { scope: stage });

  return (
    <section id="how-it-works" className="launch-stage" aria-labelledby="walkthrough-title" ref={stage}>
      <div className="launch-stage-media" aria-hidden="true">
        <Image src="/graphite-shell.webp" className="launch-stage-image" alt="" fill sizes="(max-width: 1344px) 100vw, 1280px" preload />
      </div>
      {children}
    </section>
  );
}
