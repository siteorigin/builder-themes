/**
 * Purlin's page layouts: the pages a trade or local-service site is made of, each a few components in an order that
 * answers the visitor's questions (what do you do, where, how do I reach you, what happens next). `intro` is the one
 * the Builder starts a new page with; the rest are offered by Add page and the assistant.
 */
import type { PageLayout } from '@catalogue/content';
import { pageLayout, pageLink } from '@catalogue/content-dsl';
import { requestPage } from '../kits/request-page';

export const PURLIN_LAYOUTS: PageLayout[] = [
  pageLayout({ id: 'intro', name: 'Page introduction', description: 'A page title with its breadcrumb and a short plain introduction.', category: 'other', tags: ['page', 'title', 'blank', 'intro'] }, (b) => [
    b.place('intro.page', { eyebrow: '', heading: '{pageTitle}', lead: '' })
  ]),

  pageLayout({ id: 'services', name: 'Services', description: 'What the business does, as ruled rows a customer can scan, then how a job runs and a way to ask.', category: 'services', tags: ['services', 'trade', 'repair', 'installation', 'what we do'] }, (b) => [
    b.place('intro.page', { eyebrow: 'What we do', heading: '{pageTitle}', lead: 'What each job involves, so you can tell whether we can help before you call.' }),
    b.place('features.grid', { eyebrow: '', heading: 'Our services', lead: '' }),
    b.place('content.steps', { eyebrow: 'How a job runs', heading: 'From first call to finished work', lead: '' }, { variant: { tone: 'muted' } }),
    b.place('cta.banner', { primaryLabel: 'Ask for a quote', primaryLink: pageLink('contact') })
  ]),

  pageLayout({ id: 'about', name: 'About', description: 'Who is behind the business, how it works and where it works, with the people and a way to get in touch.', category: 'about', tags: ['about', 'team', 'company', 'who we are', 'local'] }, (b) => [
    b.place('intro.page', { eyebrow: 'About', heading: '{pageTitle}', lead: 'Who you will deal with, how we work and the area we cover.' }),
    b.place('content.media', { eyebrow: 'How we work', heading: 'The people who quote it do it', body: ['We are a small local team. One of us comes to see the job, prices it and stays with it until it is finished.'], points: [{ text: 'You have one person to call.' }, { text: 'We explain the job and the cost before we start.' }, { text: 'We tidy up when we are done.' }] }),
    b.place('team.grid', { eyebrow: 'The people', heading: 'Who you will meet', lead: '', people: [
      { name: 'Jo Marsh', role: 'Owner', bio: 'Visits the job, prices it and answers the phone.' },
      { name: 'Lee Carter', role: 'Lead fitter', bio: 'Does the work and shows you how it went.' },
      { name: 'Ash Bell', role: 'Office', bio: 'Arranges the day and keeps you posted.' }
    ] }, { variant: { tone: 'muted' } }),
    b.place('cta.banner', { primaryLabel: 'Get in touch', primaryLink: pageLink('contact') })
  ]),

  pageLayout({ id: 'contact', name: 'Contact', description: 'The request page: a call card first (phone, hours, area), the request form beside it, and what happens after sending.', category: 'contact', tags: ['contact', 'quote', 'enquiry', 'phone', 'request', 'booking'] }, (b) =>
    requestPage(b, {
      intro: { eyebrow: 'Contact', heading: '{pageTitle}', lead: 'Call us, or send the details and we will come back to you.' },
      call: {
        heading: 'Rather call?',
        items: [
          { icon: 'phone', label: 'Phone', value: '(555) 010-0100', link: { type: 'tel', target: '+15550100100' } },
          { icon: 'clock', label: 'Hours', value: 'Mon to Fri, 8:00 to 17:00', link: { type: 'none', target: '' } },
          { icon: 'map-pin', label: 'Service area', value: 'Milltown, Ashby and Thornbury', link: { type: 'none', target: '' } }
        ]
      },
      form: { heading: 'Send the details', lead: 'A rough description is fine. Questions marked * need an answer.', submitLabel: 'Send request' },
      next: {
        heading: 'What happens next',
        steps: [
          { icon: 'inbox', title: 'We read your request', description: 'We look at what you need and where.' },
          { icon: 'phone-call', title: 'We get in touch', description: 'We ask anything we need to know.' },
          { icon: 'file-text', title: 'You get a quote', description: 'Before any work is agreed.' }
        ]
      }
    }, 'desk')
  ),

  pageLayout({ id: 'pricing', name: 'Pricing', description: 'Packages or a price list the owner supplies, what each includes, and a note on what changes a price.', category: 'pricing', tags: ['pricing', 'prices', 'packages', 'rates', 'quote'] }, (b) => [
    b.place('intro.page', { eyebrow: 'Prices', heading: '{pageTitle}', lead: 'What a job costs, what is included and what can change it.' }),
    b.place('pricing.plans', {
      eyebrow: '',
      heading: 'Packages',
      lead: 'Each package is quoted for the job, after we have seen it.',
      plans: [
        { name: 'Standard visit', pricePrefix: '', price: 'Quoted', period: '', priceNote: 'After we have seen the job', description: 'One visit for one job.', badge: '', features: 'A look at the job first\nParts and labour in one price\nThe work area left clean', actionLabel: 'Ask for a quote', actionLink: pageLink('contact') },
        { name: 'Larger job', pricePrefix: '', price: 'Quoted', period: '', priceNote: 'After we have seen the job', description: 'Work that takes more than one visit.', badge: '', features: 'A visit to measure and plan\nA quote in stages\nOne person to call throughout', actionLabel: 'Ask for a quote', actionLink: pageLink('contact') }
      ]
    }),
    b.place('faq.list', { eyebrow: 'Before you book', heading: 'About our prices', items: [
      { question: 'How is a price worked out?', answer: 'By the job. We look at it, work out the time and the parts, and give you one figure before we start.' },
      { question: 'What can change a price?', answer: 'Difficult access, a change of materials, or something hidden that we find on the day. We stop and ask you first.' }
    ] }, { variant: { tone: 'muted' } })
  ]),

  pageLayout({ id: 'faq', name: 'FAQ', description: 'Questions customers ask before they book, answered plainly, with a way to ask another.', category: 'faq', tags: ['faq', 'questions', 'answers', 'help'] }, (b) => [
    b.place('intro.page', { eyebrow: 'Questions', heading: '{pageTitle}', lead: 'The things people ask before they book.' }),
    b.place('faq.list', { eyebrow: '', heading: 'Common questions', items: [
      { question: 'How do I book?', answer: 'Call or send a request with what you need and where. We confirm a time with you.' },
      { question: 'Which areas do you cover?', answer: 'Milltown, Ashby and Thornbury. A little further out, call and ask.' },
      { question: 'What should I have ready?', answer: 'Clear access to the job, and anything you have noticed about it.' }
    ] }),
    b.place('cta.banner', { heading: 'Another question?', primaryLabel: 'Contact us', primaryLink: pageLink('contact') })
  ])
];
