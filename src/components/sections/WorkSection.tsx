import { selectedProjects } from "@/data/projects";
import { ProjectCard } from "@/components/ui/ProjectCard";

export function WorkSection() {
  return (
    <section
      id="work"
      data-navbar-bg="#f3efe8"
      className="flex min-h-screen items-center scroll-mt-20 bg-base px-6 pb-16 pt-28 max-[700px]:px-4"
      aria-labelledby="work-title"
    >
      <div className="mx-auto w-full max-w-6xl">
        <div className="mb-14 grid grid-cols-[minmax(12rem,0.6fr)_minmax(0,1fr)] items-start gap-12 max-[700px]:mb-8 max-[700px]:grid-cols-1 max-[700px]:gap-4">
          <p className="m-0 mt-[0.65rem] text-xs font-bold uppercase tracking-[0.14em] text-secondary max-[700px]:mt-0">
            02 / Work
          </p>
          <div>
            <h2
              id="work-title"
              className="m-0 max-w-[38rem] text-[clamp(2.25rem,6vw,4.75rem)] leading-[0.98] tracking-[-0.06em]"
            >
              Selected projects.
            </h2>
            <p className="m-0 mt-6 max-w-[34rem] text-[1.1rem] leading-[1.7] text-secondary">
              Placeholder untuk karya pilihan yang nantinya dapat dikembangkan menjadi studi kasus interaktif.
            </p>
          </div>
        </div>
        <ul className="m-0 grid list-none grid-cols-3 gap-4 p-0 max-[700px]:grid-cols-1">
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
