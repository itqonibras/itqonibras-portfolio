"use client";

import gsap from "gsap";
import { useLayoutEffect, useRef } from "react";
import { ArrowSquareOutIcon } from "@phosphor-icons/react";

const MAX_CURSOR_OFFSET = 3;

type CursorCtaProps = {
  href: string;
  label: string;
  ariaLabel?: string;
  className?: string;
  hitAreaClassName?: string;
  target?: "_blank";
  rel?: string;
  showIcon?: boolean;
  download?: boolean;
};

export function CursorCta({
  href,
  label,
  ariaLabel,
  className = "",
  hitAreaClassName = "-m-2 p-2",
  target,
  rel,
  showIcon = true,
  download = false,
}: CursorCtaProps) {
  const ctaRef = useRef<HTMLAnchorElement>(null);
  const contentRef = useRef<HTMLSpanElement>(null);

  useLayoutEffect(() => {
    const cta = ctaRef.current;
    const content = contentRef.current;

    if (!cta || !content) {
      return;
    }

    const canHover = window.matchMedia(
      "(hover: hover) and (pointer: fine)",
    ).matches;

    if (!canHover) {
      return;
    }

    const moveX = gsap.quickTo(content, "x", {
      duration: 0.18,
      ease: "power3.out",
    });
    const moveY = gsap.quickTo(content, "y", {
      duration: 0.18,
      ease: "power3.out",
    });

    const updateMovement = (event: PointerEvent) => {
      const bounds = cta.getBoundingClientRect();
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
      updateMovement(event);
      gsap.to(content, {
        scale: 1.04,
        duration: 0.42,
        ease: "power3.out",
        overwrite: "auto",
      });
    };

    const handlePointerMove = (event: PointerEvent) => {
      updateMovement(event);
    };

    const handlePointerLeave = () => {
      moveX(0);
      moveY(0);
      gsap.to(content, {
        scale: 1,
        duration: 0.42,
        ease: "power3.out",
        overwrite: "auto",
      });
    };

    cta.addEventListener("pointerenter", handlePointerEnter);
    cta.addEventListener("pointermove", handlePointerMove);
    cta.addEventListener("pointerleave", handlePointerLeave);

    return () => {
      cta.removeEventListener("pointerenter", handlePointerEnter);
      cta.removeEventListener("pointermove", handlePointerMove);
      cta.removeEventListener("pointerleave", handlePointerLeave);
      gsap.killTweensOf(content);
      gsap.set(content, { clearProps: "transform" });
    };
  }, []);

  return (
    <a
      ref={ctaRef}
      href={href}
      target={target}
      rel={rel}
      download={download}
      aria-label={ariaLabel ?? label}
      data-cursor-target=""
      className={`${hitAreaClassName} inline-flex items-center text-base text-primary no-underline ${className}`}
    >
      <span
        ref={contentRef}
        className="inline-flex items-center gap-2 will-change-transform"
      >
        <span>{label}</span>
        {showIcon ? (
          <ArrowSquareOutIcon
            aria-hidden="true"
            size={20}
            weight="regular"
          />
        ) : null}
      </span>
    </a>
  );
}
