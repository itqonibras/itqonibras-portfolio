"use client";

import {
  createCursorCapsuleController,
  getProjectPreviewLayerParts,
} from "@/components/ui/cursor-capsule";
import { selectedProjects } from "@/data/projects";
import type { Project } from "@/types/project";
import gsap from "gsap";
import { useEffect, useRef, type RefObject } from "react";

const DEFAULT_FOLLOWER_SIZE = 40;
const DEFAULT_FOLLOWER_RADIUS = DEFAULT_FOLLOWER_SIZE / 2;
const FOLLOWER_SHAPE_DURATION = 0.55;
const FOLLOWER_SHAPE_EASE = "power3.inOut";
const PROJECT_VIEW_OUTLINE_SIZE = 48;
const PROJECT_VIEW_CIRCLE_OPACITY = 1;
const PROJECT_VIEW_CIRCLE_FOLLOW_DURATION = 0.25;
const PROJECT_VIEW_LABEL_FOLLOW_DURATION = 0.18;
const PROJECT_VIEW_START_SCALE = 0.78;
const PROJECT_VIEW_ENTER_DURATION = 0.32;

type FollowerGeometry = {
  width: number;
  height: number;
  borderRadius: number;
};

const projectViewFollowerGeometry: FollowerGeometry = {
  width: PROJECT_VIEW_OUTLINE_SIZE,
  height: PROJECT_VIEW_OUTLINE_SIZE,
  borderRadius: PROJECT_VIEW_OUTLINE_SIZE / 2,
};

function getClosestElement(
  value: EventTarget | null,
  selector: string,
): Element | null {
  return value instanceof Element ? value.closest(selector) : null;
}

function getFollowerTargetGeometry(target: Element): FollowerGeometry {
  const bounds = target.getBoundingClientRect();
  const targetMeasure = target.querySelector<HTMLElement>(
    "[data-cursor-target-measure]",
  );
  const targetStyles = getComputedStyle(target);
  const borderRadius =
    targetStyles.borderRadius === "0px"
      ? 999
      : Number.parseFloat(targetStyles.borderRadius);
  const horizontalPadding =
    Number.parseFloat(targetStyles.paddingLeft) +
    Number.parseFloat(targetStyles.paddingRight);

  return {
    width: targetMeasure
      ? targetMeasure.getBoundingClientRect().width + horizontalPadding
      : bounds.width,
    height: bounds.height,
    borderRadius,
  };
}

function getProjectByElement(element: Element | null): Project | null {
  const projectId = element?.getAttribute("data-project-id");
  return selectedProjects.find((project) => project.id === projectId) ?? null;
}

function ProjectPreviewLayer({
  layerRef,
}: {
  layerRef: RefObject<HTMLDivElement | null>;
}) {
  return (
    <div ref={layerRef} className="absolute inset-0 flex flex-col">
      <div className="relative aspect-[16/9] w-full shrink-0 overflow-hidden bg-surface">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          alt=""
          width={280}
          height={158}
          data-project-preview-primary=""
          className="absolute inset-0 h-full w-full object-cover"
        />
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          alt=""
          width={280}
          height={158}
          data-project-preview-secondary=""
          className="absolute inset-0 h-full w-full object-cover opacity-0"
        />
      </div>
      <div className="min-h-0 p-4 pt-3 text-left">
        <h3
          data-project-preview-title=""
          className="m-0 truncate text-[18px] font-semibold leading-tight tracking-[-0.03em] text-primary"
        />
        <p
          data-project-preview-description=""
          className="mt-2 line-clamp-3 text-[14px] font-normal leading-[1.2] tracking-[-0.01em] text-secondary"
        />
      </div>
    </div>
  );
}

