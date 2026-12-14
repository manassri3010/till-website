import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';
import { isExcludedFromSitemap } from './src/data/pages';

// Placeholder domain until hosting is chosen (DECISIONS.md #4).
const site = 'https://till.example';

export default defineConfig({
  site,
  trailingSlash: 'always',
  build: { format: 'directory' },
  prefetch: { prefetchAll: false, defaultStrategy: 'hover' },
  integrations: [
    sitemap({
      // Planned, utility and dev pages never go in the sitemap.
      filter: (url) => !isExcludedFromSitemap(new URL(url).pathname),
    }),
  ],
});
