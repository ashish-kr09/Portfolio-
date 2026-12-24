/**
 * Builds the 3D corridor exhibition from Ashish's portfolio data.
 * Every piece maps to a real project, profile section or GitHub repo —
 * positions, palettes and shader modes follow the NULL SIGNAL corridor system.
 */
import { education, experience, profile, skills } from "./profile";
import { projects as staticProjects, type Project } from "./projects";
import type { CorridorPalette, CorridorPiece, CorridorPlacement } from "../corridor/types";

// ---- Palettes (matching the six corridor artwork shaders) ----

const warmPalette: CorridorPalette = {
  c0: [0.58, 0.04, 0.24],
  c1: [0.98, 0.22, 0.16],
  c2: [1.0, 0.56, 0.08],
  c3: [1.0, 0.91, 0.38],
};

const coralPalette: CorridorPalette = {
  c0: [0.42, 0.06, 0.28],
  c1: [0.95, 0.25, 0.45],
  c2: [1.0, 0.56, 0.52],
  c3: [1.0, 0.84, 0.78],
};

const violetPalette: CorridorPalette = {
  c0: [0.1, 0.08, 0.36],
  c1: [0.42, 0.2, 0.88],
  c2: [0.82, 0.28, 0.78],
  c3: [0.54, 0.78, 1.0],
};

const cyanPalette: CorridorPalette = {
  c0: [0.02, 0.18, 0.24],
  c1: [0.04, 0.56, 0.58],
  c2: [0.22, 0.88, 0.76],
  c3: [0.84, 0.98, 0.95],
};

const amberPalette: CorridorPalette = {
  c0: [0.2, 0.08, 0.03],
  c1: [0.76, 0.28, 0.05],
  c2: [0.98, 0.62, 0.12],
  c3: [1.0, 0.9, 0.6],
};

const magentaPalette: CorridorPalette = {
  c0: [0.22, 0.04, 0.26],
  c1: [0.68, 0.12, 0.56],
  c2: [0.96, 0.32, 0.66],
  c3: [0.98, 0.78, 0.94],
};

// ---- Thumbnails (CSS gradients for the index rows) ----

const warmThumb = "radial-gradient(ellipse at 52% 48%, #ffe861 0%, #ff8c19 32%, #e62632 68%, #6d0b3a 100%)";
const coralThumb = "radial-gradient(ellipse at 40% 50%, #ffd4c4 0%, #ff7a82 36%, #e12d66 72%, #520d36 100%)";
const violetThumb = "radial-gradient(ellipse at 58% 42%, #92c9ff 0%, #6f42ff 38%, #cf38be 72%, #181352 100%)";
const cyanThumb = "radial-gradient(ellipse at 46% 52%, #d8fff8 0%, #2ee0bf 36%, #0a7e8a 72%, #052630 100%)";
const amberThumb = "radial-gradient(ellipse at 50% 50%, #ffeba3 0%, #f59e0b 36%, #b83a08 72%, #290e04 100%)";
const magentaThumb = "radial-gradient(ellipse at 50% 48%, #ffd1f1 0%, #f44da0 36%, #a61d86 72%, #310838 100%)";

// ---- Helpers ----

function findProject(id: string, fallback: Project): Project {
  return staticProjects.find((p) => p.id === id) ?? fallback;
}

const grocery = findProject("grocerymart", {
  id: "grocerymart",
  name: "GroceryMart",
  stackLine: "React, Vite, JavaScript. Runs fully in the browser.",
  repoUrl: "https://github.com/knightking18-kss/GROCERY-MANAGMENT-SYSTEM-",
  bullets: [
    "Customers: add, edit, delete with validation and a duplicate-phone check",
    "Search, sort and paginate by name, spend, bill count or outstanding dues",
    "Customer profiles with lifetime spend, balance and full billing history",
    "Invoices with automatic totals, tax, discounts and payments, plus printing",
    "CSV export; past bills stay intact when a customer is deleted",
  ],
});

const msm = findProject("msm-entertainment", {
  id: "msm-entertainment",
  name: "MSM Entertainment website",
  stackLine: "Agency marketing site with a motion-led redesign.",
  repoUrl: "https://github.com/knightking18-kss/Agency-Marketing-website",
  bullets: [
    "Short skippable intro that plays once per session",
    "Scroll-driven section reveals, magnetic buttons, custom cursor, count-up stats",
    "Floating-label contact form with an animated success state",
    "Self-hosted fonts, AVIF and WebP responsive images, lazy loading",
  ],
});

