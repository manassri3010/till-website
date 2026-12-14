# Till

**Concept project.** Till is a fictional payments company: point of sale, online store, invoices
and the hardware to run them. The company, products, prices and customers are all made up. This
site is a portfolio piece showing interaction design and front-end build.

## Run it

Requires Node 22.12 or newer.

```sh
npm install
npm run dev          # http://localhost:4321
npm run verify       # type check, contrast check, lint, build, accessibility tests
```

For the accessibility tests, install a browser once with `npx playwright install chromium`, or set
`PLAYWRIGHT_CHROMIUM_PATH` to an existing Chromium.

## Stack

Astro, Svelte islands for heavy interactive pieces, GSAP for scroll motion, Playwright and axe
for accessibility checks. Design tokens live in `src/styles/tokens.css`; the sitemap lives in
`src/data/pages.ts`.

## Project docs

- `CLAUDE.md`: the brief.
- `STATUS.md`: roadmap and what is done.
- `DECISIONS.md`: decisions log.
