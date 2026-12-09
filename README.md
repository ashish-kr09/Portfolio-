# Ashish Kumar — Portfolio

A single-page personal portfolio for **Ashish Kumar**, a Computer Science
student in Kolkata. Editorial and quiet by design: one huge serif name in
the hero, everything else restrained. Built with Vite + React + TypeScript
+ Tailwind CSS. No animation libraries — CSS transitions and keyframes only.

## Run it locally

```bash
npm install
npm run dev        # http://localhost:5173
```

Other scripts:

```bash
npm run build      # type-checks, then builds to /dist
npm run preview    # serves the production build locally
npm run typecheck  # TypeScript only
```

## Customise everything from two files

All text lives in data files — you should never need to touch a component
just to change words:

| File | What to edit |
| --- | --- |
| `src/data/profile.ts` | Name, hero sentence, email, GitHub username, experience, education, skills, LinkedIn / resume URLs |
| `src/data/projects.ts` | The three featured projects (name, one-line stack description, bullets, repo URL) |

Components (`src/components/`): `Header`, `Hero`, `ProjectRow`, `Projects`,
`Timeline`, `SkillList`, `Contact`, `Footer`.

Things worth knowing:

- **Theme** follows the device (`prefers-color-scheme`) and can be toggled
  manually in the header. The manual choice persists in `localStorage`
  under the key `ashish-theme` and is applied before first paint
  (inline script in `index.html`) so there's no flash of wrong theme.
- **Palette** is defined as CSS variables at the top of `src/index.css`
  (`--bg`, `--ink`, `--muted`, `--line`, `--accent`, `--card`) for both
  light and dark. Change them there and Tailwind utilities follow.
- **Motion** is deliberately minimal: the hero name rising from a mask on
  page load, and hover/click responses (project rows, links, buttons).
  Everything is disabled under `prefers-reduced-motion`.
- **GitHub auto-sync**: on load the site fetches your public repos from
  `https://api.github.com/users/knightking18-kss/repos`, skips forks and
  the three featured projects, and appends the rest as extra project rows
  (prettified name, description, language, stars, "View code" link).
  Results are cached in `sessionStorage` for the tab session, and any
  failure silently falls back to the static list. To raise the GitHub API
  rate limit, copy `.env.example` to `.env` and set `VITE_GITHUB_TOKEN`
  (a token with no scopes is enough; **never commit `.env`**).

## Before you deploy — replace these

- [ ] **Site URL** in `index.html` (`og:url`) and the `og:image` — add a
      1200×630 share image as `public/og-image.png`.
- [ ] **LinkedIn URL** — set `linkedinUrl` in `src/data/profile.ts`
      (the button appears automatically once set; also add it to the
      JSON-LD `sameAs` list in `index.html`).
- [ ] **Resume PDF** — drop the file in `public/` (e.g. `public/resume.pdf`)
      and set `resumeUrl` in `profile.ts`.
- [ ] **Photo** — none is used by default (the design is type-led). If you
      want one, add it under `public/` and place it in the hero/contact.
- [ ] **Project screenshots** — optional; add images under `public/` and
      extend `ProjectRow` to show them when a row expands.
- [ ] **Favicon** — `public/favicon.svg` is a placeholder "A"; swap in your
      own mark.

## Deploy

The build output is a static `/dist` folder. `vite.config.ts` uses a
relative base (`./`), so it works from a domain root or a sub-path.

### Vercel

1. Import the repo at [vercel.com](https://vercel.com/new).
2. Framework preset: **Vite**. Build command `npm run build`, output
   directory `dist` (both auto-detected).
3. Optional: add `VITE_GITHUB_TOKEN` in Project Settings → Environment
   Variables.
4. Deploy. To use your own domain, Project Settings → Domains.

### Netlify

1. New site from Git → pick this repo.
2. Build command `npm run build`, publish directory `dist`.
3. Optional: Site settings → Environment variables →
   `VITE_GITHUB_TOKEN`.
4. Deploy. Custom domains under Domain settings.

### GitHub Pages

Either serve from a `gh-pages` branch:

```bash
npm run build
npx gh-pages -d dist      # one-off publish of the build output
```

then enable *Settings → Pages → Deploy from branch → `gh-pages`*; or use
the official Actions workflow (`actions/deploy-pages`) with
`npm run build` as the build step. Because the base is `./`, asset paths
resolve correctly under `https://<user>.github.io/<repo>/` with no config
changes.

## Accessibility notes

Semantic landmarks (`header`, `nav`, `main`, `footer`), a skip link,
visible `:focus-visible` outlines, AA-contrast palette in both themes,
real `<button aria-expanded aria-controls>` accordion rows, a skeleton
loading state with `role="status"`, and full `prefers-reduced-motion`
support. Collapsed project panels leave the tab order via delayed
`visibility` so keyboard users never land on hidden links.