const receipt = findProject("receipt-ocr", {
  id: "receipt-ocr",
  name: "Receipt OCR to dataframe",
  stackLine: "Python, Jupyter, Ollama.",
  summary: "A notebook that reads receipts with OCR through Ollama and turns them into a pandas dataframe.",
  repoUrl: "https://github.com/knightking18-kss/FIRST-ONE",
});

// ---- Profile sections ----

const currentRole = experience[0];
const degree = education[0];

const journeyHighlights: string[] = [
  ...experience.flatMap((item) => [
    `${item.heading}${item.subheading ? ` — ${item.subheading}` : ""}${item.period ? ` · ${item.period}` : ""}`,
    ...item.points,
  ]),
  ...education.flatMap((item) => [
    `${item.heading}${item.subheading ? ` — ${item.subheading}` : ""}${item.period ? ` · ${item.period}` : ""}`,
    ...item.points,
  ]),
];

const journeySummary = [
  currentRole
    ? `${currentRole.heading}${currentRole.subheading ? ` at ${currentRole.subheading}` : ""}${currentRole.period ? ` (${currentRole.period})` : ""}`
    : "Full stack developer",
  degree
    ? `${degree.subheading ?? "Computer Science student"} at ${degree.heading}${degree.period ? ` (${degree.period})` : ""}`
    : "Computer Science student",
].join(" · ");

const toolkitSpecs = [
  ...skills.map((skill) => ({ label: skill.label, value: skill.values })),
  { label: "Education", value: "B.Tech in Computer Science, Techno India University" },
  { label: "Currently", value: "AI Web Development Intern, Inamigous" },
];

// ---- Extra placements for GitHub-synced repositories ----

interface ExtraLook {
  shaderMode: number;
  accent: string;
  palette: CorridorPalette;
  thumbCss: string;
  placement: Omit<CorridorPlacement, "z">;
}

const EXTRA_LOOKS: ExtraLook[] = [
  {
    shaderMode: 1,
    accent: "#ff5c8a",
    palette: coralPalette,
    thumbCss: coralThumb,
    placement: { surface: "ceiling", centerAlong: -0.22, width: 3.9, height: 2.35, offset: 0.09 },
  },
  {
    shaderMode: 3,
    accent: "#16d3b6",
    palette: cyanPalette,
    thumbCss: cyanThumb,
    placement: { surface: "left", centerAlong: 0.14, width: 4.8, height: 2.85, offset: 0.09 },
  },
  {
    shaderMode: 0,
    accent: "#ff4d2e",
    palette: warmPalette,
    thumbCss: warmThumb,
    placement: { surface: "right", centerAlong: 0.02, width: 4.9, height: 2.95, offset: 0.09 },
  },
  {
    shaderMode: 4,
    accent: "#f5a524",
    palette: amberPalette,
    thumbCss: amberThumb,
    placement: { surface: "floor", centerAlong: 0.02, width: 4.5, height: 2.75, offset: 0.07 },
  },
];

const MAX_SYNCED_PIECES = 12;

