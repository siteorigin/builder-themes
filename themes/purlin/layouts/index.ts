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
    b.place('intro.page', { eyebrow: 'What we do', heading: '{pageTitle}', lead: 'Plain descriptions of each job, so you can tell whether we can help before you call.' }),
    b.place('features.grid', { eyebrow: '', heading: 'Our services', lead: '' }),
    b.place('content.steps', { eyebrow: 'How a job runs', heading: 'From first call to finished work', lead: '' }, { variant: { tone: 'muted' } }),
    b.place('cta.banner', { primaryLabel: 'Ask for a quote', primaryLink: pageLink('contact') })
  ]),

  pageLayout({ id: 'about', name: 'About', description: 'Who is behind the business, how it works and where it works, with the people and a way to get in touch.', category: 'about', tags: ['about', 'team', 'company', 'who we are', 'local'] }, (b) => [
    b.place('intro.page', { eyebrow: 'About', heading: '{pageTitle}', lead: 'Who you will deal with, how we work and the area we cover.' }),
    b.place('content.media', { eyebrow: 'How we work', heading: 'A local business, run plainly', body: ['A short paragraph about who runs the business, where it is based and the kind of work it takes on.'], points: [{ text: 'You deal with the people who do the work.' }, { text: 'We explain the job and the cost before we start.' }, { text: 'We tidy up when we are done.' }] }),
    b.place('team.grid', { eyebrow: 'The people', heading: 'Who you will meet', lead: '' }, { variant: { tone: 'muted' } }),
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
          { icon: 'map-pin', label: 'Service area', value: 'The towns you cover', link: { type: 'none', target: '' } }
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
      lead: 'Each package is quoted for the job. Add your own prices when you have set them.',
      plans: [
        { name: 'Standard visit', pricePrefix: '', price: 'Quoted', period: '', priceNote: 'After we have seen the job', description: 'One visit for one job.', badge: '', features: 'What the visit covers\nWhat it leaves out', actionLabel: 'Ask for a quote', actionLink: pageLink('contact') },
        { name: 'Larger job', pricePrefix: '', price: 'Quoted', period: '', priceNote: 'After we have seen the job', description: 'Work that takes more than one visit.', badge: '', features: 'What the work covers\nHow it is staged', actionLabel: 'Ask for a quote', actionLink: pageLink('contact') }
      ]
    }),
    b.place('faq.list', { eyebrow: 'Before you book', heading: 'About our prices', items: [
      { question: 'How is a price worked out?', answer: 'Say how you price the work: by the job, by the hour or by size.' },
      { question: 'What can change a price?', answer: 'Name the things that change it, such as access, materials or extra work found on the day.' }
    ] }, { variant: { tone: 'muted' } })
  ]),

  pageLayout({ id: 'faq', name: 'FAQ', description: 'Questions customers ask before they book, answered plainly, with a way to ask another.', category: 'faq', tags: ['faq', 'questions', 'answers', 'help'] }, (b) => [
    b.place('intro.page', { eyebrow: 'Questions', heading: '{pageTitle}', lead: 'The things people ask before they book.' }),
    b.place('faq.list', { eyebrow: '', heading: 'Common questions', items: [
      { question: 'How do I book?', answer: 'Call or send a request with what you need and where. We confirm a time with you.' },
      { question: 'Which areas do you cover?', answer: 'Name the towns and areas you work in.' },
      { question: 'What should I have ready?', answer: 'Clear access to the job, and anything you have noticed about it.' }
    ] }),
    b.place('cta.banner', { heading: 'Another question?', primaryLabel: 'Contact us', primaryLink: pageLink('contact') })
  ])
];
