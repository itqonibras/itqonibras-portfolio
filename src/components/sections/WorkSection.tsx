"use client";

import { CursorCta } from "@/components/ui/CursorCta";
import { selectedProjects } from "@/data/projects";
import { socialLinks } from "@/data/social";
import { ArrowSquareOutIcon } from "@phosphor-icons/react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Image from "next/image";
import {
  useLayoutEffect,
  useRef,
  useState,
  type PointerEvent as ReactPointerEvent,
} from "react";

export function WorkSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const headingMotionRef = useRef<HTMLDivElement>(null);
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

    const mm = gsap.matchMedia();
    mm.add("(min-width: 1024px)", () => {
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
    });
    mm.add("(max-width: 1023px)", () => {
      gsap.fromTo(
        headingMotion,
        { y: 28, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.7,
          ease: "none",
          scrollTrigger: {
            trigger: section,
            start: "top 92%",
            end: "top 45%",
            scrub: 0.4,
          },
        },
      );
    });

    return () => mm.revert();
  }, []);

  useLayoutEffect(() => {
    const contents = projectContentRefs.current.filter(
      (content): content is HTMLDivElement => content !== null,
    );

    if (contents.length === 0) {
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

  const handleProjectPointerEnter = (
    event: ReactPointerEvent<HTMLLIElement>,
    index: number,
  ) => {
    if (
      (event.pointerType !== "mouse" && event.pointerType !== "pen") ||
      window.innerWidth < 1024
    ) {
      return;
    }

    setActiveProject((currentProject) =>
      currentProject === index ? currentProject : index,
    );
  };

  return (
    <section
      ref={sectionRef}
      id="work"
      data-navbar-bg="#f3efe8"
      className="relative flex min-h-0 flex-col items-center justify-center bg-base px-5 pb-20 pt-12 sm:px-6 sm:pb-24 sm:pt-14 lg:min-h-screen lg:flex-row lg:pb-16 lg:pt-28"
      aria-labelledby="work-title"
    >
      <div
        className="relative w-full"
        data-cursor-capsule=""
        data-cursor-capsule-group="work-intro"
        data-cursor-label="Explore a Project"
      >
        <div className="relative mb-10 w-full sm:mb-12 lg:-mx-6 lg:mb-16 lg:w-[calc(100%+3rem)]">
          <div
            ref={headingMotionRef}
            className="mx-auto w-full max-w-3xl origin-center text-left sm:text-center will-change-transform"
          >
            <h2
              id="work-title"
              className="m-0 max-w-[38rem] text-left text-[clamp(2rem,8vw,4.75rem)] leading-[1.02] tracking-[-0.05em] sm:mx-auto sm:text-center lg:leading-[0.98] lg:tracking-[-0.06em]"
            >
              Selected projects.
            </h2>
          </div>
        </div>
        <div className="mx-auto w-full max-w-5xl">
          <div
            className="relative"
            onPointerLeave={() => setActiveProject(null)}
          >
            <ul className="m-0 grid list-none grid-cols-1 gap-6 p-0 sm:grid-cols-2 lg:grid-cols-3 lg:gap-0">
              {selectedProjects.map((project, index) => {
                const thumbnail = project.previewImages[0];
                const content = (
                  <article className="relative flex h-full flex-col rounded-2xl border border-border bg-surface/40 p-5 transition-colors active:bg-surface lg:block lg:h-72 lg:rounded-none lg:border-0 lg:bg-transparent lg:p-8 lg:active:bg-transparent">
                    <div
                      ref={(contentElement) => {
                        projectContentRefs.current[index] = contentElement;
                      }}
                      className="relative flex h-full flex-col origin-left will-change-transform lg:block"
                    >
                      {thumbnail ? (
                        <div className="relative mb-4 aspect-[16/9] w-full overflow-hidden rounded-xl bg-surface lg:hidden">
                          <Image
                            src={thumbnail}
                            alt={`${project.title} preview`}
                            fill
                            sizes="(max-width: 639px) 92vw, 46vw"
                            className="object-cover"
                          />
                        </div>
                      ) : null}
                      <div className="flex items-start justify-between gap-3">
                        <h3 className="m-0 text-[clamp(1.375rem,4vw,2.25rem)] leading-tight tracking-[-0.04em]">
                          {project.title}
                        </h3>
                        {project.liveUrl ? (
                          <ArrowSquareOutIcon
                            size={20}
                            weight="regular"
                            aria-hidden="true"
                            className="mt-1 shrink-0 text-secondary lg:hidden"
                          />
                        ) : null}
                      </div>
                      <p className="mt-2.5 text-sm leading-relaxed text-secondary lg:hidden">
                        {project.shortDescription}
                      </p>
                      <span className="mt-4 pt-2 text-sm text-secondary lg:absolute lg:bottom-0 lg:left-0 lg:mt-0 lg:pt-0">
                        {project.role}
                      </span>
                    </div>
                  </article>
                );

                return (
                  <li
                    key={project.id}
                    className="relative min-w-0"
                    data-cursor-project=""
                    data-project-id={project.id}
                    data-project-index={index}
                    onPointerEnter={(event) =>
                      handleProjectPointerEnter(event, index)
                    }
                  >
                    {index > 0 ? (
                      <span
                        aria-hidden="true"
                        className="hidden lg:block lg:absolute lg:inset-y-8 lg:left-0 lg:w-px lg:bg-border"
                      />
                    ) : null}
                    {project.liveUrl ? (
                      <a
                        href={project.liveUrl}
                        aria-label={`View project ${project.title}`}
                        className="block h-full no-underline"
                        target="_blank"
                        rel="noopener noreferrer"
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
        <span
          data-cursor-capsule=""
          data-cursor-capsule-group="work-intro"
          data-cursor-label="Explore a Project"
          className="pointer-events-auto absolute inset-x-0 top-full hidden h-3 lg:block"
          aria-hidden="true"
        />
      </div>
      <div className="mt-10 flex justify-center lg:mt-0">
        <CursorCta
          href={socialLinks.github}
          target="_blank"
          rel="noreferrer noopener"
          hitAreaClassName="-m-2 min-h-11 p-2 lg:min-h-0"
          className="lg:absolute lg:bottom-16 lg:left-1/2 lg:-translate-x-1/2"
          label="More on GitHub"
        />
      </div>
    </section>
  );
}
