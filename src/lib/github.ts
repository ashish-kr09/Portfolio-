import { useEffect, useState } from "react";
import type { Project } from "../data/projects";
import { projects as staticProjects } from "../data/projects";
import { profile } from "../data/profile";

const CACHE_KEY = "ashish-kumar:github-repos:v1";
const API_URL =
  `https://api.github.com/users/${profile.githubUsername}/repos` +
  `?per_page=100&sort=updated`;

/** Lower-cased repo slug from a github.com URL, e.g. "first-one". */
function repoSlug(url: string): string {
  return (url.replace(/\/+$/, "").split("/").pop() ?? "").toLowerCase();
}

/** The three hand-written projects — repos matching these are never duplicated. */
const knownSlugs = new Set(staticProjects.map((p) => repoSlug(p.repoUrl)));

/** "FIRST-ONE" -> "First One", "Agency-Marketing-website" -> "Agency Marketing Website". */
export function prettifyName(raw: string): string {
  return raw
    .replace(/[-_]+/g, " ")
    .trim()
    .replace(/\b\w/g, (c) => c.toUpperCase());
}

interface GithubRepo {
  name: string;
  description: string | null;
  html_url: string;
  language: string | null;
  stargazers_count: number;
  fork: boolean;
}

function readCache(): Project[] | null {
  try {
    const raw = sessionStorage.getItem(CACHE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Project[];
    return Array.isArray(parsed) ? parsed : null;
  } catch {
    return null;
  }
}

function writeCache(projects: Project[]): void {
  try {
    sessionStorage.setItem(CACHE_KEY, JSON.stringify(projects));
  } catch {
    /* storage unavailable (private mode etc.) — sync still works, just uncached */
  }
}

/**
 * Fetches public repos (forks skipped) that are not already in the static
 * list, prettifies them into Project rows, and caches the result in
 * sessionStorage. Any failure falls back silently to the static list.
 */
export function useGithubProjects(): { synced: Project[]; isLoading: boolean } {
  const [synced, setSynced] = useState<Project[]>(() => readCache() ?? []);
  const [isLoading, setIsLoading] = useState<boolean>(() => readCache() === null);

  useEffect(() => {
    if (readCache() !== null) return; // already cached for this session

    const controller = new AbortController();

    const headers: Record<string, string> = {
      Accept: "application/vnd.github+json",
    };
    const token = import.meta.env.VITE_GITHUB_TOKEN;
    if (token) headers.Authorization = `Bearer ${token}`;

    fetch(API_URL, { headers, signal: controller.signal })
      .then((res) => {
        if (!res.ok) throw new Error(`GitHub API ${res.status}`);
        return res.json() as Promise<GithubRepo[]>;
      })
      .then((repos) => {
        if (controller.signal.aborted) return;
        const extra: Project[] = repos
          .filter((repo) => !repo.fork && !knownSlugs.has(repo.name.toLowerCase()))
          .map((repo) => ({
            id: `github-${repo.name.toLowerCase()}`,
            name: prettifyName(repo.name),
            stackLine: [
              repo.language || "Code",
              `${repo.stargazers_count} ${repo.stargazers_count === 1 ? "star" : "stars"}`,
            ].join(" · "),
            summary: repo.description ?? undefined,
            repoUrl: repo.html_url,
            isSynced: true,
            language: repo.language,
            stars: repo.stargazers_count,
          }));
        setSynced(extra);
        writeCache(extra);
      })
      .catch(() => {
        /* Silent fallback: the static list still renders. */
      })
      .finally(() => {
        if (!controller.signal.aborted) setIsLoading(false);
      });

    return () => controller.abort();
  }, []);

  return { synced, isLoading };
}
