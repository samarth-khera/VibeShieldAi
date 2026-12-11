"use client";

import { useRef } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { ProductPreview } from "./product-preview";

gsap.registerPlugin(ScrollTrigger, useGSAP);

export function HeroScene() {
  const stage = useRef<HTMLElement>(null);

  useGSAP(() => {
    const media = gsap.matchMedia();
    media.add("(min-width: 768px) and (prefers-reduced-motion: no-preference)", () => {
      gsap.fromTo(".launch-stage-image", { scale: 1.11 }, {
        scale: 1,
        ease: "none",
        scrollTrigger: { trigger: stage.current, start: "top 90%", end: "bottom 65%", scrub: 0.8 },
      });
    });
    return () => media.revert();
  }, { scope: stage });

  return (
    <figure className="launch-stage" ref={stage}>
      <div className="launch-stage-media" aria-hidden="true">
        <Image src="/graphite-shell.webp" className="launch-stage-image" alt="" fill sizes="(max-width: 1344px) 100vw, 1280px" preload />
      </div>
      <div className="launch-stage-content">
        <ProductPreview scene="scan" />
        <Link className="launch-stage-link" href="/demo-report">Explore the sample report <ArrowUpRight size={16} aria-hidden /></Link>
      </div>
    </figure>
  );
}
