# Ashish Kumar — Portfolio

An interactive **3D wireframe corridor portfolio** for **Ashish Kumar**, a
full stack developer and Computer Science student in Kolkata. Scroll or drag
to walk an endless vaulted WebGL gallery; each glowing panel is a live GLSL
artwork for a project, profile section or GitHub repository. Click a piece to
open its detail drawer with animated artwork and specs. Built with Vite +
React + TypeScript + Tailwind CSS, and a zero-dependency WebGL engine
(`src/corridor/engine.ts`, ported from the NULL SIGNAL corridor design).

## The corridor experience

- **3D wireframe corridor** — a vaulted gallery rendered with raw WebGL:
  looping depth rings, longitudinal rails, depth fog, and mouse parallax.
- **Live artwork panels** — six animated fragment shaders (solar afterglow,
  coral drift, violet aurora, cyan caustics, amber striations, magenta waves)
  rendered straight onto perspective-correct 3D quads with glow halos.
- **Six curated pieces + GitHub repos** — GroceryMart, MSM Entertainment,
  Receipt OCR, The Journey (experience & education), Toolkit (skills) and
  Let's Build (contact). Public GitHub repos sync in automatically as extra
  corridor pieces.
- **Full HUD & overlays** — right-edge depth ruler with jump-to-piece ticks,
  active-piece caption, custom hover cursor, numbered Index with filters,
  Detail drawer with prev/next + "View code on GitHub", and a Contact
  overlay wired to the real `/api/contact` endpoint.
- **Dark / light themes** — the WebGL background, wireframe and panels
  crossfade live when the theme changes (`T` shortcut).
- **Controls** — scroll / drag / `↑` `↓` to walk, click or `Enter` to open,
  `I` index, `C` contact, `Esc` close, `←` `→` browse pieces in the drawer.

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
| `src/data/profile.ts` | Name, bio, email, GitHub username, experience, education, skills, LinkedIn / resume URLs |
| `src/data/projects.ts` | The three hand-written projects (name, stack line, summary, bullets, repo URL) |
| `src/data/corridor.ts` | Corridor copy, palettes, shader modes, 3D placements and specs for each piece |
| `src/corridor/engine.ts` | WebGL wireframe corridor engine, GLSL shaders, hit-testing, detail renderer |
| `src/corridor.css` | Corridor HUD, overlays, themes and responsive styles |

Components: `CorridorPortfolio` (canvas + HUD + state), `CorridorIndexOverlay`,
`CorridorDetailOverlay`, `CorridorContactOverlay`. The previous editorial
sections (`Header`, `Hero`, `Projects`, `Timeline`, `SkillList`, `Contact`,
`Footer`) are still in `src/components/` but are no longer mounted by
`App.tsx`.

Serverless endpoints (`api/`): `github.ts` (GET `/api/github`) and
`contact.ts` (POST `/api/contact`). They run automatically on Vercel, and
`npm run dev` serves them locally through a small Vite middleware plugin.

Things worth knowing:

- **Theme** follows the device (`prefers-color-scheme`) and can be toggled
  manually with the HUD button or `T`. The manual choice persists in
  `localStorage` under the key `ashish-theme` and is applied before first
  paint (inline script in `index.html`) so there's no flash of wrong theme.
  The WebGL background crossfades between `#050506` and `#f1f0ec`.
- **Corridor palette** lives in `src/corridor.css` as `--c-*` variables
  scoped to `.corridor-app` for both light and dark themes. The old
  editorial palette in `src/index.css` (`--bg`, `--ink`, `--muted`, …) is
  untouched.
- **Motion** is the centrepiece: an inertial WebGL camera, live shader
  panels, animated hover cursor, depth-fog rails, overlay transitions and a
  caption swap animation. All CSS animation/transition durations are
  collapsed under `prefers-reduced-motion`.
- **GitHub auto-sync**: on load the site asks `/api/github` for your public
  repos (server-side proxy with edge caching and an optional `GITHUB_TOKEN`).
  If the API isn't available (e.g. GitHub Pages), it falls back to fetching
  `https://api.github.com/users/knightking18-kss/repos` directly. Forks and
  the three featured projects are skipped, and the rest are appended as
  extra corridor pieces (prettified name, description, language, stars,
  "View code" link). Results are cached in `sessionStorage` for the tab
  session, and any failure silently falls back to the six curated pieces.
- **Contact form**: the form in the Contact overlay (`C`) posts to
  `/api/contact`, which validates the fields (with a hidden honeypot spam
  trap) and sends the message through [Resend](https://resend.com). Copy
  `.env.example` to `.env` and set `RESEND_API_KEY` and `CONTACT_TO`. On
  static hosts without serverless functions the form shows a fallback
  message pointing to the direct email link. **Never commit `.env`**.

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

Semantic HUD landmarks, `aria-label` / `aria-expanded` / `aria-controls`
on the pill controls, `role="dialog" aria-modal="true"` overlays with
`aria-labelledby`, `aria-current` on the active depth-ruler tick, a
`role="status"` / `role="alert"` contact form status, a WebGL fallback
message with a direct email link, visible `:focus-visible` outlines, and
`prefers-reduced-motion` support for CSS motion. The overlay sheets are
keyboard scrollable and all controls work with `Tab` / `Enter` / `Space`
and the documented shortcuts.
