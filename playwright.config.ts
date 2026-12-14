import { defineConfig } from '@playwright/test';

/**
 * Accessibility (axe, WCAG 2.2 AA) and screenshot checks against the production build,
 * at mobile (360px) and desktop (1280px) widths. Run `npm run build` first.
 * Screenshots land in test-results/screens/ for visual review.
 * Set PLAYWRIGHT_CHROMIUM_PATH to use an already-installed Chromium instead of
 * `npx playwright install` (for example in cloud sessions).
 */
export default defineConfig({
  testDir: './tests',
  reporter: [['list']],
  use: {
    baseURL: 'http://localhost:4329',
    launchOptions: { executablePath: process.env.PLAYWRIGHT_CHROMIUM_PATH || undefined },
  },
  projects: [
    {
      name: 'mobile',
      use: { viewport: { width: 360, height: 780 }, isMobile: true, hasTouch: true },
    },
    { name: 'desktop', use: { viewport: { width: 1280, height: 800 } } },
  ],
  webServer: {
    command: 'npx astro preview --port 4329 --ignore-lock',
    url: 'http://localhost:4329/robots.txt',
    reuseExistingServer: false,
  },
});
