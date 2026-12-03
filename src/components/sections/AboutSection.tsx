"use client";

import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useLayoutEffect, useRef } from "react";

export function AboutSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const headingZoneRef = useRef<HTMLDivElement>(null);
  const headingMotionRef = useRef<HTMLDivElement>(null);
  const headingHoverRef = useRef<HTMLDivElement>(null);
  const paragraphZoneRef = useRef<HTMLDivElement>(null);
  const paragraphMotionRef = useRef<HTMLDivElement>(null);
  const paragraphHoverRef = useRef<HTMLDivElement>(null);
  const circleBackRef = useRef<HTMLDivElement>(null);
  const circleFrontRef = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    const section = sectionRef.current;
    const headingZone = headingZoneRef.current;
    const headingMotion = headingMotionRef.current;
    const headingHover = headingHoverRef.current;
    const paragraphZone = paragraphZoneRef.current;
    const paragraphMotion = paragraphMotionRef.current;
    const paragraphHover = paragraphHoverRef.current;
    const circleBack = circleBackRef.current;
    const circleFront = circleFrontRef.current;

    if (
      !section ||
      !headingZone ||
      !headingMotion ||
      !headingHover ||
      !paragraphZone ||
      !paragraphMotion ||
      !paragraphHover ||
      !circleBack ||
      !circleFront
    ) {
      return;
    }

    const prefersReducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;

    if (prefersReducedMotion) {
      gsap.set([headingMotion, paragraphMotion, headingHover, paragraphHover], {
        clearProps: "transform,opacity",
      });
      gsap.set(circleBack, { opacity: 0.42, clearProps: "transform" });
      gsap.set(circleFront, { opacity: 0.82, clearProps: "transform" });
      return;
    }

    gsap.registerPlugin(ScrollTrigger);

    const mm = gsap.matchMedia();
    mm.add("(min-width: 1024px)", () => {
      const entrance = gsap.timeline({
        scrollTrigger: {
          trigger: section,
          start: "top bottom",
          end: "top top",
          scrub: 0.55,
        },
      });

      entrance
        .fromTo(
          headingMotion,
          { x: -104, opacity: 0 },
          { x: 0, opacity: 1, duration: 0.72, ease: "none" },
        )
        .fromTo(
          paragraphMotion,
          { x: -80, opacity: 0 },
          { x: 0, opacity: 1, duration: 0.68, ease: "none" },
          0.16,
        )
        .fromTo(
          circleBack,
          { opacity: 0 },
          {
            opacity: 0.42,
            duration: 0.28,
            ease: "none",
          },
          0.42,
        )
        .fromTo(
          circleFront,
          { opacity: 0 },
          {
            opacity: 0.82,
            duration: 0.3,
            ease: "none",
          },
          0.54,
        );
    });
    mm.add("(max-width: 1023px)", () => {
      const entrance = gsap.timeline({
        scrollTrigger: {
          trigger: section,
          start: "top 85%",
          end: "top 45%",
          scrub: 0.4,
        },
      });

      entrance
        .fromTo(
          headingMotion,
          { y: 28, opacity: 0 },
          { y: 0, opacity: 1, duration: 0.7, ease: "none" },
        )
        .fromTo(
          paragraphMotion,
          { y: 20, opacity: 0 },
          { y: 0, opacity: 1, duration: 0.65, ease: "none" },
          0.15,
        );
    });

    const bindHoverScale = (
      zone: HTMLDivElement,
      target: HTMLDivElement,
      hoverScale: number,
    ) => {
      const handleEnter = (event: PointerEvent) => {
        if (event.pointerType !== "mouse" && event.pointerType !== "pen") {
          return;
        }

        gsap.to(target, {
          scale: hoverScale,
          duration: 0.3,
          ease: "power3.out",
          overwrite: true,
        });
      };
      const handleLeave = (event: PointerEvent) => {
        if (event.pointerType !== "mouse" && event.pointerType !== "pen") {
          return;
        }

        gsap.to(target, {
          scale: 1,
          duration: 0.32,
          ease: "power3.out",
          overwrite: true,
        });
      };

      zone.addEventListener("pointerenter", handleEnter);
      zone.addEventListener("pointerleave", handleLeave);

      return () => {
        zone.removeEventListener("pointerenter", handleEnter);
        zone.removeEventListener("pointerleave", handleLeave);
      };
    };

    gsap.set([headingHover, paragraphHover], {
      transformOrigin: "left center",
    });
    const unbindHeading = bindHoverScale(headingZone, headingHover, 1.025);
    const unbindParagraph = bindHoverScale(
      paragraphZone,
      paragraphHover,
      1.035,
    );

    return () => {
      unbindHeading();
      unbindParagraph();
      gsap.killTweensOf([headingHover, paragraphHover]);
      mm.revert();
    };
  }, []);

  return (
    <section
      ref={sectionRef}
      id="about"
      data-navbar-bg="#e6ded4"
      className="relative flex min-h-0 items-center overflow-hidden bg-base px-5 pb-10 pt-20 sm:px-6 sm:pb-12 sm:pt-24 lg:min-h-screen lg:bg-surface lg:py-16"
      aria-labelledby="about-title"
    >
      <div className="relative w-full">
        <div
          className="pointer-events-none absolute inset-0 mx-auto hidden w-full max-w-3xl lg:block"
          aria-hidden="true"
        >
          <div className="absolute bottom-0 -right-16 h-full w-56">
            <div
              ref={circleBackRef}
              className="absolute bottom-0 left-0 z-0 size-56 rounded-full bg-[#b18763] opacity-0"
            />
            <div
              ref={circleFrontRef}
              className="absolute left-0 top-0 z-1 size-56 rounded-full bg-[#9a7150] opacity-0"
            />
          </div>
        </div>
        <div
          ref={headingZoneRef}
          data-cursor-capsule=""
          data-cursor-capsule-group="about"
          data-cursor-label="About Me"
          className="relative w-full lg:-mx-6 lg:w-[calc(100%+3rem)]"
        >
          <div ref={headingMotionRef} className="mx-auto w-full max-w-3xl">
            <div ref={headingHoverRef} className="origin-left will-change-transform">
              <h2
                id="about-title"
                className="m-0 max-w-[38rem] text-[clamp(2rem,8vw,4.75rem)] leading-[1.02] tracking-[-0.05em] lg:leading-[0.98] lg:tracking-[-0.06em]"
              >
                A little about the person behind the work.
              </h2>
            </div>
          </div>
        </div>
        <div
          ref={paragraphZoneRef}
          data-cursor-capsule=""
          data-cursor-capsule-group="about"
          data-cursor-label="About Me"
          className="relative mt-5 w-full sm:mt-6 lg:-mx-6 lg:w-[calc(100%+3rem)]"
        >
          <div ref={paragraphMotionRef} className="mx-auto w-full max-w-3xl">
            <div ref={paragraphHoverRef} className="origin-left will-change-transform">
              <p className="m-0 max-w-[34rem] text-base leading-[1.7] text-secondary sm:text-[1.1rem]">
                I’m a software engineer focused on building thoughtful digital products. I work across the stack and care about the details that make software clear, useful, and enjoyable to use.
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
