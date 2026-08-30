import { selectedProjects } from "@/data/projects";
import { ProjectCard } from "@/components/ui/ProjectCard";

export function WorkSection() {
  return (
    <section id="work" className="page-section work-section" aria-labelledby="work-title">
      <div className="section-inner">
        <div className="section-intro">
          <p className="section-kicker">02 / Work</p>
          <div>
            <h2 id="work-title" className="section-heading">
              Selected projects.
            </h2>
            <p className="section-copy">
              Placeholder untuk karya pilihan yang nantinya dapat dikembangkan menjadi studi kasus interaktif.
            </p>
          </div>
        </div>
        <ul className="project-list">
          {selectedProjects.map((project) => (
            <li key={project.id}>
              <ProjectCard project={project} />
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
