export interface Project {
  id: string;
  title: string;
  description: string;
  shortDescription: string;
  role: string;
  year: string;
  technologies: string[];
  previewImages: string[];
  href?: string;
}
