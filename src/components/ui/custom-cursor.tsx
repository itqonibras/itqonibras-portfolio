"use client";

import { Card } from "@heroui/react";
import { ArrowDownRightIcon } from "@phosphor-icons/react";
import { selectedProjects } from "@/data/projects";
import type { Project } from "@/types/project";
import gsap from "gsap";
import { useEffect, useRef } from "react";

const DEFAULT_FOLLOWER_SIZE = 40;
const DEFAULT_FOLLOWER_RADIUS = DEFAULT_FOLLOWER_SIZE / 2;
const FOLLOWER_SHAPE_DURATION = 0.55;
const FOLLOWER_SHAPE_EASE = "power3.inOut";
const SURFACE_OFFSET_X = 0;
const SURFACE_OFFSET_Y = 0;
const SURFACE_COMPACT_WIDTH = 144;
const SURFACE_COMPACT_HEIGHT = 48;
const SURFACE_EXPANDED_WIDTH = 260;
const SURFACE_EXPANDED_HEIGHT = 176;
const SURFACE_COMPACT_RADIUS = 999;
const SURFACE_EXPANDED_RADIUS = 24;
const SURFACE_COMPACT_PADDING_INLINE = 12;
const SURFACE_COMPACT_PADDING_BLOCK = 10;
const SURFACE_EXPANDED_PADDING_INLINE = 18;
const SURFACE_EXPANDED_PADDING_BLOCK = 18;
const SURFACE_POP_IN_START_SCALE = 0.55;
const SURFACE_POP_IN_OVERSHOOT_SCALE = 1.06;
const SURFACE_POP_IN_GROW_DURATION = 0.56;
const SURFACE_POP_IN_SETTLE_DURATION = 0.16;
const SURFACE_MORPH_DURATION = 0.68;
const CAPSULE_FOLLOW_DURATION = 0.28;
const CAPSULE_ENTER_DURATION = 0.38;
const CAPSULE_START_SCALE = 0.72;
const CAPSULE_PROJECT_WIDTH = 280;
const CAPSULE_PROJECT_HEIGHT = 300;
const CAPSULE_RADIUS = 24;
const CAPSULE_PROJECT_MORPH_DURATION = 0.58;
const CAPSULE_PROJECT_CONTENT_DURATION = 0.48;
const CAPSULE_PROJECT_SLIDESHOW_HOLD = 2600;
const CAPSULE_PROJECT_SLIDESHOW_DURATION = 0.55;
const PROJECT_VIEW_OUTLINE_SIZE = 48;
const PROJECT_VIEW_CIRCLE_OPACITY = 1;
const PROJECT_VIEW_CIRCLE_FOLLOW_DURATION = 0.25;
const PROJECT_VIEW_LABEL_FOLLOW_DURATION = 0.18;
const PROJECT_VIEW_START_SCALE = 0.78;
const PROJECT_VIEW_ENTER_DURATION = 0.32;

type SurfaceMode = "hidden" | "compact" | "expanded";
type SurfaceGeometry = {
  width: number;
  height: number;
  borderRadius: number;
  paddingInline: number;
  paddingBlock: number;
};
type FollowerGeometry = {
  width: number;
  height: number;
  borderRadius: number;
};
type ProjectPreviewLayerParts = {
  root: HTMLDivElement;
  primaryImage: HTMLImageElement;
  secondaryImage: HTMLImageElement;
  title: HTMLHeadingElement;
  description: HTMLParagraphElement;
};

function getClosestElement(
  value: EventTarget | null,
  selector: string,
): Element | null {
  if (!(value instanceof Element)) {
    return null;
  }

  return value.closest(selector);
}

function getCursorTarget(value: EventTarget | null): Element | null {
  return getClosestElement(value, "[data-cursor-target]");
}

function getCursorCopy(value: EventTarget | null): Element | null {
  return getClosestElement(value, "[data-cursor-copy]");
}

function getCursorCapsule(value: EventTarget | null): Element | null {
  return getClosestElement(value, "[data-cursor-capsule]");
}

function getCursorProject(value: EventTarget | null): Element | null {
  return getClosestElement(value, "[data-cursor-project]");
}

function getProjectPreviewLayerParts(
  root: HTMLDivElement,
): ProjectPreviewLayerParts | null {
  const primaryImage = root.querySelector<HTMLImageElement>(
    "[data-project-preview-primary]",
  );
  const secondaryImage = root.querySelector<HTMLImageElement>(
    "[data-project-preview-secondary]",
  );
  const title = root.querySelector<HTMLHeadingElement>(
    "[data-project-preview-title]",
  );
  const description = root.querySelector<HTMLParagraphElement>(
    "[data-project-preview-description]",
  );

  if (!primaryImage || !secondaryImage || !title || !description) {
    return null;
  }

  return { root, primaryImage, secondaryImage, title, description };
}

