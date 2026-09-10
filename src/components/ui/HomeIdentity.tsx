"use client";

import gsap from "gsap";
import { useEffect, useRef } from "react";

const HOME_IDENTITY_STRIP = "itqonibras itqon ihsani";
const HOME_IDENTITY_COLLAPSED_LENGTH = "itqonibras".length;
const HOME_IDENTITY_PREFIX_LENGTH = 4;

type HomeIdentityProps = {
  isHovered: boolean;
};

export function HomeIdentity({ isHovered }: HomeIdentityProps) {
  const viewportRef = useRef<HTMLSpanElement>(null);
  const movingStripRef = useRef<HTMLSpanElement>(null);
  const geometryRef = useRef({
    collapsedWidth: 0,
    expandedWidth: 0,
    hoverOffset: 0,
  });
  const isHoveredRef = useRef(isHovered);

  useEffect(() => {
    isHoveredRef.current = isHovered;
  }, [isHovered]);

  useEffect(() => {
    const viewport = viewportRef.current;
    const movingStrip = movingStripRef.current;

    if (!viewport || !movingStrip) {
      return;
    }

    const textNode = movingStrip.firstChild;

    if (!(textNode instanceof Text)) {
      return;
    }

    let isMounted = true;

    const measureHoverOffset = () => {
      if (!isMounted) {
        return;
      }

      const range = document.createRange();
      range.setStart(textNode, 0);
      range.setEnd(textNode, HOME_IDENTITY_PREFIX_LENGTH);
      const prefixWidth = range.getBoundingClientRect().width;
      range.setStart(textNode, 0);
      range.setEnd(textNode, HOME_IDENTITY_COLLAPSED_LENGTH);
      const collapsedWidth = range.getBoundingClientRect().width;
      range.setStart(textNode, HOME_IDENTITY_PREFIX_LENGTH);
      range.setEnd(textNode, HOME_IDENTITY_STRIP.length);
      const expandedWidth = range.getBoundingClientRect().width;

      geometryRef.current = {
        collapsedWidth,
        expandedWidth,
        hoverOffset: -prefixWidth,
      };
      gsap.set(viewport, {
        width: isHoveredRef.current ? expandedWidth : collapsedWidth,
      });
      range.detach();
    };

    measureHoverOffset();
    window.addEventListener("resize", measureHoverOffset);

    const fontsReady = document.fonts?.ready;
    fontsReady?.then(measureHoverOffset);

    return () => {
      isMounted = false;
      window.removeEventListener("resize", measureHoverOffset);
      gsap.killTweensOf([viewport, movingStrip]);
    };
  }, []);

  useEffect(() => {
    const viewport = viewportRef.current;
    const movingStrip = movingStripRef.current;

    if (!viewport || !movingStrip) {
      return;
    }

    const prefersReducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    const { collapsedWidth, expandedWidth, hoverOffset } = geometryRef.current;
    const timeline = gsap.timeline({
      defaults: {
        duration: prefersReducedMotion ? 0 : 0.65,
        ease: "power3.inOut",
        overwrite: true,
      },
    });
    timeline
      .to(
        viewport,
        {
          width: isHovered ? expandedWidth : collapsedWidth,
        },
        0,
      )
      .to(
        movingStrip,
        {
          x: isHovered ? hoverOffset : 0,
        },
        0,
      );

    return () => {
      timeline.kill();
    };
  }, [isHovered]);

  return (
    <span
      aria-hidden="true"
      className="relative inline-flex items-baseline whitespace-nowrap"
    >
      <span
        data-cursor-target-measure=""
        aria-hidden="true"
        className="pointer-events-none absolute left-0 top-0 invisible whitespace-nowrap"
      >
        ©nibras itqon ihsani
      </span>
      <span className="shrink-0">©</span>
      <span
        ref={viewportRef}
        className="relative inline-block overflow-hidden align-baseline"
      >
        <span aria-hidden="true" className="invisible block whitespace-nowrap">
          itqonibras
        </span>
        <span
          ref={movingStripRef}
          className="absolute inset-x-0 top-0 block whitespace-nowrap will-change-transform"
        >
          {HOME_IDENTITY_STRIP}
        </span>
      </span>
    </span>
  );
}
