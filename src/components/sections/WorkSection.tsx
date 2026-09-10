"use client";

import { selectedProjects } from "@/data/projects";
import { socialLinks } from "@/data/social";
import { CursorCta } from "@/components/ui/CursorCta";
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
      className="relative flex min-h-screen items-center bg-surface px-6 pb-16 pt-28 max-[700px]:px-4"
      aria-labelledby="work-title"
    >
      <div
        className="relative w-full"
        data-cursor-capsule=""
        data-cursor-capsule-group="work-intro"
        data-cursor-label="Explore a Project"
      >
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
                const projectHref = project.liveUrl ?? project.href;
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
                    data-cursor-project=""
                    data-project-id={project.id}
                    data-project-index={index}
                  >
                    {index > 0 ? (
                      <span
                        aria-hidden="true"
                        className="absolute inset-y-8 left-0 w-px bg-border max-[700px]:inset-x-0 max-[700px]:bottom-auto max-[700px]:top-0 max-[700px]:h-px max-[700px]:w-auto"
                      />
                    ) : null}
                    {projectHref ? (
                      <a
                        href={projectHref}
                        aria-label={`Lihat project ${project.title}`}
                        className="block h-full no-underline"
                        target={project.liveUrl ? "_blank" : undefined}
                        rel={project.liveUrl ? "noopener noreferrer" : undefined}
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
        <span
          data-cursor-capsule=""
          data-cursor-capsule-group="work-intro"
          data-cursor-label="Explore a Project"
          className="pointer-events-auto absolute inset-x-0 top-full h-3"
          aria-hidden="true"
        />
      </div>
      <CursorCta
        href={socialLinks.github}
        target="_blank"
        rel="noreferrer noopener"
        className="absolute bottom-16 left-1/2 -translate-x-1/2"
        aria-label="More on GitHub"
        label="More on GitHub"
      />
    </section>
  );
}
