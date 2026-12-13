/**
 * The Builder uses intro alone to start a page. The other layouts can stand on their own, even in a project
 * without a Contact page or sample pictures. A page title belongs to the first section that can carry it.
 */
import type { PageLayout } from '@catalogue/content';
import { pageLayout, pageLink, sampleImage } from '@catalogue/content-dsl';
import { defaultItems } from '../defaults';
import { AREAS, EMAIL, HOURS, PHONE, TEL } from '../kits/harbour-details';
import { PRIVACY, requestDesk } from '../kits/request-page';
import {
  areaIndex, call, gardenJobs, gardenSeasons, gardenVisit, kitchenPair, kitchenRecord, officeHours,
  phoneAction, quote, quoteSteps, repairOrPlan, repairSheet, servicesInPictures, visitTasks
} from '../sections';

const title = { heading: '{pageTitle}', headingLevel: 'h1' };
const enquiry = { actionLabel: 'Ask about a visit', actionLink: pageLink('contact') };
const office = [
  { icon: 'phone', label: 'Phone', value: PHONE, link: TEL },
  { icon: 'clock', label: 'Office hours', value: HOURS },
  { icon: 'map-pin', label: 'Service area', value: AREAS },
  { icon: 'mail', label: 'Email', value: EMAIL, link: { type: 'email', target: EMAIL } }
];

