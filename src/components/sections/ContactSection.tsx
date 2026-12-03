"use client";

import { CursorCta } from "@/components/ui/CursorCta";
import { RotatingWord } from "@/components/ui/RotatingWord";
import { contactDetails, contactHeadingWords } from "@/data/contact";
import { socialLinks } from "@/data/social";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useLayoutEffect, useRef } from "react";

const CONTACT_PARALLAX_Y = 560;
const MOBILE_CONTACT_PARALLAX_Y = 260;

export function ContactSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);
  const illustrationZoneRef = useRef<HTMLAnchorElement>(null);
  const circleLeftRef = useRef<HTMLDivElement>(null);
  const circleRightRef = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    const section = sectionRef.current;
    const content = contentRef.current;

    if (!section || !content) {
      return;
    }

    const prefersReducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;

    if (prefersReducedMotion) {
      gsap.set(content, { clearProps: "transform" });
      return;
    }

    gsap.registerPlugin(ScrollTrigger);

    const mm = gsap.matchMedia();
    mm.add("(min-width: 1024px)", () => {
      gsap.fromTo(
        content,
        { y: -CONTACT_PARALLAX_Y },
        {
          y: 0,
          ease: "none",
          scrollTrigger: {
            trigger: section,
            start: "top bottom",
            end: "top top",
            scrub: true,
          },
        },
      );
    });
    mm.add("(max-width: 1023px)", () => {
      gsap.set(content, { y: -MOBILE_CONTACT_PARALLAX_Y, force3D: true });
      const setContentY = gsap.quickSetter(content, "y", "px");
      let lockedViewportHeight = window.innerHeight;
      let lastWidth = window.innerWidth;
      let startY = 0;
      let endY = 1;
      let frameId: number | null = null;

      const measureBounds = () => {
        const sectionTop = section.offsetTop;
        const sectionHeight = section.offsetHeight;
        startY = Math.max(0, sectionTop - lockedViewportHeight);
        // Reserve ~80px so the curtain still reaches y=0 even when the mobile address bar hides.
        endY = Math.max(
          startY + 1,
          sectionTop + sectionHeight - lockedViewportHeight - 80,
        );
      };

      const applyParallax = () => {
        frameId = null;
        const progress = Math.max(
          0,
          Math.min(1, (window.scrollY - startY) / (endY - startY)),
        );
        setContentY(-MOBILE_CONTACT_PARALLAX_Y * (1 - progress));
      };

      const scheduleParallax = () => {
        if (frameId === null) {
          frameId = window.requestAnimationFrame(applyParallax);
        }
      };

      const handleResize = () => {
        if (window.innerWidth === lastWidth) {
          return;
        }

        lastWidth = window.innerWidth;
        lockedViewportHeight = window.innerHeight;
        measureBounds();
        applyParallax();
      };

      measureBounds();
      applyParallax();
      window.addEventListener("scroll", scheduleParallax, { passive: true });
      window.addEventListener("resize", handleResize);
      window.addEventListener("load", measureBounds);

      return () => {
        if (frameId !== null) {
          window.cancelAnimationFrame(frameId);
        }
        window.removeEventListener("scroll", scheduleParallax);
        window.removeEventListener("resize", handleResize);
        window.removeEventListener("load", measureBounds);
        gsap.set(content, { clearProps: "transform" });
      };
    });

    return () => {
      mm.revert();
    };
  }, []);

  useLayoutEffect(() => {
    const illustrationZone = illustrationZoneRef.current;
    const circleLeft = circleLeftRef.current;
    const circleRight = circleRightRef.current;

    if (!illustrationZone || !circleLeft || !circleRight) {
      return;
    }

    const prefersReducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    const duration = prefersReducedMotion ? 0 : 0.28;
    const illustrationEntrance = gsap
      .timeline({ paused: true })
      .fromTo(
        circleLeft,
        { opacity: 0 },
        { opacity: 0.42, duration, ease: "power2.out" },
      )
      .fromTo(
        circleRight,
        { opacity: 0 },
        { opacity: 0.82, duration, ease: "power2.out" },
        duration ? 0.1 : 0,
      );

    const handlePointerEnter = (event: PointerEvent) => {
      if (event.pointerType !== "mouse" && event.pointerType !== "pen") {
        return;
      }

      illustrationEntrance.play();
    };
    const handlePointerLeave = (event: PointerEvent) => {
      if (event.pointerType !== "mouse" && event.pointerType !== "pen") {
        return;
      }

      illustrationEntrance.reverse();
    };

    illustrationZone.addEventListener("pointerenter", handlePointerEnter);
    illustrationZone.addEventListener("pointerleave", handlePointerLeave);

    return () => {
      illustrationZone.removeEventListener("pointerenter", handlePointerEnter);
      illustrationZone.removeEventListener("pointerleave", handlePointerLeave);
      illustrationEntrance.kill();
    };
  }, []);

  return (
    <section
      ref={sectionRef}
      id="contact"
      data-navbar-bg="#e6ded4"
      className="relative flex min-h-[75svh] items-center overflow-hidden bg-surface px-5 py-20 sm:min-h-[80svh] sm:px-6 sm:py-24 lg:min-h-screen lg:pb-16 lg:pt-28"
      aria-labelledby="contact-title"
    >
      <div ref={contentRef} className="relative w-full">
        <a
          ref={illustrationZoneRef}
          href={`mailto:${contactDetails.email}`}
          data-cursor-capsule=""
          data-cursor-label="Say Hello"
          className="relative block w-full text-inherit no-underline lg:-mx-6 lg:w-[calc(100%+3rem)]"
        >
          <div className="relative mx-auto w-full max-w-3xl">
            <div className="relative">
              <h2
                id="contact-title"
                className="relative z-1 m-0 max-w-[38rem] text-[clamp(2rem,8vw,4.75rem)] leading-[1.02] tracking-[-0.05em] lg:leading-[0.98] lg:tracking-[-0.06em]"
              >
                <span className="sr-only">
                  Let&apos;s make something meaningful
                </span>
                <span aria-hidden="true">Let&apos;s make something </span>
                <RotatingWord words={contactHeadingWords} />
              </h2>
              <div
                className="pointer-events-none absolute inset-y-0 right-0 z-0 hidden w-[26rem] lg:block"
                aria-hidden="true"
              >
                <div className="absolute right-0 top-1/2 flex h-56 w-[26rem] -translate-y-1/2 items-start justify-end">
                  <div
                    ref={circleLeftRef}
                    className="relative z-0 size-56 shrink-0 rounded-full bg-[#b18763] opacity-0"
                  />
                  <div
                    ref={circleRightRef}
                    className="relative z-1 -ml-20 size-56 shrink-0 rounded-full bg-[#9a7150] opacity-0"
                  />
                </div>
              </div>
            </div>
          </div>
        </a>
        <div className="mx-auto w-full max-w-3xl">
          <div className="relative z-1 mt-12 grid grid-cols-1 gap-2 sm:mt-16 sm:grid-cols-3 sm:items-center sm:gap-4">
            <CursorCta
              href={`mailto:${contactDetails.email}`}
              label={contactDetails.email}
              showIcon={false}
              hitAreaClassName="-mx-3 -my-2 min-h-11 px-3 py-2 lg:min-h-0"
              className="justify-self-start"
            />
            <CursorCta
              href={socialLinks.linkedin}
              label="linkedin.com/in/itqonibras"
              target="_blank"
              rel="noopener noreferrer"
              showIcon={false}
              hitAreaClassName="-mx-3 -my-2 min-h-11 px-3 py-2 lg:min-h-0"
              className="justify-self-start sm:justify-self-center"
            />
            <CursorCta
              href={contactDetails.resume}
              label="Download Resume"
              download
              showIcon={false}
              hitAreaClassName="-mx-3 -my-2 min-h-11 px-3 py-2 lg:min-h-0"
              className="justify-self-start sm:justify-self-end"
            />
          </div>
        </div>
      </div>
    </section>
  );
}