export function CustomCursor() {
  const dotRef = useRef<HTMLDivElement>(null);
  const followerGroupRef = useRef<HTMLDivElement>(null);
  const followerRef = useRef<HTMLDivElement>(null);
  const projectViewCircleRef = useRef<HTMLDivElement>(null);
  const projectViewLabelRef = useRef<HTMLSpanElement>(null);
  const capsuleRef = useRef<HTMLDivElement>(null);
  const capsuleLabelRef = useRef<HTMLSpanElement>(null);
  const capsuleCompactContentRef = useRef<HTMLSpanElement>(null);
  const surfaceRef = useRef<HTMLDivElement>(null);
  const compactContentRef = useRef<HTMLSpanElement>(null);
  const expandedContentRef = useRef<HTMLSpanElement>(null);
  const expandedHeadingRef = useRef<HTMLSpanElement>(null);
  const expandedBodyRef = useRef<HTMLSpanElement>(null);
  const capsuleProjectViewportRef = useRef<HTMLDivElement>(null);
  const capsuleProjectLayerARef = useRef<HTMLDivElement>(null);
  const capsuleProjectLayerBRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const dot = dotRef.current;
    const followerGroup = followerGroupRef.current;
    const follower = followerRef.current;
    const projectViewCircle = projectViewCircleRef.current;
    const projectViewLabel = projectViewLabelRef.current;
    const capsule = capsuleRef.current;
    const capsuleLabel = capsuleLabelRef.current;
    const capsuleCompactContent = capsuleCompactContentRef.current;
    const surface = surfaceRef.current;
    const compactContent = compactContentRef.current;
    const expandedContent = expandedContentRef.current;
    const expandedHeading = expandedHeadingRef.current;
    const expandedBody = expandedBodyRef.current;
    const capsuleProjectViewport = capsuleProjectViewportRef.current;
    const capsuleProjectLayerA = capsuleProjectLayerARef.current;
    const capsuleProjectLayerB = capsuleProjectLayerBRef.current;

    if (
      !dot ||
      !followerGroup ||
      !follower ||
      !projectViewCircle ||
      !projectViewLabel ||
      !capsule ||
      !capsuleLabel ||
      !capsuleCompactContent ||
      !surface ||
      !compactContent ||
      !expandedContent ||
      !expandedHeading ||
      !expandedBody ||
      !capsuleProjectViewport ||
      !capsuleProjectLayerA ||
      !capsuleProjectLayerB
    ) {
      return;
    }

    const projectLayerA = getProjectPreviewLayerParts(capsuleProjectLayerA);
    const projectLayerB = getProjectPreviewLayerParts(capsuleProjectLayerB);

    if (!projectLayerA || !projectLayerB) {
      return;
    }

    const hasFinePointer =
      window.matchMedia("(pointer: fine)").matches &&
      window.matchMedia("(hover: hover)").matches;
    const prefersReducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;

    if (!hasFinePointer || prefersReducedMotion) {
      return;
    }

    let pointerX = -DEFAULT_FOLLOWER_SIZE;
    let pointerY = -DEFAULT_FOLLOWER_SIZE;
    let hasPointerPosition = false;
    let activeTarget: Element | null = null;
    let activeCopy: Element | null = null;
    let activeCopyTarget: Element | null = null;
    let activeCapsule: Element | null = null;
    let activeCapsuleGroup: string | null = null;
    let activeProjectView: Project | null = null;
    let projectViewTransition: gsap.core.Timeline | null = null;
    let surfaceMode: SurfaceMode = "hidden";
    let isVisible = false;
    let layoutFrame: number | null = null;
    let surfaceTransition: gsap.core.Timeline | null = null;
    let capsuleTransition: gsap.core.Timeline | null = null;
    let projectGeometryTransition: gsap.core.Tween | null = null;
    let projectTransition: gsap.core.Timeline | null = null;
    let slideshowTimer: number | null = null;
    let slideshowTween: gsap.core.Timeline | null = null;
    let activeProject: Project | null = null;
    let activeProjectIndex: number | null = null;
    let activeProjectLayer: ProjectPreviewLayerParts | null = null;
    let isDisposed = false;
    const previewImagesByProject = new Map<string, string[]>();
    let compactCapsuleGeometry = {
      width: SURFACE_COMPACT_WIDTH,
      height: SURFACE_COMPACT_HEIGHT,
    };
    let followerTargetGeometry: FollowerGeometry = {
      width: DEFAULT_FOLLOWER_SIZE,
      height: DEFAULT_FOLLOWER_SIZE,
      borderRadius: DEFAULT_FOLLOWER_RADIUS,
    };

    gsap.set(dot, {
      xPercent: -50,
      yPercent: -50,
      opacity: 0,
    });
    gsap.set(follower, { opacity: 0 });
    gsap.set(followerGroup, {
      x: pointerX,
      y: pointerY,
      xPercent: -50,
      yPercent: -50,
    });
    gsap.set(follower, {
      xPercent: -50,
      yPercent: -50,
    });
    gsap.set(follower, {
      width: DEFAULT_FOLLOWER_SIZE,
      height: DEFAULT_FOLLOWER_SIZE,
      borderRadius: `${DEFAULT_FOLLOWER_RADIUS}px`,
    });
    gsap.set(capsule, {
      x: pointerX,
      y: pointerY,
      xPercent: 0,
      yPercent: 0,
      width: SURFACE_COMPACT_WIDTH,
      height: SURFACE_COMPACT_HEIGHT,
      borderRadius: `${CAPSULE_RADIUS}px`,
      opacity: 0,
      scale: CAPSULE_START_SCALE,
    });
    gsap.set([projectViewCircle, projectViewLabel], {
      x: pointerX,
      y: pointerY,
      xPercent: -50,
      yPercent: -50,
      opacity: 0,
      scale: PROJECT_VIEW_START_SCALE,
    });
    gsap.set(capsuleProjectViewport, { autoAlpha: 0, display: "none" });
    gsap.set([capsuleProjectLayerA, capsuleProjectLayerB], {
      opacity: 0,
      xPercent: 0,
    });
    gsap.set(surface, {
      x: -SURFACE_COMPACT_WIDTH - SURFACE_OFFSET_X,
      y: -SURFACE_COMPACT_HEIGHT - SURFACE_OFFSET_Y,
      xPercent: 0,
      yPercent: 0,
      width: SURFACE_COMPACT_WIDTH,
      height: SURFACE_COMPACT_HEIGHT,
      borderRadius: SURFACE_COMPACT_RADIUS,
      opacity: 0,
      scale: 0.96,
    });
    gsap.set(compactContent, { opacity: 0 });
    gsap.set([expandedHeading, expandedBody], { opacity: 0, y: 6 });

    const dotX = gsap.quickTo(dot, "x", {
      duration: 0.14,
      ease: "power3.out",
    });
    const dotY = gsap.quickTo(dot, "y", {
      duration: 0.14,
      ease: "power3.out",
    });
    const followerX = gsap.quickTo(followerGroup, "x", {
      duration: 0.42,
      ease: "power3.out",
    });
    const followerY = gsap.quickTo(followerGroup, "y", {
      duration: 0.42,
      ease: "power3.out",
    });
    let capsuleX = gsap.quickTo(capsule, "x", {
      duration: CAPSULE_FOLLOW_DURATION,
      ease: "power3.out",
    });
    let capsuleY = gsap.quickTo(capsule, "y", {
      duration: CAPSULE_FOLLOW_DURATION,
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
      .timeline({
        paused: true,
        onUpdate: applyFollowerMorph,
      })
      .to(followerMorphProgress, {
        value: 1,
        duration: FOLLOWER_SHAPE_DURATION,
        ease: FOLLOWER_SHAPE_EASE,
      });

    const getSurfaceGeometry = (
      mode: Exclude<SurfaceMode, "hidden">,
    ): SurfaceGeometry =>
      mode === "expanded"
        ? {
            width: SURFACE_EXPANDED_WIDTH,
            height: SURFACE_EXPANDED_HEIGHT,
            borderRadius: SURFACE_EXPANDED_RADIUS,
            paddingInline: SURFACE_EXPANDED_PADDING_INLINE,
            paddingBlock: SURFACE_EXPANDED_PADDING_BLOCK,
          }
        : {
            width: SURFACE_COMPACT_WIDTH,
            height: SURFACE_COMPACT_HEIGHT,
            borderRadius: SURFACE_COMPACT_RADIUS,
            paddingInline: SURFACE_COMPACT_PADDING_INLINE,
            paddingBlock: SURFACE_COMPACT_PADDING_BLOCK,
          };

    const getSurfacePosition = (surfaceWidth: number, surfaceHeight: number) => {
      const followerWidth =
        Number(gsap.getProperty(follower, "width")) || DEFAULT_FOLLOWER_SIZE;
      const followerHeight =
        Number(gsap.getProperty(follower, "height")) || DEFAULT_FOLLOWER_SIZE;
      const followerX = Number(gsap.getProperty(followerGroup, "x")) || 0;
      const followerY = Number(gsap.getProperty(followerGroup, "y")) || 0;
      const rightPosition = followerWidth / 2 + SURFACE_OFFSET_X;
      const bottomPosition = followerHeight / 2 + SURFACE_OFFSET_Y;
      const shouldFlipHorizontal =
        followerX + rightPosition + surfaceWidth > window.innerWidth;
      const shouldFlipVertical =
        followerY + bottomPosition + surfaceHeight > window.innerHeight;

      return {
        x: shouldFlipHorizontal
          ? -followerWidth / 2 - surfaceWidth - SURFACE_OFFSET_X
          : rightPosition,
        y: shouldFlipVertical
          ? -followerHeight / 2 - surfaceHeight - SURFACE_OFFSET_Y
          : bottomPosition,
      };
    };

    const setSurfacePositionImmediately = (
      mode: Exclude<SurfaceMode, "hidden">,
    ) => {
      const geometry = getSurfaceGeometry(mode);
      const position = getSurfacePosition(geometry.width, geometry.height);

      gsap.set(surface, {
        x: position.x,
        y: position.y,
      });
    };

    const updateSurfacePosition = () => {
      if (surfaceMode === "hidden") {
        return;
      }
      const surfaceWidth = surface.offsetWidth || SURFACE_COMPACT_WIDTH;
      const surfaceHeight = surface.offsetHeight || SURFACE_COMPACT_HEIGHT;
      const position = getSurfacePosition(surfaceWidth, surfaceHeight);

      gsap.set(surface, {
        x: position.x,
        y: position.y,
      });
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

    const resetFollowerShape = () => {
      followerMorph.reverse();
    };

    const getFollowerTargetGeometry = (target: Element) => {
      const bounds = target.getBoundingClientRect();
      const targetMeasure = target.querySelector<HTMLElement>(
        "[data-cursor-target-measure]",
      );
      const targetRadius = getComputedStyle(target).borderRadius;
      const borderRadius =
        targetRadius === "0px" ? 999 : Number.parseFloat(targetRadius);
      const targetStyles = getComputedStyle(target);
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
    };

    const morphFollowerShape = (target: Element) => {
      followerTargetGeometry = getFollowerTargetGeometry(target);
      applyFollowerMorph();
      followerMorph.play();
    };

    const projectViewFollowerGeometry: FollowerGeometry = {
      width: PROJECT_VIEW_OUTLINE_SIZE,
      height: PROJECT_VIEW_OUTLINE_SIZE,
      borderRadius: PROJECT_VIEW_OUTLINE_SIZE / 2,
    };

    const initializeProjectViewPosition = () => {
      gsap.killTweensOf(projectViewCircle, "x");
      gsap.killTweensOf(projectViewCircle, "y");
      gsap.killTweensOf(projectViewLabel, "x");
      gsap.killTweensOf(projectViewLabel, "y");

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
        resetFollowerShape();
      }
    };

    const setSurfaceMode = (nextMode: SurfaceMode) => {
      if (nextMode === surfaceMode) {
        return;
      }

      const previousMode = surfaceMode;
      const wasHidden = previousMode === "hidden";
      surfaceMode = nextMode;
      surfaceTransition?.kill();

      if (nextMode === "hidden") {
        const geometry = getSurfaceGeometry("compact");

        surfaceTransition = gsap
          .timeline()
          .to(
            [expandedHeading, expandedBody],
            {
              opacity: 0,
              y: 6,
              duration: 0.14,
              ease: "power2.out",
              overwrite: "auto",
            },
            0,
          )
          .to(
            compactContent,
            {
              opacity: 0,
              duration: 0.12,
              ease: "power2.out",
              overwrite: "auto",
            },
            0,
          )
          .to(
            surface,
            {
              width: geometry.width,
              height: geometry.height,
              borderRadius: geometry.borderRadius,
              paddingLeft: geometry.paddingInline,
              paddingRight: geometry.paddingInline,
              paddingTop: geometry.paddingBlock,
              paddingBottom: geometry.paddingBlock,
              opacity: 0,
              scale: 0.96,
              duration: 0.24,
              ease: "power3.out",
              overwrite: "auto",
              onUpdate: updateSurfacePosition,
            },
            0,
          );
        return;
      }

      if (wasHidden) {
        const geometry = getSurfaceGeometry(nextMode);

        gsap.set(surface, {
          width: geometry.width,
          height: geometry.height,
          borderRadius: geometry.borderRadius,
          paddingLeft: geometry.paddingInline,
          paddingRight: geometry.paddingInline,
          paddingTop: geometry.paddingBlock,
          paddingBottom: geometry.paddingBlock,
          opacity: 0,
          scale: SURFACE_POP_IN_START_SCALE,
        });
        gsap.set([expandedHeading, expandedBody], { opacity: 0, y: 6 });
        setSurfacePositionImmediately(nextMode);
      }

      const geometry = getSurfaceGeometry(nextMode);
      const geometryStart =
        nextMode === "compact" && previousMode === "expanded" ? 0.14 : 0;
      const geometryDuration = wasHidden
        ? SURFACE_POP_IN_GROW_DURATION
        : SURFACE_MORPH_DURATION;
      const timeline = gsap.timeline();

      timeline.to(
        surface,
        {
          width: geometry.width,
          height: geometry.height,
          borderRadius: geometry.borderRadius,
          paddingLeft: geometry.paddingInline,
          paddingRight: geometry.paddingInline,
          paddingTop: geometry.paddingBlock,
          paddingBottom: geometry.paddingBlock,
          opacity: 1,
          scale: wasHidden ? SURFACE_POP_IN_OVERSHOOT_SCALE : 1,
          duration: wasHidden
            ? SURFACE_POP_IN_GROW_DURATION
            : SURFACE_MORPH_DURATION,
          ease: wasHidden ? "power3.out" : "power3.inOut",
          overwrite: "auto",
          onUpdate: updateSurfacePosition,
        },
        geometryStart,
      );

      if (wasHidden) {
        timeline.to(
          surface,
          {
            scale: 1,
            duration: SURFACE_POP_IN_SETTLE_DURATION,
            ease: "power2.out",
            overwrite: "auto",
            onUpdate: updateSurfacePosition,
          },
          geometryStart + SURFACE_POP_IN_GROW_DURATION,
        );
      }

      if (nextMode === "expanded") {
        const expandedRevealStart =
          geometryStart + geometryDuration +
          (wasHidden ? SURFACE_POP_IN_SETTLE_DURATION : 0);

        timeline
          .to(
            compactContent,
            {
              opacity: 0,
              duration: 0.16,
              ease: "power2.out",
              overwrite: "auto",
            },
            0,
          )
          .to(
            expandedHeading,
            {
              opacity: 1,
              y: 0,
              duration: 0.25,
              ease: "power2.out",
              overwrite: "auto",
            },
            expandedRevealStart,
          )
          .to(
            expandedBody,
            {
              opacity: 1,
              y: 0,
              duration: 0.3,
              ease: "power2.out",
              overwrite: "auto",
            },
            expandedRevealStart + 0.1,
          );
      } else {
        const compactRevealStart = wasHidden ? 0.16 : geometryStart + 0.2;

        if (previousMode === "expanded") {
          timeline.to(
            [expandedHeading, expandedBody],
            {
              opacity: 0,
              y: 6,
              duration: 0.14,
              ease: "power2.out",
              overwrite: "auto",
            },
            0,
          );
        }

        timeline.to(
          compactContent,
          {
            opacity: 1,
            duration: 0.24,
            ease: "power2.out",
            overwrite: "auto",
          },
          compactRevealStart,
        );
      }

      surfaceTransition = timeline;
    };

    const measureCompactCapsule = () => {
      gsap.set(capsule, {
        width: "auto",
        height: "auto",
      });

      compactCapsuleGeometry = {
        width: capsule.offsetWidth || SURFACE_COMPACT_WIDTH,
        height: capsule.offsetHeight || SURFACE_COMPACT_HEIGHT,
      };

      gsap.set(capsule, {
        width: compactCapsuleGeometry.width,
        height: compactCapsuleGeometry.height,
      });
    };

    const stopProjectSlideshow = () => {
      if (slideshowTimer !== null) {
        window.clearTimeout(slideshowTimer);
        slideshowTimer = null;
      }

      slideshowTween?.kill();
      slideshowTween = null;
    };

    const resetProjectLayer = (layer: ProjectPreviewLayerParts) => {
      gsap.set(layer.root, { xPercent: 0, opacity: 0 });
      gsap.set(layer.primaryImage, { opacity: 1 });
      gsap.set(layer.secondaryImage, { opacity: 0 });
    };

    const renderProjectLayer = (
      layer: ProjectPreviewLayerParts,
      project: Project,
    ) => {
      const previewImages =
        previewImagesByProject.get(project.id) ?? project.previewImages ?? [];
      const firstImage = previewImages[0] ?? "";
      const secondImage = previewImages[1] ?? firstImage;

      if (firstImage) {
        layer.primaryImage.src = firstImage;
      } else {
        layer.primaryImage.removeAttribute("src");
      }
      if (secondImage) {
        layer.secondaryImage.src = secondImage;
      } else {
        layer.secondaryImage.removeAttribute("src");
      }
      layer.primaryImage.alt = `${project.title} preview`;
      layer.secondaryImage.alt = `${project.title} preview`;
      layer.title.textContent = project.title;
      layer.description.textContent = project.shortDescription;

      gsap.set(layer.primaryImage, { opacity: 1 });
      gsap.set(layer.secondaryImage, { opacity: 0 });
    };

    const startProjectSlideshow = (
      layer: ProjectPreviewLayerParts,
      project: Project,
    ) => {
      stopProjectSlideshow();

      const previewImages =
        previewImagesByProject.get(project.id) ?? project.previewImages ?? [];

      if (previewImages.length < 2) {
        return;
      }

      let imageIndex = 0;
      let visibleImage = layer.primaryImage;
      let hiddenImage = layer.secondaryImage;

      const scheduleNextImage = () => {
        slideshowTimer = window.setTimeout(() => {
          if (activeProject?.id !== project.id || activeProjectLayer !== layer) {
            return;
          }

          imageIndex = (imageIndex + 1) % previewImages.length;
          hiddenImage.src = previewImages[imageIndex] ?? "";
          gsap.set(hiddenImage, { opacity: 0 });

          slideshowTween = gsap
            .timeline({
              onComplete: () => {
                const previousVisibleImage = visibleImage;
                visibleImage = hiddenImage;
                hiddenImage = previousVisibleImage;
                scheduleNextImage();
              },
            })
            .to(visibleImage, {
              opacity: 0,
              duration: CAPSULE_PROJECT_SLIDESHOW_DURATION,
              ease: "power2.inOut",
            })
            .to(
              hiddenImage,
              {
                opacity: 1,
                duration: CAPSULE_PROJECT_SLIDESHOW_DURATION,
                ease: "power2.inOut",
              },
              0,
            );
        }, CAPSULE_PROJECT_SLIDESHOW_HOLD);
      };

      scheduleNextImage();
    };

    const getProjectByElement = (element: Element | null): Project | null => {
      const projectId = element?.getAttribute("data-project-id");
      return (
        selectedProjects.find((project) => project.id === projectId) ?? null
      );
    };

    const setActiveCapsule = (nextCapsule: Element | null) => {
      const nextCapsuleGroup = nextCapsule?.getAttribute(
        "data-cursor-capsule-group",
      );
      const isSameCapsuleGroup =
        activeCapsule &&
        nextCapsule &&
        nextCapsuleGroup &&
        nextCapsuleGroup === activeCapsuleGroup;

      if (nextCapsule === activeCapsule) {
        return;
      }

      if (isSameCapsuleGroup) {
        activeCapsule = nextCapsule;
        const label = nextCapsule.getAttribute("data-cursor-label") ?? "";
        if (capsuleLabel.textContent !== label) {
          capsuleLabel.textContent = label;
        }
        return;
      }

      const previousCapsule = activeCapsule;
      activeCapsule = nextCapsule;
      activeCapsuleGroup = nextCapsuleGroup ?? null;
      capsuleTransition?.kill();

      if (!nextCapsule) {
        projectGeometryTransition?.kill();
        capsuleTransition = gsap.timeline().to(capsule, {
          opacity: 0,
          scale: CAPSULE_START_SCALE,
          duration: 0.22,
          ease: "power2.out",
          overwrite: "auto",
        });
        return;
      }

      const label = nextCapsule.getAttribute("data-cursor-label") ?? "";
      capsuleLabel.textContent = label;
      gsap.set(capsuleCompactContent, {
        autoAlpha: 1,
        display: "inline-flex",
      });
      gsap.set(capsuleProjectViewport, { autoAlpha: 0, display: "none" });
      measureCompactCapsule();

      if (!previousCapsule) {
        gsap.killTweensOf(capsule, "x");
        gsap.killTweensOf(capsule, "y");
        capsuleX = gsap.quickTo(capsule, "x", {
          duration: CAPSULE_FOLLOW_DURATION,
          ease: "power3.out",
        });
        capsuleY = gsap.quickTo(capsule, "y", {
          duration: CAPSULE_FOLLOW_DURATION,
          ease: "power3.out",
        });
        gsap.set(capsule, {
          x: pointerX,
          y: pointerY,
          opacity: 0,
          scale: CAPSULE_START_SCALE,
        });
      }

      gsap.set(capsule, {
        width: compactCapsuleGeometry.width,
        height: compactCapsuleGeometry.height,
      });
      capsuleTransition = gsap.timeline().to(capsule, {
        opacity: 1,
        scale: 1,
        duration: CAPSULE_ENTER_DURATION,
        ease: "power3.out",
        overwrite: "auto",
      });
    };

    const expandCapsuleToProject = (
      project: Project,
      layer: ProjectPreviewLayerParts,
    ) => {
      projectGeometryTransition?.kill();
      projectTransition?.kill();
      stopProjectSlideshow();
      renderProjectLayer(layer, project);
      gsap.set([projectLayerA.root, projectLayerB.root], { opacity: 0 });
      gsap.set(layer.root, { xPercent: 0, opacity: 1 });
      gsap.set(capsuleProjectViewport, { autoAlpha: 0, display: "none" });

      projectGeometryTransition = gsap.to(capsule, {
        width: CAPSULE_PROJECT_WIDTH,
        height: CAPSULE_PROJECT_HEIGHT,
        duration: CAPSULE_PROJECT_MORPH_DURATION,
        ease: "power3.inOut",
        overwrite: "auto",
      });
      projectTransition = gsap
        .timeline({ onComplete: () => startProjectSlideshow(layer, project) })
        .to(
          capsuleCompactContent,
          {
            autoAlpha: 0,
            duration: 0.14,
            ease: "power2.out",
          },
          0,
        )
        .set(capsuleCompactContent, { display: "none" }, 0.14)
        .set(capsuleProjectViewport, { display: "block" }, 0.14)
        .to(
          capsuleProjectViewport,
          {
            autoAlpha: 1,
            duration: CAPSULE_PROJECT_CONTENT_DURATION,
            ease: "power2.out",
          },
          0.22,
        );
    };

    const collapseCapsuleToCompact = () => {
      projectGeometryTransition?.kill();
      projectTransition?.kill();
      stopProjectSlideshow();
      gsap.set(capsuleCompactContent, { autoAlpha: 0, display: "none" });
      gsap.set(capsuleProjectViewport, { display: "block" });

      projectGeometryTransition = gsap.to(capsule, {
        width: compactCapsuleGeometry.width,
        height: compactCapsuleGeometry.height,
        duration: CAPSULE_PROJECT_MORPH_DURATION,
        ease: "power3.inOut",
        overwrite: "auto",
      });
      projectTransition = gsap.timeline()
        .to(
          capsuleProjectViewport,
          {
            autoAlpha: 0,
            duration: 0.18,
            ease: "power2.out",
          },
          0,
        )
        .set(capsuleProjectViewport, { display: "none" }, 0.18)
        .set(capsuleCompactContent, { display: "inline-flex" }, 0.18)
        .to(
          capsuleCompactContent,
          {
            autoAlpha: 1,
            duration: 0.2,
            ease: "power2.out",
          },
          0.22,
        );
    };

    const switchProjectLayer = (
      previousProjectIndex: number,
      nextProject: Project,
    ) => {
      if (!activeProjectLayer) {
        return;
      }

      const outgoingLayer = activeProjectLayer;
      const incomingLayer = outgoingLayer === projectLayerA ? projectLayerB : projectLayerA;
      const direction = nextProject
        ? (selectedProjects.findIndex((project) => project.id === nextProject.id) >
          previousProjectIndex
            ? 1
            : -1)
        : 1;

      stopProjectSlideshow();
      renderProjectLayer(incomingLayer, nextProject);
      gsap.set(incomingLayer.root, { xPercent: direction * 100, opacity: 1 });
      gsap.set(outgoingLayer.root, { xPercent: 0, opacity: 1 });
      projectTransition?.kill();

      projectTransition = gsap
        .timeline({
          onComplete: () => {
            gsap.set(outgoingLayer.root, { opacity: 0, xPercent: 0 });
            activeProjectLayer = incomingLayer;
            startProjectSlideshow(incomingLayer, nextProject);
          },
        })
        .to(
          outgoingLayer.root,
          {
            xPercent: -direction * 100,
            duration: CAPSULE_PROJECT_CONTENT_DURATION,
            ease: "power3.inOut",
          },
          0,
        )
        .to(
          incomingLayer.root,
          {
            xPercent: 0,
            duration: CAPSULE_PROJECT_CONTENT_DURATION,
            ease: "power3.inOut",
          },
          0,
        )
        .to(
          capsuleProjectViewport,
          {
            autoAlpha: 1,
            duration: 0.2,
            ease: "power2.out",
          },
          0,
        );
    };

    const setActiveProject = (nextProject: Project | null) => {
      const nextProjectIndex = nextProject
        ? selectedProjects.findIndex((project) => project.id === nextProject.id)
        : null;

      if (
        nextProject?.id === activeProject?.id &&
        nextProjectIndex === activeProjectIndex
      ) {
        return;
      }

      const previousProject = activeProject;
      const previousProjectIndex = activeProjectIndex;
      activeProject = nextProject;
      activeProjectIndex = nextProjectIndex;
      stopProjectSlideshow();

      if (!nextProject || nextProjectIndex === null) {
        if (activeCapsule) {
          collapseCapsuleToCompact();
        } else {
          stopProjectSlideshow();
          projectGeometryTransition?.kill();
          projectTransition?.kill();
          gsap.set(capsuleProjectViewport, { autoAlpha: 0, display: "none" });
          gsap.set(capsuleCompactContent, {
            autoAlpha: 0,
            display: "inline-flex",
          });
          resetProjectLayer(projectLayerA);
          resetProjectLayer(projectLayerB);
        }
        activeProjectLayer = null;
        return;
      }

      if (!previousProject || previousProjectIndex === null) {
        activeProjectLayer = projectLayerA;
        expandCapsuleToProject(nextProject, projectLayerA);
        return;
      }

      switchProjectLayer(previousProjectIndex, nextProject);
    };

    const getCapsuleInGroupAtPoint = (
      group: string,
      x: number,
      y: number,
    ): Element | null => {
      const members = Array.from(
        document.querySelectorAll<HTMLElement>("[data-cursor-capsule]"),
      ).filter(
        (member) =>
          member.getAttribute("data-cursor-capsule-group") === group,
      );

      if (members.length === 0) {
        return null;
      }

      const bounds = members.map((member) => member.getBoundingClientRect());
      const groupBounds = {
        left: Math.min(...bounds.map((bound) => bound.left)),
        right: Math.max(...bounds.map((bound) => bound.right)),
        top: Math.min(...bounds.map((bound) => bound.top)),
        bottom: Math.max(...bounds.map((bound) => bound.bottom)),
      };

      if (
        x < groupBounds.left ||
        x > groupBounds.right ||
        y < groupBounds.top ||
        y > groupBounds.bottom
      ) {
        return null;
      }

      return (
        members.find((member) => {
          const bound = member.getBoundingClientRect();
          return (
            x >= bound.left &&
            x <= bound.right &&
            y >= bound.top &&
            y <= bound.bottom
          );
        }) ?? members[0]
      );
    };

    const setActiveCopy = (
      copy: Element | null,
      copyTarget: Element | null,
    ) => {
      if (copy === activeCopy && copyTarget === activeCopyTarget) {
        return;
      }

      activeCopy = copy;
      activeCopyTarget = copyTarget;
      setSurfaceMode(copyTarget ? "expanded" : copy ? "compact" : "hidden");
    };

    const setActiveTarget = (target: Element | null) => {
      if (target === activeTarget) {
        return;
      }

      activeTarget = target;

      if (target) {
        morphFollowerShape(target);
        gsap.to(dot, {
          opacity: 0,
          duration: 0.16,
          ease: "power2.out",
          overwrite: "auto",
        });
      } else {
        resetFollowerShape();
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
      const target = getCursorTarget(value);
      const copy = getCursorCopy(value);
      const projectTarget = getCursorProject(value);
      const directCapsule = getCursorCapsule(value);
      const capsule =
        directCapsule ??
        (activeCapsuleGroup
          ? getCapsuleInGroupAtPoint(activeCapsuleGroup, pointerX, pointerY)
          : null);
      const copyTarget = copy && target && copy.contains(target) ? target : null;
      const project = getProjectByElement(projectTarget);

      setActiveTarget(target);
      setActiveCopy(copy, copyTarget);
      setActiveCapsule(capsule);
      setActiveProject(project);
      setProjectViewState(project);
    };

    const scheduleLayoutUpdate = () => {
      if (
        layoutFrame !== null ||
        (!activeTarget && surfaceMode === "hidden")
      ) {
        return;
      }

      layoutFrame = window.requestAnimationFrame(() => {
        layoutFrame = null;
        if (activeTarget) {
          morphFollowerShape(activeTarget);
        }
        updateSurfacePosition();
      });
    };

    const hideCursor = () => {
      isVisible = false;
      hasPointerPosition = false;
      setActiveTarget(null);
      setActiveCopy(null, null);
      setActiveCapsule(null);
      setProjectViewState(null);
      gsap.to([dot, follower], {
        opacity: 0,
        duration: 0.12,
        ease: "power2.out",
        overwrite: "auto",
      });
      resetFollowerShape();
    };

    const setInitialPointerPosition = () => {
      if (hasPointerPosition) {
        return;
      }

      hasPointerPosition = true;
      gsap.set([dot, followerGroup], {
        x: pointerX,
        y: pointerY,
      });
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
      if (activeCapsule) {
        capsuleX(pointerX);
        capsuleY(pointerY);
      }
      if (activeProjectView) {
        projectViewCircleX(pointerX);
        projectViewCircleY(pointerY);
        projectViewLabelX(pointerX);
        projectViewLabelY(pointerY);
      }
      syncHoverState(event.target);
      updateSurfacePosition();
    };

    const handlePointerOver = (event: PointerEvent) => {
      if (event.pointerType !== "mouse" && event.pointerType !== "pen") {
        return;
      }

      pointerX = event.clientX;
      pointerY = event.clientY;
      setInitialPointerPosition();
      if (activeCapsule) {
        capsuleX(pointerX);
        capsuleY(pointerY);
      }
      if (activeProjectView) {
        projectViewCircleX(pointerX);
        projectViewCircleY(pointerY);
        projectViewLabelX(pointerX);
        projectViewLabelY(pointerY);
      }
      syncHoverState(event.target);
      updateSurfacePosition();
    };

    const handlePointerOut = (event: PointerEvent) => {
      if (event.pointerType !== "mouse" && event.pointerType !== "pen") {
        return;
      }

      pointerX = event.clientX;
      pointerY = event.clientY;
      syncHoverState(event.relatedTarget);
    };

    const handleWindowBlur = () => {
      hideCursor();
    };

    const loadProjectPreviewManifest = async () => {
      try {
        const response = await fetch("/api/project-previews", {
          cache: "no-store",
        });

        if (!response.ok || isDisposed) {
          return;
        }

        const manifest = (await response.json()) as Record<string, unknown>;

        selectedProjects.forEach((project) => {
          const directoryName = project.previewDirectory
            .split("/")
            .filter(Boolean)
            .pop();
          const images = directoryName && Array.isArray(manifest[directoryName])
            ? manifest[directoryName].filter(
                (image): image is string => typeof image === "string",
              )
            : [];

          if (images.length > 0) {
            previewImagesByProject.set(project.id, images);
          }
        });

        if (activeProject && activeProjectLayer) {
          renderProjectLayer(activeProjectLayer, activeProject);
          startProjectSlideshow(activeProjectLayer, activeProject);
        }
      } catch {
        // Missing preview folders should not prevent the cursor from working.
      }
    };

    void loadProjectPreviewManifest();
    document.addEventListener("pointermove", handlePointerMove);
    document.addEventListener("pointerover", handlePointerOver);
    document.addEventListener("pointerout", handlePointerOut);
    window.addEventListener("resize", scheduleLayoutUpdate);
    window.addEventListener("scroll", scheduleLayoutUpdate, { passive: true });
    window.addEventListener("blur", handleWindowBlur);

    return () => {
      isDisposed = true;
      document.removeEventListener("pointermove", handlePointerMove);
      document.removeEventListener("pointerover", handlePointerOver);
      document.removeEventListener("pointerout", handlePointerOut);
      window.removeEventListener("resize", scheduleLayoutUpdate);
      window.removeEventListener("scroll", scheduleLayoutUpdate);
      window.removeEventListener("blur", handleWindowBlur);

      if (layoutFrame !== null) {
        window.cancelAnimationFrame(layoutFrame);
      }

      surfaceTransition?.kill();
      capsuleTransition?.kill();
      projectGeometryTransition?.kill();
      projectTransition?.kill();
      projectViewTransition?.kill();
      stopProjectSlideshow();
      followerMorph.kill();
      gsap.killTweensOf(dot);
      gsap.killTweensOf(followerGroup);
      gsap.killTweensOf(follower);
      gsap.killTweensOf(capsule);
      gsap.killTweensOf(capsuleLabel);
      gsap.killTweensOf(followerMorphProgress);
      gsap.killTweensOf(surface);
      gsap.killTweensOf(compactContent);
      gsap.killTweensOf(capsuleCompactContent);
      gsap.killTweensOf(expandedContent);
      gsap.killTweensOf(capsuleProjectViewport);
      gsap.killTweensOf([projectLayerA.root, projectLayerB.root]);
      gsap.killTweensOf(projectViewCircle);
      gsap.killTweensOf(projectViewLabel);
    };
  }, []);

  return (
    <>
      <div
        ref={capsuleRef}
        aria-hidden="true"
        className="pointer-events-none fixed left-0 top-0 z-10000 inline-flex origin-top-left overflow-hidden rounded-3xl bg-white font-sans text-[18px] font-medium leading-none tracking-[-0.02em] text-foreground opacity-0 shadow-none"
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
          <div
            ref={capsuleProjectLayerARef}
            className="absolute inset-0 flex flex-col"
          >
            <div className="relative aspect-[16/9] w-full shrink-0 overflow-hidden bg-surface">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                alt=""
                data-project-preview-primary=""
                className="absolute inset-0 h-full w-full object-cover"
              />
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                alt=""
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
          <div
            ref={capsuleProjectLayerBRef}
            className="absolute inset-0 flex flex-col"
          >
            <div className="relative aspect-[16/9] w-full shrink-0 overflow-hidden bg-surface">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                alt=""
                data-project-preview-primary=""
                className="absolute inset-0 h-full w-full object-cover"
              />
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                alt=""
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
        className="pointer-events-none fixed left-0 top-0 z-10003 font-sans text-[12px] font-semibold leading-none tracking-[0.08em] text-base opacity-0"
      >
        View
      </span>
      <div
        ref={dotRef}
        aria-hidden="true"
        className="pointer-events-none fixed left-0 top-0 z-10001 h-1.5 w-1.5 rounded-full bg-accent opacity-0"
      />
      <div
        ref={followerGroupRef}
        aria-hidden="true"
        className="pointer-events-none fixed left-0 top-0 z-10002"
      >
        <div
          ref={followerRef}
          className="pointer-events-none absolute left-0 top-0 h-10 w-10 rounded-full border border-primary mix-blend-difference opacity-0"
        />
        <Card
          ref={surfaceRef}
          variant="default"
          className="pointer-events-none absolute left-0 top-0 origin-center overflow-hidden bg-white p-0 font-sans text-foreground opacity-0 shadow-none"
        >
          <Card.Content className="relative block h-full min-h-0 w-full p-0">
            <span
              ref={compactContentRef}
              className="absolute inset-0 flex items-center justify-center gap-1 whitespace-nowrap text-[18px] font-medium leading-none tracking-[-0.02em]"
            >
              Hover &quot;
              <ArrowDownRightIcon size={15} weight="regular" aria-hidden="true" />
              &quot;
            </span>
            <span
              ref={expandedContentRef}
              className="absolute inset-0 flex flex-col items-start justify-center gap-3 text-left text-[18px] font-medium leading-[1.08] tracking-[0.02em]"
            >
              <span
                ref={expandedHeadingRef}
                className="opacity-0 font-semibold text-primary"
              >
                HOW I WORK
              </span>
              <span
                ref={expandedBodyRef}
                className="opacity-0 text-secondary"
              >
                I BUILD SOFTWARE WITH A FOCUS ON CLARITY, CRAFT, AND EXPERIENCE.
              </span>
            </span>
          </Card.Content>
        </Card>
      </div>
    </>
  );
}
