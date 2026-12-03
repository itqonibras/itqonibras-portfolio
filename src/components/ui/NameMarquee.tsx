"use client";

import gsap from "gsap";
import { useEffect, useRef } from "react";

const MARQUEE_TEXT = "Nibras Itqon Ihsani - ";
const MARQUEE_BASE_SPEED = 108;
const MARQUEE_MAX_SCROLL_BOOST = 520;
const MARQUEE_SCROLL_BOOST_SCALE = 18;
const MARQUEE_SPEED_SMOOTHING = 0.22;
const MARQUEE_BOOST_DECAY = 0.42;
const MARQUEE_COPIES = [0, 1, 2, 3, 4, 5];
const MARQUEE_OUTLINE_STROKE_WIDTH = 6;

type LenisScrollDetail = {
  direction: number;
  velocity: number;
};

function wrapPosition(value: number, width: number) {
  if (!width) {
    return 0;
  }

  const wrapped = value % width;

  return wrapped > 0 ? wrapped - width : wrapped;
}

function setUnitAttributes(
  text: SVGTextElement,
  fontFamily: string,
  fontSize: number,
  fontWeight: string,
  letterSpacing: string,
) {
  text.setAttribute("x", "0");
  text.setAttribute("y", `${fontSize * 0.82}`);
  text.setAttribute("font-family", fontFamily);
  text.setAttribute("font-size", `${fontSize}px`);
  text.setAttribute("font-weight", fontWeight);
  text.setAttribute("letter-spacing", letterSpacing);
}

