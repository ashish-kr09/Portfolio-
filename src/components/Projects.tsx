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
          className="border-t border-line last:border-b"
        >
          <div className="py-7">
            <div className="h-9 w-1/2 max-w-sm rounded bg-card" />
            <div className="mt-3 h-4 w-2/3 max-w-md rounded bg-card" />
          </div>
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
      className="border-t border-line"
    >
      <div className="container-x py-16 sm:py-24">
        <h2
          id="projects-heading"
          className="font-serif text-4xl leading-tight text-ink sm:text-5xl"
        >
          Projects
        </h2>

        <ul className="mt-10" aria-busy={isLoading || undefined}>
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
