/**
 * ============================================================
 * PORTFOLIO CONFIGURATION
 * ============================================================
 * Every headline, metric, project, FAQ and link on the page
 * reads from window.PORTFOLIO_DATA. Edit this file to update
 * the site — no component or layout changes needed.
 */
window.PORTFOLIO_DATA = {
  brand: {
    name: "Ashish Kumar",
    handle: "@knightking18-kss",
    role: "Full Stack Developer & CS Student",
    initials: "AK",
    location: "Kolkata, West Bengal • Open to remote",
    availability: "Open to internships & student projects",
    email: "bd8566987@gmail.com",
    githubUrl: "https://github.com/knightking18-kss",
    linkedinUrl:
      "https://www.linkedin.com/in/ashish-kumar-a720b7323?utm_source=share_via&utm_content=profile&utm_medium=member_android",
    copyright: "© 2026 Ashish Kumar. Built with care from Kolkata.",
  },

  hero: {
    eyebrow: "FULL STACK DEVELOPER • KOLKATA, INDIA",
    titleLine1: "The Full-Stack",
    titleLine2: "Developer & Builder.",
    subtitle:
      "I'm Ashish Kumar — a full stack developer and Computer Science student in Kolkata, building clean, responsive web apps and practical AI/ML tools.",
    primaryCta: "Explore my work",
    secondaryCta: "Contact me",
    coreReadout:
      "Core Stack — Frontend craft, full-stack apps, data, and applied AI under one roof.",
    stackLayers: [
      {
        id: "collaboration",
        label: "Frontend & UI",
        detail: "Responsive interfaces, motion & visual polish",
        calloutDetail: "Responsive interfaces & motion",
        glyph: "FE",
        color: "#ec4899",
        glow: "rgba(236, 72, 153, 0.45)",
      },
      {
        id: "productivity",
        label: "Full-Stack Apps",
        detail: "React, Vite, JavaScript & offline-first tools",
        calloutDetail: "React, Vite & JavaScript",
        glyph: "FS",
        color: "#8957e5",
        glow: "rgba(137, 87, 229, 0.50)",
      },
      {
        id: "security",
        label: "Data & Backend",
        detail: "SQL, DBMS & validated client-side data",
        calloutDetail: "SQL, DBMS & validation",
        glyph: "DB",
        color: "#2f81f7",
        glow: "rgba(47, 129, 247, 0.48)",
      },
      {
        id: "ai",
        label: "Applied AI / ML",
        detail: "OCR, Pandas, NumPy & local LLM tooling",
        calloutDetail: "OCR, Pandas & Ollama",
        glyph: "AI",
        color: "#06b6d4",
        glow: "rgba(6, 182, 212, 0.48)",
      },
    ],
  },

  systems: {
    eyebrow: "PROJECTS & SCALE",
    heading: "Full-stack engineering that turns ideas into working products.",
    flagship: {
      title:
        "GroceryMart — a complete shop counter that runs entirely in the browser.",
      description:
        "Built solo with React, Vite and JavaScript, GroceryMart keeps customers, billing history, outstanding dues, printable invoices and CSV exports in one fast, offline-first workspace — with no backend required.",
      cta: "Inspect GroceryMart case study",
      projectId: "grocerymart",
      workflowFile: "grocerymart-release.yml",
      demoBadge: "Interactive demo",
      commitTitle: "feat(billing): add printable invoices, dues & CSV export",
      commitMeta: "main • offline-ready • 0 backend services",
      logHint: "Click any job to inspect the sample build log",
      stages: [
        {
          name: "Build",
          jobs: [
            {
              id: "bundle",
              label: "build-web",
              time: "12s",
              status: "passed",
              log: [
                "[00:01] npm ci — dependencies restored",
                "[00:05] vite build → dist/ (production bundle)",
                "[00:09] JavaScript + CSS minified, assets hashed",
                "[00:12] Build complete — ready for browser-only delivery",
              ],
            },
            {
              id: "validate",
              label: "validate-forms",
              time: "06s",
              status: "passed",
              log: [
                "[00:01] Customer form: required fields + duplicate-phone check",
                "[00:03] Invoice form: totals, tax, discounts & payments recomputed",
                "[00:06] Validation suite passed — 0 broken records",
              ],
            },
          ],
        },
        {
          name: "Verify",
          jobs: [
            {
              id: "billing",
              label: "billing-flows",
              time: "14s",
              status: "passed",
              log: [
                "[00:02] Add → edit → bill a customer: passed",
                "[00:06] Outstanding dues + lifetime spend totals: matched",
                "[00:10] Customer profiles show full billing history",
                "[00:14] Print-ready invoice layout verified",
              ],
            },
            {
              id: "offline",
              label: "offline-data",
              time: "08s",
              status: "passed",
              log: [
                "[00:01] Reloaded page with network disabled",
                "[00:04] Customers, bills and payment history restored locally",
                "[00:06] Deleting a customer keeps past bills intact",
                "[00:08] CSV export generated without a backend",
              ],
            },
          ],
        },
        {
          name: "Ship",
          jobs: [
            {
              id: "ship",
              label: "ship-static",
              time: "05s",
              status: "passed",
              log: [
                "[00:01] Static bundle ready — no server or database needed",
                "[00:03] HTML, CSS and JS compressed for a fast first load",
                "[00:05] Shipped to GitHub Pages / any static host",
              ],
            },
          ],
        },
      ],
    },

    integrations: {
      title: "A practical toolkit that adapts to the product.",
      description:
        "From responsive React frontends and Python notebooks to SQL databases and local LLM tooling, I pick tools that keep the product understandable from the first component to the final query.",
      metricValue: "6",
      metricSuffix: "+",
      metricLabel:
        "core technologies I reach for across projects: React, Vite, JavaScript, Python, Pandas/NumPy and SQL.",
      tiles: [
        { name: "React + Vite", tag: "Frontend", color: "#087ea4", icon: "RE" },
        { name: "JavaScript", tag: "Language", color: "#b58900", icon: "JS" },
        { name: "Python", tag: "Language & ML", color: "#3776ab", icon: "PY" },
        { name: "Pandas + NumPy", tag: "Data & ML", color: "#3b4c9a", icon: "PD" },
        { name: "SQL + DBMS", tag: "Databases", color: "#336791", icon: "SQL" },
        { name: "Git + GitHub", tag: "Workflow", color: "#24292f", icon: "GH" },
      ],
    },

    aiHighlight: {
      title: "Practical AI that turns messy receipts into clean, usable data.",
      description:
        "My Receipt OCR notebook uses OCR through Ollama to read receipt images and shape the extracted text into a structured pandas DataFrame — a small, useful example of applying machine learning to everyday work.",
      bullets: [
        {
          title: "Local-first workflow",
          text: "Receipt photos go through an Ollama model, keeping the OCR experiment self-contained and repeatable.",
        },
        {
          title: "From image to DataFrame",
          text: "Raw receipt text becomes rows and columns in pandas — ready to clean, query and analyse.",
        },
      ],
      cta: "Explore the Receipt OCR project",
    },
  },

  testimonial: {
    quote:
      "I enjoy turning ideas into real, working applications — and I'm always learning new technologies to write better code and deliver better results.",
    author: "Ashish Kumar",
    role: "Full Stack Developer • CS Student, Kolkata",
    initials: "AK",
  },

  aiBento: {
    eyebrow: "AI & PRODUCT LAB",
    heading: "Practical AI with thoughtful interfaces.",
    copilotCard: {
      title: "Useful AI, built around real workflows — not demos.",
      description:
        "I'm exploring OCR, local LLMs and Python data pipelines to solve concrete problems, like turning a pile of receipt photos into a table you can actually query.",
      cta: "Read the Receipt OCR breakdown",
      projectId: "receipt-ocr",
    },
    metricCard: {
      value: "3",
      target: 3,
      suffix: "",
      caption:
        "featured builds shipped end to end — a full-stack app, a motion-led website, and an applied AI notebook.",
      subtext: "GroceryMart • MSM Entertainment • Receipt OCR",
    },
    greeting:
      "Hi! I'm **Ashish's Portfolio Copilot**. Ask me about his **projects**, **tech stack**, **education**, or **availability** — or tap a topic pill above.",
    promptTopics: [
      {
        cmd: "/stack",
        label: "Tech stack",
        response:
          "Core stack: **React, Vite and JavaScript** on the frontend, **Python** for scripting and applied ML, and **SQL / DBMS** for data. I also work with **NumPy, Pandas and Ollama** for data and AI experiments, plus Git and GitHub every day.",
      },
      {
        cmd: "/projects",
        label: "Top projects",
        response:
          "Three featured builds: **1) GroceryMart** — an offline, browser-first grocery management app with billing, dues, invoices and CSV export; **2) MSM Entertainment** — a motion-led agency website with scroll reveals and magnetic buttons; **3) Receipt OCR** — a Python notebook that turns receipt photos into a pandas DataFrame using Ollama.",
      },
      {
        cmd: "/availability",
        label: "Availability",
        response:
          "I'm **open to internships and student projects** and would love to hear what you're working on. Based in **Kolkata, India** and comfortable collaborating remotely. Email **bd8566987@gmail.com** or use the Contact button to start a conversation.",
      },
      {
        cmd: "/architecture",
        label: "How I build",
        response:
          "I aim for **clarity at the surface and reliability underneath**: clean, responsive components; offline-first data where it makes sense; validation on every form; and small, tested steps that ship. I'm still a student, so I favour readable code and steady learning over clever complexity.",
      },
      {
        cmd: "/education",
        label: "Education & experience",
        response:
          "I'm pursuing a **B.Tech in Computer Science at Techno India University** (2024–2028), where I'm a Student Representative and Coding Club member. In 2026 I worked as an **AI Web Development Intern at Inamigous**, building web apps with AI/ML frameworks, joining code reviews and debugging.",
      },
    ],
    caseStudy: {
      eyebrow: "FEATURED CASE STUDY",
      title:
        "MSM Entertainment — a marketing site that moves, without getting in the way of its message.",
      cta: "Explore MSM Entertainment",
      projectId: "msm-entertainment",
      stats: [
        { k: "1×", v: "Intro per session" },
        { k: "100%", v: "Self-hosted fonts" },
        { k: "AVIF", v: "Responsive images" },
      ],
    },
  },

  security: {
    eyebrow: "ENGINEERING WORKFLOW",
    heading: "Careful checks and resilient defaults, at every step.",
    cardTitle:
      "Ship dependable software with clean data, consistent checks, and resilient defaults.",
    cardCta: "See these choices in GroceryMart",
    projectId: "grocerymart",
    workflowFile: "release-checks.yml",
    demoBadge: "Interactive demo",
    summaryPill: "6 checks passed • ready to ship",
    matrixJobs: [
      {
        id: "m1",
        title: "lint & format",
        duration: "04s",
        detail: "Consistent, readable code across files",
      },
      {
        id: "m2",
        title: "production build",
        duration: "12s",
        detail: "Clean build with zero broken imports",
      },
      {
        id: "m3",
        title: "input validation",
        duration: "03s",
        detail: "Required fields + duplicate-record checks",
      },
      {
        id: "m4",
        title: "data integrity",
        duration: "05s",
        detail: "Past bills stay intact after customer edits",
      },
      {
        id: "m5",
        title: "responsive qa",
        duration: "08s",
        detail: "360px to 1440px + keyboard-friendly controls",
      },
      {
        id: "m6",
        title: "ship",
        duration: "06s",
        detail: "Static bundle, ready for any host",
      },
    ],
    impactStory: {
      eyebrow: "MEASURED IMPACT",
      title:
        "How GroceryMart runs a complete shop counter with zero backend and offline-first data.",
      cta: "Read GroceryMart case study",
      projectId: "grocerymart",
      badge: "GROCERYMART",
      metrics: [
        { value: "100%", label: "Client-side & offline" },
        { value: "5", label: "Core shop workflows" },
        { value: "CSV", label: "One-click export" },
      ],
    },
  },

  recognition: [
    {
      title:
        "GroceryMart — a solo-built, offline-first grocery management app covering customers, billing, dues, invoices and CSV export.",
      cta: "View GroceryMart details",
      projectId: "grocerymart",
      badge: "Full-Stack",
    },
    {
      title:
        "MSM Entertainment — a motion-led agency site with a once-per-session intro, scroll reveals, magnetic buttons and a floating-label contact form.",
      cta: "View MSM Entertainment details",
      projectId: "msm-entertainment",
      badge: "Frontend & Motion",
    },
    {
      title:
        "Receipt OCR — a Python notebook that reads receipts through Ollama and turns them into a structured pandas DataFrame.",
      cta: "View Receipt OCR details",
      projectId: "receipt-ocr",
      badge: "Applied AI",
    },
  ],

  projects: {
    grocerymart: {
      id: "grocerymart",
      title: "GroceryMart — Offline-First Grocery Management System",
      category: "Full-Stack Web App",
      year: "Solo Build",
      role: "Solo Developer",
      accent: "#38bdf8",
      summary:
        "A complete grocery management app built solo with React, Vite and JavaScript. It runs fully in the browser with no backend: customers, billing history, outstanding dues, invoices and CSV exports in one fast offline workspace.",
      highlights: [
        "Customers: add, edit and delete with validation and a duplicate-phone check.",
        "Search, sort and paginate by name, spend, bill count or outstanding dues.",
        "Customer profiles with lifetime spend, balance and full billing history.",
        "Invoices with automatic totals, tax, discounts and payments, plus printing.",
        "CSV export, with past bills kept intact when a customer is deleted.",
      ],
      metrics: [
        { label: "Storage", value: "Offline" },
        { label: "Backend", value: "None" },
        { label: "Export", value: "CSV" },
      ],
      stack: ["React", "Vite", "JavaScript", "HTML/CSS", "Offline-first"],
      liveUrl:
        "https://github.com/knightking18-kss/GROCERY-MANAGMENT-SYSTEM-",
      repoUrl:
        "https://github.com/knightking18-kss/GROCERY-MANAGMENT-SYSTEM-",
    },
    "msm-entertainment": {
      id: "msm-entertainment",
      title: "MSM Entertainment — Motion-Led Agency Website",
      category: "Frontend & Motion Design",
      year: "Agency Build",
      role: "Design & Development",
      accent: "#f472b6",
      summary:
        "An agency marketing site rebuilt with a motion-led design: a short skippable intro, scroll-driven reveals, magnetic buttons, a custom cursor, count-up stats and a polished responsive media strategy.",
      highlights: [
        "Short skippable intro that plays once per session.",
        "Scroll-driven section reveals, magnetic buttons, custom cursor and count-up stats.",
        "Floating-label contact form with an animated success state.",
        "Self-hosted fonts, AVIF and WebP responsive images, and lazy loading.",
      ],
      metrics: [
        { label: "Intro", value: "1× / session" },
        { label: "Fonts", value: "Self-hosted" },
        { label: "Media", value: "AVIF + WebP" },
      ],
      stack: [
        "JavaScript",
        "CSS Motion",
        "Custom Cursor",
        "Self-hosted Fonts",
        "AVIF / WebP",
      ],
      liveUrl:
        "https://github.com/knightking18-kss/Agency-Marketing-website",
      repoUrl:
        "https://github.com/knightking18-kss/Agency-Marketing-website",
    },
    "receipt-ocr": {
      id: "receipt-ocr",
      title: "Receipt OCR → DataFrame — From Receipt Photos to Clean Data",
      category: "Applied AI & Data",
      year: "Notebook Project",
      role: "Notebook Author",
      accent: "#34d399",
      summary:
        "A Python notebook that reads receipts with OCR through Ollama and turns raw receipt text into a structured pandas DataFrame — a practical, local-first data workflow.",
      highlights: [
        "Uses OCR through Ollama to read receipt images.",
        "Turns unstructured receipt text into rows and columns with pandas.",
        "Keeps the whole workflow in a Jupyter notebook so each step can be inspected and reused.",
      ],
      metrics: [
        { label: "Input", value: "Receipt photos" },
        { label: "Engine", value: "Ollama OCR" },
        { label: "Output", value: "DataFrame" },
      ],
      stack: ["Python", "Jupyter", "Ollama", "Pandas", "OCR"],
      liveUrl: "https://github.com/knightking18-kss/FIRST-ONE",
      repoUrl: "https://github.com/knightking18-kss/FIRST-ONE",
    },
  },

  faq: {
    heading: "Frequently asked questions.",
    categories: [
      {
        id: "about",
        label: "About Ashish",
        items: [
          {
            q: "Who is Ashish Kumar?",
            a: "I'm a full stack developer and Computer Science student based in Kolkata, India. I'm pursuing a B.Tech in Computer Science at Techno India University (2024–2028) and currently working as an AI Web Development Intern at Inamigous in 2026.",
          },
          {
            q: "What are you studying?",
            a: "Computer Science at Techno India University, where I'm a Student Representative and a member of the Coding Club. My coursework and practice cover data structures and algorithms, DBMS/SQL, Python, C, and machine learning fundamentals.",
          },
          {
            q: "What are you looking for right now?",
            a: "I'm open to internships and student projects where I can contribute to real products and keep learning. I'm especially interested in full-stack web work, frontend craft, and practical AI/ML features.",
          },
          {
            q: "Where are you based, and do you work remotely?",
            a: "I'm based in Kolkata, West Bengal. I'm comfortable collaborating remotely through GitHub, email, and video calls, and happy to work with teams in other cities or time zones.",
          },
        ],
      },
      {
        id: "projects",
        label: "Projects & stack",
        items: [
          {
            q: "What technologies do you work with?",
            a: "React, Vite, JavaScript and modern HTML/CSS on the frontend; Python, C, SQL/DBMS, NumPy, Pandas and machine learning fundamentals for data and backend work. I use Git and GitHub for version control, and Canva plus MS Office for design and documentation.",
          },
          {
            q: "What is GroceryMart?",
            a: "GroceryMart is a complete grocery management app I built solo with React and Vite. It runs fully in the browser with no backend and covers customer management, billing history, outstanding dues, invoices with tax/discounts/payments, printing, and CSV export.",
          },
          {
            q: "What is Receipt OCR?",
            a: "It's a Python notebook that reads receipt images using OCR through Ollama and turns the extracted text into a structured pandas DataFrame — a small, local-first example of applying AI to a real data-entry problem.",
          },
          {
            q: "What is MSM Entertainment?",
            a: "An agency marketing website rebuilt with a motion-led design: a once-per-session intro, scroll-driven reveals, magnetic buttons, a custom cursor, count-up stats, and a floating-label contact form with an animated success state.",
          },
        ],
      },
      {
        id: "working",
        label: "Working together",
        items: [
          {
            q: "What types of projects do you take on?",
            a: "Student projects, internships, and small freelance builds — responsive marketing sites, React/Vite web apps, offline-first tools, and Python data or AI experiments. If you have an idea, send a short note and we can figure out the right scope together.",
          },
          {
            q: "How do you approach a new project?",
            a: "I start by understanding the real problem, sketch the simplest clean experience, then build in small slices with validation and testing along the way. I favour readable code, clear components and steady progress over big-bang rewrites.",
          },
          {
            q: "How can I get in touch?",
            a: "Email bd8566987@gmail.com, use the contact form on this page, or connect with me on GitHub and LinkedIn. I usually reply within 24 hours.",
          },
          {
            q: "Can I see your resume?",
            a: "My latest resume is available on request. Email me at bd8566987@gmail.com and I'll send it over with the most up-to-date project and coursework details.",
          },
        ],
      },
    ],
  },

  footnotes: [
    "1. Featured projects: GroceryMart, MSM Entertainment and Receipt OCR. Details are drawn from Ashish's project notes and repository descriptions.",
    "2. The build pipeline, release checks and Portfolio Copilot on this page are interactive front-end demonstrations built for this portfolio.",
    "3. Design inspired by Jesus Sandrea's GitHub Enterprise LP concept on Dribbble, re-engineered from scratch as a responsive, accessible site.",
  ],

  footer: {
    columns: [
      {
        title: "Navigation",
        links: [
          { label: "Overview", href: "#top" },
          { label: "Projects", href: "#systems" },
          { label: "AI Lab", href: "#ai-lab" },
          { label: "Workflow", href: "#security" },
          { label: "FAQ", href: "#faq" },
        ],
      },
      {
        title: "Case Studies",
        links: [
          {
            label: "GroceryMart",
            href: "#systems",
            projectId: "grocerymart",
          },
          {
            label: "MSM Entertainment",
            href: "#systems",
            projectId: "msm-entertainment",
          },
          {
            label: "Receipt OCR",
            href: "#ai-lab",
            projectId: "receipt-ocr",
          },
        ],
      },
      {
        title: "Connect",
        links: [
          { label: "GitHub", href: "https://github.com/knightking18-kss", external: true },
          {
            label: "LinkedIn",
            href: "https://www.linkedin.com/in/ashish-kumar-a720b7323?utm_source=share_via&utm_content=profile&utm_medium=member_android",
            external: true,
          },
          { label: "Email", href: "#contact", action: "contact" },
        ],
      },
      {
        title: "Quick Actions",
        links: [
          { label: "Command Palette (/)", href: "#", action: "palette" },
          { label: "Copy email address", href: "#", action: "copy-email" },
          { label: "Back to top", href: "#top" },
        ],
      },
    ],
  },
};
