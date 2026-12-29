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
      const photo = story.current?.querySelector<HTMLElement>("[data-field-image]");
      const frame = photo?.parentElement;

      if (photo && frame) {
        gsap.fromTo(photo, { yPercent: -2, scale: 1.015 }, {
          scale: 1.065,
          yPercent: 5,
          ease: "none",
          scrollTrigger: {
            trigger: frame,
            start: "clamp(top 82%)",
            end: "bottom top",
            scrub: 0.65,
          },
        });
      }

      const image = story.current?.querySelector("[data-story-image]");
      if (!image) return;

      gsap.fromTo(image, { scale: 1.12, yPercent: -2 }, {
        scale: 1.06,
        yPercent: 2,
        ease: "none",
        scrollTrigger: { trigger: image.parentElement, start: "top bottom", end: "bottom top", scrub: 0.8 },
      });
    });

    media.add("(min-width: 761px) and (hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)", () => {
      const image = story.current?.querySelector<HTMLElement>("[data-field-image] img");
      const hero = image?.closest<HTMLElement>(".field-hero-art");
      if (!image || !hero) return;

      const moveX = gsap.quickTo(image, "x", { duration: 0.5, ease: "power3.out" });
      const moveY = gsap.quickTo(image, "y", { duration: 0.5, ease: "power3.out" });
      gsap.set(image, { scale: 1.025 });

      const move = (event: PointerEvent) => {
        if (event.pointerType !== "mouse") return;
        const { left, top, width, height } = hero.getBoundingClientRect();
        moveX(((event.clientX - left) / width - 0.5) * 18);
        moveY(((event.clientY - top) / height - 0.5) * 12);
      };

      function reset() {
        moveX(0);
        moveY(0);
      }

      hero.addEventListener("pointermove", move);
      hero.addEventListener("pointerleave", reset);
      return () => {
        hero.removeEventListener("pointermove", move);
        hero.removeEventListener("pointerleave", reset);
      };
    });

    return () => media.revert();
  }, { scope: story });

  return <main ref={story} className="launch-home flex-1" id="main-content" tabIndex={-1}>{children}</main>;
}
