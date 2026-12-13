/**
 * Purlin's patterns: a section or a few that answer one question a customer has, inserted into any page. They place
 * the theme's own components with the sample copy those components carry.
 */
import type { Pattern } from '@catalogue/content';
import { pageLink, pattern } from '@catalogue/content-dsl';

export const PURLIN_PATTERNS: Pattern[] = [
  pattern({ id: 'service-hero', name: 'Service hero with facts', description: 'The service and the area in the heading, a quote button and a link to the services, and a strip of the practical facts under it.', category: 'hero', tags: ['hero', 'service', 'trade', 'phone', 'quote', 'area'] }, (b) => [
    b.place('hero.split', { primaryLabel: 'Request a quote', primaryLink: pageLink('contact'), secondaryLabel: 'See our services', secondaryLink: pageLink('services') }),
    b.place('block.facts', {}, { variant: { tone: 'muted' } })
  ]),

  pattern({ id: 'services-and-quote', name: 'Services and a quote action', description: 'Ruled rows of the main services, then a banner inviting the visitor to ask for a quote.', category: 'content', tags: ['services', 'features', 'quote', 'cta', 'trade'] }, (b) => [
    b.place('features.grid', { eyebrow: 'What we do', heading: 'Our services' }),
    b.place('cta.banner', { primaryLabel: 'Request a quote', primaryLink: pageLink('contact') })
  ]),

  pattern({ id: 'how-a-job-runs', name: 'How a job runs', description: 'Three to five numbered steps from the first call to the finished job.', category: 'content', tags: ['process', 'steps', 'how it works', 'what happens next'] }, (b) => [
    b.place('content.steps', { eyebrow: 'How a job runs', heading: 'From first call to finished work' }, { variant: { tone: 'muted' } })
  ]),

  pattern({ id: 'service-area', name: 'Service area', description: 'Where the business works, with the hours and phone, beside a map that shows once a location is set.', category: 'content', tags: ['area', 'location', 'suburbs', 'map', 'hours'] }, (b) => [
    b.place('layout.split', {}, {
      slots: {
        primary: [b.place('block.facts', { heading: 'Where we work', items: [
          { label: 'Areas', value: 'Milltown, Ashby and Thornbury' },
          { label: 'Hours', value: 'Mon to Fri, 8:00 to 17:00' },
          { label: 'Phone', value: '(555) 010-0100', link: { type: 'tel', target: '+15550100100' } }
        ] })],
        secondary: [b.place('block.map', {})]
      }
    })
  ]),

  pattern({ id: 'quote-request', name: 'Quote request with contact details', description: 'A short request form beside the phone number, hours and area.', category: 'conversion', tags: ['contact', 'form', 'quote', 'booking', 'request', 'phone'] }, (b) => [
    b.place('layout.split', {}, {
      slots: {
        primary: [b.place('contact.details', { eyebrow: '', heading: 'Call or visit' })],
        secondary: [b.place('contact.form', { eyebrow: '', heading: 'Send the details', privacyNotice: ['We use these details to reply to your request. Please leave out payment details and access codes.'] })]
      }
    })
  ]),

  pattern({ id: 'questions-then-call', name: 'Questions, then a call to action', description: 'Frequently asked questions in ruled rows, then a closing banner.', category: 'content', tags: ['faq', 'questions', 'cta', 'help'] }, (b) => [
    b.place('faq.list', { eyebrow: 'Before you book', heading: 'Common questions' }),
    b.place('cta.banner', { heading: 'Still have a question?', primaryLabel: 'Contact us', primaryLink: pageLink('contact') })
  ])
];
