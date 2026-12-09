import { profile } from "../data/profile";
import type { Theme } from "../hooks/useTheme";
import { MoonIcon, SunIcon } from "./icons";

const links = [
  { label: "Projects", href: "#projects" },
  { label: "Experience", href: "#experience" },
  { label: "Skills", href: "#skills" },
  { label: "Contact", href: "#contact" },
];

interface HeaderProps {
  theme: Theme;
  onToggleTheme: () => void;
}

export function Header({ theme, onToggleTheme }: HeaderProps) {
  const isDark = theme === "dark";
  return (
    <header className="sticky top-0 z-40 border-b border-line bg-bg/90 backdrop-blur-sm">
      <div className="container-x flex flex-wrap items-center justify-between gap-x-6 gap-y-2 py-4">
        <a
          href="#top"
          className="font-serif text-2xl italic leading-none text-ink transition-colors hover:text-accent"
        >
          {profile.name}
        </a>

        <div className="flex items-center gap-5 sm:gap-7">
          <nav aria-label="Primary">
            <ul className="flex flex-wrap items-center gap-x-4 gap-y-1 sm:gap-x-6">
              {links.map((link) => (
                <li key={link.href}>
                  <a
                    href={link.href}
                    className="text-sm font-medium text-muted underline-offset-4 transition-colors hover:text-ink hover:underline hover:decoration-accent"
                  >
                    {link.label}
                  </a>
                </li>
              ))}
            </ul>
          </nav>

          <button
            type="button"
            onClick={onToggleTheme}
            aria-label={isDark ? "Switch to light theme" : "Switch to dark theme"}
            aria-pressed={isDark}
            className="inline-flex items-center gap-2 rounded-full border border-line px-3 py-1.5 text-sm font-medium text-ink transition-colors hover:border-accent hover:text-accent"
          >
            {isDark ? <SunIcon /> : <MoonIcon />}
            <span className="hidden sm:inline">{isDark ? "Light" : "Dark"}</span>
          </button>
        </div>
      </div>
    </header>
  );
}
