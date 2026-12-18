"use client";

import { useRef, type ReactNode } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";

gsap.registerPlugin(ScrollTrigger, useGSAP);

export function StoryMotion({ children }: { children: ReactNode }) {
  const story = useRef<HTMLElement>(null);

  useGSAP(() => {
    const media = gsap.matchMedia();

    media.add("(prefers-reduced-motion: no-preference)", () => {
      const sections = gsap.utils.toArray<HTMLElement>("[data-story-reveal]", story.current);

      for (const section of sections) {
        if (section.getBoundingClientRect().top < window.innerHeight * 0.9) continue;
        gsap.fromTo(section, { y: 20, opacity: 0.72 }, {
          y: 0,
          opacity: 1,
          duration: 0.65,
          ease: "power3.out",
          immediateRender: false,
          clearProps: "transform,opacity",
          scrollTrigger: { trigger: section, start: "top 92%", once: true },
        });
      }
    });

    media.add("(min-width: 760px) and (prefers-reduced-motion: no-preference)", () => {
      const image = story.current?.querySelector("[data-story-image]");
      if (!image) return;

      gsap.fromTo(image, { scale: 1.12, yPercent: -2 }, {
        scale: 1.06,
        yPercent: 2,
        ease: "none",
        scrollTrigger: { trigger: image.parentElement, start: "top bottom", end: "bottom top", scrub: 0.8 },
      });
    });

    return () => media.revert();
  }, { scope: story });

  return <main ref={story} className="launch-home flex-1" id="main-content" tabIndex={-1}>{children}</main>;
}
