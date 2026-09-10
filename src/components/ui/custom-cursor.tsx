"use client";

import { Card } from "@heroui/react";
import { ArrowDownRightIcon } from "@phosphor-icons/react";
import gsap from "gsap";
import { useEffect, useRef } from "react";

const DEFAULT_FOLLOWER_SIZE = 40;
const DEFAULT_FOLLOWER_RADIUS = DEFAULT_FOLLOWER_SIZE / 2;
const FOLLOWER_SHAPE_DURATION = 0.55;
const FOLLOWER_SHAPE_EASE = "power3.inOut";
const SURFACE_OFFSET_X = 0;
const SURFACE_OFFSET_Y = 0;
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
const CAPSULE_FOLLOW_DURATION = 0.28;
const CAPSULE_ENTER_DURATION = 0.38;
const CAPSULE_START_SCALE = 0.72;

type SurfaceMode = "hidden" | "compact" | "expanded";
type SurfaceGeometry = {
  width: number;
  height: number;
  borderRadius: number;
  paddingInline: number;
  paddingBlock: number;
};
type FollowerGeometry = {
  width: number;
  height: number;
  borderRadius: number;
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

function getCursorCapsule(value: EventTarget | null): Element | null {
  return getClosestElement(value, "[data-cursor-capsule]");
}

export function CustomCursor() {
  const dotRef = useRef<HTMLDivElement>(null);
  const followerGroupRef = useRef<HTMLDivElement>(null);
  const followerRef = useRef<HTMLDivElement>(null);
  const capsuleRef = useRef<HTMLDivElement>(null);
  const capsuleLabelRef = useRef<HTMLSpanElement>(null);
  const surfaceRef = useRef<HTMLDivElement>(null);
  const compactContentRef = useRef<HTMLSpanElement>(null);
  const expandedContentRef = useRef<HTMLSpanElement>(null);
  const expandedHeadingRef = useRef<HTMLSpanElement>(null);
  const expandedBodyRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const dot = dotRef.current;
    const followerGroup = followerGroupRef.current;
    const follower = followerRef.current;
    const capsule = capsuleRef.current;
    const capsuleLabel = capsuleLabelRef.current;
    const surface = surfaceRef.current;
    const compactContent = compactContentRef.current;
    const expandedContent = expandedContentRef.current;
    const expandedHeading = expandedHeadingRef.current;
    const expandedBody = expandedBodyRef.current;

    if (
      !dot ||
      !followerGroup ||
      !follower ||
      !capsule ||
      !capsuleLabel ||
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
    let hasPointerPosition = false;
    let activeTarget: Element | null = null;
    let activeCopy: Element | null = null;
    let activeCopyTarget: Element | null = null;
    let activeCapsule: Element | null = null;
    let activeCapsuleGroup: string | null = null;
    let surfaceMode: SurfaceMode = "hidden";
    let isVisible = false;
    let layoutFrame: number | null = null;
    let surfaceTransition: gsap.core.Timeline | null = null;
    let capsuleTransition: gsap.core.Timeline | null = null;
    let followerTargetGeometry: FollowerGeometry = {
      width: DEFAULT_FOLLOWER_SIZE,
      height: DEFAULT_FOLLOWER_SIZE,
      borderRadius: DEFAULT_FOLLOWER_RADIUS,
    };

    gsap.set(dot, {
      xPercent: -50,
      yPercent: -50,
      opacity: 0,
    });
    gsap.set(follower, { opacity: 0 });
    gsap.set(followerGroup, {
      x: pointerX,
      y: pointerY,
      xPercent: -50,
      yPercent: -50,
    });
    gsap.set(follower, {
      xPercent: -50,
      yPercent: -50,
    });
    gsap.set(follower, {
      width: DEFAULT_FOLLOWER_SIZE,
      height: DEFAULT_FOLLOWER_SIZE,
      borderRadius: `${DEFAULT_FOLLOWER_RADIUS}px`,
    });
    gsap.set(capsule, {
      x: pointerX,
      y: pointerY,
      xPercent: 0,
      yPercent: 0,
      opacity: 0,
      scale: CAPSULE_START_SCALE,
    });
    gsap.set(surface, {
      x: -SURFACE_COMPACT_WIDTH - SURFACE_OFFSET_X,
      y: -SURFACE_COMPACT_HEIGHT - SURFACE_OFFSET_Y,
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
    const followerX = gsap.quickTo(followerGroup, "x", {
      duration: 0.42,
      ease: "power3.out",
    });
    const followerY = gsap.quickTo(followerGroup, "y", {
      duration: 0.42,
      ease: "power3.out",
    });
    let capsuleX = gsap.quickTo(capsule, "x", {
      duration: CAPSULE_FOLLOW_DURATION,
      ease: "power3.out",
    });
    let capsuleY = gsap.quickTo(capsule, "y", {
      duration: CAPSULE_FOLLOW_DURATION,
      ease: "power3.out",
    });

    const followerMorphProgress = { value: 0 };
    const applyFollowerMorph = () => {
      const progress = followerMorphProgress.value;

      gsap.set(follower, {
        width: gsap.utils.interpolate(
          DEFAULT_FOLLOWER_SIZE,
          followerTargetGeometry.width,
          progress,
        ),
        height: gsap.utils.interpolate(
          DEFAULT_FOLLOWER_SIZE,
          followerTargetGeometry.height,
          progress,
        ),
        borderRadius: `${gsap.utils.interpolate(
          DEFAULT_FOLLOWER_RADIUS,
          followerTargetGeometry.borderRadius,
          progress,
        )}px`,
      });
    };
    const followerMorph = gsap
      .timeline({
        paused: true,
        onUpdate: applyFollowerMorph,
      })
      .to(followerMorphProgress, {
        value: 1,
        duration: FOLLOWER_SHAPE_DURATION,
        ease: FOLLOWER_SHAPE_EASE,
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
      const followerWidth =
        Number(gsap.getProperty(follower, "width")) || DEFAULT_FOLLOWER_SIZE;
      const followerHeight =
        Number(gsap.getProperty(follower, "height")) || DEFAULT_FOLLOWER_SIZE;
      const followerX = Number(gsap.getProperty(followerGroup, "x")) || 0;
      const followerY = Number(gsap.getProperty(followerGroup, "y")) || 0;
      const rightPosition = followerWidth / 2 + SURFACE_OFFSET_X;
      const bottomPosition = followerHeight / 2 + SURFACE_OFFSET_Y;
      const shouldFlipHorizontal =
        followerX + rightPosition + surfaceWidth > window.innerWidth;
      const shouldFlipVertical =
        followerY + bottomPosition + surfaceHeight > window.innerHeight;

      return {
        x: shouldFlipHorizontal
          ? -followerWidth / 2 - surfaceWidth - SURFACE_OFFSET_X
          : rightPosition,
        y: shouldFlipVertical
          ? -followerHeight / 2 - surfaceHeight - SURFACE_OFFSET_Y
          : bottomPosition,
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

      gsap.set(surface, {
        x: position.x,
        y: position.y,
      });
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
      followerMorph.reverse();
    };

    const getFollowerTargetGeometry = (target: Element) => {
      const bounds = target.getBoundingClientRect();
      const targetMeasure = target.querySelector<HTMLElement>(
        "[data-cursor-target-measure]",
      );
      const targetRadius = getComputedStyle(target).borderRadius;
      const borderRadius =
        targetRadius === "0px" ? 999 : Number.parseFloat(targetRadius);
      const targetStyles = getComputedStyle(target);
      const horizontalPadding =
        Number.parseFloat(targetStyles.paddingLeft) +
        Number.parseFloat(targetStyles.paddingRight);

      return {
        width: targetMeasure
          ? targetMeasure.getBoundingClientRect().width + horizontalPadding
          : bounds.width,
        height: bounds.height,
        borderRadius,
      };
    };

    const morphFollowerShape = (target: Element) => {
      followerTargetGeometry = getFollowerTargetGeometry(target);
      applyFollowerMorph();
      followerMorph.play();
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

    const setActiveCapsule = (nextCapsule: Element | null) => {
      const nextCapsuleGroup = nextCapsule?.getAttribute(
        "data-cursor-capsule-group",
      );
      const isSameCapsuleGroup =
        activeCapsule &&
        nextCapsule &&
        nextCapsuleGroup &&
        nextCapsuleGroup === activeCapsuleGroup;

      if (nextCapsule === activeCapsule) {
        return;
      }

      if (isSameCapsuleGroup) {
        activeCapsule = nextCapsule;
        const label = nextCapsule.getAttribute("data-cursor-label") ?? "";
        if (capsuleLabel.textContent !== label) {
          capsuleLabel.textContent = label;
        }
        return;
      }

      const previousCapsule = activeCapsule;
      activeCapsule = nextCapsule;
      activeCapsuleGroup = nextCapsuleGroup ?? null;
      capsuleTransition?.kill();

      if (!nextCapsule) {
        capsuleTransition = gsap.timeline().to(capsule, {
          opacity: 0,
          scale: CAPSULE_START_SCALE,
          duration: 0.22,
          ease: "power2.out",
          overwrite: "auto",
        });
        return;
      }

      const label = nextCapsule.getAttribute("data-cursor-label") ?? "";
      capsuleLabel.textContent = label;

      if (!previousCapsule) {
        gsap.killTweensOf(capsule, "x");
        gsap.killTweensOf(capsule, "y");
        capsuleX = gsap.quickTo(capsule, "x", {
          duration: CAPSULE_FOLLOW_DURATION,
          ease: "power3.out",
        });
        capsuleY = gsap.quickTo(capsule, "y", {
          duration: CAPSULE_FOLLOW_DURATION,
          ease: "power3.out",
        });
        gsap.set(capsule, {
          x: pointerX,
          y: pointerY,
          opacity: 0,
          scale: CAPSULE_START_SCALE,
        });
      }

      capsuleTransition = gsap.timeline().to(capsule, {
        opacity: 1,
        scale: 1,
        duration: CAPSULE_ENTER_DURATION,
        ease: "power3.out",
        overwrite: "auto",
      });
    };

    const getCapsuleInGroupAtPoint = (
      group: string,
      x: number,
      y: number,
    ): Element | null => {
      const members = Array.from(
        document.querySelectorAll<HTMLElement>("[data-cursor-capsule]"),
      ).filter(
        (member) =>
          member.getAttribute("data-cursor-capsule-group") === group,
      );

      if (members.length === 0) {
        return null;
      }

      const bounds = members.map((member) => member.getBoundingClientRect());
      const groupBounds = {
        left: Math.min(...bounds.map((bound) => bound.left)),
        right: Math.max(...bounds.map((bound) => bound.right)),
        top: Math.min(...bounds.map((bound) => bound.top)),
        bottom: Math.max(...bounds.map((bound) => bound.bottom)),
      };

      if (
        x < groupBounds.left ||
        x > groupBounds.right ||
        y < groupBounds.top ||
        y > groupBounds.bottom
      ) {
        return null;
      }

      return (
        members.find((member) => {
          const bound = member.getBoundingClientRect();
          return (
            x >= bound.left &&
            x <= bound.right &&
            y >= bound.top &&
            y <= bound.bottom
          );
        }) ?? members[0]
      );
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
      const directCapsule = getCursorCapsule(value);
      const capsule =
        directCapsule ??
        (activeCapsuleGroup
          ? getCapsuleInGroupAtPoint(activeCapsuleGroup, pointerX, pointerY)
          : null);
      const copyTarget = copy && target && copy.contains(target) ? target : null;

      setActiveTarget(target);
      setActiveCopy(copy, copyTarget);
      setActiveCapsule(capsule);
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
      hasPointerPosition = false;
      setActiveTarget(null);
      setActiveCopy(null, null);
      setActiveCapsule(null);
      gsap.to([dot, follower], {
        opacity: 0,
        duration: 0.12,
        ease: "power2.out",
        overwrite: "auto",
      });
      resetFollowerShape();
    };

    const setInitialPointerPosition = () => {
      if (hasPointerPosition) {
        return;
      }

      hasPointerPosition = true;
      gsap.set([dot, followerGroup], {
        x: pointerX,
        y: pointerY,
      });
    };

    const handlePointerMove = (event: PointerEvent) => {
      if (event.pointerType !== "mouse" && event.pointerType !== "pen") {
        return;
      }

      pointerX = event.clientX;
      pointerY = event.clientY;
      setInitialPointerPosition();
      showCursor();
      dotX(pointerX);
      dotY(pointerY);
      followerX(pointerX);
      followerY(pointerY);
      if (activeCapsule) {
        capsuleX(pointerX);
        capsuleY(pointerY);
      }
      syncHoverState(event.target);
      updateSurfacePosition();
    };

    const handlePointerOver = (event: PointerEvent) => {
      if (event.pointerType !== "mouse" && event.pointerType !== "pen") {
        return;
      }

      pointerX = event.clientX;
      pointerY = event.clientY;
      setInitialPointerPosition();
      if (activeCapsule) {
        capsuleX(pointerX);
        capsuleY(pointerY);
      }
      syncHoverState(event.target);
      updateSurfacePosition();
    };

    const handlePointerOut = (event: PointerEvent) => {
      if (event.pointerType !== "mouse" && event.pointerType !== "pen") {
        return;
      }

      pointerX = event.clientX;
      pointerY = event.clientY;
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
      capsuleTransition?.kill();
      followerMorph.kill();
      gsap.killTweensOf(dot);
      gsap.killTweensOf(followerGroup);
      gsap.killTweensOf(follower);
      gsap.killTweensOf(capsule);
      gsap.killTweensOf(capsuleLabel);
      gsap.killTweensOf(followerMorphProgress);
      gsap.killTweensOf(surface);
      gsap.killTweensOf(compactContent);
      gsap.killTweensOf(expandedContent);
    };
  }, []);

  return (
    <>
      <div
        ref={capsuleRef}
        aria-hidden="true"
        className="pointer-events-none fixed left-0 top-0 z-10000 origin-top-left rounded-full bg-white px-5 py-3 font-sans text-[18px] font-medium leading-none tracking-[-0.02em] text-foreground opacity-0 shadow-none"
      >
        <span ref={capsuleLabelRef} className="whitespace-nowrap" />
      </div>
      <div
        ref={dotRef}
        aria-hidden="true"
        className="pointer-events-none fixed left-0 top-0 z-10001 h-1.5 w-1.5 rounded-full bg-accent opacity-0"
      />
      <div
        ref={followerGroupRef}
        aria-hidden="true"
        className="pointer-events-none fixed left-0 top-0 z-10002"
      >
        <div
          ref={followerRef}
          className="pointer-events-none absolute left-0 top-0 h-10 w-10 rounded-full border border-primary mix-blend-difference opacity-0"
        />
        <Card
          ref={surfaceRef}
          variant="default"
          className="pointer-events-none absolute left-0 top-0 origin-center overflow-hidden bg-white p-0 font-sans text-foreground opacity-0 shadow-none"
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
      </div>
    </>
  );
}
