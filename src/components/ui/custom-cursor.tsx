"use client";

import { Card } from "@heroui/react";
import { ArrowDownRightIcon } from "@phosphor-icons/react";
import gsap from "gsap";
import { useEffect, useRef } from "react";

const DEFAULT_FOLLOWER_SIZE = 40;
const DEFAULT_FOLLOWER_RADIUS = "50%";
const SURFACE_OFFSET = 16;
const SURFACE_COMPACT_WIDTH = 144;
const SURFACE_COMPACT_HEIGHT = 48;
const SURFACE_EXPANDED_WIDTH = 260;
const SURFACE_EXPANDED_HEIGHT = 176;
const SURFACE_COMPACT_RADIUS = 999;
const SURFACE_EXPANDED_RADIUS = 24;
const SURFACE_COMPACT_PADDING_INLINE = 12;
const SURFACE_COMPACT_PADDING_BLOCK = 10;
const SURFACE_EXPANDED_PADDING_INLINE = 18;
const SURFACE_EXPANDED_PADDING_BLOCK = 18;
const SURFACE_POP_IN_START_SCALE = 0.55;
const SURFACE_POP_IN_OVERSHOOT_SCALE = 1.06;
const SURFACE_POP_IN_GROW_DURATION = 0.56;
const SURFACE_POP_IN_SETTLE_DURATION = 0.16;
const SURFACE_MORPH_DURATION = 0.68;

type SurfaceMode = "hidden" | "compact" | "expanded";
type SurfaceGeometry = {
  width: number;
  height: number;
  borderRadius: number;
  paddingInline: number;
  paddingBlock: number;
};

function getClosestElement(
  value: EventTarget | null,
  selector: string,
): Element | null {
  if (!(value instanceof Element)) {
    return null;
  }

  return value.closest(selector);
}

function getCursorTarget(value: EventTarget | null): Element | null {
  return getClosestElement(value, "[data-cursor-target]");
}

function getCursorCopy(value: EventTarget | null): Element | null {
  return getClosestElement(value, "[data-cursor-copy]");
}

