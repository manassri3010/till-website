/**
 * Till sitemap as data: the single source of truth for navigation, the footer,
 * breadcrumbs, robots rules and the XML sitemap.
 *
 * Phases:
 *   built   - the page exists: indexed (in production builds), in navigation, in the sitemap.
 *   planned - on the roadmap (see STATUS.md). Not linked from navigation until built.
 *
 * Flip a page to `built` in the same pull request that adds it.
 */
export type Phase = 'built' | 'planned';

export type SectionKey =
  'home' | 'products' | 'hardware' | 'industries' | 'pricing' | 'resources' | 'company' | 'legal';

export interface SitePage {
  /** Short stable key used in code, e.g. "hw-kiosk". */
  ref: string;
  /** Page name as used in navigation. */
  title: string;
  path: string;
  phase: Phase;
  section: SectionKey;
  /** One-line summary, used by menus and cards. */
  blurb?: string;
}

export const pages = [
  { ref: 'home', title: 'Home', path: '/', phase: 'built', section: 'home' },

  { ref: 'products', title: 'Products', path: '/products/', phase: 'planned', section: 'products' },
  {
    ref: 'pos',
    title: 'Point of sale',
    path: '/products/point-of-sale/',
    phase: 'planned',
    section: 'products',
    blurb: 'Take payments and run the counter.',
  },
  {
    ref: 'online',
    title: 'Online store',
    path: '/products/online/',
    phase: 'planned',
    section: 'products',
    blurb: 'Sell online with the same catalog.',
  },
  {
    ref: 'invoices',
    title: 'Invoices',
    path: '/products/invoices/',
    phase: 'planned',
    section: 'products',
    blurb: 'Send a bill, get paid by link.',
  },
  {
    ref: 'dashboard',
    title: 'Dashboard',
    path: '/products/dashboard/',
    phase: 'planned',
    section: 'products',
    blurb: 'Sales, stock and staff in one view.',
  },

  { ref: 'hardware', title: 'Hardware', path: '/hardware/', phase: 'planned', section: 'hardware' },
  {
    ref: 'hw-reader',
    title: 'Till Reader',
    path: '/hardware/reader/',
    phase: 'planned',
    section: 'hardware',
    blurb: 'Pocket-size tap and chip.',
  },
  {
    ref: 'hw-terminal',
    title: 'Till Terminal',
    path: '/hardware/terminal/',
    phase: 'planned',
    section: 'hardware',
    blurb: 'Handheld, with receipts.',
  },
  {
    ref: 'hw-register',
    title: 'Till Register',
    path: '/hardware/register/',
    phase: 'planned',
    section: 'hardware',
    blurb: 'Two screens for the counter.',
  },
  {
    ref: 'hw-kiosk',
    title: 'Till Kiosk',
    path: '/hardware/kiosk/',
    phase: 'planned',
    section: 'hardware',
    blurb: 'Self-serve ordering and pay.',
  },

  {
    ref: 'industries',
    title: 'Industries',
    path: '/industries/',
    phase: 'planned',
    section: 'industries',
  },
  {
    ref: 'ind-food',
    title: 'Food and drink',
    path: '/industries/food-and-drink/',
    phase: 'planned',
    section: 'industries',
  },
  {
    ref: 'ind-retail',
    title: 'Retail',
    path: '/industries/retail/',
    phase: 'planned',
    section: 'industries',
  },
  {
    ref: 'ind-beauty',
    title: 'Beauty and services',
    path: '/industries/beauty/',
    phase: 'planned',
    section: 'industries',
  },

  { ref: 'pricing', title: 'Pricing', path: '/pricing/', phase: 'planned', section: 'pricing' },

  {
    ref: 'customers',
    title: 'Customers',
    path: '/customers/',
    phase: 'planned',
    section: 'resources',
  },
  {
    ref: 'developers',
    title: 'Developers',
    path: '/developers/',
    phase: 'planned',
    section: 'resources',
  },

  { ref: 'about', title: 'About', path: '/about/', phase: 'planned', section: 'company' },
  {
    ref: 'get-started',
    title: 'Get started',
    path: '/get-started/',
    phase: 'planned',
    section: 'company',
  },
  {
    ref: 'contact-sales',
    title: 'Contact sales',
    path: '/contact-sales/',
    phase: 'planned',
    section: 'company',
  },
  {
    ref: 'case-study',
    title: 'About this project',
    path: '/about-this-project/',
    phase: 'planned',
    section: 'company',
  },

  { ref: 'privacy', title: 'Privacy', path: '/privacy/', phase: 'planned', section: 'legal' },
  { ref: 'cookies', title: 'Cookies', path: '/cookies/', phase: 'planned', section: 'legal' },
  { ref: 'terms', title: 'Terms', path: '/terms/', phase: 'planned', section: 'legal' },

  {
    ref: 'thank-you',
    title: 'Thank you',
    path: '/thank-you/',
    phase: 'planned',
    section: 'company',
  },
  { ref: 'not-found', title: 'Page not found', path: '/404/', phase: 'built', section: 'legal' },
] as const satisfies readonly SitePage[];

export type PageRef = (typeof pages)[number]['ref'];

const byRef = new Map<string, SitePage>(pages.map((p) => [p.ref, p]));
const byPath = new Map<string, SitePage>(pages.map((p) => [p.path, p]));

export function getPage(ref: PageRef): SitePage {
  return byRef.get(ref)!;
}

export function getPageByPath(path: string): SitePage | undefined {
  return byPath.get(path.endsWith('/') ? path : `${path}/`);
}

/** Only built pages are public: indexed, in navigation, in the sitemap. */
export function isPublic(page: SitePage): boolean {
  return page.phase === 'built';
}

/** Resolve refs to pages, keeping only built ones, so menus fill in as pages land. */
export function publicPages(refs: readonly PageRef[]): SitePage[] {
  return refs.map(getPage).filter(isPublic);
}

/** Link target for a page, or null while it is still planned (render no link then). */
export function hrefIfBuilt(ref: PageRef): string | null {
  const page = getPage(ref);
  return isPublic(page) ? page.path : null;
}

/** Paths never listed in the XML sitemap: planned, utility and dev pages. */
export function isExcludedFromSitemap(path: string): boolean {
  if (path.startsWith('/dev/')) return true;
  const page = getPageByPath(path);
  if (!page) return true;
  return !isPublic(page) || page.ref === 'thank-you' || page.ref === 'not-found';
}
