import { profile } from "../data/profile";
import { GithubIcon, MailIcon } from "./icons";

const buttonBase =
  "inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-sm font-semibold transition-all duration-200 motion-safe:hover:-translate-y-0.5";
const buttonPrimary = `${buttonBase} bg-accent text-on-accent hover:opacity-90`;
const buttonSecondary = `${buttonBase} border border-line bg-transparent text-ink hover:border-accent hover:text-accent`;

export function Hero() {
  return (
    <section aria-labelledby="hero-name" className="container-x pt-16 sm:pt-24">
      <h1
        id="hero-name"
        className="font-serif text-[clamp(4.5rem,14vw,11rem)] font-normal leading-[0.92] tracking-[-0.02em] text-ink"
      >
        <span className="hero-line">
          <span className="hero-word">{profile.firstName}</span>
        </span>
        <span className="hero-line">
          <span className="hero-word hero-word--second italic text-accent">
            {profile.lastName}
          </span>
        </span>
      </h1>

      <p className="mt-8 max-w-[38rem] text-lg leading-relaxed text-muted sm:text-xl">
        {profile.heroSentence}
      </p>

      <div className="mt-10 flex flex-wrap items-center gap-3 pb-16 sm:pb-24">
        <a href="#projects" className={buttonPrimary}>
          See my projects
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
        <a href={`mailto:${profile.email}`} className={buttonSecondary}>
          <MailIcon className="h-4 w-4" />
          Email me
        </a>
      </div>
    </section>
  );
}