export function CustomCursor() {
  const dotRef = useRef<HTMLDivElement>(null);
  const followerRef = useRef<HTMLDivElement>(null);
  const surfaceRef = useRef<HTMLDivElement>(null);
  const compactContentRef = useRef<HTMLSpanElement>(null);
  const expandedContentRef = useRef<HTMLSpanElement>(null);
  const expandedHeadingRef = useRef<HTMLSpanElement>(null);
  const expandedBodyRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const dot = dotRef.current;
    const follower = followerRef.current;
    const surface = surfaceRef.current;
    const compactContent = compactContentRef.current;
    const expandedContent = expandedContentRef.current;
    const expandedHeading = expandedHeadingRef.current;
    const expandedBody = expandedBodyRef.current;

    if (
      !dot ||
      !follower ||
      !surface ||
      !compactContent ||
      !expandedContent ||
      !expandedHeading ||
      !expandedBody
    ) {
      return;
    }

    const hasFinePointer =
      window.matchMedia("(pointer: fine)").matches &&
      window.matchMedia("(hover: hover)").matches;
    const prefersReducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;

    if (!hasFinePointer || prefersReducedMotion) {
      return;
    }

    let pointerX = -DEFAULT_FOLLOWER_SIZE;
    let pointerY = -DEFAULT_FOLLOWER_SIZE;
    let activeTarget: Element | null = null;
    let activeCopy: Element | null = null;
    let activeCopyTarget: Element | null = null;
    let surfaceMode: SurfaceMode = "hidden";
    let isVisible = false;
    let layoutFrame: number | null = null;
    let surfaceTransition: gsap.core.Timeline | null = null;

    gsap.set([dot, follower], {
      x: pointerX,
      y: pointerY,
      xPercent: -50,
      yPercent: -50,
      opacity: 0,
    });
    gsap.set(follower, {
      width: DEFAULT_FOLLOWER_SIZE,
      height: DEFAULT_FOLLOWER_SIZE,
      borderRadius: DEFAULT_FOLLOWER_RADIUS,
    });
    gsap.set(surface, {
      x: -SURFACE_COMPACT_WIDTH - SURFACE_OFFSET,
      y: -SURFACE_COMPACT_HEIGHT - SURFACE_OFFSET,
      xPercent: 0,
      yPercent: 0,
      width: SURFACE_COMPACT_WIDTH,
      height: SURFACE_COMPACT_HEIGHT,
      borderRadius: SURFACE_COMPACT_RADIUS,
      opacity: 0,
      scale: 0.96,
    });
    gsap.set(compactContent, { opacity: 0 });
    gsap.set([expandedHeading, expandedBody], { opacity: 0, y: 6 });

    const dotX = gsap.quickTo(dot, "x", {
      duration: 0.14,
      ease: "power3.out",
    });
    const dotY = gsap.quickTo(dot, "y", {
      duration: 0.14,
      ease: "power3.out",
    });
    const followerX = gsap.quickTo(follower, "x", {
      duration: 0.42,
      ease: "power3.out",
    });
    const followerY = gsap.quickTo(follower, "y", {
      duration: 0.42,
      ease: "power3.out",
    });
    const surfaceX = gsap.quickTo(surface, "x", {
      duration: 0.16,
      ease: "power3.out",
    });
    const surfaceY = gsap.quickTo(surface, "y", {
      duration: 0.16,
      ease: "power3.out",
    });

    const getSurfaceGeometry = (
      mode: Exclude<SurfaceMode, "hidden">,
    ): SurfaceGeometry =>
      mode === "expanded"
        ? {
            width: SURFACE_EXPANDED_WIDTH,
            height: SURFACE_EXPANDED_HEIGHT,
            borderRadius: SURFACE_EXPANDED_RADIUS,
            paddingInline: SURFACE_EXPANDED_PADDING_INLINE,
            paddingBlock: SURFACE_EXPANDED_PADDING_BLOCK,
          }
        : {
            width: SURFACE_COMPACT_WIDTH,
            height: SURFACE_COMPACT_HEIGHT,
            borderRadius: SURFACE_COMPACT_RADIUS,
            paddingInline: SURFACE_COMPACT_PADDING_INLINE,
            paddingBlock: SURFACE_COMPACT_PADDING_BLOCK,
          };

    const getSurfacePosition = (surfaceWidth: number, surfaceHeight: number) => {
      const shouldFlipHorizontal =
        pointerX + SURFACE_OFFSET + surfaceWidth > window.innerWidth;
      const shouldFlipVertical =
        pointerY + SURFACE_OFFSET + surfaceHeight > window.innerHeight;

      return {
        x: shouldFlipHorizontal
          ? pointerX - surfaceWidth - SURFACE_OFFSET
          : pointerX + SURFACE_OFFSET,
        y: shouldFlipVertical
          ? pointerY - surfaceHeight - SURFACE_OFFSET
          : pointerY + SURFACE_OFFSET,
      };
    };

    const setSurfacePositionImmediately = (
      mode: Exclude<SurfaceMode, "hidden">,
    ) => {
      const geometry = getSurfaceGeometry(mode);
      const position = getSurfacePosition(geometry.width, geometry.height);

      gsap.set(surface, {
        x: position.x,
        y: position.y,
      });
    };

    const updateSurfacePosition = () => {
      if (surfaceMode === "hidden") {
        return;
      }
      const surfaceWidth = surface.offsetWidth || SURFACE_COMPACT_WIDTH;
      const surfaceHeight = surface.offsetHeight || SURFACE_COMPACT_HEIGHT;
      const position = getSurfacePosition(surfaceWidth, surfaceHeight);

      surfaceX(position.x);
      surfaceY(position.y);
    };

    const showCursor = () => {
      if (isVisible) {
        return;
      }

      isVisible = true;
      gsap.to(follower, {
        opacity: 1,
        duration: 0.18,
        ease: "power2.out",
        overwrite: "auto",
      });

      if (!activeTarget) {
        gsap.to(dot, {
          opacity: 1,
          duration: 0.18,
          ease: "power2.out",
          overwrite: "auto",
        });
      }
    };

    const resetFollowerShape = () => {
      gsap.to(follower, {
        width: DEFAULT_FOLLOWER_SIZE,
        height: DEFAULT_FOLLOWER_SIZE,
        borderRadius: DEFAULT_FOLLOWER_RADIUS,
        duration: 0.3,
        ease: "power3.out",
        overwrite: "auto",
      });
    };

    const morphFollowerShape = (target: Element) => {
      const bounds = target.getBoundingClientRect();
      const targetRadius = getComputedStyle(target).borderRadius;
      const borderRadius = targetRadius === "0px" ? "999px" : targetRadius;

      gsap.to(follower, {
        width: bounds.width,
        height: bounds.height,
        borderRadius,
        duration: 0.36,
        ease: "power3.out",
        overwrite: "auto",
      });
    };

    const setSurfaceMode = (nextMode: SurfaceMode) => {
      if (nextMode === surfaceMode) {
        return;
      }

      const previousMode = surfaceMode;
      const wasHidden = previousMode === "hidden";
      surfaceMode = nextMode;
      surfaceTransition?.kill();

      if (nextMode === "hidden") {
        const geometry = getSurfaceGeometry("compact");

        surfaceTransition = gsap
          .timeline()
          .to(
            [expandedHeading, expandedBody],
            {
              opacity: 0,
              y: 6,
              duration: 0.14,
              ease: "power2.out",
              overwrite: "auto",
            },
            0,
          )
          .to(
            compactContent,
            {
              opacity: 0,
              duration: 0.12,
              ease: "power2.out",
              overwrite: "auto",
            },
            0,
          )
          .to(
            surface,
            {
              width: geometry.width,
              height: geometry.height,
              borderRadius: geometry.borderRadius,
              paddingLeft: geometry.paddingInline,
              paddingRight: geometry.paddingInline,
              paddingTop: geometry.paddingBlock,
              paddingBottom: geometry.paddingBlock,
              opacity: 0,
              scale: 0.96,
              duration: 0.24,
              ease: "power3.out",
              overwrite: "auto",
              onUpdate: updateSurfacePosition,
            },
            0,
          );
        return;
      }

      if (wasHidden) {
        const geometry = getSurfaceGeometry(nextMode);

        gsap.set(surface, {
          width: geometry.width,
          height: geometry.height,
          borderRadius: geometry.borderRadius,
          paddingLeft: geometry.paddingInline,
          paddingRight: geometry.paddingInline,
          paddingTop: geometry.paddingBlock,
          paddingBottom: geometry.paddingBlock,
          opacity: 0,
          scale: SURFACE_POP_IN_START_SCALE,
        });
        gsap.set([expandedHeading, expandedBody], { opacity: 0, y: 6 });
        setSurfacePositionImmediately(nextMode);
      }

      const geometry = getSurfaceGeometry(nextMode);
      const geometryStart =
        nextMode === "compact" && previousMode === "expanded" ? 0.14 : 0;
      const geometryDuration = wasHidden
        ? SURFACE_POP_IN_GROW_DURATION
        : SURFACE_MORPH_DURATION;
      const timeline = gsap.timeline();

      timeline.to(
        surface,
        {
          width: geometry.width,
          height: geometry.height,
          borderRadius: geometry.borderRadius,
          paddingLeft: geometry.paddingInline,
          paddingRight: geometry.paddingInline,
          paddingTop: geometry.paddingBlock,
          paddingBottom: geometry.paddingBlock,
          opacity: 1,
          scale: wasHidden ? SURFACE_POP_IN_OVERSHOOT_SCALE : 1,
          duration: wasHidden
            ? SURFACE_POP_IN_GROW_DURATION
            : SURFACE_MORPH_DURATION,
          ease: wasHidden ? "power3.out" : "power3.inOut",
          overwrite: "auto",
          onUpdate: updateSurfacePosition,
        },
        geometryStart,
      );

      if (wasHidden) {
        timeline.to(
          surface,
          {
            scale: 1,
            duration: SURFACE_POP_IN_SETTLE_DURATION,
            ease: "power2.out",
            overwrite: "auto",
            onUpdate: updateSurfacePosition,
          },
          geometryStart + SURFACE_POP_IN_GROW_DURATION,
        );
      }

      if (nextMode === "expanded") {
        const expandedRevealStart =
          geometryStart + geometryDuration +
          (wasHidden ? SURFACE_POP_IN_SETTLE_DURATION : 0);

        timeline
          .to(
            compactContent,
            {
              opacity: 0,
              duration: 0.16,
              ease: "power2.out",
              overwrite: "auto",
            },
            0,
          )
          .to(
            expandedHeading,
            {
              opacity: 1,
              y: 0,
              duration: 0.25,
              ease: "power2.out",
              overwrite: "auto",
            },
            expandedRevealStart,
          )
          .to(
            expandedBody,
            {
              opacity: 1,
              y: 0,
              duration: 0.3,
              ease: "power2.out",
              overwrite: "auto",
            },
            expandedRevealStart + 0.1,
          );
      } else {
        const compactRevealStart = wasHidden ? 0.16 : geometryStart + 0.2;

        if (previousMode === "expanded") {
          timeline.to(
            [expandedHeading, expandedBody],
            {
              opacity: 0,
              y: 6,
              duration: 0.14,
              ease: "power2.out",
              overwrite: "auto",
            },
            0,
          );
        }

        timeline.to(
          compactContent,
          {
            opacity: 1,
            duration: 0.24,
            ease: "power2.out",
            overwrite: "auto",
          },
          compactRevealStart,
        );
      }

      surfaceTransition = timeline;
    };

    const setActiveCopy = (
      copy: Element | null,
      copyTarget: Element | null,
    ) => {
      if (copy === activeCopy && copyTarget === activeCopyTarget) {
        return;
      }

      activeCopy = copy;
      activeCopyTarget = copyTarget;
      setSurfaceMode(copyTarget ? "expanded" : copy ? "compact" : "hidden");
    };

    const setActiveTarget = (target: Element | null) => {
      if (target === activeTarget) {
        return;
      }

      activeTarget = target;

      if (target) {
        morphFollowerShape(target);
        gsap.to(dot, {
          opacity: 0,
          duration: 0.16,
          ease: "power2.out",
          overwrite: "auto",
        });
      } else {
        resetFollowerShape();
        if (isVisible) {
          gsap.to(dot, {
            opacity: 1,
            duration: 0.18,
            ease: "power2.out",
            overwrite: "auto",
          });
        }
      }
    };

    const syncHoverState = (value: EventTarget | null) => {
      const target = getCursorTarget(value);
      const copy = getCursorCopy(value);
      const copyTarget = copy && target && copy.contains(target) ? target : null;

      setActiveTarget(target);
      setActiveCopy(copy, copyTarget);
    };

    const scheduleLayoutUpdate = () => {
      if (
        layoutFrame !== null ||
        (!activeTarget && surfaceMode === "hidden")
      ) {
        return;
      }

      layoutFrame = window.requestAnimationFrame(() => {
        layoutFrame = null;
        if (activeTarget) {
          morphFollowerShape(activeTarget);
        }
        updateSurfacePosition();
      });
    };

    const hideCursor = () => {
      isVisible = false;
      setActiveTarget(null);
      setActiveCopy(null, null);
      gsap.to([dot, follower], {
        opacity: 0,
        duration: 0.12,
        ease: "power2.out",
        overwrite: "auto",
      });
      resetFollowerShape();
    };

    const handlePointerMove = (event: PointerEvent) => {
      if (event.pointerType !== "mouse" && event.pointerType !== "pen") {
        return;
      }

      pointerX = event.clientX;
      pointerY = event.clientY;
      showCursor();
      dotX(pointerX);
      dotY(pointerY);
      followerX(pointerX);
      followerY(pointerY);
      syncHoverState(event.target);
      updateSurfacePosition();
    };

    const handlePointerOver = (event: PointerEvent) => {
      if (event.pointerType !== "mouse" && event.pointerType !== "pen") {
        return;
      }

      pointerX = event.clientX;
      pointerY = event.clientY;
      syncHoverState(event.target);
      updateSurfacePosition();
    };

    const handlePointerOut = (event: PointerEvent) => {
      if (event.pointerType !== "mouse" && event.pointerType !== "pen") {
        return;
      }

      syncHoverState(event.relatedTarget);
    };

    const handleWindowBlur = () => {
      hideCursor();
    };

    document.addEventListener("pointermove", handlePointerMove);
    document.addEventListener("pointerover", handlePointerOver);
    document.addEventListener("pointerout", handlePointerOut);
    window.addEventListener("resize", scheduleLayoutUpdate);
    window.addEventListener("scroll", scheduleLayoutUpdate, { passive: true });
    window.addEventListener("blur", handleWindowBlur);

    return () => {
      document.removeEventListener("pointermove", handlePointerMove);
      document.removeEventListener("pointerover", handlePointerOver);
      document.removeEventListener("pointerout", handlePointerOut);
      window.removeEventListener("resize", scheduleLayoutUpdate);
      window.removeEventListener("scroll", scheduleLayoutUpdate);
      window.removeEventListener("blur", handleWindowBlur);

      if (layoutFrame !== null) {
        window.cancelAnimationFrame(layoutFrame);
      }

      surfaceTransition?.kill();
      gsap.killTweensOf(dot);
      gsap.killTweensOf(follower);
      gsap.killTweensOf(surface);
      gsap.killTweensOf(compactContent);
      gsap.killTweensOf(expandedContent);
    };
  }, []);

  return (
    <>
      <div
        ref={dotRef}
        aria-hidden="true"
        className="pointer-events-none fixed left-0 top-0 z-10001 h-1.5 w-1.5 rounded-full bg-accent opacity-0"
      />
      <div
        ref={followerRef}
        aria-hidden="true"
        className="pointer-events-none fixed left-0 top-0 z-10000 h-10 w-10 rounded-full border border-white mix-blend-difference opacity-0"
      />
      <Card
        ref={surfaceRef}
        aria-hidden="true"
        variant="default"
        className="pointer-events-none fixed left-0 top-0 z-10002 origin-center overflow-hidden bg-white p-0 font-sans text-foreground opacity-0 shadow-none"
      >
        <Card.Content className="relative block h-full min-h-0 w-full p-0">
          <span
            ref={compactContentRef}
            className="absolute inset-0 flex items-center justify-center gap-1 whitespace-nowrap text-[18px] font-medium leading-none tracking-[-0.02em]"
          >
            Hover &quot;
            <ArrowDownRightIcon size={15} weight="regular" aria-hidden="true" />
            &quot;
          </span>
          <span
            ref={expandedContentRef}
            className="absolute inset-0 flex flex-col items-start justify-center gap-3 text-left text-[18px] font-medium leading-[1.08] tracking-[0.02em]"
          >
            <span
              ref={expandedHeadingRef}
              className="opacity-0 font-semibold text-primary"
            >
              HOW I WORK
            </span>
            <span
              ref={expandedBodyRef}
              className="opacity-0 text-secondary"
            >
              I BUILD SOFTWARE WITH A FOCUS ON CLARITY, CRAFT, AND EXPERIENCE.
            </span>
          </span>
        </Card.Content>
      </Card>
    </>
  );
}
