import { useEffect } from "react";

const TILT_SELECTOR = ".project-card, .contact-card, .section-band, .hero-inner h1";
const MAX_TILT = 3; // degrees

/**
 * Pointer-driven 3D tilt for the elements styled with `--rx` / `--ry`
 * in index.css. Only runs for fine pointers and when the user hasn't
 * asked for reduced motion.
 */
export function useTilt() {
  useEffect(() => {
    const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)");
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (!finePointer.matches || reducedMotion.matches) return;

    let active: HTMLElement | null = null;
    let frame = 0;
    let pending: { el: HTMLElement; x: number; y: number } | null = null;

    const clear = (el: HTMLElement | null) => {
      if (!el) return;
      el.style.removeProperty("--rx");
      el.style.removeProperty("--ry");
    };

    const apply = () => {
      frame = 0;
      if (!pending) return;
      const { el, x, y } = pending;
      const rect = el.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      const px = (x - rect.left) / rect.width - 0.5;
      const py = (y - rect.top) / rect.height - 0.5;
      el.style.setProperty("--rx", `${(-py * MAX_TILT * 2).toFixed(2)}deg`);
      el.style.setProperty("--ry", `${(px * MAX_TILT * 2).toFixed(2)}deg`);
    };

    const onPointerMove = (event: PointerEvent) => {
      if (event.pointerType === "touch") return;
      const target = (event.target as Element | null)?.closest<HTMLElement>(TILT_SELECTOR) ?? null;
      if (active && active !== target) clear(active);
      active = target;
      if (!target) return;
      pending = { el: target, x: event.clientX, y: event.clientY };
      if (!frame) frame = requestAnimationFrame(apply);
    };

    const onPointerLeave = () => {
      clear(active);
      active = null;
      pending = null;
    };

    document.addEventListener("pointermove", onPointerMove);
    document.documentElement.addEventListener("pointerleave", onPointerLeave);

    return () => {
      document.removeEventListener("pointermove", onPointerMove);
      document.documentElement.removeEventListener("pointerleave", onPointerLeave);
      if (frame) cancelAnimationFrame(frame);
      clear(active);
    };
  }, []);
}
