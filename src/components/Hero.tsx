import { profile } from "../data/profile";
import { Cubes } from "./Cubes";
import { GithubIcon, LinkedInIcon, MailIcon } from "./icons";

const buttonBase =
  "inline-flex items-center gap-2 rounded-full px-6 py-3 text-sm font-bold tracking-[-0.01em] shadow-sm transition-all duration-200 motion-safe:hover:-translate-y-0.5";
const buttonPrimary = `${buttonBase} bg-accent text-on-accent hover:opacity-90 hover:shadow-md`;
const buttonSecondary = `${buttonBase} border border-ink/20 bg-white/10 text-ink backdrop-blur-sm hover:border-accent hover:text-accent`;

export function Hero() {
  return (
    <section aria-labelledby="hero-name" className="hero-band fluted">
      <Cubes />
      <div className="container-x hero-inner">
      <h1
        id="hero-name"
        className="font-serif text-[clamp(3.5rem,11vw,9rem)] font-extrabold leading-[1.05] tracking-[-0.035em] text-ink"
      >
        <span className="hero-line">
          <span className="hero-word">{profile.firstName}</span>
        </span>
        <span className="hero-line">
          <span className="hero-word hero-word--second text-accent">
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
        {profile.linkedinUrl && (
          <a
            href={profile.linkedinUrl}
            target="_blank"
            rel="noreferrer"
            className={buttonSecondary}
          >
            <LinkedInIcon className="h-4 w-4" />
            LinkedIn
          </a>
        )}
      </div>
      </div>
    </section>
  );
}
