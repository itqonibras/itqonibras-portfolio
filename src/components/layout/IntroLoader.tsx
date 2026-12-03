"use client";

import gsap from "gsap";
import { useLayoutEffect, useRef } from "react";

import { getLenisInstance } from "@/lib/lenis";

const INTRO_EXIT_DURATION = 0.9;
const INTRO_TEXT_HOLD = 1.5;
const MOBILE_VIEWPORT_MAX_WIDTH = 768;
const MOBILE_VIEWPORT_MIN_ASPECT_RATIO = 1.15;

type IntroState = "checking" | "unsupported" | "intro" | "ready";

function isUnsupportedViewport() {
  return (
    window.innerWidth < MOBILE_VIEWPORT_MAX_WIDTH &&
    window.innerHeight > window.innerWidth * MOBILE_VIEWPORT_MIN_ASPECT_RATIO
  );
}

export function IntroLoader() {
  const overlayRef = useRef<HTMLDivElement>(null);
  const copyFrameRef = useRef<HTMLDivElement>(null);
  const hiRef = useRef<HTMLSpanElement>(null);
  const remainderClipRef = useRef<HTMLSpanElement>(null);
  const remainderRef = useRef<HTMLSpanElement>(null);
  const blockerRef = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    const overlay = overlayRef.current;
    const copyFrame = copyFrameRef.current;
    const hi = hiRef.current;
    const remainderClip = remainderClipRef.current;
    const remainder = remainderRef.current;
    const blocker = blockerRef.current;

    if (!overlay || !copyFrame || !hi || !remainderClip || !remainder || !blocker) {
      return;
    }

    let state: IntroState = "checking";
    let isCancelled = false;
    let isScrollLocked = false;
    let introTimeline: gsap.core.Timeline | null = null;
    const previousScrollRestoration = window.history.scrollRestoration;
    const previousHtmlOverflow = document.documentElement.style.overflow;
    const previousBodyOverflow = document.body.style.overflow;

    const preventScroll = (event: Event) => {
      event.preventDefault();
    };
    const preventKeyboardScroll = (event: KeyboardEvent) => {
      const scrollKeys = new Set([
        " ",
        "ArrowDown",
        "ArrowUp",
        "PageDown",
        "PageUp",
        "Home",
        "End",
      ]);

      if (scrollKeys.has(event.key)) {
        event.preventDefault();
      }
    };

    const resetScrollPosition = () => {
      window.scrollTo(0, 0);
      getLenisInstance()?.scrollTo(0, { immediate: true, force: true });
    };

    const lockScroll = () => {
      if (isScrollLocked) {
        return;
      }

      isScrollLocked = true;
      window.history.scrollRestoration = "manual";
      document.documentElement.dataset.introLoading = "true";
      document.documentElement.style.overflow = "hidden";
      document.body.style.overflow = "hidden";
      getLenisInstance()?.stop();
      document.addEventListener("wheel", preventScroll, { passive: false });
      document.addEventListener("touchmove", preventScroll, { passive: false });
      document.addEventListener("keydown", preventKeyboardScroll);
    };

    const unlockScroll = () => {
      if (!isScrollLocked) {
        return;
      }

      isScrollLocked = false;
      document.documentElement.style.overflow = previousHtmlOverflow;
      document.body.style.overflow = previousBodyOverflow;
      document.documentElement.removeAttribute("data-intro-loading");
      window.history.scrollRestoration = previousScrollRestoration;
      document.removeEventListener("wheel", preventScroll);
      document.removeEventListener("touchmove", preventScroll);
      document.removeEventListener("keydown", preventKeyboardScroll);
      document.dispatchEvent(new CustomEvent("portfolio:intro-complete"));
    };

    const showOverlay = () => {
      gsap.set(overlay, {
        autoAlpha: 1,
        pointerEvents: "auto",
        yPercent: 0,
      });
    };

    const showBlocker = () => {
      introTimeline?.kill();
      introTimeline = null;
      state = "unsupported";
      lockScroll();
      showOverlay();
      gsap.set(copyFrame, { display: "none" });
      gsap.set(blocker, { display: "flex", autoAlpha: 1 });
    };

    const measureAndPrepareIntro = () => {
      const hiWidth = hi.getBoundingClientRect().width;
      const remainderWidth = remainder.getBoundingClientRect().width;
      const lineHeight = Math.max(
        hi.getBoundingClientRect().height,
        remainder.getBoundingClientRect().height,
      );
      const fullWidth = hiWidth + remainderWidth;
      const initialHiX = (fullWidth - hiWidth) / 2;
      const prefersReducedMotion = window.matchMedia(
        "(prefers-reduced-motion: reduce)",
      ).matches;

      gsap.set(copyFrame, {
        display: "inline-block",
        width: fullWidth,
        height: lineHeight,
      });
      gsap.set(hi, {
        position: "absolute",
        left: 0,
        top: 0,
        opacity: prefersReducedMotion ? 1 : 0,
        x: prefersReducedMotion ? 0 : initialHiX,
      });
      gsap.set(remainderClip, {
        position: "absolute",
        left: hiWidth,
        top: 0,
        width: prefersReducedMotion ? remainderWidth : 0,
        height: lineHeight,
      });
      gsap.set(remainder, { display: "inline-block" });
      gsap.set(blocker, { display: "none", autoAlpha: 0 });

      return {
        prefersReducedMotion,
        remainderWidth,
      };
    };

    const finishIntro = () => {
      if (isCancelled || state !== "intro") {
        return;
      }

      state = "ready";
      unlockScroll();
      overlay.style.pointerEvents = "none";
      overlay.style.visibility = "hidden";
    };

    const startIntroTimeline = () => {
      if (isCancelled || state !== "intro") {
        return;
      }

      const { prefersReducedMotion, remainderWidth } = measureAndPrepareIntro();

      if (prefersReducedMotion) {
        introTimeline = gsap
          .timeline({ onComplete: finishIntro })
          .to({}, { duration: 0.45 })
          .to(overlay, {
            yPercent: -100,
            duration: 0.25,
            ease: "power2.out",
          });
        return;
      }

      introTimeline = gsap
        .timeline({ onComplete: finishIntro })
        .to(hi, {
          opacity: 1,
          duration: 0.22,
          ease: "power2.out",
        })
        .to({}, { duration: 0.3 })
        .to(hi, {
          x: 0,
          duration: 0.62,
          ease: "power3.inOut",
        })
        .to(
          remainderClip,
          {
            width: remainderWidth,
            duration: 0.56,
            ease: "power3.inOut",
          },
          "-=0.1",
        )
        .to({}, { duration: INTRO_TEXT_HOLD })
        .to(overlay, {
          yPercent: -100,
          duration: INTRO_EXIT_DURATION,
          ease: "power4.inOut",
        });
    };

    const runIntro = () => {
      if (isCancelled || state === "intro") {
        return;
      }

      state = "intro";
      lockScroll();
      resetScrollPosition();
      showOverlay();
      gsap.set(hi, { opacity: 0 });
      gsap.set(blocker, { display: "none", autoAlpha: 0 });

      if (document.fonts?.ready) {
        void document.fonts.ready.then(startIntroTimeline);
      } else {
        startIntroTimeline();
      }
    };

    const evaluateViewport = () => {
      if (isUnsupportedViewport()) {
        if (state !== "unsupported") {
          showBlocker();
        }
        return;
      }

      if (state === "checking" || state === "unsupported") {
        runIntro();
      }
    };

    const handleResize = () => {
      const unsupported = isUnsupportedViewport();

      if (unsupported && state !== "unsupported") {
        showBlocker();
        return;
      }

      if (!unsupported && state === "unsupported") {
        runIntro();
      }
    };

    document.documentElement.dataset.introLoading = "true";
    lockScroll();
    evaluateViewport();
    window.addEventListener("resize", handleResize);

    return () => {
      isCancelled = true;
      introTimeline?.kill();
      window.removeEventListener("resize", handleResize);
      unlockScroll();
      overlay.style.pointerEvents = "none";
      overlay.style.visibility = "hidden";
    };
  }, []);

  return (
    <div
      ref={overlayRef}
      className="fixed inset-0 z-[20000] flex items-center justify-center bg-surface px-6 text-primary"
    >
      <div
        ref={copyFrameRef}
        aria-hidden="true"
        className="relative inline-flex items-baseline whitespace-nowrap font-sans text-[clamp(2.5rem,7vw,5rem)] font-normal leading-none tracking-[-0.05em] text-primary"
      >
        <span ref={hiRef}>Hi</span>
        <span
          ref={remainderClipRef}
          className="inline-block h-[1.1em] w-0 overflow-hidden"
        >
          <span ref={remainderRef} className="whitespace-nowrap">
            , I&apos;m Nibras
          </span>
        </span>
      </div>
      <div
        ref={blockerRef}
        role="status"
        aria-labelledby="viewport-blocker-title"
        className="hidden max-w-md flex-col items-center text-center"
      >
        <h1
          id="viewport-blocker-title"
          className="m-0 text-[clamp(2rem,7vw,3.5rem)] font-normal leading-[1.05] tracking-[-0.04em]"
        >
          Best viewed on a larger screen.
        </h1>
        <p className="m-0 mt-5 max-w-sm text-[1.05rem] leading-relaxed text-secondary">
          This portfolio is currently designed for desktop.
        </p>
        <p className="m-0 mt-1 text-[1.05rem] leading-relaxed text-secondary">
          Please visit again from a laptop or desktop.
        </p>
      </div>
    </div>
  );
}
