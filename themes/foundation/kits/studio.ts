/**
 * The Studio kit: a portfolio site for a design practice, made from Foundation's page layouts. Home, Work, Process,
 * About and Contact, with the shared header and footer listing them.
 */
import type { SiteKit } from '@catalogue/content';
import { kitPage, pageLink, sampleImage, siteKit } from '@catalogue/content-dsl';
import { teamWithPortraits } from '../defaults';

export const STUDIO_KIT: SiteKit = siteKit(
  {
    id: 'studio',
    name: 'Studio',
    description:
      'A portfolio for a design or architecture practice: Home leads with the work, then a Work gallery of projects, a step-by-step Process page, About with the team, and Contact with a consultation enquiry form.',
    siteTypes: ['portfolio', 'business'],
    tags: ['portfolio', 'design studio', 'interior design', 'architect', 'architecture', 'photography', 'creative agency', 'project gallery', 'case studies', 'consultation'],
    siteDescription: '{siteName} is a design studio. See the work, how we go about it, and how to start a project.',
    pages: [
      kitPage({ key: 'home', title: 'Home', route: '/', layout: 'home-studio' }),
      kitPage({ key: 'work', title: 'Work', route: '/work/', layout: 'portfolio', description: 'Selected projects by {siteName}.' }),
      kitPage({ key: 'process', title: 'Process', route: '/process/', layout: 'process', description: 'How {siteName} takes a project from the first conversation to handover.' }),
      // The About layout, telling the studio's own story: who does what on a project.
      kitPage({ key: 'about', title: 'About', route: '/about/', description: 'The people behind {siteName}.' }, (b) => [
        b.place('intro.page', { eyebrow: '', heading: '{pageTitle}', lead: 'A small team of designers and a project manager, working from one studio.' }),
        b.place('content.media', {
          eyebrow: 'Our story',
          heading: 'Who takes your project from sketch to site',
          body: ['One designer leads each project from the first visit to the last delivery. A project manager runs the build, and an interior designer chooses and orders every material and piece of furniture.'],
          points: [{ text: 'The same designer from first visit to handover' }, { text: 'A short update every Friday while the work is on' }, { text: 'Every supplier and price agreed in writing' }],
          image: sampleImage('reading', 'A reading corner with a rust armchair beside tall oak shelves'),
          actionLabel: '',
          linkLabel: ''
        }, { variant: { layout: 'media-end' } }),
        b.place('team.grid', { lead: 'Three people, each looking after one part of your project.', people: teamWithPortraits() }, { variant: { tone: 'muted' } }),
        b.place('cta.banner', { heading: 'Meet the designer who would lead your project', primaryLink: pageLink('contact'), secondaryLabel: '' })
      ]),
      // The Contact layout, opening on the visit every other page's button offers.
      kitPage({ key: 'contact', title: 'Contact', route: '/contact/', description: 'Start a project with {siteName}.' }, (b) => [
        b.place('intro.page', { eyebrow: '', heading: '{pageTitle}', lead: 'Most projects start with a two-hour visit to your home.' }),
        b.place('contact.details', {
          eyebrow: '',
          heading: 'Arrange a consultation',
          lead: 'The first visit is two hours in your home for a fixed $350. Email or call, and we reply within two working days to find a date.',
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
