import { useState } from "react";
import { projects as staticProjects } from "../data/projects";
import { useGithubProjects } from "../lib/github";
import { ProjectRow } from "./ProjectRow";

/** Placeholder rows shown while the GitHub request is in flight. */
function SkeletonRows() {
  return (
    <>
      {[0, 1].map((row) => (
        <li
          key={row}
          aria-hidden="true"
          className="project-card px-6 py-8 sm:px-8"
        >
          <div className="h-9 w-1/2 max-w-sm rounded-xl bg-white/10" />
          <div className="mt-4 h-4 w-2/3 max-w-md rounded-full bg-white/10" />
        </li>
      ))}
    </>
  );
}

export function Projects() {
  const { synced, isLoading } = useGithubProjects();
  const allProjects = [...staticProjects, ...synced];

  // First project starts open; opening one row closes the others.
  const [openId, setOpenId] = useState<string | null>(staticProjects[0]?.id ?? null);

  const handleToggle = (id: string) => {
    setOpenId((current) => (current === id ? null : id));
  };

  return (
    <section
      id="projects"
      aria-labelledby="projects-heading"
      className="projects-section"
    >
      <div className="container-x reveal py-16 sm:py-24">
        <div className="section-band fluted">
          <h2
            id="projects-heading"
            className="font-serif text-[clamp(2.5rem,6vw,4rem)] font-extrabold leading-[1.05] tracking-[-0.035em] text-ink"
          >
            Projects
          </h2>
        </div>

        <ul className="mt-10 grid gap-5 sm:mt-12 sm:gap-6" aria-busy={isLoading || undefined}>
          {allProjects.map((project) => (
            <ProjectRow
              key={project.id}
              project={project}
              isOpen={openId === project.id}
              onToggle={handleToggle}
            />
          ))}
          {isLoading && <SkeletonRows />}
        </ul>

        {isLoading && (
          <p role="status" className="sr-only">
            Loading more projects from GitHub.
          </p>
        )}
      </div>
    </section>
  );
}