export function NameMarquee() {
  const backContainerRef = useRef<HTMLDivElement>(null);
  const backTrackRef = useRef<HTMLDivElement>(null);
  const frontTrackRef = useRef<HTMLDivElement>(null);
  const frontMaskRefs = useRef<Array<SVGMaskElement | null>>([]);
  const backUnitRefs = useRef<Array<SVGSVGElement | null>>([]);
  const frontUnitRefs = useRef<Array<SVGSVGElement | null>>([]);
  const backTextRefs = useRef<Array<SVGTextElement | null>>([]);
  const frontMaskTextRefs = useRef<Array<SVGTextElement | null>>([]);
  const frontOutlineTextRefs = useRef<Array<SVGTextElement | null>>([]);

  useEffect(() => {
    const backContainer = backContainerRef.current;
    const backTrack = backTrackRef.current;
    const frontTrack = frontTrackRef.current;

    if (!backContainer || !backTrack || !frontTrack) {
      return;
    }

    const prefersReducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;

    let loopWidth = 0;
    let position = 0;
    let currentVelocity = MARQUEE_BASE_SPEED;
    let scrollBoost = 0;
    let direction = 1;
    let receivedLenisScroll = false;
    let lastNativeScroll = window.scrollY;
    let isMounted = true;
    let isHeroVisible = true;

    gsap.set([backTrack, frontTrack], { force3D: true });
    const setBackTrackX = gsap.quickSetter(backTrack, "x", "px");
    const setFrontTrackX = gsap.quickSetter(frontTrack, "x", "px");

    const measure = () => {
      if (!isMounted) {
        return;
      }

      const trackStyle = getComputedStyle(backTrack);
      const fontSize = Number.parseFloat(trackStyle.fontSize);
      const measuredText = backTextRefs.current[0];

      if (!measuredText || !Number.isFinite(fontSize)) {
        return;
      }

      setUnitAttributes(
        measuredText,
        trackStyle.fontFamily,
        fontSize,
        trackStyle.fontWeight,
        trackStyle.letterSpacing,
      );

      const measuredWidth =
        typeof measuredText.getComputedTextLength === "function"
          ? measuredText.getComputedTextLength()
          : measuredText.getBoundingClientRect().width;

      if (!measuredWidth) {
        return;
      }

      loopWidth = measuredWidth;
      position = wrapPosition(position, loopWidth);

      const trackHeight = fontSize;
      const configureUnit = (unit: SVGSVGElement | null) => {
        if (!unit) {
          return;
        }

        unit.setAttribute("viewBox", `0 0 ${loopWidth} ${trackHeight}`);
        unit.setAttribute("width", `${loopWidth}`);
        unit.setAttribute("height", `${trackHeight}`);
        unit.style.width = `${loopWidth}px`;
        unit.style.height = `${trackHeight}px`;
      };

      backUnitRefs.current.forEach(configureUnit);
      frontUnitRefs.current.forEach(configureUnit);

      [
        ...backTextRefs.current,
        ...frontMaskTextRefs.current,
        ...frontOutlineTextRefs.current,
      ].forEach((text) => {
        if (text) {
          setUnitAttributes(
            text,
            trackStyle.fontFamily,
            fontSize,
            trackStyle.fontWeight,
            trackStyle.letterSpacing,
          );
        }
      });

      frontMaskRefs.current.forEach((mask) => {
        if (!mask) {
          return;
        }

        mask.setAttribute("x", "0");
        mask.setAttribute("y", "0");
        mask.setAttribute("width", `${loopWidth}`);
        mask.setAttribute("height", `${trackHeight}`);
        mask.setAttribute("viewBox", `0 0 ${loopWidth} ${trackHeight}`);
      });

      gsap.set([backTrack, frontTrack], {
        x: position,
        force3D: true,
      });
    };

    const handleLenisScroll = (event: Event) => {
      const { direction: lenisDirection, velocity } = (
        event as CustomEvent<LenisScrollDetail>
      ).detail;
      receivedLenisScroll = true;

      if (velocity !== 0) {
        direction = velocity > 0 ? -1 : 1;
      } else if (lenisDirection !== 0) {
        direction = lenisDirection > 0 ? -1 : 1;
      }

      scrollBoost = Math.min(
        MARQUEE_MAX_SCROLL_BOOST,
        Math.max(scrollBoost, Math.abs(velocity) * MARQUEE_SCROLL_BOOST_SCALE),
      );
    };

    const handleNativeScroll = () => {
      const currentScroll = window.scrollY;
      const delta = currentScroll - lastNativeScroll;
      lastNativeScroll = currentScroll;

      if (receivedLenisScroll || delta === 0) {
        return;
      }

      direction = delta > 0 ? -1 : 1;
      scrollBoost = Math.min(
        MARQUEE_MAX_SCROLL_BOOST,
        Math.max(scrollBoost, Math.abs(delta) * MARQUEE_SCROLL_BOOST_SCALE),
      );
    };

    const render = (_time: number, deltaTime: number) => {
      if (!loopWidth || !isHeroVisible) {
        return;
      }

      const delta = Math.min(deltaTime, 64) / 1000;
      const boostDecay = 1 - Math.exp(-delta / MARQUEE_BOOST_DECAY);
      const velocitySmoothing =
        1 - Math.exp(-delta / MARQUEE_SPEED_SMOOTHING);

      scrollBoost += (0 - scrollBoost) * boostDecay;

      const targetVelocity = direction * (MARQUEE_BASE_SPEED + scrollBoost);

      currentVelocity +=
        (targetVelocity - currentVelocity) * velocitySmoothing;
      position = wrapPosition(
        position + currentVelocity * delta,
        loopWidth,
      );
      setBackTrackX(position);
      setFrontTrackX(position);
    };

    let lastViewportWidth = window.innerWidth;
    const handleResize = () => {
      if (window.innerWidth === lastViewportWidth) {
        return;
      }

      lastViewportWidth = window.innerWidth;
      measure();
    };

    measure();
    document.fonts?.ready.then(measure);
    window.addEventListener("resize", handleResize);
    const resizeObserver = new ResizeObserver(measure);
    resizeObserver.observe(backContainer);

    let visibilityObserver: IntersectionObserver | null = null;
    if (!prefersReducedMotion) {
      window.addEventListener("portfolio:lenis-scroll", handleLenisScroll);
      window.addEventListener("scroll", handleNativeScroll, { passive: true });
      visibilityObserver = new IntersectionObserver(
        ([entry]) => {
          isHeroVisible = entry?.isIntersecting ?? false;
        },
        { rootMargin: "120px 0px" },
      );
      visibilityObserver.observe(backContainer);
      gsap.ticker.add(render);
    }

    return () => {
      isMounted = false;
      window.removeEventListener("portfolio:lenis-scroll", handleLenisScroll);
      window.removeEventListener("scroll", handleNativeScroll);
      window.removeEventListener("resize", handleResize);
      resizeObserver.disconnect();
      visibilityObserver?.disconnect();
      gsap.ticker.remove(render);
      gsap.killTweensOf([backTrack, frontTrack]);
      backUnitRefs.current = [];
      frontUnitRefs.current = [];
      backTextRefs.current = [];
      frontMaskTextRefs.current = [];
      frontOutlineTextRefs.current = [];
      frontMaskRefs.current = [];
    };
  }, []);

  return (
    <>
      <div
        ref={backContainerRef}
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-1/2 z-3 translate-y-1/2 overflow-hidden select-none lg:top-auto lg:bottom-6 lg:z-0 lg:translate-y-0"
      >
        <div
          ref={backTrackRef}
          className="flex w-max text-primary font-sans text-[clamp(6.5rem,28vw,13.75rem)] font-medium leading-none tracking-[0.015em] lg:text-[clamp(5.625rem,15vw,13.75rem)]"
        >
          {MARQUEE_COPIES.map((copy) => (
            <svg
              key={copy}
              ref={(unit) => {
                backUnitRefs.current[copy] = unit;
              }}
              className="block shrink-0"
              fill="none"
              aria-hidden="true"
            >
              <text
                ref={(text) => {
                  backTextRefs.current[copy] = text;
                }}
                fill="currentColor"
                stroke="none"
                fontFamily="Switzer, sans-serif"
                fontSize="1px"
                fontWeight="500"
              >
                {MARQUEE_TEXT}
              </text>
            </svg>
          ))}
        </div>
      </div>
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-6 z-3 hidden overflow-hidden select-none lg:block"
      >
        <div
          ref={frontTrackRef}
          className="flex w-max text-primary font-sans text-[clamp(6.5rem,28vw,13.75rem)] font-medium leading-none tracking-[0.015em] lg:text-[clamp(5.625rem,15vw,13.75rem)]"
        >
          {MARQUEE_COPIES.map((copy) => {
            const maskId = `name-marquee-outline-mask-${copy}`;

            return (
              <svg
                key={copy}
                ref={(unit) => {
                  frontUnitRefs.current[copy] = unit;
                }}
                className="block shrink-0"
                fill="none"
                aria-hidden="true"
              >
                <defs>
                  <mask
                    ref={(mask) => {
                      frontMaskRefs.current[copy] = mask;
                    }}
                    id={maskId}
                    maskUnits="userSpaceOnUse"
                    maskContentUnits="userSpaceOnUse"
                    x="0"
                    y="0"
                    width="0"
                    height="0"
                    fill="black"
                  >
                    <text
                      ref={(text) => {
                        frontMaskTextRefs.current[copy] = text;
                      }}
                      fill="black"
                      stroke="white"
                      strokeWidth={MARQUEE_OUTLINE_STROKE_WIDTH}
                      paintOrder="stroke fill"
                      vectorEffect="non-scaling-stroke"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      fontFamily="Switzer, sans-serif"
                      fontSize="1px"
                      fontWeight="500"
                    >
                      {MARQUEE_TEXT}
                    </text>
                  </mask>
                </defs>
                <g mask={`url(#${maskId})`}>
                  <text
                    ref={(text) => {
                      frontOutlineTextRefs.current[copy] = text;
                    }}
                    fill="none"
                    stroke="currentColor"
                    strokeWidth={MARQUEE_OUTLINE_STROKE_WIDTH}
                    paintOrder="stroke fill"
                    vectorEffect="non-scaling-stroke"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    fontFamily="Switzer, sans-serif"
                    fontSize="1px"
                    fontWeight="500"
                  >
                    {MARQUEE_TEXT}
                  </text>
                </g>
              </svg>
            );
          })}
        </div>
      </div>
    </>
  );
}
