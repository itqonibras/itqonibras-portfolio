"use client";

import { ArrowDownRightIcon } from "@phosphor-icons/react";
import Image from "next/image";

export function HomeSection() {
  return (
    <section
      id="home"
      className="relative flex min-h-screen items-end justify-center overflow-hidden bg-hero px-6 pt-28 text-primary"
      aria-labelledby="home-title"
    >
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
        <div className="absolute left-[72%] top-[42%] z-2 flex w-[28%] flex-col items-start gap-2">
          <h1
            id="home-title"
            className="m-0 text-[26px] font-bold leading-tight tracking-[-0.02em]"
          >
            Nibras Itqon Ihsani
          </h1>

          <p className="m-0 whitespace-nowrap text-[22px] leading-tight tracking-[-0.02em] text-secondary">
            Software Engineer, Fullstack Developer
          </p>

          <span className="-m-2 self-end p-2" data-cursor-target="">
            <ArrowDownRightIcon
              size={30}
              weight="regular"
              aria-hidden="true"
            />
          </span>
        </div>
      </div>
    </section>
  );
}
