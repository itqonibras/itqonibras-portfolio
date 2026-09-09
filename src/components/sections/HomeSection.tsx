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

    const context = gsap.context(() => {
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
    }, section);

    return () => {
      context.revert();
    };
  }, []);

  return (
    <section
      ref={sectionRef}
      id="home"
      data-navbar-bg="#c8bfb4"
      className="relative flex min-h-screen items-end justify-center overflow-hidden bg-hero px-6 pt-28 text-primary"
      aria-labelledby="home-title"
    >
      {/* Left metadata — anchored to viewport */}
      <div className="absolute left-6 top-1/2 z-2 flex -translate-y-1/2 flex-col gap-1 text-[18px] font-medium leading-tight text-primary">
        <span>Based in Indonesia</span>
        <span>Available for selected work</span>
      </div>

      <NameMarquee />

      {/* Landscape composition canvas */}
      <div className="relative aspect-video h-[calc(100vh-7rem)] max-h-[calc((100vw-3rem)*9/16)]">
        {/* Portrait */}
        <figure
          ref={portraitRef}
          className="absolute bottom-0 left-1/2 z-1 m-0 w-[49%] -translate-x-1/2"
        >
          <Image
            src="/images/nibras-potrait.png"
            alt="Portrait of Nibras Itqon Ihsani"
            width={1024}
            height={1536}
            sizes="49vw"
            preload
            className="block h-auto w-full"
          />
        </figure>

        {/* Copy */}
        <div
          className="absolute left-[72%] top-[42%] z-2 w-[28%]"
        >
          <div className="relative z-1 flex w-full flex-col items-start">
            <h1
              id="home-title"
              className="m-0 text-[36px] font-normal leading-tight tracking-[-0.02em]"
            >
              Software Engineer
            </h1>

            <span className="-m-2 mt-5 p-2">
              <ArrowDownRightIcon
                size={30}
                weight="regular"
                aria-hidden="true"
              />
            </span>
          </div>
        </div>
      </div>
    </section>
  );
}
