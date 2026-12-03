"use client";

import { CursorCta } from "@/components/ui/CursorCta";
import { selectedProjects } from "@/data/projects";
import { socialLinks } from "@/data/social";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Image from "next/image";
import {
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type PointerEvent as ReactPointerEvent,
} from "react";

const MOBILE_CAROUSEL_INTERVAL_MS = 2800;

function MobileProjectCarousel({
  images,
  title,
}: {
  images: string[];
  title: string;
}) {
  const [activeIndex, setActiveIndex] = useState(0);

  useEffect(() => {
    if (
      images.length < 2 ||
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      return;
    }

    const timer = window.setInterval(() => {
      if (window.innerWidth < 1024) {
        setActiveIndex((current) => (current + 1) % images.length);
      }
    }, MOBILE_CAROUSEL_INTERVAL_MS);

    return () => window.clearInterval(timer);
  }, [images.length]);

  if (images.length === 0) {
    return null;
  }

  return (
    <div className="relative mt-5 aspect-[16/9] w-full overflow-hidden rounded-none bg-surface lg:hidden">
      {images.map((src, index) => (
        <Image
          key={src}
          src={src}
          alt={`${title} preview ${index + 1}`}
          fill
          sizes="(max-width: 1023px) calc(100vw - 3rem), 1px"
          className={`object-cover transition-opacity duration-500 ease-in-out ${
            index === activeIndex ? "opacity-100" : "opacity-0"
          }`}
        />
      ))}
    </div>
  );
}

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
            start: "top 90%",
            end: "top 50%",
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
      className="relative flex min-h-0 flex-col items-center justify-center bg-base px-4 pb-20 pt-12 sm:px-6 sm:pb-24 sm:pt-14 lg:min-h-screen lg:flex-row lg:pb-16 lg:pt-28"
      aria-labelledby="work-title"
    >
      <div
        className="relative w-full"
        data-cursor-capsule=""
        data-cursor-capsule-group="work-intro"
        data-cursor-label="Explore a Project"
      >
        <div className="relative mb-8 w-full sm:mb-10 lg:-mx-6 lg:mb-16 lg:w-[calc(100%+3rem)]">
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
            className="relative"
            onPointerLeave={() => setActiveProject(null)}
          >
            <ul className="m-0 grid min-w-full list-none grid-cols-1 p-0 lg:grid-cols-3">
              {selectedProjects.map((project, index) => {
                const content = (
                  <article className="relative h-auto px-6 py-8 lg:h-72 lg:p-8">
                    <div
                      ref={(contentElement) => {
                        projectContentRefs.current[index] = contentElement;
                      }}
                      className="relative h-full origin-left will-change-transform"
                    >
                      <h3 className="m-0 text-[clamp(1.5rem,3vw,2.25rem)] leading-tight tracking-[-0.04em]">
                        {project.title}
                      </h3>
                      <span className="mt-1 block text-sm text-secondary lg:absolute lg:bottom-0 lg:left-0 lg:mt-0">
                        {project.role}
                      </span>
                      <MobileProjectCarousel
                        images={project.previewImages}
                        title={project.title}
                      />
                      <p className="m-0 mt-4 text-sm leading-relaxed text-secondary lg:hidden">
                        {project.shortDescription}
                      </p>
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
                    onPointerEnter={(event) =>
                      handleProjectPointerEnter(event, index)
                    }
                  >
                    {index > 0 ? (
                      <span
                        aria-hidden="true"
                        className="absolute inset-x-6 top-0 h-px bg-border lg:inset-x-auto lg:inset-y-8 lg:left-0 lg:h-auto lg:w-px"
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
      <div className="mt-6 flex justify-center lg:mt-0">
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
