/** The Steady Strength kit (solway-personal-trainer). A stub until its author writes it (BRIEF.md, "Kits and routes"). */
import type { SiteKit } from '@catalogue/content';
import { kitPage, siteKit } from '@catalogue/content-dsl';

export const PERSONAL_TRAINER_KIT: SiteKit = siteKit(
  {
    id: 'solway-personal-trainer',
    name: 'Steady Strength',
    description: 'Stub.',
    siteTypes: ['business'],
    tags: ['personal trainer', 'fitness', 'coaching'],
    siteDescription: '{siteName}',
    pages: [kitPage({ key: 'home', title: 'Home', route: '/' }, (b) => [b.place('hero.split', {})])]
  },
  {
    header: (b) => [b.place('shell.header', { siteName: '{siteName}' })],
    footer: (b) => [b.place('shell.footer', { siteName: '{siteName}', copyright: '© {year} {siteName}.' })]
  }
);
