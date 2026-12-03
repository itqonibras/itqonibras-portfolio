"use client";

import gsap from "gsap";
import { useLayoutEffect, useRef } from "react";

type RotatingWordProps = {
  words: readonly string[];
  className?: string;
};

export function RotatingWord({ words, className = "" }: RotatingWordProps) {
  const slotRef = useRef<HTMLSpanElement>(null);
  const currentRef = useRef<HTMLSpanElement>(null);
  const nextRef = useRef<HTMLSpanElement>(null);
  const measureRefs = useRef<Array<HTMLSpanElement | null>>([]);

  useLayoutEffect(() => {
    const slot = slotRef.current;
    const current = currentRef.current;
    const next = nextRef.current;

    if (!slot || !current || !next) {
      return;
    }

    let currentIndex = 0;
    let ticker: gsap.core.Timeline | null = null;
    let isDisposed = false;

    const setIdleState = (index: number) => {
      const safeIndex = words.length > 0 ? index % words.length : 0;
      const nextIndex = words.length > 1 ? (safeIndex + 1) % words.length : 0;

      current.textContent = words[safeIndex] ?? "";
      next.textContent = words[nextIndex] ?? "";

      gsap.killTweensOf([current, next]);
      gsap.set(current, { autoAlpha: 1, yPercent: 0 });
      gsap.set(next, { autoAlpha: 0, yPercent: -115 });
    };

    const measureWords = () => {
      const measurements = measureRefs.current
        .map((word) => word?.getBoundingClientRect())
        .filter((rect): rect is DOMRect => Boolean(rect));

      if (!measurements.length) {
        return;
      }

      const widestWord = Math.max(
        ...measurements.map((measurement) => measurement.width),
      );
      const tallestWord = Math.max(
        ...measurements.map((measurement) => measurement.height),
      );

      gsap.set(slot, {
        width: widestWord + 12,
        height: tallestWord + 8,
      });
    };

    let lastViewportWidth = window.innerWidth;
    const handleWidthResize = () => {
      if (window.innerWidth === lastViewportWidth) {
        return;
      }

      lastViewportWidth = window.innerWidth;
      measureWords();
    };

    measureWords();
    document.fonts?.ready.then(() => {
      if (!isDisposed) {
        measureWords();
      }
    });
    window.addEventListener("resize", handleWidthResize);

    setIdleState(0);

    if (
      words.length < 2 ||
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      return () => {
        isDisposed = true;
        window.removeEventListener("resize", handleWidthResize);
        gsap.killTweensOf([current, next]);
      };
    }

    const startCycle = () => {
      if (isDisposed) {
        return;
      }

      const incomingIndex = (currentIndex + 1) % words.length;

      setIdleState(currentIndex);
      ticker = gsap.timeline({
        onComplete: () => {
          currentIndex = incomingIndex;
          startCycle();
        },
      });

      ticker
        .to({}, { duration: 2.1 })
        .set(next, { autoAlpha: 1, yPercent: -115 })
        .to(current, {
          yPercent: 115,
          duration: 0.55,
          ease: "power3.inOut",
        })
        .to(
          next,
          {
            yPercent: 0,
            duration: 0.55,
            ease: "power3.inOut",
          },
          "<",
        );
    };

    const handleResize = () => {
      if (window.innerWidth === lastViewportWidth) {
        return;
      }

      lastViewportWidth = window.innerWidth;
      measureWords();
      ticker?.kill();
      startCycle();
    };

    window.removeEventListener("resize", handleWidthResize);
    window.addEventListener("resize", handleResize);
    startCycle();

    return () => {
      isDisposed = true;
      window.removeEventListener("resize", handleResize);
      ticker?.kill();
      gsap.killTweensOf([current, next]);
    };
  }, [words]);

  const initialWord = words[0] ?? "";
  const nextWord = words[1] ?? initialWord;

  return (
    <span
      ref={slotRef}
      aria-hidden="true"
      className={`relative inline-block max-w-full align-baseline overflow-hidden ${className}`}
    >
      <span className="pointer-events-none absolute left-0 top-0 invisible whitespace-nowrap">
        {words.map((word, index) => (
          <span
            key={word}
            ref={(element) => {
              measureRefs.current[index] = element;
            }}
            className="inline-block whitespace-nowrap leading-[1.1]"
          >
            {word}
          </span>
        ))}
      </span>
      <span className="absolute inset-0 overflow-hidden whitespace-nowrap">
        <span
          ref={currentRef}
          className="absolute inset-x-0 top-0 block leading-[1.1]"
        >
          {initialWord}
        </span>
        <span
          ref={nextRef}
          className="absolute inset-x-0 top-0 block leading-[1.1] opacity-0"
        >
          {nextWord}
        </span>
      </span>
    </span>
  );
}
