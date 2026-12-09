import { skills } from "../data/profile";

export function SkillList() {
  return (
    <section
      id="skills"
      aria-labelledby="skills-heading"
      className="border-t border-line"
    >
      <div className="container-x py-16 sm:py-24">
        <h2
          id="skills-heading"
          className="font-serif text-4xl leading-tight text-ink sm:text-5xl"
        >
          Skills
        </h2>

        <dl className="mt-10 border-y border-line">
          {skills.map((skill) => (
            <div
              key={skill.label}
              className="grid gap-1 border-b border-line py-5 last:border-b-0 sm:grid-cols-[220px_1fr] sm:gap-6"
            >
              <dt className="font-medium text-ink">{skill.label}</dt>
              <dd className="leading-relaxed text-muted">{skill.values}</dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}
