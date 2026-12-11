/** The Move Well Practice kit (solway-physiotherapist). A stub until its author writes it (BRIEF.md, "Kits and routes"). */
import type { SiteKit } from '@catalogue/content';
import { kitPage, siteKit } from '@catalogue/content-dsl';

export const PHYSIOTHERAPIST_KIT: SiteKit = siteKit(
  {
    id: 'solway-physiotherapist',
    name: 'Move Well Practice',
    description: 'Stub.',
    siteTypes: ['business'],
    tags: ['physiotherapy', 'rehabilitation', 'care'],
    siteDescription: '{siteName}',
    pages: [kitPage({ key: 'home', title: 'Home', route: '/' }, (b) => [b.place('hero.split', {})])]
  },
  {
    header: (b) => [b.place('shell.header', { siteName: '{siteName}' })],
    footer: (b) => [b.place('shell.footer', { siteName: '{siteName}', copyright: '© {year} {siteName}.' })]
  }
);
