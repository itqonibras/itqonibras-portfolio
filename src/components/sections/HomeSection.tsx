"use client";

import { ArrowDownRightIcon } from "@phosphor-icons/react";
import Image from "next/image";

import { AnimatedRole } from "@/components/ui/AnimatedRole";

export function HomeSection() {
  return (
    <section
      id="home"
      data-navbar-bg="#c8bfb4"
      className="relative flex min-h-screen items-end justify-center overflow-hidden bg-hero px-6 pt-28 text-primary"
      aria-labelledby="home-title"
    >
      {/* Left metadata — anchored to viewport */}
      <div className="absolute bottom-6 left-6 z-2 flex flex-col gap-1 text-[18px] font-medium leading-tight text-secondary">
        <span>Based in Indonesia</span>
        <span>Available for selected work</span>
      </div>

      {/* Landscape composition canvas */}
      <div className="relative aspect-video h-[calc(100vh-7rem)] max-h-[calc((100vw-3rem)*9/16)]">
        {/* Portrait */}
        <figure className="absolute bottom-0 left-1/2 z-1 m-0 w-[49%] -translate-x-1/2">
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
          data-cursor-copy=""
        >
          <span
            aria-hidden="true"
            className="absolute -inset-6 z-0"
          />
          <div className="relative z-1 flex w-full flex-col items-start">
            <h1
              id="home-title"
              className="m-0 text-[26px] font-bold leading-tight tracking-[-0.02em]"
            >
              Nibras Itqon Ihsani
            </h1>

            <p className="m-0 mt-2 whitespace-nowrap text-[22px] leading-tight tracking-[-0.02em] text-secondary">
              <AnimatedRole />
            </p>

            <span className="-m-2 mt-5 p-2" data-cursor-target="">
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
