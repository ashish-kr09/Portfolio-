import { profile } from "../data/profile";
import { ArrowUpRightIcon, GithubIcon, MailIcon } from "./icons";

const buttonBase =
  "inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-sm font-semibold transition-all duration-200 motion-safe:hover:-translate-y-0.5";
const buttonPrimary = `${buttonBase} bg-accent text-on-accent hover:opacity-90`;
const buttonSecondary = `${buttonBase} border border-line bg-transparent text-ink hover:border-accent hover:text-accent`;

export function Contact() {
  return (
    <section
      id="contact"
      aria-labelledby="contact-heading"
      className="border-t border-line"
    >
      <div className="container-x py-16 sm:py-24">
        <div className="rounded-[2rem] border border-line bg-card px-6 py-12 sm:px-12 sm:py-16">
          <h2
            id="contact-heading"
            className="font-serif text-5xl leading-[1.05] text-ink sm:text-6xl"
          >
            Let's build something.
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
