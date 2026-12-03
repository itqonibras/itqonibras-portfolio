"use client";

import { ArrowDownRightIcon } from "@phosphor-icons/react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Image from "next/image";
import { useLayoutEffect, useRef } from "react";

import { NameMarquee } from "@/components/ui/NameMarquee";

const PORTRAIT_PARALLAX_Y = 560;

export function HomeSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const portraitRef = useRef<HTMLElement>(null);

  useLayoutEffect(() => {
    const section = sectionRef.current;
    const portrait = portraitRef.current;

    if (!section || !portrait) {
      return;
    }

    const prefersReducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;

    if (prefersReducedMotion) {
      gsap.set(portrait, { clearProps: "transform" });
      return;
    }

    gsap.registerPlugin(ScrollTrigger);

    const mm = gsap.matchMedia();
    mm.add("(min-width: 1024px)", () => {
      gsap.fromTo(
        portrait,
        { y: 0 },
        {
          y: PORTRAIT_PARALLAX_Y,
          ease: "none",
          scrollTrigger: {
            trigger: section,
            start: "top top",
            end: "bottom top",
            scrub: true,
          },
        },
      );
    });
    mm.add("(max-width: 1023px)", () => {
      gsap.set(portrait, { y: 0, force3D: true });
      const setPortraitY = gsap.quickSetter(portrait, "y", "px");
      let sectionHeight = Math.max(1, section.offsetHeight);
      let lastWidth = window.innerWidth;
      let frameId: number | null = null;

      const applyParallax = () => {
        frameId = null;
        const progress = Math.max(
          0,
          Math.min(1, window.scrollY / sectionHeight),
        );
        setPortraitY(progress * PORTRAIT_PARALLAX_Y);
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
        sectionHeight = Math.max(1, section.offsetHeight);
        applyParallax();
      };

      applyParallax();
      window.addEventListener("scroll", scheduleParallax, { passive: true });
      window.addEventListener("resize", handleResize);

      return () => {
        if (frameId !== null) {
          window.cancelAnimationFrame(frameId);
        }
        window.removeEventListener("scroll", scheduleParallax);
        window.removeEventListener("resize", handleResize);
        gsap.set(portrait, { clearProps: "transform" });
      };
    });

    return () => {
      mm.revert();
    };
  }, []);

  return (
    <section
      ref={sectionRef}
      id="home"
      data-navbar-bg="#c8bfb4"
      className="relative flex h-svh min-h-svh flex-col items-start justify-end overflow-hidden bg-hero px-5 pb-8 pt-20 text-left text-primary sm:px-6 lg:h-auto lg:min-h-screen lg:flex-row lg:items-end lg:justify-center lg:pb-0 lg:pt-28"
      aria-labelledby="home-title"
    >
      <div className="hidden lg:absolute lg:left-6 lg:top-1/2 lg:z-2 lg:flex lg:-translate-y-1/2 lg:flex-col lg:gap-1 lg:text-[18px] lg:font-medium lg:leading-tight lg:text-primary">
        <span>Based in Indonesia</span>
        <span>Available for selected work</span>
      </div>

      <NameMarquee />

      <div className="static w-full lg:relative lg:aspect-video lg:h-[calc(100vh-7rem)] lg:w-auto lg:max-h-[calc((100vw-3rem)*9/16)]">
        <div className="relative z-4 lg:absolute lg:left-[72%] lg:top-[42%] lg:z-2 lg:w-[28%]">
          <div className="relative z-1 flex w-full flex-row items-end justify-between gap-4 lg:flex-col lg:items-start lg:justify-start lg:gap-0">
            <h1
              id="home-title"
              className="m-0 text-[clamp(2rem,8.5vw,3rem)] font-normal leading-[1.08] tracking-[-0.02em] text-primary lg:text-[36px] lg:leading-tight"
            >
              Software
              <br className="lg:hidden" />{" "}
              Engineer
            </h1>

            <span className="-m-2 inline-flex p-2 lg:mt-5">
              <ArrowDownRightIcon
                size={30}
                weight="regular"
                aria-hidden="true"
              />
            </span>
          </div>
        </div>

        <figure
          ref={portraitRef}
          className="pointer-events-none absolute bottom-0 left-[55%] z-1 m-0 w-[145%] -translate-x-1/2 sm:left-[54%] sm:h-[84svh] sm:w-auto lg:pointer-events-auto lg:left-1/2 lg:h-auto lg:w-[49%] lg:max-w-none"
        >
          <Image
            src="/images/nibras-potrait.png"
            alt="Portrait of Nibras Itqon Ihsani"
            width={1024}
            height={1536}
            sizes="(max-width: 639px) 145vw, (max-width: 1023px) 60vh, 49vw"
            preload
            fetchPriority="high"
            className="block h-auto w-full sm:h-full sm:w-auto lg:h-auto lg:w-full"
          />
        </figure>
      </div>
    </section>
  );
}
