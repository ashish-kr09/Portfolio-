import { useEffect, useRef } from "react";
import { DetailArtworkRenderer } from "../corridor/engine";
import type { CorridorPiece } from "../corridor/types";

interface CorridorDetailOverlayProps {
  piece: CorridorPiece;
  pieces: CorridorPiece[];
  isOpen: boolean;
  onClose: () => void;
  onNavigate: (pieceId: string) => void;
}

export function CorridorDetailOverlay({
  piece,
  pieces,
  isOpen,
  onClose,
  onNavigate,
}: CorridorDetailOverlayProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  // Each open piece gets its own live shader canvas (re-created on prev/next).
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const renderer = new DetailArtworkRenderer(canvas);
    renderer.start(piece);
    return () => renderer.destroy();
  }, [piece]);

  const idx = Math.max(
    0,
    pieces.findIndex((p) => p.id === piece.id),
  );
  const total = pieces.length;
  const totalStr = String(total).padStart(2, "0");
  const prev = pieces[(idx - 1 + total) % total] ?? piece;
  const next = pieces[(idx + 1) % total] ?? piece;

  return (
    <div
      id="detail-overlay"
      className={`overlay${isOpen ? " is-open" : ""}`}
      role="dialog"
      aria-modal="true"
      aria-labelledby="detail-title"
    >
      <div className="overlay-backdrop" onClick={onClose} />
      <article className="overlay-sheet detail-sheet">
        <div className="sheet-header">
          <div className="detail-header-left">
            <span className="detail-index">
              {piece.index} / {totalStr}
            </span>
            <span
              className="meta-dot"
              style={{ backgroundColor: piece.accent, color: piece.accent }}
              aria-hidden="true"
            />
            <span className="detail-tag">
              {piece.category} · {piece.client}
            </span>
          </div>
          <button
            type="button"
            className="pill pill-close"
            onClick={onClose}
            aria-label="Close piece detail"
          >
            <span>Close</span>
            <kbd className="kbd">ESC</kbd>
          </button>
        </div>

        <div className="detail-hero">
          <canvas
            ref={canvasRef}
            className="detail-artwork"
            width={960}
            height={540}
            aria-label={`Animated artwork for ${piece.title}`}
          />
          <div className="detail-hero-caption">
            <span>{piece.format}</span>
            <span>{piece.year}</span>
          </div>
        </div>

        <div className="detail-body">
          <div className="detail-main">
            <h2 id="detail-title" className="detail-title">
              {piece.title}
            </h2>
            <p className="detail-summary">{piece.summary}</p>
            <p className="detail-description">{piece.description}</p>

            {piece.highlights && piece.highlights.length > 0 && (
              <ul className="detail-highlights">
                {piece.highlights.map((item, i) => (
                  <li key={`${i}-${item}`}>{item}</li>
                ))}
              </ul>
            )}

            {piece.repoUrl && (
              <p className="detail-link-row">
                <a href={piece.repoUrl} target="_blank" rel="noreferrer" className="detail-link">
                  View code on GitHub <span aria-hidden="true">↗</span>
                </a>
              </p>
            )}
          </div>

          <dl className="detail-specs">
            {piece.specs.map((spec) => (
              <div className="spec-item" key={spec.label}>
                <dt>{spec.label}</dt>
                <dd>{spec.value}</dd>
              </div>
            ))}
          </dl>
        </div>

        <div className="detail-nav">
          <button type="button" className="nav-btn" onClick={() => onNavigate(prev.id)}>
            <span className="nav-label">← Previous Piece</span>
            <span className="nav-name">{prev.title}</span>
          </button>
          <button
            type="button"
            className="nav-btn nav-btn-right"
            onClick={() => onNavigate(next.id)}
          >
            <span className="nav-label">Next Piece →</span>
            <span className="nav-name">{next.title}</span>
          </button>
        </div>
      </article>
    </div>
  );
}
