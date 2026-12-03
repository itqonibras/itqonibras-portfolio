import { selectedProjects } from "@/data/projects";
import type { Project } from "@/types/project";
import gsap from "gsap";

const CAPSULE_COMPACT_WIDTH = 144;
const CAPSULE_COMPACT_HEIGHT = 48;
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

export type ProjectPreviewLayerParts = {
  root: HTMLDivElement;
  primaryImage: HTMLImageElement;
  secondaryImage: HTMLImageElement;
  title: HTMLHeadingElement;
  description: HTMLParagraphElement;
};

type CapsuleGroupLayout = {
  members: Array<{ element: HTMLElement; bounds: DOMRect }>;
  bounds: { left: number; right: number; top: number; bottom: number };
};

export type CapsuleElements = {
  capsule: HTMLDivElement;
  capsuleLabel: HTMLSpanElement;
  capsuleCompactContent: HTMLSpanElement;
  capsuleProjectViewport: HTMLDivElement;
  projectLayerA: ProjectPreviewLayerParts;
  projectLayerB: ProjectPreviewLayerParts;
};

export function getProjectPreviewLayerParts(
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

export function createCursorCapsuleController(
  elements: CapsuleElements,
  initialX: number,
  initialY: number,
) {
  const {
    capsule,
    capsuleLabel,
    capsuleCompactContent,
    capsuleProjectViewport,
    projectLayerA,
    projectLayerB,
  } = elements;

  let activeCapsule: Element | null = null;
  let activeCapsuleGroup: string | null = null;
  let activeProject: Project | null = null;
  let activeProjectIndex: number | null = null;
  let activeProjectLayer: ProjectPreviewLayerParts | null = null;
  let capsuleTransition: gsap.core.Timeline | null = null;
  let projectGeometryTransition: gsap.core.Tween | null = null;
  let projectTransition: gsap.core.Timeline | null = null;
  let slideshowTimer: number | null = null;
  let slideshowTween: gsap.core.Timeline | null = null;
  const capsuleGroupLayouts = new Map<string, CapsuleGroupLayout>();
  let compactGeometry = {
    width: CAPSULE_COMPACT_WIDTH,
    height: CAPSULE_COMPACT_HEIGHT,
  };

  gsap.set(capsule, {
    x: initialX,
    y: initialY,
    xPercent: 0,
    yPercent: 0,
    width: CAPSULE_COMPACT_WIDTH,
    height: CAPSULE_COMPACT_HEIGHT,
    borderRadius: `${CAPSULE_RADIUS}px`,
    opacity: 0,
    scale: CAPSULE_START_SCALE,
  });
  gsap.set(capsuleProjectViewport, { autoAlpha: 0, display: "none" });
  gsap.set([projectLayerA.root, projectLayerB.root], {
    opacity: 0,
    xPercent: 0,
  });

  let capsuleX = gsap.quickTo(capsule, "x", {
    duration: CAPSULE_FOLLOW_DURATION,
    ease: "power3.out",
  });
  let capsuleY = gsap.quickTo(capsule, "y", {
    duration: CAPSULE_FOLLOW_DURATION,
    ease: "power3.out",
  });

  const measureCompactCapsule = () => {
    gsap.set(capsule, { width: "auto", height: "auto" });
    compactGeometry = {
      width: capsule.offsetWidth || CAPSULE_COMPACT_WIDTH,
      height: capsule.offsetHeight || CAPSULE_COMPACT_HEIGHT,
    };
    gsap.set(capsule, {
      width: compactGeometry.width,
      height: compactGeometry.height,
    });
  };

  const stopSlideshow = () => {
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
    const firstImage = project.previewImages[0] ?? "";
    const secondImage = project.previewImages[1] ?? firstImage;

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

  const startSlideshow = (
    layer: ProjectPreviewLayerParts,
    project: Project,
  ) => {
    stopSlideshow();

    const { previewImages } = project;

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
              const previousVisible = visibleImage;
              visibleImage = hiddenImage;
              hiddenImage = previousVisible;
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

  const expandToProject = (
    project: Project,
    layer: ProjectPreviewLayerParts,
  ) => {
    projectGeometryTransition?.kill();
    projectTransition?.kill();
    stopSlideshow();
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
      .timeline({ onComplete: () => startSlideshow(layer, project) })
      .to(
        capsuleCompactContent,
        { autoAlpha: 0, duration: 0.14, ease: "power2.out" },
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

  const collapseToCompact = () => {
    projectGeometryTransition?.kill();
    projectTransition?.kill();
    stopSlideshow();
    gsap.set(capsuleCompactContent, { autoAlpha: 0, display: "none" });
    gsap.set(capsuleProjectViewport, { display: "block" });

    projectGeometryTransition = gsap.to(capsule, {
      width: compactGeometry.width,
      height: compactGeometry.height,
      duration: CAPSULE_PROJECT_MORPH_DURATION,
      ease: "power3.inOut",
      overwrite: "auto",
    });
    projectTransition = gsap
      .timeline()
      .to(
        capsuleProjectViewport,
        { autoAlpha: 0, duration: 0.18, ease: "power2.out" },
        0,
      )
      .set(capsuleProjectViewport, { display: "none" }, 0.18)
      .set(capsuleCompactContent, { display: "inline-flex" }, 0.18)
      .to(
        capsuleCompactContent,
        { autoAlpha: 1, duration: 0.2, ease: "power2.out" },
        0.22,
      );
  };

  const switchProjectLayer = (
    previousProjectIndex: number,
    nextProject: Project,
    nextProjectIndex: number,
  ) => {
    if (!activeProjectLayer) {
      return;
    }

    const outgoingLayer = activeProjectLayer;
    const incomingLayer =
      outgoingLayer === projectLayerA ? projectLayerB : projectLayerA;
    const direction = nextProjectIndex > previousProjectIndex ? 1 : -1;

    stopSlideshow();
    renderProjectLayer(incomingLayer, nextProject);
    gsap.set(incomingLayer.root, { xPercent: direction * 100, opacity: 1 });
    gsap.set(outgoingLayer.root, { xPercent: 0, opacity: 1 });
    projectTransition?.kill();

    projectTransition = gsap
      .timeline({
        onComplete: () => {
          gsap.set(outgoingLayer.root, { opacity: 0, xPercent: 0 });
          activeProjectLayer = incomingLayer;
          startSlideshow(incomingLayer, nextProject);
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
        { autoAlpha: 1, duration: 0.2, ease: "power2.out" },
        0,
      );
  };

  const getCapsuleInGroupAtPoint = (
    group: string,
    x: number,
    y: number,
  ): Element | null => {
    const layout =
      capsuleGroupLayouts.get(group) ??
      (() => {
        const members = Array.from(
          document.querySelectorAll<HTMLElement>("[data-cursor-capsule]"),
        ).filter(
          (member) => member.getAttribute("data-cursor-capsule-group") === group,
        );

        if (members.length === 0) {
          return null;
        }

        const memberBounds = members.map((element) => ({
          element,
          bounds: element.getBoundingClientRect(),
        }));
        const nextLayout: CapsuleGroupLayout = {
          members: memberBounds,
          bounds: {
            left: Math.min(...memberBounds.map(({ bounds }) => bounds.left)),
            right: Math.max(...memberBounds.map(({ bounds }) => bounds.right)),
            top: Math.min(...memberBounds.map(({ bounds }) => bounds.top)),
            bottom: Math.max(
              ...memberBounds.map(({ bounds }) => bounds.bottom),
            ),
          },
        };

        capsuleGroupLayouts.set(group, nextLayout);
        return nextLayout;
      })();

    if (
      !layout ||
      x < layout.bounds.left ||
      x > layout.bounds.right ||
      y < layout.bounds.top ||
      y > layout.bounds.bottom
    ) {
      return null;
    }

    return (
      layout.members.find(
        ({ bounds }) =>
          x >= bounds.left &&
          x <= bounds.right &&
          y >= bounds.top &&
          y <= bounds.bottom,
      )?.element ??
      layout.members[0]?.element ??
      null
    );
  };

  return {
    hasActiveGroup: () => activeCapsuleGroup !== null,

    resolveCapsule(directCapsule: Element | null, x: number, y: number) {
      return (
        directCapsule ??
        (activeCapsuleGroup
          ? getCapsuleInGroupAtPoint(activeCapsuleGroup, x, y)
          : null)
      );
    },

    moveTo(x: number, y: number) {
      if (activeCapsule) {
        capsuleX(x);
        capsuleY(y);
      }
    },

    invalidateGroupLayouts(x: number, y: number) {
      capsuleGroupLayouts.clear();

      if (activeCapsuleGroup) {
        getCapsuleInGroupAtPoint(activeCapsuleGroup, x, y);
      }
    },

    setActiveCapsule(nextCapsule: Element | null, x: number, y: number) {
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

      capsuleLabel.textContent =
        nextCapsule.getAttribute("data-cursor-label") ?? "";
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
          x,
          y,
          opacity: 0,
          scale: CAPSULE_START_SCALE,
        });
      }

      gsap.set(capsule, {
        width: compactGeometry.width,
        height: compactGeometry.height,
      });
      capsuleTransition = gsap.timeline().to(capsule, {
        opacity: 1,
        scale: 1,
        duration: CAPSULE_ENTER_DURATION,
        ease: "power3.out",
        overwrite: "auto",
      });
    },

    setActiveProject(nextProject: Project | null) {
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
      stopSlideshow();

      if (!nextProject || nextProjectIndex === null || nextProjectIndex < 0) {
        if (activeCapsule) {
          collapseToCompact();
        } else {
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
        expandToProject(nextProject, projectLayerA);
        return;
      }

      switchProjectLayer(previousProjectIndex, nextProject, nextProjectIndex);
    },

    dispose() {
      capsuleGroupLayouts.clear();
      capsuleTransition?.kill();
      projectGeometryTransition?.kill();
      projectTransition?.kill();
      stopSlideshow();
      gsap.killTweensOf([
        capsule,
        capsuleLabel,
        capsuleCompactContent,
        capsuleProjectViewport,
        projectLayerA.root,
        projectLayerB.root,
      ]);
    },
  };
}