export function CustomCursor() {
  const dotRef = useRef<HTMLDivElement>(null);
  const followerRef = useRef<HTMLDivElement>(null);
  const projectViewCircleRef = useRef<HTMLDivElement>(null);
  const projectViewLabelRef = useRef<HTMLSpanElement>(null);
  const capsuleRef = useRef<HTMLDivElement>(null);
  const capsuleLabelRef = useRef<HTMLSpanElement>(null);
  const capsuleCompactContentRef = useRef<HTMLSpanElement>(null);
  const capsuleProjectViewportRef = useRef<HTMLDivElement>(null);
  const capsuleProjectLayerARef = useRef<HTMLDivElement>(null);
  const capsuleProjectLayerBRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const dot = dotRef.current;
    const follower = followerRef.current;
    const projectViewCircle = projectViewCircleRef.current;
    const projectViewLabel = projectViewLabelRef.current;
    const capsule = capsuleRef.current;
    const capsuleLabel = capsuleLabelRef.current;
    const capsuleCompactContent = capsuleCompactContentRef.current;
    const capsuleProjectViewport = capsuleProjectViewportRef.current;
    const capsuleProjectLayerA = capsuleProjectLayerARef.current;
    const capsuleProjectLayerB = capsuleProjectLayerBRef.current;

    if (
      !dot ||
      !follower ||
      !projectViewCircle ||
      !projectViewLabel ||
      !capsule ||
      !capsuleLabel ||
      !capsuleCompactContent ||
      !capsuleProjectViewport ||
      !capsuleProjectLayerA ||
      !capsuleProjectLayerB
    ) {
      return;
    }

    const projectLayerA = getProjectPreviewLayerParts(capsuleProjectLayerA);
    const projectLayerB = getProjectPreviewLayerParts(capsuleProjectLayerB);

    if (
      !projectLayerA ||
      !projectLayerB ||
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      return;
    }

    let pointerX = -DEFAULT_FOLLOWER_SIZE;
    let pointerY = -DEFAULT_FOLLOWER_SIZE;
    let hasPointerPosition = false;
    let isVisible = false;
    let activeTarget: Element | null = null;
    let activeProjectView: Project | null = null;
    let projectViewTransition: gsap.core.Timeline | null = null;
    let layoutFrame: number | null = null;
    let followerTargetGeometry: FollowerGeometry = {
      width: DEFAULT_FOLLOWER_SIZE,
      height: DEFAULT_FOLLOWER_SIZE,
      borderRadius: DEFAULT_FOLLOWER_RADIUS,
    };

    const capsuleController = createCursorCapsuleController(
      {
        capsule,
        capsuleLabel,
        capsuleCompactContent,
        capsuleProjectViewport,
        projectLayerA,
        projectLayerB,
      },
      pointerX,
      pointerY,
    );

    gsap.set(dot, { xPercent: -50, yPercent: -50, opacity: 0 });
    gsap.set(follower, {
      x: pointerX,
      y: pointerY,
      xPercent: -50,
      yPercent: -50,
      width: DEFAULT_FOLLOWER_SIZE,
      height: DEFAULT_FOLLOWER_SIZE,
      borderRadius: `${DEFAULT_FOLLOWER_RADIUS}px`,
      opacity: 0,
    });
    gsap.set([projectViewCircle, projectViewLabel], {
      x: pointerX,
      y: pointerY,
      xPercent: -50,
      yPercent: -50,
      opacity: 0,
      scale: PROJECT_VIEW_START_SCALE,
    });

    const dotX = gsap.quickTo(dot, "x", { duration: 0.14, ease: "power3.out" });
    const dotY = gsap.quickTo(dot, "y", { duration: 0.14, ease: "power3.out" });
    const followerX = gsap.quickTo(follower, "x", {
      duration: 0.42,
      ease: "power3.out",
    });
    const followerY = gsap.quickTo(follower, "y", {
      duration: 0.42,
      ease: "power3.out",
    });
    let projectViewCircleX = gsap.quickTo(projectViewCircle, "x", {
      duration: PROJECT_VIEW_CIRCLE_FOLLOW_DURATION,
      ease: "power3.out",
    });
    let projectViewCircleY = gsap.quickTo(projectViewCircle, "y", {
      duration: PROJECT_VIEW_CIRCLE_FOLLOW_DURATION,
      ease: "power3.out",
    });
    let projectViewLabelX = gsap.quickTo(projectViewLabel, "x", {
      duration: PROJECT_VIEW_LABEL_FOLLOW_DURATION,
      ease: "power3.out",
    });
    let projectViewLabelY = gsap.quickTo(projectViewLabel, "y", {
      duration: PROJECT_VIEW_LABEL_FOLLOW_DURATION,
      ease: "power3.out",
    });

    const followerMorphProgress = { value: 0 };
    const applyFollowerMorph = () => {
      const progress = followerMorphProgress.value;
      gsap.set(follower, {
        width: gsap.utils.interpolate(
          DEFAULT_FOLLOWER_SIZE,
          followerTargetGeometry.width,
          progress,
        ),
        height: gsap.utils.interpolate(
          DEFAULT_FOLLOWER_SIZE,
          followerTargetGeometry.height,
          progress,
        ),
        borderRadius: `${gsap.utils.interpolate(
          DEFAULT_FOLLOWER_RADIUS,
          followerTargetGeometry.borderRadius,
          progress,
        )}px`,
      });
    };
    const followerMorph = gsap
      .timeline({ paused: true, onUpdate: applyFollowerMorph })
      .to(followerMorphProgress, {
        value: 1,
        duration: FOLLOWER_SHAPE_DURATION,
        ease: FOLLOWER_SHAPE_EASE,
      });

    const targetResizeObserver = new ResizeObserver(() => {
      if (!activeTarget) {
        return;
      }

      followerTargetGeometry = getFollowerTargetGeometry(activeTarget);
      applyFollowerMorph();
    });

    const observeTargetGeometry = (target: Element | null) => {
      targetResizeObserver.disconnect();

      if (!target) {
        return;
      }

      targetResizeObserver.observe(target);
      const targetMeasure = target.querySelector<HTMLElement>(
        "[data-cursor-target-measure]",
      );

      if (targetMeasure) {
        targetResizeObserver.observe(targetMeasure);
      }
    };

    const morphFollowerShape = (target: Element) => {
      followerTargetGeometry = getFollowerTargetGeometry(target);
      applyFollowerMorph();
      followerMorph.play();
    };

    const initializeProjectViewPosition = () => {
      gsap.killTweensOf(projectViewCircle, "x,y");
      gsap.killTweensOf(projectViewLabel, "x,y");

      projectViewCircleX = gsap.quickTo(projectViewCircle, "x", {
        duration: PROJECT_VIEW_CIRCLE_FOLLOW_DURATION,
        ease: "power3.out",
      });
      projectViewCircleY = gsap.quickTo(projectViewCircle, "y", {
        duration: PROJECT_VIEW_CIRCLE_FOLLOW_DURATION,
        ease: "power3.out",
      });
      projectViewLabelX = gsap.quickTo(projectViewLabel, "x", {
        duration: PROJECT_VIEW_LABEL_FOLLOW_DURATION,
        ease: "power3.out",
      });
      projectViewLabelY = gsap.quickTo(projectViewLabel, "y", {
        duration: PROJECT_VIEW_LABEL_FOLLOW_DURATION,
        ease: "power3.out",
      });

      gsap.set([projectViewCircle, projectViewLabel], {
        x: pointerX,
        y: pointerY,
        xPercent: -50,
        yPercent: -50,
      });
    };

    const setProjectViewState = (project: Project | null) => {
      const nextProject = project?.liveUrl ? project : null;

      if (nextProject?.id === activeProjectView?.id) {
        return;
      }

      const hadProjectView = activeProjectView !== null;
      activeProjectView = nextProject;
      projectViewTransition?.kill();

      if (nextProject) {
        followerTargetGeometry = projectViewFollowerGeometry;
        applyFollowerMorph();
        followerMorph.play();

        if (!hadProjectView) {
          initializeProjectViewPosition();
          gsap.set([projectViewCircle, projectViewLabel], {
            opacity: 0,
            scale: PROJECT_VIEW_START_SCALE,
          });
        }

        projectViewTransition = gsap
          .timeline()
          .to(projectViewCircle, {
            opacity: PROJECT_VIEW_CIRCLE_OPACITY,
            scale: 1,
            duration: PROJECT_VIEW_ENTER_DURATION,
            ease: "power3.out",
            overwrite: "auto",
          })
          .to(
            projectViewLabel,
            {
              opacity: 1,
              scale: 1,
              duration: 0.24,
              ease: "power3.out",
              overwrite: "auto",
            },
            0.04,
          );
        return;
      }

      projectViewTransition = gsap
        .timeline()
        .to(
          projectViewLabel,
          {
            opacity: 0,
            scale: PROJECT_VIEW_START_SCALE,
            duration: 0.2,
            ease: "power2.out",
            overwrite: "auto",
          },
          0,
        )
        .to(
          projectViewCircle,
          {
            opacity: 0,
            scale: PROJECT_VIEW_START_SCALE,
            duration: 0.24,
            ease: "power2.out",
            overwrite: "auto",
          },
          0,
        );

      if (activeTarget) {
        morphFollowerShape(activeTarget);
      } else {
        followerMorph.reverse();
      }
    };

    const setActiveTarget = (target: Element | null) => {
      if (target === activeTarget) {
        return;
      }

      activeTarget = target;
      observeTargetGeometry(target);

      if (target) {
        morphFollowerShape(target);
        gsap.to(dot, {
          opacity: 0,
          duration: 0.16,
          ease: "power2.out",
          overwrite: "auto",
        });
      } else {
        followerMorph.reverse();
        if (isVisible) {
          gsap.to(dot, {
            opacity: 1,
            duration: 0.18,
            ease: "power2.out",
            overwrite: "auto",
          });
        }
      }
    };

    const syncHoverState = (value: EventTarget | null) => {
      const target = getClosestElement(value, "[data-cursor-target]");
      const projectTarget = getClosestElement(value, "[data-cursor-project]");
      const directCapsule = getClosestElement(value, "[data-cursor-capsule]");
      const resolvedCapsule = capsuleController.resolveCapsule(
        directCapsule,
        pointerX,
        pointerY,
      );
      const project = getProjectByElement(projectTarget);

      setActiveTarget(target);
      capsuleController.setActiveCapsule(resolvedCapsule, pointerX, pointerY);
      capsuleController.setActiveProject(project);
      setProjectViewState(project);
    };

    const scheduleLayoutUpdate = () => {
      if (layoutFrame !== null || !capsuleController.hasActiveGroup()) {
        return;
      }

      layoutFrame = window.requestAnimationFrame(() => {
        layoutFrame = null;
        capsuleController.invalidateGroupLayouts(pointerX, pointerY);
      });
    };

    const hideCursor = () => {
      isVisible = false;
      hasPointerPosition = false;
      setActiveTarget(null);
      capsuleController.setActiveCapsule(null, pointerX, pointerY);
      capsuleController.setActiveProject(null);
      setProjectViewState(null);
      gsap.to([dot, follower], {
        opacity: 0,
        duration: 0.12,
        ease: "power2.out",
        overwrite: "auto",
      });
      followerMorph.reverse();
    };

    const setInitialPointerPosition = () => {
      if (hasPointerPosition) {
        return;
      }

      hasPointerPosition = true;
      gsap.set([dot, follower], { x: pointerX, y: pointerY });
    };

    const showCursor = () => {
      if (isVisible) {
        return;
      }

      isVisible = true;
      gsap.to(follower, {
        opacity: 1,
        duration: 0.18,
        ease: "power2.out",
        overwrite: "auto",
      });

      if (!activeTarget) {
        gsap.to(dot, {
          opacity: 1,
          duration: 0.18,
          ease: "power2.out",
          overwrite: "auto",
        });
      }
    };

    const moveProjectView = () => {
      if (!activeProjectView) {
        return;
      }

      projectViewCircleX(pointerX);
      projectViewCircleY(pointerY);
      projectViewLabelX(pointerX);
      projectViewLabelY(pointerY);
    };

    const handlePointerMove = (event: PointerEvent) => {
      if (event.pointerType !== "mouse" && event.pointerType !== "pen") {
        return;
      }

      pointerX = event.clientX;
      pointerY = event.clientY;
      setInitialPointerPosition();
      showCursor();
      dotX(pointerX);
      dotY(pointerY);
      followerX(pointerX);
      followerY(pointerY);
      capsuleController.moveTo(pointerX, pointerY);
      moveProjectView();
    };

    const handlePointerOver = (event: PointerEvent) => {
      if (event.pointerType !== "mouse" && event.pointerType !== "pen") {
        return;
      }

      pointerX = event.clientX;
      pointerY = event.clientY;
      setInitialPointerPosition();
      capsuleController.moveTo(pointerX, pointerY);
      moveProjectView();
      syncHoverState(event.target);
    };

    const handlePointerOut = (event: PointerEvent) => {
      if (event.pointerType !== "mouse" && event.pointerType !== "pen") {
        return;
      }

      pointerX = event.clientX;
      pointerY = event.clientY;
      syncHoverState(event.relatedTarget);
    };

    document.addEventListener("pointermove", handlePointerMove);
    document.addEventListener("pointerover", handlePointerOver);
    document.addEventListener("pointerout", handlePointerOut);
    window.addEventListener("resize", scheduleLayoutUpdate);
    window.addEventListener("scroll", scheduleLayoutUpdate, { passive: true });
    window.addEventListener("blur", hideCursor);

    return () => {
      document.removeEventListener("pointermove", handlePointerMove);
      document.removeEventListener("pointerover", handlePointerOver);
      document.removeEventListener("pointerout", handlePointerOut);
      window.removeEventListener("resize", scheduleLayoutUpdate);
      window.removeEventListener("scroll", scheduleLayoutUpdate);
      window.removeEventListener("blur", hideCursor);
      targetResizeObserver.disconnect();

      if (layoutFrame !== null) {
        window.cancelAnimationFrame(layoutFrame);
      }

      capsuleController.dispose();
      projectViewTransition?.kill();
      followerMorph.kill();
      gsap.killTweensOf([
        dot,
        follower,
        followerMorphProgress,
        projectViewCircle,
        projectViewLabel,
      ]);
    };
  }, []);

  return (
    <>
      <div
        ref={capsuleRef}
        aria-hidden="true"
        className="pointer-events-none fixed left-0 top-0 z-10000 inline-flex origin-top-left overflow-hidden rounded-3xl bg-white font-sans text-[18px] font-medium leading-none tracking-[-0.02em] text-primary opacity-0 shadow-none"
      >
        <span
          ref={capsuleCompactContentRef}
          className="relative inline-flex items-center whitespace-nowrap px-5 py-3"
        >
          <span ref={capsuleLabelRef} />
        </span>
        <div
          ref={capsuleProjectViewportRef}
          className="pointer-events-none absolute inset-0 overflow-hidden opacity-0"
          aria-hidden="true"
        >
          <ProjectPreviewLayer layerRef={capsuleProjectLayerARef} />
          <ProjectPreviewLayer layerRef={capsuleProjectLayerBRef} />
        </div>
      </div>
      <div
        ref={projectViewCircleRef}
        aria-hidden="true"
        className="pointer-events-none fixed left-0 top-0 z-10001 h-10 w-10 rounded-full bg-accent opacity-0"
      />
      <span
        ref={projectViewLabelRef}
        aria-hidden="true"
        className="pointer-events-none fixed left-0 top-0 z-10003 font-sans text-[12px] font-semibold leading-none tracking-[0.08em] text-primary opacity-0"
      >
        View
      </span>
      <div
        ref={dotRef}
        aria-hidden="true"
        className="pointer-events-none fixed left-0 top-0 z-10001 h-1.5 w-1.5 rounded-full bg-accent opacity-0"
      />
      <div
        ref={followerRef}
        aria-hidden="true"
        className="pointer-events-none fixed left-0 top-0 z-10002 h-10 w-10 rounded-full border border-primary mix-blend-difference opacity-0"
      />
    </>
  );
}
