import type { Project } from "@/types/project";

type ProjectCardProps = {
  project: Project;
};

export function ProjectCard({ project }: ProjectCardProps) {
  const content = (
    <article className="flex min-h-72 flex-col border border-border bg-base/60 p-6">
      <div className="flex justify-between gap-4 text-xs text-secondary">
        <span>{project.role}</span>
        <span>{project.year}</span>
      </div>
      <h3 className="m-0 mb-3 mt-12 text-[1.35rem]">{project.title}</h3>
      <p className="m-0 leading-[1.6] text-secondary">{project.description}</p>
      <ul
        className="m-0 mt-auto flex list-none flex-wrap gap-2 p-0 pt-8"
        aria-label={`Teknologi ${project.title}`}
      >
        {project.technologies.map((technology) => (
          <li
            key={technology}
            className="border border-border px-[0.65rem] py-[0.4rem] text-xs text-secondary"
          >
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
