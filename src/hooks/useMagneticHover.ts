"use client";

import gsap from "gsap";
import { useLayoutEffect, useRef, type RefObject } from "react";

const MAX_CURSOR_OFFSET = 3;

type MagneticHoverOptions = {
  hoverScale?: number;
  onHoverChange?: (hovered: boolean) => void;
};

export function useMagneticHover(
  triggerRef: RefObject<HTMLElement | null>,
  targetRef: RefObject<HTMLElement | null>,
  options?: MagneticHoverOptions,
) {
  const hoverScale = options?.hoverScale;
  const onHoverChange = options?.onHoverChange;
  const onHoverChangeRef = useRef(onHoverChange);

  useLayoutEffect(() => {
    onHoverChangeRef.current = onHoverChange;
  }, [onHoverChange]);

  useLayoutEffect(() => {
    const trigger = triggerRef.current;
    const target = targetRef.current;

    if (!trigger || !target) {
      return;
    }

    const prefersReducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    let bounds: DOMRect | null = null;
    const measureBounds = () => {
      bounds = trigger.getBoundingClientRect();
    };
    const invalidateBounds = () => {
      bounds = null;
    };

    const moveX = gsap.quickTo(target, "x", {
      duration: 0.18,
      ease: "power3.out",
    });
    const moveY = gsap.quickTo(target, "y", {
      duration: 0.18,
      ease: "power3.out",
    });

    const updateMovement = (event: PointerEvent) => {
      if (prefersReducedMotion) {
        return;
      }

      if (!bounds) {
        measureBounds();
      }

      if (!bounds || bounds.width === 0 || bounds.height === 0) {
        return;
      }

      const relativeX =
        (event.clientX - (bounds.left + bounds.width / 2)) / bounds.width;
      const relativeY =
        (event.clientY - (bounds.top + bounds.height / 2)) / bounds.height;

      moveX(
        gsap.utils.clamp(
          -MAX_CURSOR_OFFSET,
          MAX_CURSOR_OFFSET,
          relativeX * MAX_CURSOR_OFFSET * 2,
        ),
      );
      moveY(
        gsap.utils.clamp(
          -MAX_CURSOR_OFFSET,
          MAX_CURSOR_OFFSET,
          relativeY * MAX_CURSOR_OFFSET * 2,
        ),
      );
    };

    const handlePointerEnter = (event: PointerEvent) => {
      if (event.pointerType !== "mouse" && event.pointerType !== "pen") {
        return;
      }

      onHoverChangeRef.current?.(true);
      updateMovement(event);

      if (hoverScale && !prefersReducedMotion) {
        gsap.to(target, {
          scale: hoverScale,
          duration: 0.42,
          ease: "power3.out",
          overwrite: "auto",
        });
      }
    };

    const handlePointerMove = (event: PointerEvent) => {
      if (event.pointerType !== "mouse" && event.pointerType !== "pen") {
        return;
      }

      updateMovement(event);
    };

    const handlePointerLeave = (event: PointerEvent) => {
      if (event.pointerType !== "mouse" && event.pointerType !== "pen") {
        return;
      }

      onHoverChangeRef.current?.(false);
      bounds = null;

      if (!prefersReducedMotion) {
        moveX(0);
        moveY(0);

        if (hoverScale) {
          gsap.to(target, {
            scale: 1,
            duration: 0.42,
            ease: "power3.out",
            overwrite: "auto",
          });
        }
      }
    };

    trigger.addEventListener("pointerenter", handlePointerEnter);
    trigger.addEventListener("pointermove", handlePointerMove);
    trigger.addEventListener("pointerleave", handlePointerLeave);
    window.addEventListener("resize", measureBounds);
    window.addEventListener("scroll", invalidateBounds, { passive: true });

    return () => {
      trigger.removeEventListener("pointerenter", handlePointerEnter);
      trigger.removeEventListener("pointermove", handlePointerMove);
      trigger.removeEventListener("pointerleave", handlePointerLeave);
      window.removeEventListener("resize", measureBounds);
      window.removeEventListener("scroll", invalidateBounds);
      gsap.killTweensOf(target);
      gsap.set(target, { clearProps: "transform" });
    };
  }, [triggerRef, targetRef, hoverScale]);
}
