import { useEffect, useState } from "react";

/**
 * Keeps an overlay mounted while it animates out.
 * `present` is the last non-null value, `open` drives the `is-open` class.
 */
export function usePresence<T>(value: T | null, duration = 280): { present: T | null; open: boolean } {
  const [present, setPresent] = useState<T | null>(value);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (value !== null) {
      setPresent(value);
      const raf = requestAnimationFrame(() => setOpen(true));
      return () => cancelAnimationFrame(raf);
    }
    setOpen(false);
    const timer = window.setTimeout(() => setPresent(null), duration);
    return () => window.clearTimeout(timer);
  }, [value, duration]);

  return { present, open };
}
