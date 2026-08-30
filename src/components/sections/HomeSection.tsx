"use client";

import { ArrowDownRightIcon } from "@phosphor-icons/react";
import Image from "next/image";

export function HomeSection() {
  return (
    <section
      id="home"
      className="relative flex min-h-screen items-center overflow-hidden bg-hero px-6 pb-0 pt-28 text-primary max-[700px]:px-4"
      aria-labelledby="home-title"
    >
      <div className="relative mx-auto min-h-[calc(100vh-7rem)] w-full max-w-6xl">
        <figure className="absolute bottom-0 left-1/2 z-1 m-0 w-[clamp(26rem,48vw,40rem)] -translate-x-1/2 max-[700px]:w-[min(24rem,84vw)]">
          <Image
            src="/images/nibras-potrait.png"
            alt="Portrait of Nibras Itqon Ihsani"
            width={1024}
            height={1536}
            sizes="(max-width: 700px) 24rem, (max-width: 1200px) 48vw, 40rem"
            preload
            className="block h-auto w-full"
          />
        </figure>

        <div className="absolute bottom-[clamp(18rem,36vh,24rem)] left-[calc(50%+clamp(12rem,21vw,17rem))] right-6 z-2 flex max-w-100 flex-col items-start gap-2 max-[700px]:bottom-[clamp(25rem,82vw,31rem)] max-[700px]:left-4 max-[700px]:right-4 max-[700px]:max-w-none">
          <h1
            id="home-title"
            className="m-0 text-[26px] font-bold leading-tight tracking-[-0.02em] max-[700px]:text-[24px]"
          >
            Nibras Itqon Ihsani
          </h1>

          <p className="m-0 text-[22px] leading-tight tracking-[-0.02em] text-secondary max-[700px]:text-[20px]">
            Software Engineer, Fullstack Developer
          </p>

          <ArrowDownRightIcon
            size={30}
            weight="regular"
            className="self-end"
            aria-hidden="true"
          />
        </div>
      </div>
    </section>
  );
}
