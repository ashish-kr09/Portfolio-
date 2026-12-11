import { skills } from "../data/profile";

export function SkillList() {
  return (
    <section id="skills" aria-labelledby="skills-heading" className="band-dark">
      <div className="container-x reveal py-16 sm:py-24">
        <div className="section-band fluted">
          <h2
            id="skills-heading"
            className="font-serif text-[clamp(2.5rem,6vw,4rem)] font-extrabold leading-[1.05] tracking-[-0.035em] text-ink"
          >
            Skills
          </h2>
        </div>

        <dl className="mt-10 border-y border-band-line sm:mt-12">
          {skills.map((skill) => (
            <div
              key={skill.label}
              className="group grid items-start gap-2 border-b border-band-line py-6 last:border-b-0 sm:grid-cols-[220px_1fr] sm:gap-8 md:grid-cols-[220px_1fr_110px]"
            >
              <dt className="text-[13px] font-semibold uppercase leading-relaxed tracking-[0.04em] text-band-accent">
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
