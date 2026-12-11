"use client";

import { useState } from "react";
import Image from "next/image";
import { Pause, Play } from "lucide-react";

export function HeroScene() {
  const [paused, setPaused] = useState(false);

  return (
    <>
      <div className="release-hero-media" data-paused={paused} aria-hidden="true">
        <Image
          src="/release-night.webp"
          alt=""
          fill
          sizes="100vw"
          preload
          className="release-hero-image"
        />
      </div>
      <button
        className="release-motion-toggle"
        type="button"
        onClick={() => setPaused(!paused)}
        aria-label={paused ? "Play background animation" : "Pause background animation"}
      >
        {paused ? <Play size={16} aria-hidden /> : <Pause size={16} aria-hidden />}
      </button>
    </>
  );
}