export const PURLIN_LAYOUTS: PageLayout[] = [
  pageLayout({ id: 'intro', name: 'Page introduction', description: 'Start with the page title and add sections below it.', category: 'other', tags: ['page', 'title', 'blank', 'intro'] }, (b) => [
    b.place('intro.page', { heading: '{pageTitle}', lead: '' })
  ]),

  pageLayout({ id: 'home', name: 'Trade home', description: 'A telephone number on the sign, two routes into the work, a service list and local coverage.', category: 'home', tags: ['home', 'trade', 'plumber', 'local', 'landing', 'services', 'quote'] }, (b) => [
    b.place('hero.split', {
      eyebrow: '{siteName}', primaryLabel: `Call ${PHONE}`, primaryLink: TEL,
      secondaryLabel: 'See our services', secondaryLink: { type: 'anchor', target: 'our-services' },
      image: sampleImage('harbour-hero')
    }, { variant: { layout: 'pipes' }, overrides: { media: { base: { objectPosition: '50% 30%' } } } }),
    b.place('content.routes', { heading: 'Repair or installation?', routes: repairOrPlan() }, { variant: { layout: 'rows', tone: 'muted' } }),
    b.place('features.grid', { heading: 'Plumbing around the house', lead: '' }, { anchor: 'our-services', variant: { layout: 'sticky-split' } }),
    b.place('contact.areas', { ...areaIndex, heading: 'Are we near you?' }, { variant: { tone: 'brand', layout: 'board' } })
  ]),

  pageLayout({ id: 'services', name: 'Services', description: 'A house cutaway, a service list, the steps of a job and a way to ask for a quote.', category: 'services', tags: ['services', 'trade', 'repair', 'installation', 'what we do'] }, (b) => [
    b.place('intro.page', {
      ...title, eyebrow: 'What we do', lead: 'From the kitchen tap to the hot water cylinder, we trace the problem and explain your options.',
      image: sampleImage('harbour-house'), ...phoneAction
    }, { variant: { layout: 'whole' } }),
    b.place('features.grid', { eyebrow: '', heading: 'Jobs we take on', lead: '' }),
    b.place('content.steps', { lead: '' }, { variant: { tone: 'muted' } }),
    b.place('cta.banner', { ...quote, lead: 'A short description and the nearest town will help us plan a visit.' }, { variant: { tone: 'accent' } })
  ]),

  pageLayout({ id: 'service', name: 'One repair service', description: 'An illustrated scope for a single job, what the visit involves, and answers before the customer calls.', category: 'services', tags: ['repair', 'service detail', 'scope', 'included', 'extras', 'faq'] }, (b) => [
    b.place('content.scope', {
      ...title, eyebrow: 'Leaks and taps', lead: 'Water in a cupboard or a drip that keeps coming back? We check the tap and the pipework that feeds it.',
      included: [{ text: 'Find where the leak starts' }, { text: 'Repair the joint or replace the worn part agreed in the quote' }, { text: 'Run the tap and check the repair' }],
      excluded: [{ text: 'Replacing cabinets or flooring' }, { text: 'Moving the sink or fitting a different tap' }],
      note: 'If you want to change the fittings, ask us to quote for them separately.', ...phoneAction
    }, { variant: { layout: 'union' } }),
    b.place('content.steps-media', {
      eyebrow: 'The visit', heading: 'Finding the source of a drip', lead: '',
      steps: [
        { title: 'Show us the damp spot', description: 'Tell us when it appears. We look at the tap, the connections below it and the waste pipe.', image: sampleImage('harbour-hero') },
        { title: 'Agree the repair', description: 'We show you where the water is coming from and explain which parts we can keep.', image: sampleImage('harbour-pipework') },
        { title: 'Check it together', description: 'We run the tap and empty the sink to check the cupboard stays dry.', image: sampleImage('harbour-kitchen') }
      ]
    }, { variant: { tone: 'muted' } }),
    b.place('faq.list', {
      heading: 'Before a tap repair', lead: '', ...enquiry,
      items: [
        { question: 'Can I keep my tap?', answer: 'Often the leak comes from a connection below the tap. We’ll explain the options once we’ve seen it.' },
        { question: 'What should I clear?', answer: 'Leave the cupboard under the sink empty and clear a space beside it for tools.' },
        { question: 'Can you look at another fault on the same visit?', answer: 'Mention it when you call so we can allow time and check which parts to bring.' }
      ]
    }, { variant: { layout: 'stacked' } })
  ]),

  pageLayout({ id: 'areas', name: 'Service areas', description: 'Find a town by its name or a local nickname, then check the office hours and arrange a visit.', category: 'services', tags: ['coverage', 'suburbs', 'area', 'postcode', 'map', 'location', 'towns'] }, (b) => [
    b.place('contact.areas', { ...areaIndex, ...title, eyebrow: 'Harbour Bay and nearby' }, { variant: { layout: 'chart' } }),
    b.place('content.schedule', officeHours, { variant: { tone: 'inverse', layout: 'hours' } })
  ]),

  pageLayout({ id: 'call-out', name: 'Repair call-out', description: 'Put the phone, area and hours first, then the steps of a repair visit and an alternative for planned work.', category: 'landing', tags: ['phone', 'call', 'repair', 'emergency', 'hours', 'visit', 'availability'] }, (b) => [
    b.place('contact.callout', {
      ...title, ...call, eyebrow: 'Repair visits',
      note: 'A visit is arranged once we agree a time with you.', actionLabel: 'Planning a new installation?', actionLink: pageLink('contact')
    }, { variant: { tone: 'brand' } }),
    b.place('content.checklist', {
      heading: 'Have these details handy', lead: 'They help us work out what to bring and how to reach you.',
      items: [
        { title: 'Street and suburb', detail: 'Mention any parking restrictions or shared entrances.' },
        { title: 'What has happened', detail: 'Where is the fault and when did you first notice it?' },
        { title: 'A number to call back', detail: 'Give us the name of the person we’ll meet at the property.' }
      ]
    }, { variant: { mode: 'number' } }),
    b.place('contact.areas', { areas: areaIndex.areas, lead: 'Call to check an address just outside these towns.', facts: [], edgeHeading: '', edgeText: '', ...phoneAction }, { variant: { layout: 'strip', tone: 'muted' } })
  ]),

  pageLayout({ id: 'about', name: 'About', description: 'Open the van doors, introduce the crew and show how they work.', category: 'about', tags: ['about', 'team', 'company', 'who we are', 'local'] }, (b) => [
    b.place('intro.page', {
      ...title, eyebrow: '{siteName}', lead: 'We work on the houses, shops and flats around Harbour Bay.', image: sampleImage('harbour-van'),
      choices: [
        { label: 'First call', note: 'We listen to what you have noticed.' },
        { label: 'On site', note: 'You see what needs fixing and hear the price.' },
        { label: 'Before we go', note: 'We test the work with you and tidy up.' }
      ]
    }, { variant: { layout: 'van' } }),
    b.place('content.media', { heading: 'A visit from our crew', image: sampleImage('harbour-visit'), ...phoneAction }),
    b.place('team.grid', { lead: '' }, { variant: { tone: 'muted', layout: 'rows' } })
  ]),

  pageLayout({ id: 'team', name: 'Team directory', description: 'Roles and people in a compact directory followed by the office number and hours.', category: 'team', tags: ['people', 'staff', 'team', 'directory', 'office', 'contact'] }, (b) => [
    b.place('team.grid', { ...title, eyebrow: 'Who does what' }, { variant: { layout: 'directory' } }),
    b.place('contact.callout', { ...call, heading: 'Talk to the team', lead: 'If you have a question about a visit, tell us your street and the date we came.' }, { variant: { layout: 'line', tone: 'inverse' } })
  ]),

  pageLayout({ id: 'contact', name: 'Contact', description: 'A request sheet with a privacy note beside the phone, hours, area and next steps.', category: 'contact', tags: ['contact', 'quote', 'enquiry', 'phone', 'request', 'booking'] }, (b) =>
    requestDesk(b, {
      intro: { eyebrow: '{siteName}', heading: title.heading, lead: 'Call us or send a few details about the work.' },
      call: { heading: 'Talk it through', items: office },
      form: { heading: 'Send the details', lead: 'Tell us what you’ve noticed and the nearest town.', submitLabel: 'Send request' },
      next: {
        heading: 'After you get in touch',
        steps: [
          { icon: 'inbox', title: 'We read your request', description: 'We check the job and the area.' },
          { icon: 'phone-call', title: 'We get back to you', description: 'We ask about access and discuss a time to visit.' },
          { icon: 'file-text', title: 'We agree a price', description: 'You decide whether to go ahead.' }
        ]
      }
    })
  ),

  pageLayout({ id: 'quote', name: 'Request a quote', description: 'What goes into a quote and a short enquiry form with a phone option and privacy notice.', category: 'contact', tags: ['form', 'budget', 'enquiry', 'estimate', 'quote', 'steps'] }, (b) => [
    b.place('intro.page', {
      ...title, eyebrow: 'Planning a job', lead: 'A short description is enough to start. We’ll arrange a visit if we need to measure up.',
      image: sampleImage('harbour-kitchen'), ...phoneAction
    }, { variant: { layout: 'plate' } }),
    quoteSteps(b, { type: 'anchor', target: 'request' }),
    b.place('contact.form', {
      heading: 'Tell us about the job', lead: 'Include the nearest town and any dates you have in mind.',
      privacyNotice: [PRIVACY], submitLabel: 'Send request', fallbackLabel: `Call ${PHONE}`, fallbackLink: TEL
    }, { variant: { frame: 'sheet', tone: 'muted' }, anchor: 'request' })
  ]),

  pageLayout({ id: 'pricing', name: 'Pricing', description: 'Compare an inspection, a repair and a larger job. Explain what can change the quote.', category: 'pricing', tags: ['pricing', 'prices', 'packages', 'rates', 'quote'] }, (b) => [
    b.place('pricing.plans', {
      ...title, eyebrow: 'How we quote',
      plans: defaultItems('pricing.plans', 'plans', (_, i) => ({
        actionLabel: ['Ask for an inspection', 'Request a repair', 'Plan a refit'][i], actionLink: pageLink('contact')
      }))
    }),
    b.place('faq.list', {
      heading: 'About our prices', lead: '', ...phoneAction,
      items: [
        { question: 'Is there a charge to visit?', answer: 'Ask about the call-out fee when you get in touch. We agree it with you before arranging the visit.' },
        { question: 'How do you price the repair?', answer: 'We look at the time and parts the job needs and give you one figure before we start.' },
        { question: 'What can change the quote?', answer: 'Access, a change of materials or a hidden fault can affect the price. We stop and ask you before carrying on.' }
      ]
    }, { variant: { tone: 'muted' } })
  ]),

  pageLayout({ id: 'estimate', name: 'Visit estimate', description: 'Let customers try a visit fee, quantities and extras. Explain how to get a firm price. All rates are examples.', category: 'pricing', tags: ['estimate', 'calculator', 'costs', 'quote', 'visit', 'extras', 'garden'] }, (b) => [
    b.place('pricing.estimate', { ...title, eyebrow: 'Garden care · Example prices' }, { variant: { tone: 'muted' } }),
    b.place('faq.list', {
      heading: 'Using the estimate', lead: '', actionLabel: 'Ask for a written quote', actionLink: pageLink('contact'),
      items: [
        { question: 'Does this send a request?', answer: 'No. Print the estimate or make a note of the jobs and quantities you chose. Include them when you get in touch.' },
        { question: 'What else affects the price?', answer: 'The distance to the garden, the size of the beds and the route out with the waste all affect how long a visit takes.' },
        { question: 'How do we agree a price?', answer: 'Walk us round the garden and point out the work you have in mind. We’ll put the scope and cost in writing for you to check.' }
      ]
    }, { variant: { layout: 'stacked' } })
  ]),

  pageLayout({ id: 'faq', name: 'FAQ', description: 'Answer questions before a visit. End with a number for anything the list missed.', category: 'faq', tags: ['faq', 'questions', 'answers', 'help', 'phone'] }, (b) => [
    b.place('intro.page', {
      ...title, eyebrow: 'Before you book', lead: 'From the first call to a question after the job, here is how we work.'
    }, { variant: { layout: 'centered' } }),
    b.place('faq.list', { heading: 'Requesting a visit', lead: '', ...enquiry }, { variant: { layout: 'stacked' } }),
    b.place('contact.callout', { ...call, heading: 'Another question?', lead: '' }, { variant: { tone: 'inverse', layout: 'line' } })
  ]),

  pageLayout({ id: 'prepare', name: 'Prepare for a visit', description: 'A checklist to tick or print and a reminder of whom to call if plans change.', category: 'services', tags: ['visit', 'checklist', 'prepare', 'appointment', 'print', 'access'] }, (b) => [
    b.place('content.checklist', {
      ...title, eyebrow: 'On the day', items: visitTasks, note: 'Print this list if you need a copy. Your ticks clear when you reload the page.'
    }, { variant: { layout: 'stack' } }),
    b.place('content.media', {
      eyebrow: 'When we arrive', heading: 'Walk us through the job',
      body: ['Show us what you have noticed and point out any work done here before. We’ll check what needs to change and agree the price with you.'],
      points: [], image: sampleImage('harbour-visit'), ...enquiry
    }, { variant: { tone: 'muted', layout: 'media-end' } })
  ]),

  pageLayout({ id: 'job-sheet', name: 'Job sheet', description: 'Record a fault, the work carried out and the result on a single sheet with a separate panel of facts.', category: 'portfolio', tags: ['service record', 'job sheet', 'repair', 'example', 'work order', 'case study'] }, (b) => [
    repairSheet(b, title.heading),
    b.place('contact.callout', {
      ...call, heading: 'Questions after the visit?', lead: 'Call with the address and date on your invoice so we can find the right job.'
    }, { variant: { tone: 'brand', layout: 'line' } })
  ]),

  pageLayout({ id: 'work', name: 'Completed work', description: 'A filterable portfolio of garden jobs with large photographs, locations and a prompt for the next project.', category: 'portfolio', tags: ['project', 'gallery', 'filter', 'jobs', 'garden', 'work', 'landscaping'] }, (b) => [
    b.place('media.jobs', { ...title, items: gardenJobs(), lead: 'Explore the planting and stonework in four local gardens.' }, { variant: { layout: 'lead' } }),
    b.place('content.media', {
      eyebrow: 'A new project', heading: 'Start with the ground you have',
      body: ['Show us where you like to sit, how you use the garden and what you’d like to keep. We’ll measure the space and agree a brief with you.'],
      points: [], image: sampleImage('fieldline-survey'), actionLabel: 'Request a site visit', actionLink: pageLink('contact')
    }, { variant: { layout: 'media-end', tone: 'muted' } })
  ]),

  pageLayout({ id: 'project', name: 'Before and after', description: 'Tell the story of one room, compare two photographs and list the work and exclusions.', category: 'portfolio', tags: ['project', 'case study', 'room', 'comparison', 'before', 'after', 'renovation'] }, (b) => [
    b.place('content.text', { ...kitchenRecord, ...title }, { variant: { layout: 'default' } }),
    b.place('media.before-after', { ...kitchenPair, heading: 'The same kitchen, from the door' }, { variant: { layout: 'reveal', tone: 'muted' } }),
    b.place('content.scope', {
      heading: 'One room, no walls moved', excludedHeading: 'Kept in place',
      included: [{ text: 'Level the floor and lay tiles' }, { text: 'Fit oak units and a pale worktop' }, { text: 'Arrange the plumbing and electrical work' }],
      excluded: [{ text: 'The window and door openings' }, { text: 'The position of the sink' }],
      actionLabel: 'Discuss a similar job', actionLink: pageLink('contact')
    }, { variant: { layout: 'cupboard' } })
  ]),

  pageLayout({ id: 'site-visit', name: 'First site visit', description: 'Mark details on a garden photograph, explain the walk around the site and invite a visit request.', category: 'services', tags: ['site visit', 'garden', 'survey', 'plan', 'annotated photo', 'brief', 'estimate'] }, (b) => [
    ...gardenVisit(b, title.heading),
    b.place('cta.banner', {
      eyebrow: '', heading: 'Show us your garden', lead: 'Tell us where you are and what you want to change.',
      primaryLabel: 'Request a visit', primaryLink: pageLink('contact')
    }, { variant: { tone: 'accent' } })
  ]),

  pageLayout({ id: 'maintenance', name: 'Seasonal maintenance', description: 'A year on a garden tree, a comparison of care visits and what the first visit involves.', category: 'services', tags: ['garden', 'annual', 'visits', 'seasonal', 'maintenance', 'plans'] }, (b) => [
    b.place('content.steps', {
      ...title, eyebrow: 'Garden care', lead: 'Pick the jobs you need. We plan the visits around the garden and the season.', steps: gardenSeasons
    }, { variant: { layout: 'espalier' } }),
    b.place('pricing.compare', { wordLabels: true }, { variant: { tone: 'muted' } }),
    b.place('content.media', {
      eyebrow: 'Getting started', heading: 'The first walk round', image: sampleImage('fieldline-maintenance'),
      body: ['Show us the path in, the beds you want help with and where to leave the clippings. We’ll write down the jobs and how often to come.'],
      points: [], ...enquiry
    })
  ]),

  pageLayout({ id: 'search', name: 'Site search', description: 'Suggested searches and a way to ask for help if a search comes up empty.', category: 'other', tags: ['find', 'search', 'help', 'services', 'results'] }, (b) => [
    b.place('site.search', {
      ...title, eyebrow: '{siteName}', suggestions: [{ term: 'Hot water' }, { term: 'Repairs' }, { term: 'Millbrook' }],
      actionLabel: 'Ask the office', actionLink: pageLink('contact')
    }, { variant: { layout: 'center', tone: 'muted' } }),
    servicesInPictures(b)
  ])
];
