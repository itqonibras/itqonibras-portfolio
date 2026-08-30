"use client";

import gsap from "gsap";
import { useEffect, useRef } from "react";

import {
  heroRoles,
  heroRolesAccessibleLabel,
} from "@/data/roles";

const REVEAL_CLIP_PATH = "inset(0 0% 0 0)";
const HIDDEN_FROM_LEFT_CLIP_PATH = "inset(0 100% 0 0)";
const EXIT_CLIP_PATH = "inset(0 100% 0 0)";
const REVEAL_DURATION = 0.62;
const HOLD_DURATION = 2.05;
const EXIT_DURATION = 0.52;
const BETWEEN_ROLES_DELAY = 0.12;
const longestHeroRole = heroRoles.reduce(
  (longestRole, role) =>
    role.length > longestRole.length ? role : longestRole,
  heroRoles[0],
);

export function AnimatedRole() {
  const roleRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const role = roleRef.current;

    if (!role) {
      return;
    }

    const prefersReducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;

    if (prefersReducedMotion) {
      role.style.clipPath = REVEAL_CLIP_PATH;
      return;
    }

    let roleIndex = 0;
    const timeline = gsap.timeline({
      repeat: -1,
      repeatDelay: BETWEEN_ROLES_DELAY,
    });

    role.textContent = heroRoles[roleIndex];

    timeline
      .set(role, { clipPath: HIDDEN_FROM_LEFT_CLIP_PATH })
      .to(role, {
        clipPath: REVEAL_CLIP_PATH,
        duration: REVEAL_DURATION,
        ease: "power2.out",
      })
      .to(role, { duration: HOLD_DURATION })
      .to(role, {
        clipPath: EXIT_CLIP_PATH,
        duration: EXIT_DURATION,
        ease: "power2.inOut",
      })
      .call(() => {
        roleIndex = (roleIndex + 1) % heroRoles.length;
        role.textContent = heroRoles[roleIndex];
      });

    return () => {
      timeline.kill();
    };
  }, []);

  return (
    <>
      <span className="sr-only">{heroRolesAccessibleLabel}</span>
      <span
        aria-hidden="true"
        className="relative block h-[1.25em] min-w-max overflow-hidden"
      >
        <span
          aria-hidden="true"
          className="invisible block whitespace-nowrap"
        >
          {longestHeroRole}
        </span>
        <span
          ref={roleRef}
          className="absolute left-0 top-0 block whitespace-nowrap"
          style={{ clipPath: HIDDEN_FROM_LEFT_CLIP_PATH }}
        >
          {heroRoles[0]}
        </span>
      </span>
    </>
  );
}
