import { profile } from "../data/profile";
import { ArrowUpIcon } from "./icons";

export function Footer() {
  return (
    <footer className="border-t border-line">
      <div className="container-x flex flex-wrap items-center justify-between gap-x-8 gap-y-3 py-8">
        <p className="text-sm text-muted">
          <span className="font-serif text-lg italic text-ink">{profile.name}</span>
          {" — "}
          {profile.location}
        </p>
        <a
          href="#top"
          className="inline-flex items-center gap-2 text-sm font-medium text-muted underline-offset-4 transition-colors hover:text-accent hover:underline"
        >
          Back to top
          <ArrowUpIcon />
        </a>
      </div>
    </footer>
  );
}
