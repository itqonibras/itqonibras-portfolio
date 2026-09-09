"use client";

import gsap from "gsap";
import { useEffect, useRef } from "react";

const MARQUEE_TEXT = "Nibras Itqon Ihsani — ";
const MARQUEE_BASE_SPEED = 108;
const MARQUEE_MAX_SCROLL_BOOST = 520;
const MARQUEE_SCROLL_BOOST_SCALE = 18;
const MARQUEE_SPEED_SMOOTHING = 0.22;
const MARQUEE_BOOST_DECAY = 0.42;
const MARQUEE_COPIES = [0, 1, 2, 3];
const MARQUEE_OUTLINE_MASK_ID = "name-marquee-outline-mask";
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

export function NameMarquee() {
  const backContainerRef = useRef<HTMLDivElement>(null);
  const backTrackRef = useRef<SVGSVGElement>(null);
  const frontTrackRef = useRef<SVGSVGElement>(null);
  const frontMaskRef = useRef<SVGMaskElement>(null);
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

    if (prefersReducedMotion) {
      return;
    }

    let loopWidth = 0;
    let position = 0;
    let currentVelocity = MARQUEE_BASE_SPEED;
    let scrollBoost = 0;
    let direction = 1;
    let receivedLenisScroll = false;
    let lastNativeScroll = window.scrollY;
    let isMounted = true;

    const measure = () => {
      if (!isMounted) {
        return;
      }

      const backStyle = getComputedStyle(backTrack);
      const fontSize = Number.parseFloat(backStyle.fontSize);
      const measuredText = backTextRefs.current[0];

      if (!measuredText || !Number.isFinite(fontSize)) {
        return;
      }

      const getTextWidth = () => {
        if (typeof measuredText.getComputedTextLength === "function") {
          return measuredText.getComputedTextLength();
        }

        return measuredText.getBoundingClientRect().width;
      };

      const setFontAttributes = (text: SVGTextElement) => {
        text.setAttribute("y", `${fontSize * 0.82}`);
        text.setAttribute("font-family", backStyle.fontFamily);
        text.setAttribute("font-size", `${fontSize}px`);
        text.setAttribute("font-weight", backStyle.fontWeight);
        text.setAttribute("letter-spacing", backStyle.letterSpacing);
      };

      setFontAttributes(measuredText);
      loopWidth = getTextWidth();

      if (!loopWidth) {
        return;
      }

      const totalWidth = loopWidth * MARQUEE_COPIES.length;
      const trackHeight = fontSize;
      const setCommonTextAttributes = (
        text: SVGTextElement,
        index: number,
      ) => {
        setFontAttributes(text);
        text.setAttribute("x", `${index * loopWidth}`);
      };

      position = wrapPosition(position, loopWidth);
      frontTrack.setAttribute(
        "viewBox",
        `0 0 ${totalWidth} ${trackHeight}`,
      );
      backTrack.setAttribute("viewBox", `0 0 ${totalWidth} ${trackHeight}`);
      frontTrack.setAttribute("width", `${totalWidth}`);
      backTrack.setAttribute("width", `${totalWidth}`);
      frontTrack.setAttribute("height", `${trackHeight}`);
      backTrack.setAttribute("height", `${trackHeight}`);
      frontTrack.style.width = `${totalWidth}px`;
      backTrack.style.width = `${totalWidth}px`;
      frontTrack.style.height = `${trackHeight}px`;
      backTrack.style.height = `${trackHeight}px`;

      const mask = frontMaskRef.current;

      if (mask) {
        mask.setAttribute("x", "0");
        mask.setAttribute("y", "0");
        mask.setAttribute("width", `${totalWidth}`);
        mask.setAttribute("height", `${trackHeight}`);
        mask.setAttribute("viewBox", `0 0 ${totalWidth} ${trackHeight}`);
      }

      backTextRefs.current.forEach((text, index) => {
        if (!text) {
          return;
        }

        setCommonTextAttributes(text, index);
      });
      frontMaskTextRefs.current.forEach((text, index) => {
        if (text) {
          setCommonTextAttributes(text, index);
        }
      });
      frontOutlineTextRefs.current.forEach((text, index) => {
        if (text) {
          setCommonTextAttributes(text, index);
        }
      });

      gsap.set([backTrack, frontTrack], { x: position });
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
      if (!loopWidth) {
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
      gsap.set([backTrack, frontTrack], { x: position });
    };

    measure();
    document.fonts?.ready.then(measure);
    window.addEventListener("portfolio:lenis-scroll", handleLenisScroll);
    window.addEventListener("scroll", handleNativeScroll, { passive: true });
    window.addEventListener("resize", measure);
    const resizeObserver = new ResizeObserver(measure);
    resizeObserver.observe(backContainer);
    gsap.ticker.add(render);

    return () => {
      isMounted = false;
      window.removeEventListener("portfolio:lenis-scroll", handleLenisScroll);
      window.removeEventListener("scroll", handleNativeScroll);
      window.removeEventListener("resize", measure);
      resizeObserver.disconnect();
      gsap.ticker.remove(render);
      gsap.killTweensOf([backTrack, frontTrack]);
      backTextRefs.current = [];
      frontMaskTextRefs.current = [];
      frontOutlineTextRefs.current = [];
    };
  }, []);

  return (
    <>
      <div
        ref={backContainerRef}
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-6 z-0 overflow-hidden select-none"
      >
        <svg
          ref={backTrackRef}
          className="block text-primary font-sans text-[clamp(5.625rem,15vw,13.75rem)] font-medium leading-none tracking-[0.015em]"
          fill="none"
        >
          {MARQUEE_COPIES.map((copy) => (
            <text
              key={copy}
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
          ))}
        </svg>
      </div>
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-6 z-3 overflow-hidden select-none"
      >
        <svg
          ref={frontTrackRef}
          className="block text-primary font-sans text-[clamp(5.625rem,15vw,13.75rem)] font-medium leading-none tracking-[0.015em]"
          fill="none"
          aria-hidden="true"
        >
          <defs>
            <mask
              ref={frontMaskRef}
              id={MARQUEE_OUTLINE_MASK_ID}
              maskUnits="userSpaceOnUse"
              maskContentUnits="userSpaceOnUse"
              x="0"
              y="0"
              width="0"
              height="0"
              fill="black"
            >
              {MARQUEE_COPIES.map((copy) => (
                <text
                  key={copy}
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
              ))}
            </mask>
          </defs>
          <g mask={`url(#${MARQUEE_OUTLINE_MASK_ID})`}>
            {MARQUEE_COPIES.map((copy) => (
              <text
                key={copy}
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
            ))}
          </g>
        </svg>
      </div>
    </>
  );
}
