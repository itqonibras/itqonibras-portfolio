"use client";

import { selectedProjects } from "@/data/projects";
import { socialLinks } from "@/data/social";
import { ArrowSquareOutIcon } from "@phosphor-icons/react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import {
  useLayoutEffect,
  useRef,
  useState,
  type PointerEvent as ReactPointerEvent,
} from "react";

export function WorkSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const headingMotionRef = useRef<HTMLDivElement>(null);
  const projectInteractionRef = useRef<HTMLDivElement>(null);
  const projectContentRefs = useRef<Array<HTMLDivElement | null>>([]);
  const githubCtaRef = useRef<HTMLAnchorElement>(null);
  const githubCtaContentRef = useRef<HTMLSpanElement>(null);
  const [activeProject, setActiveProject] = useState<number | null>(null);

  useLayoutEffect(() => {
    const section = sectionRef.current;
    const headingMotion = headingMotionRef.current;

    if (!section || !headingMotion) {
      return;
    }

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      gsap.set(headingMotion, { clearProps: "transform,opacity" });
      return;
    }

    gsap.registerPlugin(ScrollTrigger);

    const context = gsap.context(() => {
      gsap.fromTo(
        headingMotion,
        { y: 96, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.72,
          ease: "none",
          scrollTrigger: {
            trigger: section,
            start: "top bottom",
            end: "top top",
            scrub: 0.55,
          },
        },
      );
    }, section);

    return () => context.revert();
  }, []);

  useLayoutEffect(() => {
    const contents = projectContentRefs.current.filter(
      (content): content is HTMLDivElement => content !== null,
    );

    if (contents.length === 0) {
      return;
    }

    const canHover = window.matchMedia(
      "(hover: hover) and (pointer: fine)",
    ).matches && window.innerWidth > 700;

    if (!canHover) {
      gsap.set(contents, {
        clearProps: "transform,opacity",
      });
      return;
    }

    const isReducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    contents.forEach((content, index) => {
      const isActive = index === activeProject;
      gsap.to(content, {
        scale: isReducedMotion ? 1 : isActive ? 1.05 : 1,
        opacity: activeProject === null || isActive ? 1 : 0.65,
        duration: isReducedMotion ? 0 : 0.42,
        ease: "power3.out",
        overwrite: "auto",
      });
    });

    return () => gsap.killTweensOf(contents);
  }, [activeProject]);

  useLayoutEffect(() => {
    const cta = githubCtaRef.current;
    const content = githubCtaContentRef.current;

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

      moveX(gsap.utils.clamp(-3, 3, relativeX * 6));
      moveY(gsap.utils.clamp(-3, 3, relativeY * 6));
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

  const handleProjectPointerMove = (
    event: ReactPointerEvent<HTMLDivElement>,
  ) => {
    if (
      !window.matchMedia("(hover: hover) and (pointer: fine)").matches ||
      window.innerWidth <= 700
    ) {
      return;
    }

    const interactionArea = projectInteractionRef.current;

    if (!interactionArea) {
      return;
    }

    const { left, width } = interactionArea.getBoundingClientRect();
    const zoneWidth = width / selectedProjects.length;
    const zoneIndex = Math.floor((event.clientX - left) / zoneWidth);
    const nextProject = Math.max(
      0,
      Math.min(selectedProjects.length - 1, zoneIndex),
    );

    setActiveProject((currentProject) =>
      currentProject === nextProject ? currentProject : nextProject,
    );
  };

  return (
    <section
      ref={sectionRef}
      id="work"
      data-navbar-bg="#f3efe8"
      className="relative flex min-h-screen items-center bg-base px-6 pb-16 pt-28 max-[700px]:px-4"
      aria-labelledby="work-title"
    >
      <div className="w-full">
        <div
          className="relative -mx-6 mb-16 w-[calc(100%+3rem)] max-[700px]:-mx-4 max-[700px]:mb-10 max-[700px]:w-[calc(100%+2rem)]"
        >
          <div
            ref={headingMotionRef}
            className="mx-auto w-full max-w-3xl origin-center text-center will-change-transform"
          >
            <h2
              id="work-title"
              className="mx-auto m-0 max-w-[38rem] text-center text-[clamp(2.25rem,6vw,4.75rem)] leading-[0.98] tracking-[-0.06em]"
            >
              Selected projects.
            </h2>
          </div>
        </div>
        <div className="mx-auto w-full max-w-5xl">
          <div
            ref={projectInteractionRef}
            className="relative"
            onPointerMove={handleProjectPointerMove}
            onPointerLeave={() => setActiveProject(null)}
          >
            <div className="overflow-x-auto">
              <ul
                className="m-0 grid min-w-full list-none grid-cols-3 p-0 max-[900px]:min-w-[48rem] max-[700px]:min-w-0 max-[700px]:grid-cols-1"
              >
              {selectedProjects.map((project, index) => {
                const content = (
                  <article className="relative h-72 p-8 max-[700px]:px-6">
                    <div
                      ref={(contentElement) => {
                        projectContentRefs.current[index] = contentElement;
                      }}
                      className="relative h-full origin-left will-change-transform"
                    >
                      <div className="flex items-baseline justify-between gap-4">
                        <h3 className="m-0 text-[clamp(1.5rem,3vw,2.25rem)] leading-tight tracking-[-0.04em]">
                          {project.title}
                        </h3>
                        <span className="shrink-0 -translate-y-1 text-sm text-secondary">
                          {project.year}
                        </span>
                      </div>
                      <span className="absolute bottom-0 left-0 text-sm text-secondary">
                        {project.role}
                      </span>
                    </div>
                  </article>
                );

                return (
                  <li
                    key={project.id}
                    className="relative"
                  >
                    {index > 0 ? (
                      <span
                        aria-hidden="true"
                        className="absolute inset-y-8 left-0 w-px bg-border max-[700px]:inset-x-0 max-[700px]:bottom-auto max-[700px]:top-0 max-[700px]:h-px max-[700px]:w-auto"
                      />
                    ) : null}
                    {project.href ? (
                      <a
                        href={project.href}
                        aria-label={`Lihat project ${project.title}`}
                        className="block h-full no-underline"
                      >
                        {content}
                      </a>
                    ) : (
                      content
                    )}
                  </li>
                );
              })}
              </ul>
            </div>
          </div>
        </div>
      </div>
      <a
        ref={githubCtaRef}
        href={socialLinks.github}
        target="_blank"
        rel="noreferrer noopener"
        data-cursor-target
        className="absolute bottom-16 left-1/2 inline-flex -translate-x-1/2 items-center px-4 py-2 text-base text-primary no-underline"
        aria-label="More on GitHub"
      >
        <span
          ref={githubCtaContentRef}
          className="inline-flex items-center gap-2 will-change-transform"
        >
          <span>More on GitHub</span>
          <ArrowSquareOutIcon aria-hidden="true" size={20} weight="regular" />
        </span>
      </a>
    </section>
  );
}
