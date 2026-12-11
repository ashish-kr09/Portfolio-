import type { Project } from "../data/projects";
import { ArrowUpRightIcon } from "./icons";

interface ProjectRowProps {
  project: Project;
  isOpen: boolean;
  onToggle: (id: string) => void;
}

export function ProjectRow({ project, isOpen, onToggle }: ProjectRowProps) {
  const buttonId = `project-button-${project.id}`;
  const panelId = `project-panel-${project.id}`;

  return (
    <li className="project-card px-6 sm:px-8">
      <h3>
        <button
          type="button"
          id={buttonId}
          aria-expanded={isOpen}
          aria-controls={panelId}
          onClick={() => onToggle(project.id)}
          className="group flex w-full items-center justify-between gap-6 py-6 text-left sm:py-7"
        >
          <span className="min-w-0">
            <span
              className={`block font-serif text-[clamp(1.6rem,3vw,2.25rem)] font-bold leading-[1.12] tracking-[-0.02em] text-navy-ink transition-all duration-300 motion-safe:group-hover:translate-x-2 group-hover:text-navy-accent group-focus-visible:translate-x-2 group-focus-visible:text-navy-accent ${
                isOpen ? "text-navy-accent" : ""
              }`}
            >
              {project.name}
            </span>
            <span className="mt-1.5 block max-w-[65ch] text-sm leading-relaxed text-navy-muted sm:text-base">
              {project.stackLine}
            </span>
          </span>

          {/* "+" rotates to "x" when open */}
          <span
            aria-hidden="true"
            className={`shrink-0 font-serif text-3xl leading-none text-navy-muted transition-all duration-300 group-hover:text-navy-accent ${
              isOpen ? "rotate-45 text-navy-accent" : ""
            }`}
          >
            +
          </span>
        </button>
      </h3>

      <div
        id={panelId}
        data-open={isOpen}
        role="region"
        aria-labelledby={buttonId}
        className="project-panel"
      >
        <div className="project-panel-inner">
          <div className="max-w-[65ch] pb-8 pl-0">
            {project.summary && (
              <p className="leading-relaxed text-navy-ink">{project.summary}</p>
            )}

            {project.bullets && project.bullets.length > 0 && (
              <ul className="mt-4 space-y-2">
                {project.bullets.map((bullet) => (
                  <li
                    key={bullet}
                    className="flex gap-3 leading-relaxed text-navy-muted"
                  >
                    <span aria-hidden="true" className="shrink-0 text-navy-accent">
                      —
                    </span>
                    <span>{bullet}</span>
                  </li>
                ))}
              </ul>
            )}

            {project.isSynced && (
              <p className="mt-4 text-sm text-navy-muted">
                {project.language ?? "Code"}
                {typeof project.stars === "number" && (
                  <>
                    {" · "}
                    {project.stars} {project.stars === 1 ? "star" : "stars"}
                  </>
                )}
              </p>
            )}

            <p className="mt-6">
              <a
                href={project.repoUrl}
                target="_blank"
                rel="noreferrer"
                tabIndex={isOpen ? undefined : -1}
                className="inline-flex items-center gap-1.5 font-semibold text-navy-accent underline-offset-4 transition-colors hover:underline"
              >
                View code
                <ArrowUpRightIcon />
              </a>
            </p>
          </div>
        </div>
      </div>
    </li>
  );
}
