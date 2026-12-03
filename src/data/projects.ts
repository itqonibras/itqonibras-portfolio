import type { Project } from "@/types/project";

export const selectedProjects: Project[] = [
  {
    id: "performa",
    title: "Performa",
    shortDescription:
      "An internal performance management platform for managing corporate KPIs, employee activities, reporting, review workflows, and organizational performance.",
    role: "Enterprise Software",
    previewImages: [
      "/images/projects/performa/performa-01.png",
      "/images/projects/performa/performa-02.png",
      "/images/projects/performa/performa-03.png",
    ],
  },
  {
    id: "panasdingin",
    title: "panasdingin.id",
    shortDescription:
      "An interactive educational website that uses visual storytelling to help students understand thermochemistry through multiple representations.",
    role: "Interactive Educational Website",
    previewImages: [
      "/images/projects/panasdingin/panasdingin-01.png",
      "/images/projects/panasdingin/panasdingin-02.png",
      "/images/projects/panasdingin/panasdingin-03.png",
      "/images/projects/panasdingin/panasdingin-04.png",
    ],
    liveUrl: "https://www.panasdingin.id/",
  },
  {
    id: "optima",
    title: "OPTIMA",
    shortDescription:
      "A clinical decision-support application that uses patient clinical data to assist healthcare professionals in selecting appropriate antibiotic therapy.",
    role: "Healthcare Technology",
    previewImages: ["/images/projects/optima/optima-01.png"],
    liveUrl:
      "https://play.google.com/store/apps/details?id=com.medtech.optima&hl=id",
  },
];
