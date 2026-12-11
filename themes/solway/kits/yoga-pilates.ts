/** The Open Form Studio kit (solway-yoga-pilates). A stub until its author writes it (BRIEF.md, "Kits and routes"). */
import type { SiteKit } from '@catalogue/content';
import { kitPage, siteKit } from '@catalogue/content-dsl';

export const YOGA_PILATES_KIT: SiteKit = siteKit(
  {
    id: 'solway-yoga-pilates',
    name: 'Open Form Studio',
    description: 'Stub.',
    siteTypes: ['business'],
    tags: ['yoga', 'pilates', 'fitness'],
    siteDescription: '{siteName}',
    pages: [kitPage({ key: 'home', title: 'Home', route: '/' }, (b) => [b.place('hero.split', {})])]
  },
  {
    header: (b) => [b.place('shell.header', { siteName: '{siteName}' })],
    footer: (b) => [b.place('shell.footer', { siteName: '{siteName}', copyright: '© {year} {siteName}.' })]
  }
);
