import { profile } from "../data/profile";
import { ArrowUpRightIcon, GithubIcon, MailIcon } from "./icons";

const buttonBase =
  "inline-flex items-center gap-2 rounded-full px-6 py-3 text-sm font-bold tracking-[-0.01em] shadow-sm transition-all duration-200 motion-safe:hover:-translate-y-0.5";
const buttonPrimary = `${buttonBase} bg-accent text-on-accent hover:opacity-90 hover:shadow-md`;
const buttonSecondary = `${buttonBase} border border-ink/20 bg-white/10 text-ink backdrop-blur-sm hover:border-accent hover:text-accent`;

export function Contact() {
  return (
    <section
      id="contact"
      aria-labelledby="contact-heading"
      className="border-t border-line"
    >
      <div className="container-x reveal py-16 sm:py-24">
        <div className="contact-card fluted rounded-[2.5rem] px-6 py-12 sm:px-12 sm:py-16">
          <h2
            id="contact-heading"
            className="font-serif text-[clamp(2.75rem,7vw,4.5rem)] font-extrabold leading-[1.05] tracking-[-0.035em] text-ink"
          >
            {"Let's build "}
            <span className="text-accent">something.</span>
          </h2>
          <p className="mt-5 max-w-[55ch] text-lg leading-relaxed text-muted">
            {profile.availability}
          </p>

          <div className="mt-9 flex flex-wrap items-center gap-3">
            <a href={`mailto:${profile.email}`} className={buttonPrimary}>
              <MailIcon className="h-4 w-4" />
              Email me
            </a>
            <a
              href={profile.githubUrl}
              target="_blank"
              rel="noreferrer"
              className={buttonSecondary}
            >
              <GithubIcon className="h-4 w-4" />
              GitHub profile
            </a>
            {profile.linkedinUrl && (
              <a
                href={profile.linkedinUrl}
                target="_blank"
                rel="noreferrer"
                className={buttonSecondary}
              >
                LinkedIn
                <ArrowUpRightIcon />
              </a>
            )}
            {profile.resumeUrl && (
              <a
                href={profile.resumeUrl}
                target="_blank"
                rel="noreferrer"
                className={buttonSecondary}
              >
                Resume
                <ArrowUpRightIcon />
              </a>
            )}
          </div>

          <p className="mt-9 text-sm text-muted">
            <a
              href={`mailto:${profile.email}`}
              className="font-medium text-ink underline-offset-4 transition-colors hover:text-accent hover:underline"
            >
              {profile.email}
            </a>
            {" · "}
            {profile.location}
          </p>
        </div>
      </div>
    </section>
  );
}
