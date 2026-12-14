import type { APIRoute } from 'astro';

/**
 * Preview builds block crawlers entirely. Set PUBLIC_ALLOW_INDEXING=true for the public
 * production build.
 */
export const GET: APIRoute = ({ site }) => {
  const allow = import.meta.env.PUBLIC_ALLOW_INDEXING === 'true';
  const body = allow
    ? `User-agent: *\nDisallow: /dev/\n\nSitemap: ${new URL('sitemap-index.xml', site).href}\n`
    : 'User-agent: *\nDisallow: /\n';
  return new Response(body, { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
};
