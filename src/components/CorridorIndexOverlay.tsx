import { useEffect, useMemo, useState } from "react";
import type { CorridorFilter, CorridorPiece } from "../corridor/types";

interface CorridorIndexOverlayProps {
  pieces: CorridorPiece[];
  isOpen: boolean;
  onClose: () => void;
  onOpenPiece: (piece: CorridorPiece) => void;
  onVisit: (index: number) => void;
}

type FilterValue = "ALL" | CorridorFilter;

export function CorridorIndexOverlay({
  pieces,
  isOpen,
  onClose,
  onOpenPiece,
  onVisit,
}: CorridorIndexOverlayProps) {
  const [filter, setFilter] = useState<FilterValue>("ALL");

  const filters = useMemo<FilterValue[]>(
    () => ["ALL", ...Array.from(new Set(pieces.map((p) => p.filter)))],
    [pieces],
  );

  // If the synced list ever drops a filter, fall back to showing everything.
  useEffect(() => {
    if (!filters.includes(filter)) setFilter("ALL");
  }, [filters, filter]);

  const filtered = filter === "ALL" ? pieces : pieces.filter((p) => p.filter === filter);
  const totalStr = String(pieces.length).padStart(2, "0");

  return (
    <div
      id="index-overlay"
      className={`overlay${isOpen ? " is-open" : ""}`}
      role="dialog"
      aria-modal="true"
      aria-labelledby="index-heading"
    >
      <div className="overlay-backdrop" onClick={onClose} />
      <div className="overlay-sheet index-sheet">
        <div className="sheet-header">
          <div>
            <p className="sheet-eyebrow">ARCHIVE · PROJECTS, EXPERIENCE &amp; SKILLS</p>
            <h2 id="index-heading" className="sheet-title">
              Selected Works <sup className="sheet-sup">{totalStr}</sup>
            </h2>
          </div>
          <button type="button" className="pill pill-close" onClick={onClose} aria-label="Close index">
            <span>Close</span>
            <kbd className="kbd">ESC</kbd>
          </button>
        </div>

        <div className="index-filters" role="tablist" aria-label="Filter by section">
          {filters.map((cat) => (
            <button
              key={cat}
              type="button"
              role="tab"
              aria-selected={filter === cat}
              className={`pill filter-pill${filter === cat ? " is-active" : ""}`}
              onClick={() => setFilter(cat)}
            >
              {cat}
            </button>
          ))}
        </div>

        <div className="index-list">
          {filtered.map((piece) => {
            const realIdx = pieces.findIndex((item) => item.id === piece.id);
            return (
              <div key={piece.id} className="index-row">
                <button
                  type="button"
                  className="index-row-main"
                  onClick={() => onOpenPiece(piece)}
                  aria-label={`Open ${piece.title}`}
                >
                  <span className="index-row-num">{piece.index}</span>
                  <span className="index-thumb" style={{ background: piece.thumbCss }} aria-hidden="true" />
                  <span className="index-row-title">{piece.title}</span>
                  <span className="index-row-meta">
                    <span
                      className="meta-dot"
                      style={{ backgroundColor: piece.accent, color: piece.accent }}
                      aria-hidden="true"
                    />
                    {piece.category}
                  </span>
                  <span className="index-row-year">{piece.year}</span>
                </button>
                <div className="index-row-actions">
                  <button
                    type="button"
                    className="pill pill-sm"
                    onClick={() => onVisit(realIdx)}
                    aria-label={`Walk to ${piece.title}`}
                  >
                    Visit
                  </button>
                </div>
              </div>
            );
          })}
        </div>

        <div className="sheet-footer">
          <span>CLICK ANY ROW TO INSPECT · VISIT TO WALK THERE</span>
          <span>KOLKATA, IN — 22.5726° N, 88.3639° E</span>
        </div>
      </div>
    </div>
  );
}
