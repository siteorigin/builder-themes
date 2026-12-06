/**
 * The Studio kit: a portfolio site for a design practice, made from Foundation's page layouts. Home, Work, Process,
 * About and Contact, with the shared header and footer listing them.
 */
import type { SiteKit } from '@catalogue/content';
import { kitPage, pageLink, siteKit } from '@catalogue/content-dsl';

export const STUDIO_KIT: SiteKit = siteKit(
  {
    id: 'studio',
    name: 'Studio',
    description: 'A portfolio for a design practice: the work first, then how you work, who you are and how to reach you.',
    tags: ['portfolio', 'studio', 'design', 'architecture', 'photography'],
    siteDescription: '{siteName} is a design studio. See the work, how we go about it, and how to start a project.',
    pages: [
      kitPage({ key: 'home', title: 'Home', route: '/', layout: 'home-studio' }),
      kitPage({ key: 'work', title: 'Work', route: '/work/', layout: 'portfolio', description: 'Selected projects by {siteName}.' }),
      kitPage({ key: 'process', title: 'Process', route: '/process/', layout: 'process', description: 'How {siteName} takes a project from the first conversation to handover.' }),
      kitPage({ key: 'about', title: 'About', route: '/about/', layout: 'about', description: 'The people behind {siteName}.' }),
      // The Contact layout, opening on the visit every other page's button offers.
      kitPage({ key: 'contact', title: 'Contact', route: '/contact/', description: 'Start a project with {siteName}.' }, (b) => [
        b.place('intro.page', { eyebrow: '', heading: '{pageTitle}', lead: '' }),
        b.place('contact.details', {
          eyebrow: '',
          heading: 'Arrange a consultation',
          lead: 'Tell us which rooms you are planning and roughly when. The first visit is two hours in your home for a fixed $350, and we reply within two working days to find a date.',
          actionLabel: 'Email about a visit'
        }),
        b.place('contact.form', { eyebrow: '', endpoint: '', accessKey: '' }, { variant: { tone: 'muted' } })
      ])
    ]
  },
  {
    header: (b) => [b.place('shell.header', { siteName: '{siteName}', ctaLabel: 'Start a project', ctaLink: pageLink('contact') })],
    footer: (b) => [b.place('shell.footer', { siteName: '{siteName}', tagline: 'Interior design, space planning and furnishing for homes and small workplaces.', copyright: '© {year} {siteName}.' })]
  }
);
