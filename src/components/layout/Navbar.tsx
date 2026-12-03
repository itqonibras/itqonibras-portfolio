"use client";

import { HomeIdentity } from "@/components/ui/HomeIdentity";
import { NavItem } from "@/components/ui/NavItem";
import { getLenisInstance } from "@/lib/lenis";
import { ListIcon, XIcon } from "@phosphor-icons/react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useEffect, useLayoutEffect, useRef, useState } from "react";

const navigationItems = [
  { label: "About", href: "#about" },
  { label: "Work", href: "#work" },
  { label: "Contact", href: "#contact" },
];

const mobileNavigationItems = [
  { label: "Home", href: "#home" },
  ...navigationItems,
];

const FIRST_SECTION_TRANSITION_THRESHOLD = 64;
const MOBILE_HEADER_HIDE_SCROLL_Y = 32;

export function Navbar() {
  const headerRef = useRef<HTMLElement>(null);
  const backgroundLayerRef = useRef<HTMLDivElement>(null);
  const mobileOverlayRef = useRef<HTMLDivElement>(null);
  const mobileItemRefs = useRef<Array<HTMLLIElement | null>>([]);
  const menuTimelineRef = useRef<gsap.core.Timeline | null>(null);
  const hasInitializedMenuRef = useRef(false);
  const [activeSection, setActiveSection] = useState<string | null>(null);
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isMobileHeaderHidden, setIsMobileHeaderHidden] = useState(false);

  const navigateToHash = (hash: string) => {
    const target = hash ? document.getElementById(hash.slice(1)) : null;

    if (!target) {
      return;
    }

    setIsMenuOpen(false);
    window.history.pushState(window.history.state, "", hash);

    const lenis = getLenisInstance();

    if (lenis) {
      lenis.scrollTo(target, { offset: 0 });
      return;
    }

    if (hash === "#home") {
      window.scrollTo({ top: 0, behavior: "smooth" });
      return;
    }

    if (hash === "#contact" && window.innerWidth < 1024) {
      window.scrollTo({
        top: Math.max(
          0,
          document.documentElement.scrollHeight - window.innerHeight,
        ),
        behavior: "smooth",
      });
      return;
    }

    const targetTop = target.getBoundingClientRect().top + window.scrollY;
    window.scrollTo({
      top: Math.max(0, targetTop),
      behavior: "smooth",
    });
  };

  useEffect(() => {
    const updateMobileHeaderVisibility = () => {
      if (window.innerWidth >= 640) {
        setIsMobileHeaderHidden(false);
        return;
      }

      setIsMobileHeaderHidden(window.scrollY > MOBILE_HEADER_HIDE_SCROLL_Y);
    };

    updateMobileHeaderVisibility();
    window.addEventListener("scroll", updateMobileHeaderVisibility, {
      passive: true,
    });
    window.addEventListener("resize", updateMobileHeaderVisibility);

    return () => {
      window.removeEventListener("scroll", updateMobileHeaderVisibility);
      window.removeEventListener("resize", updateMobileHeaderVisibility);
    };
  }, []);

  useEffect(() => {
    if (!isMenuOpen) {
      return;
    }

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setIsMenuOpen(false);
      }
    };
    const handleResize = () => {
      if (window.innerWidth >= 640) {
        setIsMenuOpen(false);
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    window.addEventListener("resize", handleResize);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", handleKeyDown);
      window.removeEventListener("resize", handleResize);
    };
  }, [isMenuOpen]);

  useLayoutEffect(() => {
    const overlay = mobileOverlayRef.current;

    if (!overlay) {
      return;
    }

    const items = mobileItemRefs.current.filter(
      (item): item is HTMLLIElement => item !== null,
    );
    const prefersReducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;

    if (!hasInitializedMenuRef.current) {
      hasInitializedMenuRef.current = true;
      gsap.set(overlay, {
        yPercent: -100,
        visibility: "hidden",
        pointerEvents: "none",
      });
      gsap.set(items, { opacity: 0, y: -14 });
      return;
    }

    menuTimelineRef.current?.kill();

    if (isMenuOpen) {
      gsap.set(overlay, { visibility: "visible", pointerEvents: "auto" });

      if (prefersReducedMotion) {
        gsap.set(overlay, { yPercent: 0 });
        gsap.set(items, { opacity: 1, y: 0 });
        return;
      }

      menuTimelineRef.current = gsap
        .timeline()
        .to(overlay, {
          yPercent: 0,
          duration: 0.72,
          ease: "power4.inOut",
        })
        .fromTo(
          items,
          { opacity: 0, y: -14 },
          {
            opacity: 1,
            y: 0,
            duration: 0.34,
            stagger: 0.05,
            ease: "power3.out",
          },
          "-=0.28",
        );
      return;
    }

    if (prefersReducedMotion) {
      gsap.set(overlay, {
        yPercent: -100,
        visibility: "hidden",
        pointerEvents: "none",
      });
      gsap.set(items, { opacity: 0, y: -14 });
      return;
    }

    menuTimelineRef.current = gsap
      .timeline({
        onComplete: () => {
          gsap.set(overlay, { visibility: "hidden", pointerEvents: "none" });
        },
      })
      .to(items, {
        opacity: 0,
        y: -10,
        duration: 0.18,
        stagger: { each: 0.03, from: "end" },
        ease: "power2.in",
      })
      .to(
        overlay,
        {
          yPercent: -100,
          duration: 0.62,
          ease: "power4.inOut",
        },
        "-=0.08",
      );
  }, [isMenuOpen]);

  useEffect(() => {
    return () => {
      menuTimelineRef.current?.kill();
    };
  }, []);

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

      const link = event.target.closest<HTMLAnchorElement>("a[href^='#']");

      if (!link || !header.contains(link)) {
        return;
      }

      const hash = link.hash;
      const target = hash ? document.getElementById(hash.slice(1)) : null;

      if (!target) {
        return;
      }

      event.preventDefault();
      navigateToHash(hash);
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
      getComputedStyle(section).backgroundColor ||
      section.dataset.navbarBg ||
      "transparent";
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
    const getFirstContentColor = () =>
      sections[1] ? getSectionColor(sections[1]) : "transparent";
    const getInitialState = () => {
      const firstContentColor = getFirstContentColor();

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

    const syncBackgroundState = () => {
      const nextState = getInitialState();
      setBackgroundColor(nextState.color);
      setBackgroundOpacity(nextState.opacity);
      updateActiveSection();
    };

    const mm = gsap.matchMedia();
    mm.add("(min-width: 640px)", () => {
      syncBackgroundState();

      ScrollTrigger.create({
        trigger: document.documentElement,
        start: "top top",
        end: "max",
        onUpdate: updateActiveSection,
        onRefresh: syncBackgroundState,
        invalidateOnRefresh: true,
      });

      sections.slice(1).forEach((section, index) => {
        const sectionIndex = index + 1;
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
            const currentColor = getSectionColor(section);

            if (isFirstSectionTransition) {
              setBackgroundColor(currentColor);
              setBackgroundOpacity(self.progress);
              return;
            }

            const previousColor = getSectionColor(sections[sectionIndex - 1]);
            setBackgroundColor(
              interpolateColor(previousColor, currentColor, self.progress),
            );
            setBackgroundOpacity(1);
          },
        });
      });

      ScrollTrigger.refresh();
    });
    mm.add("(max-width: 639px)", () => {
      const observer = new IntersectionObserver(
        (entries) => {
          const visible = entries
            .filter((entry) => entry.isIntersecting)
            .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];

          if (!visible) {
            return;
          }

          const id = visible.target.id;
          setActiveSection(id === "home" ? null : id);
        },
        { threshold: [0.2, 0.5] },
      );

      sections.forEach((section) => observer.observe(section));
      return () => observer.disconnect();
    });

    return () => {
      header.removeEventListener("click", handleNavigationClick);
      mm.revert();
      setBackgroundColor("transparent");
      setBackgroundOpacity(0);
    };
  }, []);

  return (
    <>
      <header
        ref={headerRef}
        className={`fixed inset-x-0 top-0 z-10 bg-transparent transition-[transform,opacity] duration-400 ease-in-out will-change-[transform,opacity] sm:translate-y-0 sm:opacity-100 sm:pointer-events-auto ${
          isMobileHeaderHidden
            ? "pointer-events-none -translate-y-3 opacity-0"
            : "translate-y-0 opacity-100"
        }`}
      >
        <div
          ref={backgroundLayerRef}
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-0 hidden sm:block"
          style={{ backgroundColor: "transparent", opacity: 0 }}
        />
        <nav
          className="relative z-1 flex min-h-16 w-full items-center justify-between px-4 sm:min-h-18 sm:px-6"
          aria-label="Main navigation"
        >
          <NavItem href="#home" ariaLabel="Home" cursorTarget>
            {(isHovered) => <HomeIdentity isHovered={isHovered} />}
          </NavItem>
          <button
            type="button"
            className="inline-flex min-h-11 items-center px-2 font-sans text-[18px] font-medium leading-none tracking-[-0.02em] text-primary sm:hidden"
            aria-label="Open navigation menu"
            aria-expanded={isMenuOpen}
            aria-controls="mobile-nav-menu"
            onClick={() => setIsMenuOpen(true)}
          >
            Menu
          </button>
          <ul className="m-0 hidden list-none gap-6 p-0 sm:flex">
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

      <div
        ref={mobileOverlayRef}
        id="mobile-nav-menu"
        aria-hidden={!isMenuOpen}
        className="fixed inset-0 z-20 flex items-center justify-center bg-primary px-8 text-[#f3efe8] sm:hidden"
      >
        <nav aria-label="Mobile navigation">
          <ul className="m-0 flex list-none flex-col items-start gap-4 p-0">
            {mobileNavigationItems.map((item, index) => {
              const sectionId = item.href.slice(1);
              const isActive =
                sectionId === "home"
                  ? activeSection === null
                  : activeSection === sectionId;

              return (
                <li
                  key={item.href}
                  ref={(element) => {
                    mobileItemRefs.current[index] = element;
                  }}
                >
                  <a
                    href={item.href}
                    tabIndex={isMenuOpen ? 0 : -1}
                    onClick={(event) => {
                      event.preventDefault();
                      navigateToHash(item.href);
                    }}
                    className={`inline-flex min-h-12 items-center gap-4 font-sans text-[clamp(2rem,10vw,3rem)] font-normal leading-tight tracking-[-0.04em] no-underline transition-colors ${
                      isActive
                        ? "text-[#f3efe8]"
                        : "text-[#f3efe8]/55 active:text-[#f3efe8]"
                    }`}
                  >
                    <span
                      aria-hidden="true"
                      className="flex w-3 items-center justify-center"
                    >
                      {isActive ? (
                        <span className="size-2 rounded-full bg-[#f3efe8]" />
                      ) : null}
                    </span>
                    <span>{item.label}</span>
                  </a>
                </li>
              );
            })}
          </ul>
        </nav>
      </div>

      <button
        type="button"
        className={`fixed right-4 top-3 z-30 inline-flex size-13 items-center justify-center rounded-full shadow-sm transition-[background-color,color,transform,opacity] duration-300 ease-out active:scale-95 sm:hidden ${
          isMenuOpen
            ? "pointer-events-auto scale-100 opacity-100 bg-[#f3efe8] text-primary"
            : isMobileHeaderHidden
              ? "pointer-events-auto scale-100 opacity-100 bg-primary text-[#f3efe8]"
              : "pointer-events-none scale-75 opacity-0 bg-primary text-[#f3efe8]"
        }`}
        aria-label={isMenuOpen ? "Close navigation menu" : "Open navigation menu"}
        aria-expanded={isMenuOpen}
        aria-controls="mobile-nav-menu"
        tabIndex={isMenuOpen || isMobileHeaderHidden ? 0 : -1}
        onClick={() => setIsMenuOpen((open) => !open)}
      >
        {isMenuOpen ? (
          <XIcon size={22} weight="regular" aria-hidden="true" />
        ) : (
          <ListIcon size={22} weight="regular" aria-hidden="true" />
        )}
      </button>
    </>
  );
}
