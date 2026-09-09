"use client";

import { HomeIdentity } from "@/components/ui/HomeIdentity";
import { NavItem } from "@/components/ui/NavItem";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useLayoutEffect, useRef } from "react";

const navigationItems = [
  { label: "About", href: "#about" },
  { label: "Work", href: "#work" },
  { label: "Contact", href: "#contact" },
];

export function Navbar() {
  const headerRef = useRef<HTMLElement>(null);
  const backgroundLayerRef = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    const header = headerRef.current;
    const backgroundLayer = backgroundLayerRef.current;

    if (!header || !backgroundLayer) {
      return;
    }

    const sections = Array.from(
      document.querySelectorAll<HTMLElement>("[data-navbar-bg]"),
    );

    if (sections.length === 0) {
      return;
    }

    gsap.registerPlugin(ScrollTrigger);

    const getSectionColor = (section: HTMLElement) =>
      section.dataset.navbarBg ?? "transparent";
    const homeColor = getSectionColor(sections[0]);
    const clampProgress = gsap.utils.clamp(0, 1);
    const getTransparentColor = (color: string) => {
      const [red, green, blue] = gsap.utils.splitColor(color);

      return `rgba(${red}, ${green}, ${blue}, 0)`;
    };
    const interpolateColor = (
      from: string,
      to: string,
      progress: number,
    ) => gsap.utils.interpolate(from, to, clampProgress(progress));
    const getNavbarHeight = () =>
      Math.max(1, header.getBoundingClientRect().height);
    const setBackgroundColor = (color: string) => {
      backgroundLayer.style.backgroundColor = color;
    };
    const getInitialColor = () => {
      if (window.scrollY <= 1) {
        return "transparent";
      }

      const navbarHeight = getNavbarHeight();

      for (let index = sections.length - 1; index >= 0; index -= 1) {
        const sectionTop = sections[index].getBoundingClientRect().top;

        if (sectionTop <= navbarHeight) {
          if (index === 0) {
            return homeColor;
          }

          return interpolateColor(
            getSectionColor(sections[index - 1]),
            getSectionColor(sections[index]),
            (navbarHeight - sectionTop) / navbarHeight,
          );
        }
      }

      return homeColor;
    };

    setBackgroundColor("transparent");
    setBackgroundColor(getInitialColor());

    const context = gsap.context(() => {
      ScrollTrigger.create({
        trigger: sections[0],
        start: "top top",
        end: () => `top -${getNavbarHeight()}px`,
        scrub: true,
        invalidateOnRefresh: true,
        onUpdate: (self) => {
          setBackgroundColor(
            interpolateColor(
              getTransparentColor(homeColor),
              homeColor,
              self.progress,
            ),
          );
        },
      });

      sections.slice(1).forEach((section, index) => {
        const sectionIndex = index + 1;
        const previousColor = getSectionColor(sections[sectionIndex - 1]);
        const currentColor = getSectionColor(section);

        ScrollTrigger.create({
          trigger: section,
          start: () => `top ${getNavbarHeight()}px`,
          end: "top top",
          scrub: true,
          invalidateOnRefresh: true,
          onUpdate: (self) => {
            setBackgroundColor(
              interpolateColor(previousColor, currentColor, self.progress),
            );
          },
        });
      });

      ScrollTrigger.refresh();
    }, header);

    return () => {
      context.revert();
      setBackgroundColor("transparent");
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
        style={{ backgroundColor: "transparent" }}
      />
      <nav
        className="relative z-1 flex min-h-18 w-full items-center justify-between px-6"
        aria-label="Navigasi utama"
      >
        <NavItem href="#home" ariaLabel="Home" cursorExpand>
          {(isHovered) => <HomeIdentity isHovered={isHovered} />}
        </NavItem>
        <ul className="m-0 flex list-none gap-6 p-0 max-[700px]:gap-[0.85rem]">
          {navigationItems.map((item) => (
            <li key={item.href}>
              <NavItem
                href={item.href}
                showDot
                cursorTarget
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
