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

    if (!slot || !current || !next || words.length < 2) {
      return;
    }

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

    measureWords();
    window.addEventListener("resize", measureWords);

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      return () => window.removeEventListener("resize", measureWords);
    }

    gsap.set(current, { yPercent: 0 });
    gsap.set(next, { yPercent: -110 });

    let currentIndex = 0;
    const context = gsap.context(() => {
      const ticker = gsap.timeline({
        repeat: -1,
        repeatDelay: 0.1,
        onRepeat: () => {
          currentIndex = (currentIndex + 1) % words.length;
          current.textContent = words[currentIndex];
          next.textContent = words[(currentIndex + 1) % words.length];
          gsap.set(current, { yPercent: 0 });
          gsap.set(next, { yPercent: -110 });
        },
      });

      ticker
        .to({}, { duration: 2.1 })
        .to(current, {
          yPercent: 110,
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
    }, slot);

    return () => {
      window.removeEventListener("resize", measureWords);
      context.revert();
    };
  }, [words]);

  const initialWord = words[0] ?? "";
  const nextWord = words[1] ?? initialWord;

  return (
    <span
      ref={slotRef}
      aria-hidden="true"
      className={`relative inline-block align-baseline overflow-hidden ${className}`}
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
          className="absolute inset-x-0 top-0 block leading-[1.1]"
        >
          {nextWord}
        </span>
      </span>
    </span>
  );
}
