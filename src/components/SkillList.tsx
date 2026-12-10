import { skills } from "../data/profile";

export function SkillList() {
  return (
    <section id="skills" aria-labelledby="skills-heading" className="band-dark">
      <div className="container-x reveal py-16 sm:py-24">
        <h2
          id="skills-heading"
          className="font-serif text-4xl italic leading-tight text-band-ink sm:text-5xl"
        >
          Skills
        </h2>

        <dl className="mt-12 border-y border-band-line">
          {skills.map((skill) => (
            <div
              key={skill.label}
              className="group grid items-start gap-2 border-b border-band-line py-6 last:border-b-0 sm:grid-cols-[220px_1fr] sm:gap-8 md:grid-cols-[220px_1fr_110px]"
            >
              <dt className="text-xs font-semibold uppercase tracking-[0.18em] text-band-accent">
                {skill.label}
              </dt>
              <dd className="leading-relaxed text-band-muted">{skill.values}</dd>
              <span aria-hidden="true" className="barcode" />
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}
