/** The Willow Counselling kit (solway-therapist). A stub until its author writes it (BRIEF.md, "Kits and routes"). */
import type { SiteKit } from '@catalogue/content';
import { kitPage, siteKit } from '@catalogue/content-dsl';

export const THERAPIST_KIT: SiteKit = siteKit(
  {
    id: 'solway-therapist',
    name: 'Willow Counselling',
    description: 'Stub.',
    siteTypes: ['business'],
    tags: ['therapy', 'counselling', 'care'],
    siteDescription: '{siteName}',
    pages: [kitPage({ key: 'home', title: 'Home', route: '/' }, (b) => [b.place('hero.split', {})])]
  },
  {
    header: (b) => [b.place('shell.header', { siteName: '{siteName}' })],
    footer: (b) => [b.place('shell.footer', { siteName: '{siteName}', copyright: '© {year} {siteName}.' })]
  }
);
