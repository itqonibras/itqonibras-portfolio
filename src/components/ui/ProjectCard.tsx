import type { Project } from "@/types/project";

type ProjectCardProps = {
  project: Project;
};

export function ProjectCard({ project }: ProjectCardProps) {
  const content = (
    <article className="project-card">
      <div className="project-meta">
        <span>{project.role}</span>
        <span>{project.year}</span>
      </div>
      <h3 className="project-title">{project.title}</h3>
      <p className="project-description">{project.description}</p>
      <ul className="tag-list" aria-label={`Teknologi ${project.title}`}>
        {project.technologies.map((technology) => (
          <li key={technology} className="tag">
            {technology}
          </li>
        ))}
      </ul>
    </article>
  );

  return project.href ? (
    <a href={project.href} aria-label={`Lihat project ${project.title}`}>
      {content}
    </a>
  ) : (
    content
  );
}