export function buildCorridorPieces(synced: Project[]): CorridorPiece[] {
  const pieces: CorridorPiece[] = [
    {
      id: "grocerymart",
      index: "01",
      title: "GroceryMart",
      category: "FULL-STACK WEB APP",
      client: "SOLO PROJECT",
      year: "OFFLINE",
      accent: "#ff4d2e",
      format: "OFFLINE-FIRST · BROWSER ONLY",
      summary:
        grocery.summary ??
        "A grocery management app built solo. Works offline with no backend.",
      description:
        "Built solo from the ground up, GroceryMart is a complete grocery management system that runs entirely in the browser with no backend. Customers, billing history, outstanding dues and CSV exports live in one fast offline workspace. Validation and duplicate-phone checks keep records clean, while search, sorting, pagination and print-ready invoices make day-to-day shop operations effortless.",
      highlights: grocery.bullets,
      specs: [
        { label: "Type", value: "Grocery Management System" },
        { label: "Discipline", value: "Full-Stack Web App" },
        { label: "Role", value: "Solo Developer" },
        { label: "Stack", value: grocery.stackLine },
        { label: "Storage", value: "100% Client-side / Offline" },
        { label: "Highlights", value: "Billing · Dues · CSV Export" },
      ],
      placement: { surface: "right", z: 6.2, centerAlong: 0.05, width: 4.9, height: 2.95, offset: 0.09 },
      palette: warmPalette,
      shaderMode: 0,
      thumbCss: warmThumb,
      filter: "PROJECTS",
      kind: "project",
      repoUrl: grocery.repoUrl,
    },
    {
      id: "msm-entertainment",
      index: "02",
      title: "MSM Entertainment",
      category: "AGENCY WEBSITE",
      client: "MOTION REDESIGN",
      year: "MOTION-LED",
      accent: "#ff5c8a",
      format: "MOTION-LED · SELF-HOSTED",
      summary:
        msm.summary ??
        "An agency marketing site rebuilt with a motion-led design and a focus on performance.",
      description:
        "A motion-led redesign for MSM Entertainment that treats the agency site like a short film. A skippable intro plays once per session, scroll-driven reveals and magnetic buttons lead the eye, and a custom cursor plus count-up stats add character. Floating-label contact fields with an animated success state, self-hosted fonts, responsive AVIF/WebP imagery and lazy loading keep the experience fast and polished.",
      highlights: msm.bullets,
      specs: [
        { label: "Type", value: "Agency Marketing Website" },
        { label: "Discipline", value: "Motion-Led Web Design" },
        { label: "Role", value: "Design & Development" },
        { label: "Stack", value: msm.stackLine },
        { label: "Motion", value: "Scroll reveals · Magnetic buttons" },
        { label: "Performance", value: "Self-hosted fonts · AVIF / WebP · Lazy load" },
      ],
      placement: { surface: "ceiling", z: 14.8, centerAlong: -0.22, width: 3.9, height: 2.35, offset: 0.09 },
      palette: coralPalette,
      shaderMode: 1,
      thumbCss: coralThumb,
      filter: "PROJECTS",
      kind: "project",
      repoUrl: msm.repoUrl,
    },
    {
      id: "receipt-ocr",
      index: "03",
      title: "Receipt OCR",
      category: "PYTHON · ML NOTEBOOK",
      client: "OLLAMA + OCR",
      year: "PANDAS",
      accent: "#7b61ff",
      format: "OCR → PANDAS DATAFRAME",
      summary:
        receipt.summary ??
        "A notebook that reads receipts with OCR through Ollama and turns them into a pandas dataframe.",
      description:
        "A Python notebook that reads receipt images with OCR through Ollama and turns unstructured text into a clean pandas dataframe. Built to explore practical, local-first machine learning workflows for real-world documents — from raw receipt photos to structured, queryable data.",
      highlights: receipt.bullets,
      specs: [
        { label: "Type", value: "OCR & Data Extraction" },
        { label: "Discipline", value: "Python · Machine Learning" },
        { label: "Role", value: "Notebook Author" },
        { label: "Stack", value: receipt.stackLine },
        { label: "Output", value: "pandas DataFrame" },
        { label: "Input", value: "Receipt images → OCR" },
      ],
      placement: { surface: "ceiling", z: 22.8, centerAlong: 0.26, width: 4.1, height: 2.35, offset: 0.09 },
      palette: violetPalette,
      shaderMode: 2,
      thumbCss: violetThumb,
      filter: "PROJECTS",
      kind: "project",
      repoUrl: receipt.repoUrl,
    },
    {
      id: "journey",
      index: "04",
      title: "The Journey",
      category: "EXPERIENCE & EDUCATION",
      client: "INAMIGOUS · TECHNO INDIA",
      year: "2024–2028",
      accent: "#16d3b6",
      format: "INTERNSHIP · B.TECH CSE",
      summary: journeySummary,
      description:
        "A Computer Science student at Techno India University, Kolkata (2024–2028) and AI Web Development Intern at Inamigous. I like working across the stack — building web applications with AI and machine learning frameworks, joining code reviews and debugging, gathering requirements in client meetings and reporting progress. At university I serve as a Student Representative and member of the Coding Club.",
      highlights: journeyHighlights,
      specs: [
        { label: "Role", value: currentRole?.heading ?? "AI Web Development Intern" },
        { label: "Company", value: currentRole?.subheading ?? "Inamigous" },
        { label: "Period", value: currentRole?.period ?? "2026" },
        { label: "Degree", value: degree?.subheading ?? "B.Tech in Computer Science" },
        { label: "University", value: degree?.heading ?? "Techno India University" },
        { label: "Location", value: profile.location },
      ],
      placement: { surface: "left", z: 30.8, centerAlong: 0.14, width: 4.8, height: 2.85, offset: 0.09 },
      palette: cyanPalette,
      shaderMode: 3,
      thumbCss: cyanThumb,
      filter: "PROFILE",
      kind: "profile",
    },
    {
      id: "toolkit",
      index: "05",
      title: "Toolkit",
      category: "SKILLS & FOCUS",
      client: "PYTHON · C · WEB",
      year: "CORE CS",
      accent: "#f5a524",
      format: "DATA & ML · FULL STACK",
      summary:
        "A working toolkit spanning clean frontends, Python and core computer science, with hands-on machine learning fundamentals.",
      description:
        "I'm highly skilled in frontend development, crafting clean, responsive and visually polished interfaces, and comfortable working across the entire stack — from designing intuitive UIs to building reliable backends. I have a solid command of Python and the core programming languages, with hands-on knowledge of machine learning that lets me bring intelligent, data-driven features into the products I build.",
      specs: toolkitSpecs,
      placement: { surface: "floor", z: 38.8, centerAlong: 0.02, width: 4.5, height: 2.75, offset: 0.07 },
      palette: amberPalette,
      shaderMode: 4,
      thumbCss: amberThumb,
      filter: "PROFILE",
      kind: "profile",
    },
    {
      id: "contact",
      index: "06",
      title: "Let's Build",
      category: "CONTACT",
      client: "KOLKATA, IN",
      year: "OPEN TO WORK",
      accent: "#ec4899",
      format: "OPEN TO INTERNSHIPS & PROJECTS",
      summary:
        "Open to internships and student projects — let's build something modern, fast and user-focused.",
      description:
        `${profile.availability} Based in ${profile.location} — reach out by email, GitHub or LinkedIn, or send a note through the form.`,
      specs: [
        { label: "Email", value: profile.email },
        { label: "Location", value: profile.location },
        { label: "Status", value: "Open to internships & student projects" },
        { label: "GitHub", value: `@${profile.githubUsername}` },
        { label: "LinkedIn", value: "Ashish Kumar" },
        { label: "Response", value: "Direct to inbox" },
      ],
      placement: { surface: "right", z: 46.8, centerAlong: -0.04, width: 5.0, height: 2.95, offset: 0.09 },
      palette: magentaPalette,
      shaderMode: 5,
      thumbCss: magentaThumb,
      filter: "CONTACT",
      kind: "contact",
    },
  ];

  // Append GitHub-synced repositories as extra corridor pieces.
  synced.slice(0, MAX_SYNCED_PIECES).forEach((repo, i) => {
    const look = EXTRA_LOOKS[i % EXTRA_LOOKS.length];
    const z = 46.8 + (i + 1) * 8;
    const language = repo.language ?? "Code";
    pieces.push({
      id: repo.id,
      index: "",
      title: repo.name,
      category: "PUBLIC REPOSITORY",
      client: `GITHUB · @${profile.githubUsername.toUpperCase()}`,
      year: language.toUpperCase(),
      accent: look.accent,
      format: `${language.toUpperCase()} · GITHUB REPOSITORY`,
      summary: repo.summary ?? `${repo.name} — an open-source repository on GitHub.`,
      description: repo.summary
        ? `${repo.summary} This project is synced live from my public GitHub profile, where you can explore the source, commits and issues.`
        : `${repo.name} is one of my public repositories on GitHub. Visit the repository to explore the source code, commits and project notes.`,
      highlights: repo.bullets,
      specs: [
        { label: "Repository", value: repo.name },
        { label: "Language", value: language },
        { label: "Stars", value: String(repo.stars ?? 0) },
        { label: "Summary", value: repo.stackLine },
        { label: "Owner", value: `@${profile.githubUsername}` },
        { label: "Source", value: "Public GitHub repository" },
      ],
      placement: { ...look.placement, z },
      palette: look.palette,
      shaderMode: look.shaderMode,
      thumbCss: look.thumbCss,
      filter: "PROJECTS",
      kind: "repo",
      repoUrl: repo.repoUrl,
    });
  });

  return pieces.map((piece, i) => ({
    ...piece,
    index: String(i + 1).padStart(2, "0"),
  }));
}
