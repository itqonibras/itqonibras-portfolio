"use client";

import gsap from "gsap";
import type { ReactNode } from "react";
import { useEffect, useRef, useState } from "react";

const MAX_CURSOR_OFFSET = 3;

type NavItemContent = ReactNode | ((isHovered: boolean) => ReactNode);

type NavItemProps = {
  href: string;
  children: NavItemContent;
  showDot?: boolean;
  cursorTarget?: boolean;
  cursorExpand?: boolean;
  ariaLabel?: string;
};

export function NavItem({
  href,
  children,
  showDot = false,
  cursorTarget = false,
  cursorExpand = false,
  ariaLabel,
}: NavItemProps) {
  const linkRef = useRef<HTMLAnchorElement>(null);
  const contentRef = useRef<HTMLSpanElement>(null);
  const dotRef = useRef<HTMLSpanElement>(null);
  const [isHovered, setIsHovered] = useState(false);

  useEffect(() => {
    const link = linkRef.current;
    const content = contentRef.current;
    const dot = dotRef.current;

    if (!link || !content) {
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
      const bounds = link.getBoundingClientRect();
      const relativeX = (event.clientX - (bounds.left + bounds.width / 2)) /
        bounds.width;
      const relativeY = (event.clientY - (bounds.top + bounds.height / 2)) /
        bounds.height;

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
      setIsHovered(true);
      updateMovement(event);

      if (dot) {
        gsap.to(dot, {
          opacity: 1,
          scale: 1,
          duration: 0.2,
          ease: "power2.out",
          overwrite: true,
        });
      }
    };

    const handlePointerMove = (event: PointerEvent) => {
      updateMovement(event);
    };

    const handlePointerLeave = () => {
      setIsHovered(false);
      moveX(0);
      moveY(0);

      if (dot) {
        gsap.to(dot, {
          opacity: 0,
          scale: 0.5,
          duration: 0.16,
          ease: "power2.in",
          overwrite: true,
        });
      }
    };

    if (dot) {
      gsap.set(dot, { opacity: 0, scale: 0.5 });
    }

    link.addEventListener("pointerenter", handlePointerEnter);
    link.addEventListener("pointermove", handlePointerMove);
    link.addEventListener("pointerleave", handlePointerLeave);

    return () => {
      link.removeEventListener("pointerenter", handlePointerEnter);
      link.removeEventListener("pointermove", handlePointerMove);
      link.removeEventListener("pointerleave", handlePointerLeave);
      gsap.killTweensOf([content, dot]);
      gsap.set(content, { clearProps: "transform" });

      if (dot) {
        gsap.set(dot, { clearProps: "transform,opacity" });
      }
    };
  }, []);

  return (
    <a
      ref={linkRef}
      className="relative inline-flex items-center px-2 py-2 font-sans text-[18px] font-medium leading-none tracking-[-0.02em] text-secondary no-underline hover:text-primary focus-visible:text-primary"
      href={href}
      aria-label={ariaLabel}
      data-cursor-target={cursorTarget ? "" : undefined}
      data-cursor-expand={cursorExpand ? "" : undefined}
    >
      <span
        ref={contentRef}
        className="relative inline-flex items-center will-change-transform"
      >
        {typeof children === "function" ? children(isHovered) : children}
        {showDot ? (
          <span
            ref={dotRef}
            aria-hidden="true"
            className="pointer-events-none absolute left-1/2 top-full mt-1 h-1 w-1 -translate-x-1/2 rounded-full bg-primary"
          />
        ) : null}
      </span>
    </a>
  );
}
