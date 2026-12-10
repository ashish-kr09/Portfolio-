/**
 * All editable profile content lives here.
 * Change the text below and the site updates — no component edits needed.
 */

export interface TimelineItem {
  /** Main line, shown in serif. */
  heading: string;
  /** Secondary line (institution / employer), shown muted. */
  subheading?: string;
  /** Date range or result, shown muted. */
  period?: string;
  /** Detail lines. */
  points: string[];
}

export interface Skill {
  label: string;
  values: string;
}

export const profile = {
  name: "Ashish Kumar",
  firstName: "Ashish",
  lastName: "Kumar",
  location: "Kolkata, West Bengal",
  locationShort: "Kolkata",
  heroSentence:
    "I'm Ashish Kumar, a full stack developer and Computer Science student based in Kolkata, with a strong passion for building modern, user-focused web experiences. I'm highly skilled in frontend development, crafting clean, responsive and visually polished interfaces, and I'm comfortable working across the entire stack, from designing intuitive UIs to building reliable backends. I have a solid command of Python and the core programming languages, along with hands-on knowledge of machine learning, which lets me bring intelligent, data-driven features into the products I build. I enjoy turning ideas into real, working applications, and I'm always learning new technologies to write better code and deliver better results.",
  email: "bd8566987@gmail.com",
  githubUsername: "knightking18-kss",
  githubUrl: "https://github.com/knightking18-kss",
  linkedinUrl:
    "https://www.linkedin.com/in/ashish-kumar-a720b7323?utm_source=share_via&utm_content=profile&utm_medium=member_android",
  /** TODO: add your resume PDF to /public (e.g. /public/resume.pdf) and set its path here. Leave "" to hide the button. */
  resumeUrl: "",
  availability:
    "I'm open to internships and student projects, and I'd love to hear what you're working on.",
};

export const experience: TimelineItem[] = [
  {
    heading: "AI Web Development Intern",
    subheading: "Inamigous",
    period: "2026",
    points: [
      "Built web applications with AI and machine learning frameworks",
      "Worked with a team to implement ML algorithms",
      "Joined code reviews and debugging",
      "Gathered requirements in client meetings and reported progress",
    ],
  },
];

export const education: TimelineItem[] = [
  {
    heading: "Techno India University",
    subheading: "B.Tech in Computer Science",
    period: "2024 to 2028",
    points: ["Student Representative.", "Member, Coding Club."],
  },
  {
    heading: "Vidya Jyoti School, Gamharia, Jharkhand",
    points: [
      "Class 12 Science (PCM with Computer Science): 82%. School President.",
      "Class 10: 85.5%.",
    ],
  },
];

export const skills: Skill[] = [
  { label: "Languages", values: "Python, C" },
  { label: "Data and ML", values: "NumPy, Pandas, machine learning fundamentals" },
  { label: "Databases", values: "DBMS, SQL" },
  { label: "Core CS", values: "Data structures and algorithms" },
  { label: "Design and docs", values: "Canva, MS Word, PowerPoint" },
];
