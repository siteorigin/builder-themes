/** Short, insertable answers to the questions a customer has before, during or after a job. */
import type { Pattern } from '@catalogue/content';
import { pageLink, pattern, sampleImage } from '@catalogue/content-dsl';
import { AREA_SHORT, EMAIL, HOURS, PHONE, TEL } from '../kits/harbour-details';
import { PRIVACY } from '../kits/request-page';
import {
  areaIndex, call, extensionStages, gardenJobs, gardenSeasons, gardenWalk, kitchenPair, kitchenRecord, lightingTabs, officeHours,
  phoneAction, quote, quoteSteps, repairOrPlan, repairSheet, servicesInPictures, visitTasks
} from '../sections';

export const PURLIN_PATTERNS: Pattern[] = [
  pattern({ id: 'service-hero', name: 'Service sign and facts', description: 'A pipe run connects the main jobs. The phone, hours and area sit in a strip below.', category: 'hero', tags: ['hero', 'service', 'trade', 'phone', 'quote', 'area'] }, (b) => [
    b.place('hero.split', {
      eyebrow: '{siteName}', image: sampleImage('harbour-hero'), primaryLabel: 'Request a quote', primaryLink: pageLink('contact'),
      secondaryLabel: 'Explore services', secondaryLink: pageLink('services')
    }, { variant: { layout: 'pipes' }, overrides: { media: { base: { objectPosition: '50% 30%' } } } }),
    b.place('block.facts', {
      heading: '', headingLevel: 'h2',
      items: [{ label: 'Call', value: PHONE, link: TEL }, { label: 'Hours', value: HOURS }, { label: 'Area', value: AREA_SHORT }]
    }, { variant: { tone: 'muted', layout: 'grid' } })
  ]),

  pattern({ id: 'repair-or-plan', name: 'Repair or planned work', description: 'Two sets of signs to recognise, with a different first step for each kind of work.', category: 'content', tags: ['choose', 'routes', 'repair', 'installation', 'enquiry'] }, (b) => [
    b.place('content.routes', { heading: 'Do you need a repair or a quote?', routes: repairOrPlan() }, { variant: { emphasis: 'equal' } })
  ]),

  pattern({ id: 'call-out', name: 'Call-out sign', description: 'A large phone number, the area and office hours, with a second route for planned work.', category: 'conversion', tags: ['call', 'phone', 'repair', 'emergency', 'availability', 'hours'] }, (b) => [
    b.place('contact.callout', { ...call, actionLabel: 'Ask about planned work', actionLink: pageLink('contact') }, { variant: { tone: 'brand' } })
  ]),

  pattern({ id: 'services-and-quote', name: 'Service list and quote', description: 'Ruled service rows beside a heading that stays in view. Finish with the two ways to ask for a price.', category: 'content', tags: ['services', 'features', 'quote', 'cta', 'trade'] }, (b) => [
    b.place('features.grid', {}, { variant: { layout: 'sticky-split' } }),
    b.place('cta.banner', { ...quote, lead: 'Start with the room, the problem and your suburb.' }, { variant: { layout: 'start', tone: 'accent' } })
  ]),

  pattern({ id: 'service-tabs', name: 'Services in pictures', description: 'A tab for each kind of job, with an example and a photograph.', category: 'content', tags: ['services', 'repairs', 'tabs', 'pictures'] }, (b) => [
    servicesInPictures(b)
  ]),

  pattern({ id: 'lighting', name: 'Lighting switches', description: 'A bank of wall switches that show the lighting choices for a kitchen, an office and a garden path.', category: 'content', tags: ['electrician', 'lighting', 'switches', 'tabs', 'photographs'] }, (b) => [
    lightingTabs(b)
  ]),

  pattern({ id: 'job-scope', name: 'What a repair covers', description: 'Separate included work from extras around a pipe fitting, and give the customer a number for questions.', category: 'content', tags: ['service', 'scope', 'included', 'extras', 'terms', 'repair'] }, (b) => [
    b.place('content.scope', {
      eyebrow: 'Repair visit', heading: 'What the price covers',
      note: 'If the job changes, we stop and agree a price for the extra work before carrying on.', ...phoneAction
    }, { variant: { layout: 'union', tone: 'muted' } })
  ]),

  pattern({ id: 'how-a-job-runs', name: 'How a job runs', description: 'Numbered steps from the first call to checking the finished work.', category: 'content', tags: ['process', 'steps', 'how it works', 'what happens next'] }, (b) => [
    b.place('content.steps', { eyebrow: 'How a job runs' }, { variant: { tone: 'muted' } })
  ]),

  pattern({ id: 'service-area', name: 'Check a service area', description: 'A local directory with a base, nearby towns, searchable nicknames, hours and a telephone link.', category: 'conversion', tags: ['area', 'location', 'suburbs', 'map', 'hours', 'postcode', 'coverage'] }, (b) => [
    b.place('contact.areas', areaIndex, { variant: { layout: 'chart' } })
  ]),

  pattern({ id: 'hours', name: 'Office hours', description: 'A weekday and weekend timetable with a number to call and a way to leave a message.', category: 'content', tags: ['opening hours', 'schedule', 'week', 'call', 'office'] }, (b) => [
    b.place('content.schedule', officeHours, { variant: { layout: 'hours', tone: 'inverse' } })
  ]),

  pattern({ id: 'quote-steps', name: 'Getting a written quote', description: 'Explain what to send, what the visit is for and when a customer can choose a start date.', category: 'content', tags: ['process', 'quote', 'estimate', 'steps', 'booking'] }, (b) => [
    quoteSteps(b)
  ]),

  pattern({ id: 'quote-request', name: 'Quote request and phone', description: 'A request sheet with a privacy note beside the office details. Call until the form is connected.', category: 'conversion', tags: ['contact', 'form', 'quote', 'booking', 'request', 'phone'] }, (b) => [
    b.place('layout.split', {}, {
      variant: { sticky: 'pin-primary' },
      slots: {
        primary: [b.place('contact.details', { heading: 'Talk it through', lead: '' }, { variant: { layout: 'desk', tone: 'accent' } })],
        secondary: [b.place('contact.form', {
          heading: 'Request a quote', privacyNotice: [PRIVACY], submitLabel: 'Send request',
          fallbackLabel: `Call ${PHONE}`, fallbackLink: TEL
        }, { variant: { frame: 'sheet' } })]
      }
    })
  ]),

  pattern({ id: 'visit-checklist', name: 'Before the visit', description: 'Customers can tick off preparation tasks or print the list and call to change a time.', category: 'content', tags: ['prepare', 'visit', 'checklist', 'access', 'appointment', 'print'] }, (b) => [
    b.place('content.checklist', { items: visitTasks, note: 'Your ticks stay on this page until you leave or reload it.' })
  ]),

  pattern({ id: 'service-record', name: 'Repair record', description: 'A clipboard with a job description and a visit record. Replace or rearrange the two groups of blocks.', category: 'layout', tags: ['work order', 'record', 'job sheet', 'case study', 'facts', 'slots'] }, (b) => [
    repairSheet(b)
  ]),

  pattern({ id: 'documents', name: 'Forms and checklists', description: 'A pair of downloads and an email address for requesting a copy. Files show as available on request until linked.', category: 'content', tags: ['files', 'pdf', 'downloads', 'documents', 'sheets', 'email'] }, (b) => [
    b.place('layout.split', {}, {
      variant: { divider: 'line', side: 'end', tone: 'muted' },
      slots: {
        primary: [b.place('block.download', { heading: 'Before we visit', headingLevel: 'h2' })],
        secondary: [b.place('block.callout', {
          icon: 'mail', heading: 'Need a copy?', headingLevel: 'h2',
          text: 'Tell us which sheet you need and whether you would like it by email or on paper.',
          actionLabel: 'Email the office', actionLink: { type: 'email', target: EMAIL }
        }, { variant: { tone: 'brand' } })]
      }
    })
  ]),

  pattern({ id: 'questions-then-call', name: 'Questions and a phone line', description: 'Open the first answer and keep the number close for anyone who needs more help.', category: 'conversion', tags: ['faq', 'questions', 'cta', 'help', 'phone'] }, (b) => [
    b.place('faq.list', {}, { variant: { layout: 'stacked' } }),
    b.place('contact.callout', { ...call, heading: 'Another question?', lead: '' }, { variant: { layout: 'line', tone: 'inverse' } })
  ]),

  pattern({ id: 'people', name: 'Who does what', description: 'A directory of the people behind a job. Initials stand in until the portraits are ready.', category: 'social-proof', tags: ['team', 'roles', 'staff', 'directory', 'contact'] }, (b) => [
    b.place('team.grid', {}, { variant: { layout: 'directory', tone: 'muted' } })
  ]),

  pattern({ id: 'feedback', name: 'Customer feedback and sources', description: 'Space for approved quotes, with an optional link to the source. Replace the prompts with the customer’s words.', category: 'social-proof', tags: ['reviews', 'testimonials', 'feedback', 'customers', 'source'] }, (b) => [
    b.place('testimonials.grid', { heading: 'After the job' }, { variant: { layout: 'rows', tone: 'brand' } })
  ]),

  pattern({ id: 'suppliers', name: 'Materials and suppliers', description: 'A ruled grid for supplier names or authorised marks, with room for links.', category: 'social-proof', tags: ['logos', 'badges', 'suppliers', 'manufacturers', 'materials'] }, (b) => [
    b.place('logos.strip', { heading: 'Example suppliers', showNames: true }, { variant: { layout: 'grid', tone: 'muted' } })
  ]),

  pattern({ id: 'before-after', name: 'One room, before and after', description: 'A project note and two views from the same spot. Move the divider to compare them.', category: 'media', tags: ['comparison', 'slider', 'before', 'after', 'renovation', 'project'] }, (b) => [
    b.place('content.text', kitchenRecord, { variant: { layout: 'record' } }),
    b.place('media.before-after', { ...kitchenPair, heading: 'From the kitchen door' }, { variant: { layout: 'reveal', tone: 'muted' } })
  ]),

  pattern({ id: 'work-in-progress', name: 'From plan to handover', description: 'Four stages of an extension seen from one spot in the garden, with a note on each stage.', category: 'content', tags: ['project', 'build', 'steps', 'progress', 'photos', 'case study'] }, (b) => [
    b.place('content.steps-media', {
      eyebrow: 'House extension', heading: 'How the new room took shape', lead: '', steps: extensionStages
    }, { variant: { layout: 'built', tone: 'inverse' } })
  ]),

  pattern({ id: 'jobs', name: 'Completed jobs', description: 'A lead project and three smaller jobs. Filter by trade and open the full pictures.', category: 'media', tags: ['gallery', 'garden', 'jobs', 'work', 'filter', 'portfolio'] }, (b) => [
    b.place('media.jobs', { items: gardenJobs(), actionLabel: 'View all work', actionLink: pageLink('work') }, { variant: { layout: 'lead' } })
  ]),

  pattern({ id: 'annotated-photo', name: 'Site visit in a picture', description: 'Number four points on a photograph and link each one to a note about the job.', category: 'media', tags: ['photo', 'drawing', 'plan', 'notes', 'survey', 'garden', 'details'] }, (b) => [
    b.place('media.annotated', gardenWalk)
  ]),

  pattern({ id: 'seasons', name: 'A year of visits', description: 'Four seasons of garden maintenance arranged along the branches of a trained tree.', category: 'content', tags: ['garden', 'seasons', 'espalier', 'maintenance', 'lawn', 'year'] }, (b) => [
    b.place('content.steps', {
      eyebrow: 'Garden care', heading: 'What needs doing this season?', lead: 'We agree a list for each visit as the garden changes.', steps: gardenSeasons
    }, { variant: { layout: 'espalier', tone: 'muted' } })
  ]),

  pattern({ id: 'compare-visits', name: 'Compare service visits', description: 'Three levels of garden care compared line by line, with written labels for what is included.', category: 'conversion', tags: ['compare', 'services', 'plans', 'packages', 'visits'] }, (b) => [
    b.place('pricing.compare', { wordLabels: true })
  ]),

  pattern({ id: 'estimate', name: 'Visit cost calculator', description: 'Add quantities and extras to a visit fee, then print the estimate. Replace the example prices with your own rates.', category: 'conversion', tags: ['estimate', 'calculator', 'price', 'quote', 'rate', 'extras'] }, (b) => [
    b.place('pricing.estimate', { actionLabel: 'Ask for a written quote', actionLink: pageLink('contact') }, { variant: { tone: 'muted' } })
  ])
];
