/** The Open Hands Initiative kit (stub: its owner writes it). */
import type { SiteKit } from '@catalogue/content';
import { kitPage, siteKit } from '@catalogue/content-dsl';

export const CHARITY_KIT: SiteKit = siteKit(
  {
    id: 'charity',
    name: 'Open Hands Initiative',
    description: 'Open Hands Initiative starter.',
    siteTypes: ['community'],
    tags: ['community'],
    siteDescription: '{siteName}.',
    pages: [kitPage({ key: 'home', title: 'Home', route: '/' }, (b) => [b.place('intro.page', { heading: '{siteName}' })])]
  },
  {
    header: (b) => [b.place('shell.header', { siteName: '{siteName}' })],
    footer: (b) => [b.place('shell.footer', { siteName: '{siteName}', copyright: '© {year} {siteName}.' })]
  }
);
