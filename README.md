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

Components (`src/components/`): `Header`, `Hero`, `Cubes`, `ProjectRow`,
`Projects`, `Timeline`, `SkillList`, `Contact`, `Footer`.

Serverless endpoints (`api/`): `github.ts` (GET `/api/github`) and
`contact.ts` (POST `/api/contact`). They run automatically on Vercel, and
`npm run dev` serves them locally through a small Vite middleware plugin.

Things worth knowing:

- **Theme** follows the device (`prefers-color-scheme`) and can be toggled
  manually in the header. The manual choice persists in `localStorage`
  under the key `ashish-theme` and is applied before first paint
  (inline script in `index.html`) so there's no flash of wrong theme.
- **Palette** is defined as CSS variables at the top of `src/index.css`
  (`--bg`, `--ink`, `--muted`, `--line`, `--accent`, `--card`) for both
  light and dark. Change them there and Tailwind utilities follow.
- **Motion** is deliberately minimal: the hero name rising from a mask on
  page load, drifting 3D cubes behind the hero, a subtle pointer-driven
  tilt on cards/headings, and hover/click responses (project rows, links,
  3D-press buttons). Everything is disabled under `prefers-reduced-motion`.
- **GitHub auto-sync**: on load the site asks `/api/github` for your public
  repos (server-side proxy with edge caching and an optional `GITHUB_TOKEN`).
  If the API isn't available (e.g. GitHub Pages), it falls back to fetching
  `https://api.github.com/users/knightking18-kss/repos` directly. Forks and
  the three featured projects are skipped, and the rest are appended as
  extra project rows (prettified name, description, language, stars, "View
  code" link). Results are cached in `sessionStorage` for the tab session,
  and any failure silently falls back to the static list.
- **Contact form**: the form in `Contact` posts to `/api/contact`, which
  validates the fields (with a hidden honeypot spam trap) and sends the
  message through [Resend](https://resend.com). Copy `.env.example` to
  `.env` and set `RESEND_API_KEY` and `CONTACT_TO`. On static hosts without
  serverless functions the form shows a fallback message pointing to the
  direct email link. **Never commit `.env`**.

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
3. Add environment variables in Project Settings → Environment Variables:
   `GITHUB_TOKEN` (optional, for `/api/github`), `RESEND_API_KEY` and
   `CONTACT_TO` (for the contact form). `GITHUB_USER` is optional and
   defaults to `ashish-kr09`.
4. Deploy. To use your own domain, Project Settings → Domains.

### Netlify

1. New site from Git → pick this repo.
2. Build command `npm run build`, publish directory `dist`.
3. Optional: Site settings → Environment variables →
   `VITE_GITHUB_TOKEN` (for GitHub sync on static hosting).
4. Deploy. Custom domains under Domain settings.

> Netlify and GitHub Pages don't run the Vercel functions in `api/`. The
> GitHub sync falls back to the direct public API, and the contact form
> asks visitors to email you directly. For the Resend form on those hosts,
> port `api/contact.ts` to a Netlify Function or similar.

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
