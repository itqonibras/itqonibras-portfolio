"use client";

import gsap from "gsap";
import { useEffect, useRef } from "react";

const DEFAULT_FOLLOWER_SIZE = 40;
const DEFAULT_FOLLOWER_RADIUS = "50%";

function getCursorTarget(value: EventTarget | null): Element | null {
  if (!(value instanceof Element)) {
    return null;
  }

  return value.closest("[data-cursor-target]");
}

export function CustomCursor() {
  const dotRef = useRef<HTMLDivElement>(null);
  const followerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const dot = dotRef.current;
    const follower = followerRef.current;

    if (!dot || !follower) {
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
    let isVisible = false;
    let morphFrame: number | null = null;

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

    const scheduleMorphUpdate = () => {
      if (!activeTarget || morphFrame !== null) {
        return;
      }

      morphFrame = window.requestAnimationFrame(() => {
        morphFrame = null;
        if (activeTarget) {
          morphFollowerShape(activeTarget);
        }
      });
    };

    const hideCursor = () => {
      isVisible = false;
      setActiveTarget(null);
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

      const target = getCursorTarget(event.target);
      if (target && target !== activeTarget) {
        setActiveTarget(target);
      } else if (!target && activeTarget) {
        setActiveTarget(null);
      }
    };

    const handlePointerOver = (event: PointerEvent) => {
      const target = getCursorTarget(event.target);

      if (!target || target === activeTarget) {
        return;
      }

      setActiveTarget(target);
    };

    const handlePointerOut = (event: PointerEvent) => {
      const target = getCursorTarget(event.target);
      const relatedTarget = getCursorTarget(event.relatedTarget);

      if (
        activeTarget &&
        target === activeTarget &&
        relatedTarget !== activeTarget
      ) {
        setActiveTarget(null);
      }
    };

    const handleWindowBlur = () => {
      hideCursor();
    };

    document.addEventListener("pointermove", handlePointerMove);
    document.addEventListener("pointerover", handlePointerOver);
    document.addEventListener("pointerout", handlePointerOut);
    window.addEventListener("resize", scheduleMorphUpdate);
    window.addEventListener("scroll", scheduleMorphUpdate, { passive: true });
    window.addEventListener("blur", handleWindowBlur);

    return () => {
      document.removeEventListener("pointermove", handlePointerMove);
      document.removeEventListener("pointerover", handlePointerOver);
      document.removeEventListener("pointerout", handlePointerOut);
      window.removeEventListener("resize", scheduleMorphUpdate);
      window.removeEventListener("scroll", scheduleMorphUpdate);
      window.removeEventListener("blur", handleWindowBlur);

      if (morphFrame !== null) {
        window.cancelAnimationFrame(morphFrame);
      }

      gsap.killTweensOf(dot);
      gsap.killTweensOf(follower);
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
    </>
  );
}
