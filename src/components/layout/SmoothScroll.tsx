"use client";

import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Lenis from "lenis";
import { setLenisInstance } from "@/lib/lenis";
import { useLayoutEffect } from "react";

export function SmoothScroll() {
  useLayoutEffect(() => {
    const prefersReducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    const hasCoarsePointer = window.matchMedia("(pointer: coarse)").matches;

    if (prefersReducedMotion || hasCoarsePointer) {
      return;
    }

    gsap.registerPlugin(ScrollTrigger);

    const lenis = new Lenis({
      autoRaf: false,
      anchors: true,
      lerp: 0.1,
      respectReducedMotion: true,
      smoothWheel: true,
      stopInertiaOnNavigate: true,
      syncTouch: false,
    });
    setLenisInstance(lenis);

    const handleIntroComplete = () => {
      lenis.scrollTo(0, { immediate: true, force: true });
      lenis.start();
      ScrollTrigger.refresh();
    };
    const isIntroLoading =
      document.documentElement.dataset.introLoading === "true";

    if (isIntroLoading) {
      lenis.stop();
    }

    const handleLenisScroll = (instance: Lenis) => {
      ScrollTrigger.update();
      window.dispatchEvent(
        new CustomEvent("portfolio:lenis-scroll", {
          detail: {
            direction: instance.direction,
            velocity: instance.velocity,
          },
        }),
      );
    };
    const updateLenis = (time: number) => {
      lenis.raf(time * 1000);
    };

    lenis.on("scroll", handleLenisScroll);
    document.addEventListener("portfolio:intro-complete", handleIntroComplete);
    gsap.ticker.add(updateLenis);
    gsap.ticker.lagSmoothing(0);
    ScrollTrigger.refresh();

    return () => {
      lenis.off("scroll", handleLenisScroll);
      document.removeEventListener(
        "portfolio:intro-complete",
        handleIntroComplete,
      );
      gsap.ticker.remove(updateLenis);
      lenis.destroy();
      setLenisInstance(null);
      gsap.ticker.lagSmoothing(500, 33);
    };
  }, []);

  return null;
}
