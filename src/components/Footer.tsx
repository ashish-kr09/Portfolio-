import { profile } from "../data/profile";
import { ArrowUpIcon } from "./icons";

export function Footer() {
  return (
    <footer className="footer-band">
      <div className="container-x flex flex-wrap items-center justify-between gap-x-8 gap-y-3 py-8">
        <p className="text-sm text-band-muted">
          <span className="font-serif text-lg font-extrabold tracking-[-0.03em] text-band-ink">{profile.name}</span>
          {" — "}
          {profile.location}
        </p>
        <a
          href="#top"
          className="inline-flex items-center gap-2 text-sm font-medium text-band-muted underline-offset-4 transition-colors hover:text-band-accent hover:underline"
        >
          Back to top
          <ArrowUpIcon />
        </a>
      </div>
    </footer>
  );
}
