"use client";

import { HomeIdentity } from "@/components/ui/HomeIdentity";
import { NavItem } from "@/components/ui/NavItem";
import { getLenisInstance } from "@/lib/lenis";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useLayoutEffect, useRef, useState } from "react";

const navigationItems = [
  { label: "About", href: "#about" },
  { label: "Work", href: "#work" },
  { label: "Contact", href: "#contact" },
];

const FIRST_SECTION_TRANSITION_THRESHOLD = 64;

export function Navbar() {
  const headerRef = useRef<HTMLElement>(null);
  const backgroundLayerRef = useRef<HTMLDivElement>(null);
  const [activeSection, setActiveSection] = useState<string | null>(null);

  useLayoutEffect(() => {
    const header = headerRef.current;
    const backgroundLayer = backgroundLayerRef.current;

    if (!header || !backgroundLayer) {
      return;
    }

    const handleNavigationClick = (event: MouseEvent) => {
      if (
        event.defaultPrevented ||
        event.button !== 0 ||
        event.metaKey ||
        event.ctrlKey ||
        event.shiftKey ||
        event.altKey
      ) {
        return;
      }

      if (!(event.target instanceof Element)) {
        return;
      }

      const link = event.target.closest<HTMLAnchorElement>(
        "a[href^='#']",
      );

      if (!link || !header.contains(link)) {
        return;
      }

      const hash = link.hash;
      const target = hash ? document.getElementById(hash.slice(1)) : null;

      if (!target) {
        return;
      }

      event.preventDefault();
      window.history.pushState(window.history.state, "", hash);

      const lenis = getLenisInstance();

      if (lenis) {
        lenis.scrollTo(target, {
          offset: 0,
        });
        return;
      }

      const targetTop = target.getBoundingClientRect().top + window.scrollY;

      window.scrollTo({
        top: Math.max(0, targetTop),
        behavior: "smooth",
      });
    };

    const sections = Array.from(
      document.querySelectorAll<HTMLElement>("[data-navbar-bg]"),
    );

    if (sections.length === 0) {
      return;
    }

    header.addEventListener("click", handleNavigationClick);

    gsap.registerPlugin(ScrollTrigger);

    const getSectionColor = (section: HTMLElement) =>
      section.dataset.navbarBg ?? "transparent";
    const clampProgress = gsap.utils.clamp(0, 1);
    const interpolateColor = (
      from: string,
      to: string,
      progress: number,
    ) => gsap.utils.interpolate(from, to, clampProgress(progress));
    const getNavbarHeight = () =>
      Math.max(1, header.getBoundingClientRect().height);
    const updateActiveSection = () => {
      const navbarHeight = getNavbarHeight();
      let nextActiveSection: string | null = null;

      sections.forEach((section, index) => {
        const bounds = section.getBoundingClientRect();

        if (
          index > 0 &&
          bounds.top <= navbarHeight + 1 &&
          bounds.bottom > navbarHeight
        ) {
          nextActiveSection = section.id;
        }
      });

      setActiveSection((currentSection) =>
        currentSection === nextActiveSection ? currentSection : nextActiveSection,
      );
    };
    const setBackgroundColor = (color: string) => {
      backgroundLayer.style.backgroundColor = color;
    };
    const setBackgroundOpacity = (opacity: number) => {
      backgroundLayer.style.opacity = `${clampProgress(opacity)}`;
    };
    const firstContentColor =
      sections[1] ? getSectionColor(sections[1]) : "transparent";
    const getInitialState = () => {
      if (window.scrollY <= 1) {
        return { color: firstContentColor, opacity: 0 };
      }

      const navbarHeight = getNavbarHeight();

      for (let index = sections.length - 1; index >= 0; index -= 1) {
        const sectionTop = sections[index].getBoundingClientRect().top;

        if (sectionTop <= navbarHeight) {
          if (index === 0) {
            return { color: firstContentColor, opacity: 0 };
          }

          if (index === 1) {
            return {
              color: firstContentColor,
              opacity:
                (-FIRST_SECTION_TRANSITION_THRESHOLD - sectionTop) /
                navbarHeight,
            };
          }

          return {
            color: interpolateColor(
              getSectionColor(sections[index - 1]),
              getSectionColor(sections[index]),
              (navbarHeight - sectionTop) / navbarHeight,
            ),
            opacity: 1,
          };
        }
      }

      return { color: firstContentColor, opacity: 0 };
    };

    const initialState = getInitialState();
    gsap.set(backgroundLayer, {
      backgroundColor: initialState.color,
      opacity: initialState.opacity,
    });
    updateActiveSection();

    const context = gsap.context(() => {
      ScrollTrigger.create({
        trigger: document.documentElement,
        start: "top top",
        end: "max",
        onUpdate: updateActiveSection,
        onRefresh: updateActiveSection,
        invalidateOnRefresh: true,
      });

      sections.slice(1).forEach((section, index) => {
        const sectionIndex = index + 1;
        const previousColor =
          sectionIndex === 1
            ? "transparent"
            : getSectionColor(sections[sectionIndex - 1]);
        const currentColor = getSectionColor(section);
        const isFirstSectionTransition = sectionIndex === 1;

        ScrollTrigger.create({
          trigger: section,
          start: () =>
            isFirstSectionTransition
              ? `top -${FIRST_SECTION_TRANSITION_THRESHOLD}px`
              : `top ${getNavbarHeight()}px`,
          end: () =>
            isFirstSectionTransition
              ? `top -${FIRST_SECTION_TRANSITION_THRESHOLD + getNavbarHeight()}px`
              : "top top",
          scrub: true,
          invalidateOnRefresh: true,
          onUpdate: (self) => {
            if (isFirstSectionTransition) {
              setBackgroundColor(currentColor);
              setBackgroundOpacity(self.progress);
              return;
            }

            setBackgroundColor(
              interpolateColor(previousColor, currentColor, self.progress),
            );
            setBackgroundOpacity(1);
          },
        });
      });

      ScrollTrigger.refresh();
    }, header);

    return () => {
      header.removeEventListener("click", handleNavigationClick);
      context.revert();
      setBackgroundColor("transparent");
      setBackgroundOpacity(0);
    };
  }, []);

  return (
    <header
      ref={headerRef}
      className="fixed inset-x-0 top-0 z-10 bg-transparent"
    >
      <div
        ref={backgroundLayerRef}
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-0"
        style={{ backgroundColor: "transparent", opacity: 0 }}
      />
      <nav
        className="relative z-1 flex min-h-18 w-full items-center justify-between px-6"
        aria-label="Main navigation"
      >
        <NavItem href="#home" ariaLabel="Home" cursorTarget>
          {(isHovered) => <HomeIdentity isHovered={isHovered} />}
        </NavItem>
        <ul className="m-0 flex list-none gap-6 p-0 max-[700px]:gap-[0.85rem]">
          {navigationItems.map((item) => (
            <li key={item.href}>
              <NavItem
                href={item.href}
                showDot
                cursorTarget
                active={activeSection === item.href.slice(1)}
              >
                {item.label}
              </NavItem>
            </li>
          ))}
        </ul>
      </nav>
    </header>
  );
}
