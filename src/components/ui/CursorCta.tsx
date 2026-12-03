"use client";

import { useMagneticHover } from "@/hooks/useMagneticHover";
import { ArrowSquareOutIcon } from "@phosphor-icons/react";
import { useRef } from "react";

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

  useMagneticHover(ctaRef, contentRef, { hoverScale: 1.04 });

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
