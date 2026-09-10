import type { Project } from "@/types/project";

export const selectedProjects: Project[] = [
  {
    id: "performa",
    title: "Performa",
    description:
      "An enterprise performance management system built around structured KPI planning, activity reporting, review workflows, permissions, and organization-wide performance monitoring.",
    shortDescription:
      "An internal performance management platform for managing corporate KPIs, employee activities, reporting, review workflows, and organizational performance.",
    role: "Enterprise Software",
    technologies: [],
    previewImages: [
      "/images/projects/performa/performa-01.png",
      "/images/projects/performa/performa-02.png",
      "/images/projects/performa/performa-03.png",
    ],
  },
  {
    id: "panasdingin",
    title: "panasdingin.id",
    description:
      "A visual storytelling learning experience designed to make abstract thermochemistry concepts easier to understand by connecting macroscopic, submicroscopic, and symbolic representations.",
    shortDescription:
      "An interactive educational website that uses visual storytelling to help students understand thermochemistry through multiple representations.",
    role: "Interactive Educational Website",
    technologies: [],
    previewImages: [
      "/images/projects/panasdingin/panasdingin-01.png",
      "/images/projects/panasdingin/panasdingin-02.png",
      "/images/projects/panasdingin/panasdingin-03.png",
    ],
    liveUrl: "https://www.panasdingin.id/",
  },
  {
    id: "optima",
    title: "OPTIMA",
    description:
      "A healthcare application designed to support empirical, definitive, and prophylactic antibiotic selection by processing clinical information into decision-support recommendations.",
    shortDescription:
      "A clinical decision-support application that uses patient clinical data to assist healthcare professionals in selecting appropriate antibiotic therapy.",
    role: "Healthcare Technology",
    technologies: [],
    previewImages: [
      "/images/projects/optima/optima-01.png",
      "/images/projects/optima/optima-02.png",
      "/images/projects/optima/optima-03.png",
    ],
    liveUrl:
      "https://play.google.com/store/apps/details?id=com.medtech.optima&hl=id",
  },
];
