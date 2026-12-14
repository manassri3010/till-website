# Till website: project brief for Claude Code

Read this whole file before doing anything.

## 1. What this is

**Till** is a **fictional** payments company: a payments app (point of sale, online store,
invoices, dashboard) that also sells payment hardware (reader, terminal, register, kiosk).
This site is a **portfolio piece** by Manas Srivastava. The main reference for the kind of site
is a large payments-company marketing site with heavy motion and interaction. Match that level
of craft, not its look, words or layouts.

- Every page carries the concept notice (`site.conceptNotice` in `src/data/site.ts`; the footer
  shows it). The README says it too.
- Prices, specs, customer stories and numbers may be invented, but must be **plausible and
  clearly sample data**. Never name real companies as customers or partners.
- This repo started from code Manas wrote for an earlier, cancelled client project. **Nothing
  from that client may appear here**: no names, products, copy, documents, colours or logos.

## 2. Brand

- Name: **Till**. Wordmark: the word plus an orange dot (`src/components/Logo.astro`).
- Colours: **black, white and orange**. Every value lives in `src/styles/tokens.css`; nothing
  hard-coded in components. Bright orange (#ff5a1f) fails AA as small text on white, so on light
  surfaces it is for fills, lines and large type; small orange text uses `--color-light-accent-text`.
- Type: Inter (display and body), Instrument Serif italic as the accent face, system monospace
  for eyebrow labels. Self-hosted via Fontsource only.
- Do not imitate the reference site's branding: no blue, no square box logo, no copied copy.

## 3. The interaction house rule

"Every element of the website is interactive." In practice:

1. Every card reacts to hover **and** focus.
2. Numbers count up when they come into view.
3. Charts draw in and show detail on hover or focus.
4. Images have parallax or a reveal.
5. Links and buttons have motion states.
6. Each section has its own entrance choreography.
7. Every device drawing can be tapped or clicked to do something.
8. Everything works by keyboard and touch and respects `prefers-reduced-motion`. Anything that
   moves on its own for more than 5 seconds gets a pause control.

Heavy demos load lazily (Svelte islands with `client:visible`).

## 4. Stack

- Astro (static), Svelte islands for heavy interactive pieces, GSAP for scroll motion.
- Hardware is drawn in SVG/CSS, not photographed.
- Tests: Playwright + axe (WCAG 2.2 AA) at 360px and 1280px. `npm run verify` runs everything.
- Hosting: TBC (Vercel or Netlify, free tier). See DECISIONS.md.
- Ask before adding any other dependency or service.

## 5. Rules that stay strict

- No backend, analytics, tracking scripts, chat tools or CRMs. Forms validate and go to
  /thank-you/; nothing is sent. Cookie banner keeps everything optional off.
- No AI-generated people, and no fake customer photos presented as real.
  Generated food, venue and object shots are fine if logged in STATUS.md.
- Photos need a licence that allows portfolio use. Log the source of every image in STATUS.md.
- Semantic HTML, mobile-first (360px up), keyboard operable, visible focus, skip link.
- One `h1` per page, unique title and description, canonical URL, sitemap from `src/data/pages.ts`.
- Never commit credentials, or anything from the earlier client project.

## 6. How to work with Manas

- One branch and one pull request per piece of work (`feat/<slug>`). Never push to `main`.
- After each piece: run `npm run verify`, look at mobile and desktop screenshots, and report back
  in two or three sentences with screenshots. Wait for Manas before starting the next piece.
- Keep `STATUS.md` (roadmap and what is done) and `DECISIONS.md` (what was decided, when,
  by whom) up to date in the same pull request.
- When a page is built, flip its phase to `built` in `src/data/pages.ts` so it appears in menus.
