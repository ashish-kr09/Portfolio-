import { useCallback, useEffect, useRef, useState } from "react";
import { profile } from "../data/profile";
import type { Theme } from "../hooks/useTheme";
import { CloseIcon, MenuIcon, MoonIcon, SunIcon } from "./icons";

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
  const [menuOpen, setMenuOpen] = useState(false);
  const headerRef = useRef<HTMLElement | null>(null);
  const menuButtonRef = useRef<HTMLButtonElement | null>(null);
  const navRef = useRef<HTMLElement | null>(null);

  const closeMenu = useCallback(() => setMenuOpen(false), []);

  // While the mobile drawer is open: lock body scroll, close on Escape,
  // close if the viewport grows back to desktop width, and move focus
  // into the drawer.
  useEffect(() => {
    if (!menuOpen) return;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setMenuOpen(false);
        menuButtonRef.current?.focus({ preventScroll: true });
      }
    };
    const desktopQuery = window.matchMedia("(min-width: 1081px)");
    const onDesktop = (event: MediaQueryListEvent) => {
      if (event.matches) setMenuOpen(false);
    };

    document.addEventListener("keydown", onKeyDown);
    desktopQuery.addEventListener("change", onDesktop);
    navRef.current?.querySelector<HTMLElement>("a")?.focus({ preventScroll: true });

    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener("keydown", onKeyDown);
      desktopQuery.removeEventListener("change", onDesktop);
    };
  }, [menuOpen]);

  // Keep Tab cycling inside the header while the drawer is open, so
  // keyboard focus cannot slip behind the overlay onto the page.
  const handleKeyDown = (event: React.KeyboardEvent) => {
    if (!menuOpen || event.key !== "Tab" || !headerRef.current) return;
    const items = Array.from(
      headerRef.current.querySelectorAll<HTMLElement>("a[href], button:not([disabled])"),
    ).filter((item) => item.offsetParent !== null);
    if (items.length === 0) return;
    const first = items[0];
    const last = items[items.length - 1];
    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first.focus();
    }
  };

  return (
    <header
      ref={headerRef}
      data-menu-open={menuOpen}
      onKeyDown={handleKeyDown}
      className="site-header"
    >
      <div aria-hidden="true" className="header-overlay" onClick={closeMenu} />

      <div className="header-grid">
        <div className="header-zone header-zone--left">
          <a
            href="#top"
            className="brand-pill glass-pill font-serif text-xl font-extrabold leading-none tracking-[-0.03em] text-ink transition-colors hover:text-accent"
          >
            {profile.name}
          </a>
        </div>

        <nav ref={navRef} id="primary-nav" aria-label="Primary" className="header-nav glass-pill">
          <ul>
            {links.map((link) => (
              <li key={link.href}>
                <a href={link.href} onClick={closeMenu}>
                  {link.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>

        <div className="header-zone header-zone--right">
          <button
            type="button"
            onClick={onToggleTheme}
            aria-label={isDark ? "Switch to light theme" : "Switch to dark theme"}
            aria-pressed={isDark}
            className="glass-pill inline-flex items-center gap-2 rounded-full px-4 py-2.5 text-sm font-bold tracking-[-0.01em] text-ink transition-all duration-200 hover:-translate-y-0.5 hover:text-accent"
          >
            {isDark ? <SunIcon /> : <MoonIcon />}
            <span className="hidden sm:inline">{isDark ? "Light" : "Dark"}</span>
          </button>

          <button
            ref={menuButtonRef}
            type="button"
            onClick={() => setMenuOpen((open) => !open)}
            aria-label={menuOpen ? "Close menu" : "Open menu"}
            aria-expanded={menuOpen}
            aria-controls="primary-nav"
            className="menu-btn glass-pill"
          >
            {menuOpen ? <CloseIcon /> : <MenuIcon />}
          </button>
        </div>
      </div>
    </header>
  );
}
