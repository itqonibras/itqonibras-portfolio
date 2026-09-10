import type { Project } from "@/types/project";

export const selectedProjects: Project[] = [
  {
    id: "project-one",
    title: "Project One",
    description: "Placeholder deskripsi singkat untuk project pertama.",
    shortDescription: "Placeholder deskripsi singkat untuk project pertama.",
    role: "Design & Build",
    year: "2026",
    technologies: ["Next.js", "TypeScript"],
    previewImages: ["/images/nibras-potrait.png"],
  },
  {
    id: "project-two",
    title: "Project Two",
    description: "Placeholder deskripsi singkat untuk project kedua.",
    shortDescription: "Placeholder deskripsi singkat untuk project kedua.",
    role: "Product Design",
    year: "2025",
    technologies: ["Research", "UI Design"],
    previewImages: ["/images/nibras-potrait.png"],
    liveUrl: "https://example.com/project-two",
  },
  {
    id: "project-three",
    title: "Project Three",
    description: "Placeholder deskripsi singkat untuk project ketiga.",
    shortDescription: "Placeholder deskripsi singkat untuk project ketiga.",
    role: "Front-end",
    year: "2025",
    technologies: ["React", "CSS"],
    previewImages: ["/images/nibras-potrait.png"],
    liveUrl: "https://example.com/project-three",
  },
];
