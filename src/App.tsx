import { Header } from "./components/Header";
import { Hero } from "./components/Hero";
import { Projects } from "./components/Projects";
import { Timeline } from "./components/Timeline";
import { SkillList } from "./components/SkillList";
import { Contact } from "./components/Contact";
import { Footer } from "./components/Footer";
import { education, experience } from "./data/profile";
import { useTheme } from "./hooks/useTheme";
import { useTilt } from "./hooks/useTilt";

export default function App() {
  const { theme, toggleTheme } = useTheme();
  useTilt();

  return (
    <div id="top" className="min-h-screen bg-bg font-sans text-ink antialiased">
      <a href="#main" className="skip-link">
        Skip to content
      </a>

      <Header theme={theme} onToggleTheme={toggleTheme} />

      <main id="main">
        <Hero />

        <Projects />

        <section
          aria-label="Experience and education"
          className="border-t border-line"
        >
          <div className="container-x reveal grid gap-16 py-16 sm:py-24 md:grid-cols-2 md:gap-12 lg:gap-20">
            <div id="experience">
              <Timeline id="experience-col" title="Experience" items={experience} />
            </div>
            <div id="education">
              <Timeline id="education-col" title="Education" items={education} />
            </div>
          </div>
        </section>

        <SkillList />

        <Contact />
      </main>

      <Footer />
    </div>
  );
}
