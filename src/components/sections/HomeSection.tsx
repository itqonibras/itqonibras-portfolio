'use client';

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
        <figure className="absolute bottom-0 left-1/2 z-1 m-0 w-[clamp(15rem,32vw,25rem)] -translate-x-1/2 max-[700px]:w-[min(18rem,72vw)]">
          <Image
            src="/images/nibras-potrait.png"
            alt="Portrait of Nibras Itqon Ihsani"
            width={1024}
            height={1536}
            sizes="(max-width: 700px) 18rem, (max-width: 1200px) 38vw, 32rem"
            preload
            className="block h-auto w-full"
          />
        </figure>

        <div className="absolute bottom-[clamp(6.5rem,14vh,10rem)] left-[calc(50%+clamp(9rem,16vw,13rem))] right-6 z-2 max-w-100 max-[700px]:bottom-[clamp(21rem,68vw,27rem)] max-[700px]:left-4 max-[700px]:right-4 max-[700px]:max-w-none max-[700px]:text-center">
          <h1
            id="home-title"
            className="m-0 text-[clamp(2.35rem,4.8vw,4.5rem)] font-semibold leading-[0.98] tracking-[-0.06em] max-[700px]:text-[clamp(2.2rem,10vw,3.2rem)]"
          >
            Nibras Itqon Ihsani
          </h1>

          <p className="m-0 mt-3 text-[clamp(0.95rem,1.7vw,1.2rem)] tracking-[-0.02em] text-secondary">
            Software Engineer, Fullstack Developer
          </p>

          <a
            className="absolute bottom-6 right-6 text-primary transition-transform duration-150 hover:translate-x-[0.15rem] hover:translate-y-[0.15rem] focus-visible:translate-x-[0.15rem] focus-visible:translate-y-[0.15rem] max-[700px]:bottom-4 max-[700px]:right-4"
            href="#about"
            aria-label="Scroll to About"
          >
            <ArrowDownRightIcon size={56} weight="regular" aria-hidden="true" />
          </a>
        </div>
      </div>
    </section>
  );
}
