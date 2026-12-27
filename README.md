# Ashish Kumar — Portfolio

A responsive, interactive portfolio for **Ashish Kumar**, a full stack developer and Computer Science student in Kolkata. The design is inspired by Jesus Sandrea's **GitHub Enterprise LP** concept on Dribbble, rebuilt as a lightweight zero-framework static site and personalized with Ashish's real projects, experience and links.

## Highlights

- **Cosmic-violet hero with interactive 3D isometric skill stack** — hover-tilt parallax, clickable layers, explode/collapse toggle, live layer readout and 2D callout labels.
- **Floating glass sub-nav** — scroll-spy highlights the active section and hides once the closing CTA arrives.
- **Alternating dark / light sections** — mesh-gradient showcase cards, AI Copilot bento grid, navy release-checks DAG, measured-impact split card, recognition cards and FAQ.
- **Interactive demos** — sample build pipeline with clickable job logs, animated counters, scroll-lit philosophy quote, release-checks rerun simulator, FAQ tabs/accordion and case-study modals.
- **Portfolio Copilot** — scripted `/stack`, `/projects`, `/availability`, `/architecture` and `/education` prompts plus free-text matching.
- **Command palette** — press `/` or `Ctrl/Cmd + K` to jump anywhere, open case studies, copy the email or toggle the stack.
- **Contact form** — posts to `/api/contact` (Resend) with a prefilled `mailto:` fallback when no mail service is configured.
- **Accessible & responsive** — keyboard-friendly dialogs with focus trapping, ARIA states, skip link, visible focus rings, reduced-motion support and layouts from 360px up.

## Run locally

```bash
npm install
npm run dev        # http://localhost:5173
```

Other scripts:

```bash
npm run build      # production build to /dist
npm run preview    # serve the production build locally
npm run typecheck  # type-check API functions + Vite config
```

## Edit the content

| File | What it controls |
| --- | --- |
| `data.js` | Every headline, skill layer, pipeline stage, FAQ, project case study, footer link and Copilot reply (`window.PORTFOLIO_DATA`) |
| `index.html` | Page metadata, JSON-LD, markup shell and static fallback copy |
| `styles.css` | Design system, 3D isometric stack, layouts, responsive rules and motion |
| `script.js` | All interactions: data binding, stack, pipeline logs, Copilot, FAQ, modals, palette, contact form and scroll-spy |

## Serverless endpoints

The `api/` directory keeps two Vercel functions, also served locally by the Vite middleware in `vite.config.ts`:

- `POST /api/contact` — validates the form, includes a hidden honeypot spam trap, and sends through [Resend](https://resend.com). Copy `.env.example` to `.env` and set `RESEND_API_KEY` and `CONTACT_TO`. Without those keys the UI falls back to opening a prefilled email.
- `GET /api/github` — optional cached proxy for public GitHub repos (`GITHUB_TOKEN`, `GITHUB_USER`), defaulting to `knightking18-kss`.

Never commit `.env`.

## Deploy

`npm run build` outputs a static `dist/` folder with a relative base (`./`), so it works from a domain root or a GitHub Pages sub-path.

### Vercel

1. Import this repo at [vercel.com/new](https://vercel.com/new). Framework preset: **Vite** (`npm run build`, output `dist`).
2. Add `RESEND_API_KEY` and `CONTACT_TO` in Project Settings → Environment Variables for the contact form; `GITHUB_TOKEN` / `GITHUB_USER` are optional.
3. Deploy.

### Any static host

Upload `dist/`. The contact form falls back to `mailto:bd8566987@gmail.com` on hosts that don't run the `api/` functions.
