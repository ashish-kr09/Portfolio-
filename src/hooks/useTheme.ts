import { useCallback, useEffect, useState } from "react";

export type Theme = "light" | "dark";

const STORAGE_KEY = "ashish-theme";

function initialTheme(): Theme {
  if (typeof document !== "undefined") {
    const attr = document.documentElement.dataset.theme;
    if (attr === "dark" || attr === "light") return attr;
  }
  return "light";
}

/**
 * Manual theme toggle. The initial value is applied before first paint by
 * the inline script in index.html; this hook keeps React state in sync,
 * persists changes, and follows OS changes until the user picks manually.
 */
export function useTheme() {
  const [theme, setTheme] = useState<Theme>(initialTheme);

  // Apply only. Persisting happens in toggleTheme(), so a system-derived
  // initial theme is not mistaken for a manual choice on the next visit.
  useEffect(() => {
    document.documentElement.dataset.theme = theme;
  }, [theme]);

  // Follow the OS theme only while no manual choice is stored.
  useEffect(() => {
    const media = window.matchMedia("(prefers-color-scheme: dark)");
    const onChange = (e: MediaQueryListEvent) => {
      try {
        if (!localStorage.getItem(STORAGE_KEY)) {
          setTheme(e.matches ? "dark" : "light");
        }
      } catch {
        setTheme(e.matches ? "dark" : "light");
      }
    };
    media.addEventListener("change", onChange);
    return () => media.removeEventListener("change", onChange);
  }, []);

  const toggleTheme = useCallback(() => {
    setTheme((t) => {
      const next: Theme = t === "dark" ? "light" : "dark";
      try {
        localStorage.setItem(STORAGE_KEY, next);
      } catch {
        /* ignore — theme still applies for this visit */
      }
      return next;
    });
  }, []);

  return { theme, toggleTheme };
}
