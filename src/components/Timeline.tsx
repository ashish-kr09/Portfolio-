import type { TimelineItem } from "../data/profile";

interface TimelineProps {
  id: string;
  title: string;
  items: TimelineItem[];
}

export function Timeline({ id, title, items }: TimelineProps) {
  return (
    <section aria-labelledby={`${id}-heading`} className="min-w-0">
      <h2
        id={`${id}-heading`}
        className="font-serif text-4xl font-extrabold leading-[1.1] tracking-[-0.03em] text-ink sm:text-5xl"
      >
        {title}
      </h2>

      <div className="mt-10 space-y-12 border-l border-line pl-7">
        {items.map((item) => (
          <article key={item.heading} className="relative">
            {/* Dot on the timeline rule */}
            <span
              aria-hidden="true"
              className="absolute -left-7 top-2 h-2.5 w-2.5 -translate-x-1/2 rounded-full bg-accent ring-4 ring-[var(--bg)]"
            />
            <h3 className="font-serif text-2xl font-extrabold leading-[1.15] tracking-[-0.03em] text-ink">
              {item.heading}
            </h3>
            {(item.subheading || item.period) && (
              <p className="mt-2 text-[13px] font-semibold leading-relaxed tracking-[0.04em] text-muted">
                {item.subheading}
                {item.subheading && item.period ? " · " : ""}
                {item.period}
              </p>
            )}
            {item.points.length > 0 && (
              <ul className="mt-4 space-y-2">
                {item.points.map((point) => (
                  <li key={point} className="flex gap-3 leading-relaxed text-muted">
                    <span aria-hidden="true" className="shrink-0 text-accent">
                      —
                    </span>
                    <span>{point}</span>
                  </li>
                ))}
              </ul>
            )}
          </article>
        ))}
      </div>
    </section>
  );
}
