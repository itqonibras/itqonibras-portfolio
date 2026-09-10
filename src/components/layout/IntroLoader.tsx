"use client";

import gsap from "gsap";
import { useLayoutEffect, useRef } from "react";

import { getLenisInstance } from "@/lib/lenis";

const INTRO_BACKGROUND = "#5a4638";
const INTRO_EXIT_DURATION = 0.9;
const INTRO_TEXT_HOLD = 1.5;

export function IntroLoader() {
  const overlayRef = useRef<HTMLDivElement>(null);
  const copyFrameRef = useRef<HTMLDivElement>(null);
  const hiRef = useRef<HTMLSpanElement>(null);
  const remainderClipRef = useRef<HTMLSpanElement>(null);
  const remainderRef = useRef<HTMLSpanElement>(null);

  useLayoutEffect(() => {
    const overlay = overlayRef.current;
    const copyFrame = copyFrameRef.current;
    const hi = hiRef.current;
    const remainderClip = remainderClipRef.current;
    const remainder = remainderRef.current;

    if (!overlay || !copyFrame || !hi || !remainderClip || !remainder) {
      return;
    }

    let isComplete = false;
    let isCancelled = false;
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

    const unlockScroll = () => {
      if (isComplete) {
        return;
      }

      isComplete = true;
      document.documentElement.style.overflow = previousHtmlOverflow;
      document.body.style.overflow = previousBodyOverflow;
      document.documentElement.removeAttribute("data-intro-loading");
      window.history.scrollRestoration = previousScrollRestoration;
      document.dispatchEvent(new CustomEvent("portfolio:intro-complete"));
      overlay.style.pointerEvents = "none";
      overlay.style.visibility = "hidden";
    };

    const completeIntro = () => {
      if (isCancelled) {
        return;
      }

      unlockScroll();
    };

    const startIntro = () => {
      if (isCancelled) {
        return;
      }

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

      if (prefersReducedMotion) {
        introTimeline = gsap
          .timeline({ onComplete: completeIntro })
          .to({}, { duration: 0.45 })
          .to(overlay, {
            yPercent: -100,
            duration: 0.25,
            ease: "power2.out",
          });
        return;
      }

      introTimeline = gsap
        .timeline({ onComplete: completeIntro })
        .fromTo(
          hi,
          { opacity: 0 },
          { opacity: 1, duration: 0.22, ease: "power2.out" },
        )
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

    document.documentElement.dataset.introLoading = "true";
    window.history.scrollRestoration = "manual";
    window.scrollTo(0, 0);
    getLenisInstance()?.scrollTo(0, { immediate: true, force: true });
    getLenisInstance()?.stop();
    document.documentElement.style.overflow = "hidden";
    document.body.style.overflow = "hidden";
    document.addEventListener("wheel", preventScroll, { passive: false });
    document.addEventListener("touchmove", preventScroll, { passive: false });
    document.addEventListener("keydown", preventKeyboardScroll);

    const fontsReady = document.fonts?.ready;
    if (fontsReady) {
      fontsReady.then(startIntro);
    } else {
      startIntro();
    }

    return () => {
      isCancelled = true;
      introTimeline?.kill();
      document.removeEventListener("wheel", preventScroll);
      document.removeEventListener("touchmove", preventScroll);
      document.removeEventListener("keydown", preventKeyboardScroll);
      document.documentElement.style.overflow = previousHtmlOverflow;
      document.body.style.overflow = previousBodyOverflow;
      document.documentElement.removeAttribute("data-intro-loading");
      window.history.scrollRestoration = previousScrollRestoration;
    };
  }, []);

  return (
    <div
      ref={overlayRef}
      role="presentation"
      aria-label="Hi, I’m Nibras"
      className="fixed inset-0 z-[20000] flex items-center justify-center bg-[#5a4638] px-6 text-base"
      style={{ backgroundColor: INTRO_BACKGROUND }}
    >
      <div
        ref={copyFrameRef}
        aria-hidden="true"
        className="relative inline-flex items-baseline whitespace-nowrap font-sans text-[clamp(2.5rem,7vw,5rem)] font-normal leading-none tracking-[-0.05em] text-base"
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
      <span className="sr-only">Hi, I&apos;m Nibras</span>
    </div>
  );
}
