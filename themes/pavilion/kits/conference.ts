/** The Common Ground Forum kit (stub: its owner writes it). */
import type { SiteKit } from '@catalogue/content';
import { kitPage, siteKit } from '@catalogue/content-dsl';

export const CONFERENCE_KIT: SiteKit = siteKit(
  {
    id: 'conference',
    name: 'Common Ground Forum',
    description: 'Common Ground Forum starter.',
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
