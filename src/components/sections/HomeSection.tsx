'use client';

import { ArrowDownRightIcon } from "@phosphor-icons/react";
import Image from "next/image";

export function HomeSection() {
  return (
    <section id="home" className="page-section home-section" aria-labelledby="home-title">
      <div className="section-inner hero-inner">
        <figure className="hero-portrait">
          <Image
            src="/images/nibras-potrait.png"
            alt="Portrait of Nibras Itqon Ihsani"
            width={1024}
            height={1536}
            sizes="(max-width: 700px) 18rem, (max-width: 1200px) 38vw, 32rem"
            preload
          />
        </figure>

        <div className="hero-copy">
          <h1 id="home-title" className="hero-name">
            Nibras Itqon Ihsani
          </h1>

          <p className="hero-role">
            Software Engineer, Fullstack Developer
          </p>

          <a
            className="hero-arrow"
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
