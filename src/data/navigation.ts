/**
 * Navigation built from src/data/pages.ts. Items only appear once their page is built,
 * so menus never link to a missing page.
 */
import { getPage, publicPages, type PageRef, type SitePage } from './pages';

export interface NavItem {
  label: string;
  href: string;
  /** Drop-down children; the parent link is repeated as the first child. */
  children?: SitePage[];
}

function group(parent: PageRef, children: PageRef[]): NavItem | null {
  const [top, ...rest] = publicPages([parent, ...children]);
  if (!top) return null;
  return { label: top.title, href: top.path, children: rest.length ? [top, ...rest] : undefined };
}

function single(ref: PageRef): NavItem | null {
  const [page] = publicPages([ref]);
  return page ? { label: page.title, href: page.path } : null;
}

/** Main menu: Products, Hardware, Industries, Pricing, Customers, Developers. */
export const mainNav: NavItem[] = [
  group('products', ['pos', 'online', 'invoices', 'dashboard']),
  group('hardware', ['hw-reader', 'hw-terminal', 'hw-register', 'hw-kiosk']),
  group('industries', ['ind-food', 'ind-retail', 'ind-beauty']),
  single('pricing'),
  single('customers'),
  single('developers'),
].filter((item): item is NavItem => item !== null);

/** Call-to-action targets. They point at planned pages until those are built (STATUS.md). */
export const primaryCta = { label: 'Get started', href: getPage('get-started').path };
export const salesCta = { label: 'Contact sales', href: getPage('contact-sales').path };

export interface FooterColumn {
  heading: string;
  links: SitePage[];
}

export const footerColumns: FooterColumn[] = [
  { heading: 'Products', links: publicPages(['pos', 'online', 'invoices', 'dashboard']) },
  {
    heading: 'Hardware',
    links: publicPages(['hw-reader', 'hw-terminal', 'hw-register', 'hw-kiosk']),
  },
  { heading: 'Industries', links: publicPages(['ind-food', 'ind-retail', 'ind-beauty']) },
  {
    heading: 'Company',
    links: publicPages(['about', 'customers', 'developers', 'pricing', 'case-study']),
  },
  { heading: 'Legal', links: publicPages(['privacy', 'cookies', 'terms']) },
].filter((column) => column.links.length > 0);
