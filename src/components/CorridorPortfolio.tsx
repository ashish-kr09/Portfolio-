import {
  Fragment,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type MouseEvent,
} from "react";
import { CorridorEngine } from "../corridor/engine";
import type { CorridorPiece } from "../corridor/types";
import { buildCorridorPieces } from "../data/corridor";
import { profile } from "../data/profile";
import { useGithubProjects } from "../lib/github";
import { usePresence } from "../hooks/usePresence";
import { useTheme } from "../hooks/useTheme";
import { CorridorContactOverlay } from "./CorridorContactOverlay";
import { CorridorDetailOverlay } from "./CorridorDetailOverlay";
import { CorridorIndexOverlay } from "./CorridorIndexOverlay";

type OverlayState =
  | { type: "index" }
  | { type: "detail"; pieceId: string }
  | { type: "contact" }
  | null;

export function CorridorPortfolio() {
  const { theme, toggleTheme } = useTheme();
  const isLight = theme === "light";
  const { synced } = useGithubProjects();

  // Six curated pieces + any extra public repos from GitHub.
  const pieces = useMemo(() => buildCorridorPieces(synced), [synced]);
  const piecesRef = useRef(pieces);
  piecesRef.current = pieces;

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const engineRef = useRef<CorridorEngine | null>(null);
  const hoverCursorRef = useRef<HTMLDivElement | null>(null);
  const hoverLabelRef = useRef<HTMLSpanElement | null>(null);
  const hoverDotRef = useRef<HTMLSpanElement | null>(null);
  const rulerTrackRef = useRef<HTMLDivElement | null>(null);

  const [supported, setSupported] = useState(true);
  const [activeIndex, setActiveIndex] = useState(0);
  const [overlay, setOverlay] = useState<OverlayState>(null);

  const isLightRef = useRef(isLight);
  isLightRef.current = isLight;
  const overlayRef = useRef<OverlayState>(null);
  overlayRef.current = overlay;

  const totalStr = String(pieces.length).padStart(2, "0");
  const activePiece = pieces[activeIndex] ?? pieces[0];

  const openPiece = useCallback((piece: CorridorPiece) => {
    if (piece.kind === "contact") setOverlay({ type: "contact" });
    else setOverlay({ type: "detail", pieceId: piece.id });
  }, []);

  const closeOverlay = useCallback(() => setOverlay(null), []);

  const handleHover = useCallback(
    (piece: CorridorPiece | null, cx: number, cy: number) => {
      const cursor = hoverCursorRef.current;
      if (!cursor) return;
      const canvas = canvasRef.current;

      if (piece && !overlayRef.current) {
        if (hoverLabelRef.current) {
          hoverLabelRef.current.textContent = `OPEN · ${piece.title.toUpperCase()}`;
        }
        if (hoverDotRef.current) hoverDotRef.current.style.backgroundColor = piece.accent;
        cursor.style.left = `${cx}px`;
        cursor.style.top = `${cy}px`;
        cursor.classList.add("visible");
        canvas?.classList.add("is-hovering-panel");
      } else {
        cursor.classList.remove("visible");
        canvas?.classList.remove("is-hovering-panel");
      }
    },
    [],
  );

  // ---- Create / destroy the WebGL corridor engine ----
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const engine = new CorridorEngine(canvas, piecesRef.current, {
      onActiveChange: (idx) => setActiveIndex(idx),
      onOpenProject: openPiece,
      onHoverChange: handleHover,
    });
    engineRef.current = engine;
    engine.setTheme(isLightRef.current);
    engine.setPaused(overlayRef.current !== null);
    setSupported(engine.supported);

    return () => {
      engine.destroy();
      engineRef.current = null;
    };
  }, [openPiece, handleHover]);

  // Keep the engine in sync when GitHub repos arrive.
  useEffect(() => {
    engineRef.current?.setPieces(pieces);
    setActiveIndex((i) => (i < pieces.length ? i : 0));
  }, [pieces]);

  // Crossfade the WebGL background with the theme.
  useEffect(() => {
    engineRef.current?.setTheme(isLight);
  }, [isLight]);

  // Pause corridor input while an overlay is open.
  useEffect(() => {
    engineRef.current?.setPaused(overlay !== null);
    if (overlay !== null) {
      hoverCursorRef.current?.classList.remove("visible");
      canvasRef.current?.classList.remove("is-hovering-panel");
    }
  }, [overlay]);

  // The corridor is a full-viewport experience — lock page scroll while mounted.
  useEffect(() => {
    const prevHtml = document.documentElement.style.overflow;
    const prevBody = document.body.style.overflow;
    document.documentElement.style.overflow = "hidden";
    document.body.style.overflow = "hidden";
    return () => {
      document.documentElement.style.overflow = prevHtml;
      document.body.style.overflow = prevBody;
    };
  }, []);

  // Keep the active ruler tick visible when the synced list grows long.
  useEffect(() => {
    const active = rulerTrackRef.current?.querySelector<HTMLElement>(
      ".ruler-tick.is-major.is-active",
    );
    active?.scrollIntoView({ block: "nearest" });
  }, [activeIndex, pieces.length]);

  // ---- Keyboard shortcuts ----
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const tag = (document.activeElement?.tagName ?? "").toUpperCase();
      const typing = tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT";

      if (e.key === "Escape" && overlay !== null) {
        e.preventDefault();
        setOverlay(null);
        return;
      }
      if (typing) return;

      if (e.key === "t" || e.key === "T") {
        toggleTheme();
        return;
      }
      if (e.key === "i" || e.key === "I") {
        setOverlay((cur) => (cur?.type === "index" ? null : { type: "index" }));
        return;
      }
      if (e.key === "c" || e.key === "C") {
        setOverlay((cur) => (cur?.type === "contact" ? null : { type: "contact" }));
        return;
      }

      if (overlay === null) {
        if (e.key === "ArrowDown" || e.key === "PageDown") {
          e.preventDefault();
          engineRef.current?.walkBy(3.6);
        } else if (e.key === "ArrowUp" || e.key === "PageUp") {
          e.preventDefault();
          engineRef.current?.walkBy(-3.6);
        } else if (e.key === "Enter" && tag !== "BUTTON" && tag !== "A") {
          const piece = pieces[activeIndex];
          if (piece) {
            e.preventDefault();
            openPiece(piece);
          }
        }
      } else if (overlay.type === "detail") {
        if (e.key === "ArrowLeft" || e.key === "ArrowRight") {
          const idx = pieces.findIndex((p) => p.id === overlay.pieceId);
          if (idx < 0) return;
          const delta = e.key === "ArrowLeft" ? -1 : 1;
          const target = pieces[(idx + delta + pieces.length) % pieces.length];
          if (target) {
            e.preventDefault();
            setOverlay({ type: "detail", pieceId: target.id });
          }
        }
      }
    };

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [overlay, pieces, activeIndex, openPiece, toggleTheme]);

  // ---- Handlers ----
  const jumpToPiece = (index: number) => {
    setOverlay(null);
    engineRef.current?.jumpToProject(index);
  };

  const handleBrand = (e: MouseEvent<HTMLAnchorElement>) => {
    e.preventDefault();
    jumpToPiece(0);
  };

  const handleVisit = (index: number) => jumpToPiece(index);

  const handleNavigate = (pieceId: string) => {
    setOverlay({ type: "detail", pieceId });
  };

  const toggleIndex = () =>
    setOverlay((cur) => (cur?.type === "index" ? null : { type: "index" }));

  const toggleContact = () =>
    setOverlay((cur) => (cur?.type === "contact" ? null : { type: "contact" }));

  // Keep overlays mounted for their fade-out, then unmount.
  const { present: shownOverlay, open: overlayOpen } = usePresence(overlay);
  const detailPiece =
    shownOverlay?.type === "detail"
      ? pieces.find((p) => p.id === shownOverlay.pieceId)
      : undefined;

  const isDark = theme === "dark";

  return (
    <div id="top" className="corridor-app">
      {/* Full-bleed WebGL 3D Corridor Canvas */}
      <canvas
        id="corridor-canvas"
        ref={canvasRef}
        aria-label="Interactive 3D wireframe corridor portfolio"
      />

      {/* Subtle atmospheric vignette */}
      <div className="vignette" aria-hidden="true" />

      {/* Custom hover cursor badge */}
      <div ref={hoverCursorRef} className="hover-cursor" aria-hidden="true">
        <span ref={hoverDotRef} className="hover-dot" />
        <span ref={hoverLabelRef} className="hover-label">
          OPEN PIECE
        </span>
      </div>

      {/* Fixed 2D HUD */}
      <header className="hud-top">
        <a
          href="#top"
          className="brand"
          id="brand-home"
          aria-label={`${profile.name} — return to start`}
          onClick={handleBrand}
        >
          <span className="brand-name">{profile.name.toUpperCase()}</span>
          <span className="brand-sub">FULL STACK DEVELOPER · KOLKATA, IN</span>
        </a>

        <nav className="hud-nav" aria-label="Primary controls">
          <button
            type="button"
            id="theme-toggle"
            className="pill pill-icon"
            aria-label={isDark ? "Switch to light theme" : "Switch to dark theme"}
            title="Toggle theme (T)"
            onClick={toggleTheme}
          >
            <svg
              className="icon-moon"
              width="15"
              height="15"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.6"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" />
            </svg>
            <svg
              className="icon-sun"
              width="15"
              height="15"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.6"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <circle cx="12" cy="12" r="4" />
              <path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41" />
            </svg>
          </button>

          <button
            type="button"
            id="index-toggle"
            className="pill"
            aria-expanded={overlay?.type === "index"}
            aria-controls="index-overlay"
            onClick={toggleIndex}
          >
            <span>Index</span>
            <sup className="pill-count">{totalStr}</sup>
          </button>

          <button
            type="button"
            id="contact-toggle"
            className="pill"
            aria-expanded={overlay?.type === "contact"}
            aria-controls="contact-overlay"
            onClick={toggleContact}
          >
            <span>Contact</span>
          </button>
        </nav>
      </header>

      {/* Right-edge vertical scroll ruler */}
      <aside className="depth-ruler" id="depth-ruler" aria-label="Piece depth navigation">
        <div className="ruler-track" ref={rulerTrackRef}>
          {pieces.map((piece, idx) => (
            <Fragment key={piece.id}>
              <button
                type="button"
                className={`ruler-tick is-major${idx === activeIndex ? " is-active" : ""}`}
                aria-label={`Jump to ${piece.title}`}
                aria-current={idx === activeIndex ? "true" : undefined}
                onClick={() => jumpToPiece(idx)}
              >
                <span className="ruler-label">{piece.title.toUpperCase()}</span>
                <span className="ruler-line" />
              </button>
              {idx < pieces.length - 1 &&
                [0, 1].map((m) => (
                  <div key={m} className="ruler-tick is-minor" aria-hidden="true">
                    <span className="ruler-line" />
                  </div>
                ))}
            </Fragment>
          ))}
        </div>
      </aside>

      {/* Bottom-left active piece caption */}
      <section className="hud-bottom" aria-live="polite">
        <button
          type="button"
          className="active-project"
          title="Open active piece (Enter)"
          onClick={() => openPiece(activePiece)}
        >
          <div key={activePiece.id} className="caption-anim">
            <div className="project-counter">
              {activePiece.index} / {totalStr}
            </div>
            <h1 className="project-title">{activePiece.title}</h1>
            <div className="project-meta">
              <span
                className="meta-dot"
                style={{ backgroundColor: activePiece.accent, color: activePiece.accent }}
                aria-hidden="true"
              />
              <span>
                {activePiece.category} · {activePiece.client} · {activePiece.year}
              </span>
            </div>
          </div>
        </button>

        <div className="hud-hints" aria-hidden="true">
          <span>SCROLL TO WALK THE CORRIDOR</span>
          <span className="hint-sep">·</span>
          <span>CLICK A PIECE TO OPEN IT</span>
        </div>
      </section>

      {/* Fallback message if WebGL is unavailable */}
      {!supported && (
        <div id="webgl-fallback" className="webgl-fallback" role="alert">
          <p>
            WebGL is required to render the 3D corridor. Please use a modern browser with hardware
            acceleration enabled — or{" "}
            <a href={`mailto:${profile.email}`} className="detail-link">
              email me directly
            </a>
            .
          </p>
        </div>
      )}

      {/* Overlays */}
      {shownOverlay?.type === "index" && (
        <CorridorIndexOverlay
          pieces={pieces}
          isOpen={overlayOpen}
          onClose={closeOverlay}
          onOpenPiece={openPiece}
          onVisit={handleVisit}
        />
      )}

      {shownOverlay?.type === "detail" && detailPiece && (
        <CorridorDetailOverlay
          piece={detailPiece}
          pieces={pieces}
          isOpen={overlayOpen}
          onClose={closeOverlay}
          onNavigate={handleNavigate}
        />
      )}

      {shownOverlay?.type === "contact" && (
        <CorridorContactOverlay isOpen={overlayOpen} onClose={closeOverlay} />
      )}
    </div>
  );
}
