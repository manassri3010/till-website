/**
 * Site-wide settings. Till is a fictional company: this is a concept project for a
 * portfolio, so every name, price and story on the site is made up (see README.md).
 */
export interface PhoneNumber {
  /** As shown to visitors, e.g. "(555) 010-0000". */
  display: string;
  /** For the tel: link, e.g. "+15550100000". */
  href: string;
}

export const site = {
  name: 'Till',
  shortName: 'Till',
  url: 'https://till.example',
  lang: 'en-US',
  /** Working tagline. */
  tagline: 'Everything you sell, in one place.',
  /** Fictional address on a reserved example domain. */
  email: 'hello@till.example',
  /** Fictional company: no phone number. Phone links stay hidden while null. */
  phone: null as PhoneNumber | null,
  regionSwitch: false,
  /** Shown in the footer and the README. */
  conceptNotice:
    'Till is a concept project. The company, products, prices and customers are fictional.',
} as const;
