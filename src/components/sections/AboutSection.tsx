"use client";

import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useLayoutEffect, useRef } from "react";

export function AboutSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const headingRef = useRef<HTMLHeadingElement>(null);
  const paragraphRef = useRef<HTMLParagraphElement>(null);

  useLayoutEffect(() => {
    const section = sectionRef.current;
    const heading = headingRef.current;
    const paragraph = paragraphRef.current;

    if (!section || !heading || !paragraph) {
      return;
    }

    const prefersReducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;

    if (prefersReducedMotion) {
      gsap.set([heading, paragraph], { clearProps: "transform,opacity" });
      return;
    }

    gsap.registerPlugin(ScrollTrigger);

    const context = gsap.context(() => {
      const entrance = gsap.timeline({
        scrollTrigger: {
          trigger: section,
          start: "top 80%",
          end: "top 20%",
          scrub: 0.55,
        },
      });

      entrance
        .fromTo(
          heading,
          { x: -104, opacity: 0 },
          { x: 0, opacity: 1, duration: 0.72, ease: "none" },
        )
        .fromTo(
          paragraph,
          { x: -80, opacity: 0 },
          { x: 0, opacity: 1, duration: 0.68, ease: "none" },
          0.16,
        );
    }, section);

    return () => {
      context.revert();
    };
  }, []);

  return (
    <section
      ref={sectionRef}
      id="about"
      data-navbar-bg="#e6ded4"
      className="flex min-h-screen items-center scroll-mt-20 bg-surface px-6 py-16 max-[700px]:px-4"
      aria-labelledby="about-title"
    >
      <div className="mx-auto w-full max-w-3xl">
        <h2
          ref={headingRef}
          id="about-title"
          className="m-0 max-w-[38rem] text-[clamp(2.25rem,6vw,4.75rem)] leading-[0.98] tracking-[-0.06em]"
        >
          A little about the person behind the work.
        </h2>
        <p
          ref={paragraphRef}
          className="m-0 mt-6 max-w-[34rem] text-[1.1rem] leading-[1.7] text-secondary"
        >
          I’m a software engineer focused on building thoughtful digital products. I work across the stack and care about the details that make software clear, useful, and enjoyable to use.
        </p>
      </div>
    </section>
  );
}
