/**
 * Purlin's page layouts: the pages a trade or local-service site is made of, each a few components in an order that
 * answers the visitor's questions (what do you do, where, how do I reach you, what happens next). `intro` is the one
 * the Builder starts a new page with; the rest are offered by Add page and the assistant.
 */
import type { PageLayout } from '@catalogue/content';
import { pageLayout, pageLink } from '@catalogue/content-dsl';

export const PURLIN_LAYOUTS: PageLayout[] = [
  pageLayout({ id: 'intro', name: 'Page introduction', description: 'A page title with its breadcrumb and a short plain introduction.', category: 'other', tags: ['page', 'title', 'blank', 'intro'] }, (b) => [
    b.place('intro.page', { eyebrow: '', heading: '{pageTitle}', lead: '' })
  ]),

  pageLayout({ id: 'services', name: 'Services', description: 'What the business does, as ruled rows a customer can scan, then how a job runs and a way to ask.', category: 'services', tags: ['services', 'trade', 'repair', 'installation', 'what we do'] }, (b) => [
    b.place('intro.page', { eyebrow: 'What we do', heading: '{pageTitle}', lead: 'Plain descriptions of each job, so you can tell whether we can help before you call.' }),
    b.place('features.grid', { eyebrow: '', heading: 'Our services', lead: '' }),
    b.place('content.steps', { eyebrow: 'How a job runs', heading: 'From first call to finished work', lead: '' }, { variant: { tone: 'muted' } }),
    b.place('cta.banner', { primaryLabel: 'Ask for a quote', primaryLink: pageLink('contact') })
  ]),

  pageLayout({ id: 'about', name: 'About', description: 'Who is behind the business, how it works and where it works, with the people and a way to get in touch.', category: 'about', tags: ['about', 'team', 'company', 'who we are', 'local'] }, (b) => [
    b.place('intro.page', { eyebrow: 'About', heading: '{pageTitle}', lead: 'Who you will deal with, how we work and the area we cover.' }),
    b.place('content.media', { eyebrow: 'How we work', heading: 'A local business, run plainly', points: [{ text: 'You deal with the people who do the work.' }, { text: 'We explain the job and the cost before we start.' }, { text: 'We tidy up when we are done.' }] }),
    b.place('team.grid', { eyebrow: 'The people', heading: 'Who you will meet', lead: '' }, { variant: { tone: 'muted' } }),
    b.place('cta.banner', { primaryLabel: 'Get in touch', primaryLink: pageLink('contact') })
  ]),

  pageLayout({ id: 'contact', name: 'Contact', description: 'How to reach the business first (phone, hours, area), then a short enquiry form.', category: 'contact', tags: ['contact', 'quote', 'enquiry', 'phone', 'request', 'booking'] }, (b) => [
    b.place('intro.page', { eyebrow: 'Contact', heading: '{pageTitle}', lead: 'Call, or send the details and we will come back to you.' }),
    b.place('layout.split', {}, {
      slots: {
        primary: [b.place('contact.details', { eyebrow: '', heading: 'Reach us' })],
        secondary: [b.place('contact.form', { eyebrow: '', heading: 'Send the details' })]
      }
    })
  ]),

  pageLayout({ id: 'pricing', name: 'Pricing', description: 'Packages or a price list the owner supplies, what each includes, and a note on what changes a price.', category: 'pricing', tags: ['pricing', 'prices', 'packages', 'rates', 'quote'] }, (b) => [
    b.place('intro.page', { eyebrow: 'Prices', heading: '{pageTitle}', lead: 'What a job costs, what is included and what can change it.' }),
    b.place('pricing.plans', { eyebrow: '', heading: 'Packages', lead: '' }),
    b.place('faq.list', { eyebrow: 'Before you book', heading: 'About our prices' }, { variant: { tone: 'muted' } })
  ]),

  pageLayout({ id: 'faq', name: 'FAQ', description: 'Questions customers ask before they book, answered plainly, with a way to ask another.', category: 'faq', tags: ['faq', 'questions', 'answers', 'help'] }, (b) => [
    b.place('intro.page', { eyebrow: 'Questions', heading: '{pageTitle}', lead: 'The things people ask before they book.' }),
    b.place('faq.list', { eyebrow: '', heading: 'Common questions' }),
    b.place('cta.banner', { heading: 'Another question?', primaryLabel: 'Contact us', primaryLink: pageLink('contact') })
  ])
];
