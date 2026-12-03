"use client";

import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Lenis from "lenis";
import { setLenisInstance } from "@/lib/lenis";
import { useLayoutEffect } from "react";

const SNAP_IDLE_DELAY_MS = 160;
const SNAP_MAX_VELOCITY = 0.6;
const SNAP_MIN_DISTANCE = 4;
const SNAP_MAX_VIEWPORT_RATIO = 0.15;
const SNAP_DURATION = 0.55;

export function SmoothScroll() {
  useLayoutEffect(() => {
    gsap.registerPlugin(ScrollTrigger);
    ScrollTrigger.config({ ignoreMobileResize: true });

    const prefersReducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    const hasCoarsePointer = window.matchMedia("(pointer: coarse)").matches;

    if (prefersReducedMotion || hasCoarsePointer) {
      return;
    }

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

    let snapTimer: number | null = null;
    let isSnapping = false;
    let lastDirection = 0;

    const clearSnapTimer = () => {
      if (snapTimer !== null) {
        window.clearTimeout(snapTimer);
        snapTimer = null;
      }
    };

    const cancelSnap = () => {
      clearSnapTimer();
      isSnapping = false;
    };

    const snapToNearestSection = () => {
      snapTimer = null;

      if (
        isSnapping ||
        lastDirection === 0 ||
        window.innerWidth < 1024 ||
        lenis.isStopped ||
        document.documentElement.dataset.introLoading === "true"
      ) {
        return;
      }

      if (Math.abs(lenis.velocity) > SNAP_MAX_VELOCITY) {
        snapTimer = window.setTimeout(snapToNearestSection, SNAP_IDLE_DELAY_MS);
        return;
      }

      const sections = Array.from(
        document.querySelectorAll<HTMLElement>("main > section[id]"),
      );

      if (sections.length === 0) {
        return;
      }

      const maxSnapDistance = window.innerHeight * SNAP_MAX_VIEWPORT_RATIO;
      let nearestTargetY: number | null = null;
      let smallestDistance = Number.POSITIVE_INFINITY;

      for (const section of sections) {
        const rawTargetY = Math.max(
          0,
          Math.min(lenis.limit, section.getBoundingClientRect().top + lenis.scroll),
        );
        const delta = rawTargetY - lenis.scroll;

        if (
          (lastDirection > 0 && delta <= 0) ||
          (lastDirection < 0 && delta >= 0)
        ) {
          continue;
        }

        const distance = Math.abs(delta);

        if (distance < smallestDistance) {
          smallestDistance = distance;
          nearestTargetY = rawTargetY;
        }
      }

      if (
        nearestTargetY === null ||
        smallestDistance <= SNAP_MIN_DISTANCE ||
        smallestDistance > maxSnapDistance
      ) {
        return;
      }

      isSnapping = true;
      lastDirection = 0;
      lenis.scrollTo(nearestTargetY, {
        duration: SNAP_DURATION,
        easing: (t) => 1 - Math.pow(1 - t, 3),
        onComplete: () => {
          isSnapping = false;
        },
      });
    };

    const scheduleSnap = () => {
      if (isSnapping) {
        return;
      }

      clearSnapTimer();
      snapTimer = window.setTimeout(snapToNearestSection, SNAP_IDLE_DELAY_MS);
    };

    const handleIntroComplete = () => {
      cancelSnap();
      lastDirection = 0;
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

      if (!isSnapping && instance.direction !== 0 && window.innerWidth >= 1024) {
        lastDirection = instance.direction;
        scheduleSnap();
      }
    };
    const updateLenis = (time: number) => {
      lenis.raf(time * 1000);
    };

    lenis.on("scroll", handleLenisScroll);
    document.addEventListener("portfolio:intro-complete", handleIntroComplete);
    window.addEventListener("wheel", cancelSnap, { passive: true });
    window.addEventListener("pointerdown", cancelSnap, { passive: true });
    window.addEventListener("keydown", cancelSnap);
    gsap.ticker.add(updateLenis);
    gsap.ticker.lagSmoothing(0);
    ScrollTrigger.refresh();

    return () => {
      cancelSnap();
      lenis.off("scroll", handleLenisScroll);
      document.removeEventListener(
        "portfolio:intro-complete",
        handleIntroComplete,
      );
      window.removeEventListener("wheel", cancelSnap);
      window.removeEventListener("pointerdown", cancelSnap);
      window.removeEventListener("keydown", cancelSnap);
      gsap.ticker.remove(updateLenis);
      lenis.destroy();
      setLenisInstance(null);
      gsap.ticker.lagSmoothing(500, 33);
    };
  }, []);

  return null;
}
