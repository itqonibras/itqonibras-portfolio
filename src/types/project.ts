export interface Project {
  id: string;
  title: string;
  description: string;
  shortDescription: string;
  role: string;
  year?: string;
  technologies?: string[];
  previewDirectory: string;
  previewImages?: string[];
  liveUrl?: string;
  href?: string;
}
