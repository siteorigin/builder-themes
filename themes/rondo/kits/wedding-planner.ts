/**
 * The Gathered Days kit: a wedding planner's site, in Rondo's Warm variation. Everything in it is demonstration
 * material: the planner, the celebrations, the prices and the places are fictional.
 *
 * Route plan
 *   /                              static page   Home (not in the menu; the wordmark links to it)
 *   /services/                     static page   Packages: three packages, what moves the price, how pricing works
 *   /process/                      static page   Process: four stages, a planning calendar, what we ask of you
 *   /about/                        static page   About: Elodie Marsh, how she works, what she will not do
 *   /enquire/                      static page   Enquire (not in the menu; the header's action and the footer lead to it)
 *   /celebrations/                 collection    Celebrations: the archive, on the kit's own archive layout
 *   /celebrations/<slug>/          collection    one celebration, on the `wedding-planner-celebration` layout
 *
 * Menu order (pages first, then collections marked inMenu): Packages, Process, About, Celebrations. The header's
 * project action is "Enquire about your date".
 *
 * Home order: a concise statement (hero.split); selected celebrations (blog.posts, grid); the package overview
 * (features.bento); the planner (content.media, the one dark band); a practical FAQ; a
 * short date-and-place enquiry (contact.form).
 *
 * Packages are a static page, not a collection: three packages that are read side by side, with a visible pricing
 * approach and a table of what moves the price, so the page still makes sense with every price removed.
 */
import type { SiteKit } from '@catalogue/content';
import { collectionLink, kitPage, pageLink, sampleImage, sampleRef, siteKit } from '@catalogue/content-dsl';
import { tok } from '@catalogue/dsl';
import { toRichText } from '@shared/richtext';

const CELEBRATIONS = '@collection:celebrations';
const EMAIL = 'hello@example.com';
const PHONE_LABEL = '+44 20 7946 0123';
const PHONE_LINK = '+442079460123';

const answer = (...paragraphs: string[]) => toRichText(paragraphs);
const cell = (text: string) => [{ text }];

/** The questions people ask a planner before they write, answered in Gathered Days' own policy. */
const FAQ = [
  {
    question: 'Do you only plan full weddings?',
    answer: answer(
      'No. There are three packages, and the smallest takes the plan you have made and gives you a planner on the day. We also plan suppers, civic ceremonies and elopements, down to a couple and two witnesses.'
    )
  },
  {
    question: 'How far ahead should we get in touch?',
    answer: answer(
      'As soon as you have a date or even a season. For full planning, nine to twelve months is comfortable. Less time is often possible: say so in your enquiry and we will tell you honestly what can still be done.'
    )
  },
  {
    question: 'Can we enquire before we have a date or a venue?',
    answer: answer(
      'Yes. “We do not know yet” is a perfectly good answer to every question on the form. The first call is where we work out which of the three things to settle first.'
    )
  },
  {
    question: 'What is not covered by your fee?',
    answer: answer(
      'Anything we book for you: the venue, catering, flowers, hire, music, paper and transport. The fee pays for our planning, design and presence. Suppliers are paid directly by you, on the terms in each quote, and we help you compare those quotes side by side.'
    )
  },
  {
    question: 'Do you work with particular suppliers?',
    answer: answer(
      'We have no commercial arrangements with suppliers and take nothing from them. We suggest whoever suits your day and budget, and we tell you if we have worked with them before. Supplier credits on a celebration page are added by us, with each supplier’s agreement.'
    )
  },
  {
    question: 'What happens if the plan changes?',
    answer: answer(
      'Plans do. A new date, a smaller guest list or a wet forecast means a revised timeline and, where it changes our work, a revised fee, written down before it takes effect. Every outdoor plan has an indoor one agreed with you before the invitations go out.'
    )
  }
];

/** The three packages, as sample prices: each says who it is for and what moves its price. */
const PLANS = [
  {
    image: sampleImage('gd-townhall-detail'),
    name: 'Day Coordination',
    pricePrefix: 'From',
    price: '£1,400',
    period: 'sample price',
    priceNote: 'Moves with guest count, the number of events and the distance to the venue.',
    description: 'Best for couples who have planned the wedding themselves and want to hand over the day.',
    badge: '',
    features: toRichText(
      [
        'A planning call and a walk-through of the venue',
        'Review of your timeline, floor plan and supplier list',
        'A written run sheet for every supplier and helper',
        'Confirmation of each supplier in the last fortnight',
        'Elodie on site from set-up to the last chair stacked, up to twelve hours',
        'A box of pins, tape and plasters, and the person who knows where it is'
      ].join('\n'),
      'check'
    ),
    actionLabel: 'Ask about Day Coordination',
    actionLink: pageLink('enquire')
  },
  {
    image: sampleImage('gd-townhall'),
    name: 'Partial Planning',
    pricePrefix: 'From',
    price: '£3,800',
    period: 'sample price',
    priceNote: 'Moves with guest count, the number of events and how much of the design you want us to hold.',
    description: 'Best for couples who have a date and a venue and want a planner for everything else.',
    badge: '',
    features: toRichText(
      [
        'Everything in Day Coordination',
        'A planning call each month from booking, up to eight',
        'Supplier shortlists, with quotes compared side by side',
        'A budget tracker, kept up to date with you',
        'Timeline, floor plan and seating drafted and revised',
        'A design direction for tables, paper and flowers',
        'Two supplier or venue visits with you'
      ].join('\n'),
      'check'
    ),
    actionLabel: 'Ask about Partial Planning',
    actionLink: pageLink('enquire')
  },
  {
    image: sampleImage('gd-townhall-portrait'),
    name: 'Full Planning',
    pricePrefix: 'From',
    price: '£7,500',
    period: 'sample price',
    priceNote: 'Moves with guest count, days and events, location, and how much has to be sourced and made.',
    description: 'Best for couples who want one person to hold the whole project, from the first viewing to the morning after.',
    badge: '',
    features: toRichText(
      [
        'Everything in Partial Planning',
        'Venue search and viewings, if you do not have a venue yet',
        'A concept and design board, with tableware, linen and flowers sourced',
        'Suppliers briefed and booked with you, and a payment schedule kept',
        'Guest accommodation and transport planned',
        'Design direction for the paper suite, from invitation to menu',
        'A rehearsal, and set-up the day before',
        'Elodie and an assistant on site for the whole wedding day and the morning after'
      ].join('\n'),
      'check'
    ),
    actionLabel: 'Ask about Full Planning',
    actionLink: pageLink('enquire')
  }
];

/** What moves a fee, as a ruled table. */
const PRICE_TABLE = {
  columns: [
    { id: 'col_factor', label: 'What changes' },
    { id: 'col_effect', label: 'How it moves the fee' }
  ],
  rows: [
    ['Guest count', 'More guests means more tables, more seating to untangle and more suppliers to brief.'],
    ['Days and events', 'A welcome supper, a rehearsal or a morning-after brunch each add planning and presence.'],
    ['Place', 'A venue with no kitchen or power, or one more than ninety minutes away, adds site visits and travel days.'],
    ['Lead time', 'Under six months leaves less room to compare suppliers, and carries a short-notice fee.'],
    ['Design depth', 'Sourcing and styling a day takes more of our time than coordinating a day you have designed.']
  ].map(([factor, effect], i) => ({ id: `row_${i + 1}`, cells: { col_factor: cell(factor), col_effect: cell(effect) } }))
};

const ENQUIRY_SERVICES = [
  'Full planning',
  'Partial planning',
  'Day coordination',
  'Not sure yet'
].map((label, i) => ({ id: `choice-${i + 1}`, label, value: label }));

/** A secondary section (planner, process, questions, the quick enquiry): its head a step down, so the celebrations and
 * packages stay the page's lead, as on the other kits' homes. */
const SECONDARY_HEAD = { heading: { base: { textStyle: tok('text.subhead') } } };
/** The same for a section with a lead: the lead drops to body size, so the head still leads it. */
const SECONDARY_SECTION = { ...SECONDARY_HEAD, lead: { base: { textStyle: tok('text.body') } } };

export const WEDDING_PLANNER_KIT: SiteKit = siteKit(
  {
    id: 'wedding-planner',
    name: 'Gathered Days',
    description:
      'For a wedding or event planner: it leads with a short statement and example celebrations, with three packages and how pricing works, the planning process, an about page and an enquiry form that works before the date is known. Made for the Warm style.',
    siteTypes: ['business', 'personal'],
    tags: ['wedding', 'wedding planner', 'event planner', 'events', 'elopement', 'celebrations', 'packages', 'wedding packages'],
    variation: 'warm',
    siteDescription:
      '{siteName} plans and designs weddings, suppers and elopements, from the first call to the last dance.',
    pages: [
      kitPage({ key: 'home', title: 'Home', route: '/', description: '{siteName}: wedding planning and design, with three packages and a year of good company.', inMenu: false }, (b) => [
        b.place('hero.split', {
          eyebrow: 'Wedding planner',
          heading: 'Weddings with a point of view.',
          lead: 'Big suppers, civic ceremonies and elopements for two, around Aldermere and along the Saltings coast.',
          primaryLabel: 'Enquire about your date',
          primaryLink: pageLink('enquire'),
          secondaryLabel: 'See recent celebrations',
          secondaryLink: collectionLink('celebrations'),
          image: sampleImage('gd-celebration')
        // The celebration itself first, held at the photograph's top so both heads stay whole, then the statement.
        }, { variant: { layout: 'cover' }, overrides: { container: { base: { 'var:copyShare': 5 } }, media: { base: { objectPosition: '50% 0%' } } } }),
        b.place('blog.posts', {
          eyebrow: 'Selected celebrations',
          heading: 'An orchard, a town hall, a headland',
          lead: 'Example celebrations: a supper in a walled orchard, a town hall wedding and an elopement on a coastal headland.',
          collection: CELEBRATIONS,
          count: 3,
          columns: '3',
          imageShape: '3/2',
          showExcerpt: true,
          showDate: false,
          showAuthor: false,
          showCategories: true,
          showReadMore: false
        // The newest celebration large and the two before it beside it, on the wider crop a venue needs: the planner's
        // home leads with one day told properly, where the branding studio's leads with an even row of projects.
        }, { variant: { layout: 'featured', opening: 'split' }, anchor: 'celebrations' }),
        b.place('features.bento', {
          eyebrow: 'Packages',
          heading: 'How much of the day shall we hold?',
          lead: 'All of it, half of it, or only the day itself. The prices are samples.',
          featured: {
            title: 'Full Planning',
            description: 'From the first venue viewing to the morning-after breakfast. From £7,500, a sample price.',
            image: sampleImage('gd-courtyard'),
            linkLabel: 'Everything it covers',
            link: pageLink('services')
          },
          items: [
            { title: 'Partial Planning', description: 'You have the date and the venue; we take on the rest. From £3,800, a sample price.', image: sampleImage('gd-townhall-detail'), linkLabel: 'What we take on', link: pageLink('services') },
            { title: 'Day Coordination', description: 'You planned it; we run it, from set-up to the last dance. From £1,400, a sample price.', image: sampleImage('gd-orchard-detail'), linkLabel: 'What the day includes', link: pageLink('services') }
          ]
        }),
        b.place('content.media', {
          eyebrow: 'Your planner',
          heading: 'Elodie Marsh plans the day, and is there for it.',
          body: [
            'Elodie has planned weddings, suppers and civic ceremonies for people who wanted the day to feel like theirs and not like a template. She briefs every supplier herself and is on site from set-up to the last chair stacked.',
            'She works with a small number of couples at a time, so the person you write to is the person who comes.'
          ],
          points: [
            { text: 'One planner from the first call to the morning after' },
            { text: 'The fee agreed before a single booking' },
            { text: 'No commercial arrangements with suppliers' }
          ],
          image: sampleImage('gd-planner'),
          actionLabel: 'About Elodie',
          actionLink: pageLink('about'),
          linkLabel: '',
          link: { type: 'none', target: '' }
        }, { variant: { layout: 'media-end', tone: 'inverse' }, overrides: { ...SECONDARY_HEAD, body: { base: { textStyle: tok('text.body') } }, media: { base: { objectPosition: '50% 15%' } } } }),
        b.place('faq.list', {
          eyebrow: 'Practical questions',
          heading: 'What couples ask before they write',
          lead: 'Something missing? Put it in your enquiry and we will answer it on the first call.',
          items: FAQ
        }, { variant: { opening: 'inset' }, overrides: SECONDARY_SECTION }),
        b.place('contact.form', {
          eyebrow: 'Your date',
          heading: 'Tell us the date and the place. Or that you do not have either yet.',
          lead: 'A date here is a request, not a booking: we do not hold dates until a package is agreed.',
          details: [
            { label: 'Email', value: EMAIL, link: { type: 'email', target: EMAIL } },
            { label: 'The full enquiry', value: 'Guest numbers, budget and what matters most', link: pageLink('enquire') }
          ],
          fields: [
            { label: 'Your names', name: 'names', type: 'text', required: true, placeholder: '' },
            { label: 'Email', name: 'email', type: 'email', required: true, placeholder: '' },
            { label: 'Date or date range', name: 'date', type: 'text', required: false, placeholder: 'A date, a month, or “not sure”' },
            { label: 'Location', name: 'location', type: 'text', required: false, placeholder: 'A town, a venue, or “still looking”' }
          ],
          formName: 'quick-enquiry',
          endpoint: '',
          accessKey: '',
          submitLabel: 'Send my date',
          actionNote: 'We reply within three working days.',
          successMessage: 'Thank you. We have your details and will reply within three working days.',
          errorMessage: `That did not send. Please try again, or email ${EMAIL}.`
        }, { variant: { tone: 'muted' }, overrides: SECONDARY_SECTION })
      ]),

      kitPage({ key: 'services', title: 'Packages', route: '/services/', description: 'The packages {siteName} offers, what each includes, what moves the price and how pricing works.' }, (b) => [
        b.place('intro.page', {
          eyebrow: 'Packages',
          heading: 'How much shall we take on?',
          lead: 'Three packages, shown on one wedding and priced after we talk. The amounts are samples; yours is worked out for your guests, your venue and your date.'
        }, { variant: { tone: 'brand', layout: 'split' } }),
        b.place('pricing.plans', {
          eyebrow: '',
          heading: '',
          lead: '',
          plans: PLANS
        }, { anchor: 'packages' }),
        b.place('content.text', {
          eyebrow: 'How pricing works',
          heading: 'You pay us for planning, and suppliers for the rest',
          body: [
            'After the first call you have the scope, the fee and the payment dates on one page, before you decide anything. The venue, the food, the flowers and the band are paid directly, on their own quotes, and we compare those with you.',
            'We take nothing from suppliers, so no recommendation of ours is paid for. If we have worked with a supplier before, we say so.'
          ]
        }, { variant: { tone: 'inverse' } }),
        b.place('data.table', {
          eyebrow: 'What moves the price',
          heading: 'Five things that change the fee',
          lead: '',
          caption: 'What changes a fee, and how',
          table: PRICE_TABLE
        }, { variant: { narrow: 'stack' } }),
        b.place('cta.banner', {
          eyebrow: 'Not sure which fits?',
          heading: 'Send the date and the place. We will say which one fits.',
          lead: 'No date yet is fine. The first call is thirty minutes and carries no obligation.',
          primaryLabel: 'Enquire about your date',
          primaryLink: pageLink('enquire'),
          secondaryLabel: 'How the process works',
          secondaryLink: pageLink('process'),
          image: sampleImage('gd-orchard')
        }, { variant: { layout: 'picture' } })
      ]),

      kitPage({ key: 'process', title: 'Process', route: '/process/', description: 'How {siteName} plans a celebration, stage by stage, and what we ask of you.' }, (b) => [
        b.place('intro.page', {
          eyebrow: 'The planning process',
          heading: 'From the first call to the morning after',
          lead: 'Four stages, in order. Each ends with something to hold: a date, a proposal, a table laid for two, a party.'
        }, { variant: { layout: 'split' } }),
        b.place('content.steps', {
          eyebrow: 'Four stages',
          heading: 'A year, in four pictures',
          lead: '',
          steps: [
            { icon: 'phone', image: sampleImage('gd-planning'), title: 'First call', description: 'Thirty minutes about the date, the place and the guests. You bring what you know; we bring questions. No fee, no booking.' },
            { icon: 'file-text', image: sampleImage('gd-townhall-portrait'), title: 'Proposal and fee', description: 'A written scope, a fee and a payment schedule within a week of the call. You tell us yes, no, or what to change.' },
            { icon: 'pen-tool', image: sampleImage('gd-orchard-portrait'), title: 'Plan and design', description: 'Monthly calls, supplier shortlists, a budget and a design direction. You choose; we brief, book and keep the paperwork.' },
            { icon: 'calendar-check', image: sampleImage('gd-celebration'), title: 'The final month and the day', description: 'Suppliers confirmed, a run sheet for each, a rehearsal if you have one. On the day you are a guest; we are not.' }
          ],
          actionLabel: '',
          actionLink: { type: 'none', target: '' }
        }, { overrides: { stepImage: { base: { objectPosition: '72% 50%' } } } }),
        b.place('content.schedule', {
          eyebrow: 'The planning calendar',
          heading: 'When things usually happen',
          lead: 'Counted back from the wedding. A shorter lead time compresses it; it does not remove any of it.',
          items: [
            { day: 'Before the day', time: '12 months', title: 'Date and place', details: 'Settle the season, the venue or the shortlist, and the rough guest count.', place: '' },
            { day: 'Before the day', time: '9 months', title: 'Core suppliers', details: 'Catering, photography and music, booked from compared quotes.', place: '' },
            { day: 'Before the day', time: '6 months', title: 'Design direction', details: 'Tables, paper and flowers agreed, and the invitations commissioned.', place: '' },
            { day: 'Before the day', time: '3 months', title: 'Invitations and logistics', details: 'Invitations out, accommodation and transport settled, the timeline drafted.', place: '' },
            { day: 'Before the day', time: '1 month', title: 'Final numbers', details: 'Guest numbers, dietary needs and seating confirmed; every supplier confirmed.', place: '' },
            { day: 'The day', time: 'Morning', title: 'Set-up', details: 'Elodie on site with the run sheet, meeting each supplier as they arrive.', place: '' },
            { day: 'The day', time: 'Afternoon', title: 'Ceremony', details: 'Guests seated, readers and musicians cued, and the room turned round for the meal while drinks are served.', place: '' },
            { day: 'The day', time: 'Evening', title: 'Supper and the evening', details: 'Courses, speeches and music kept to the run sheet, and each supplier signed off as they leave.', place: '' },
            { day: 'The morning after', time: 'Morning', title: 'Pack-down', details: 'Hired items counted back, the venue handed over, and anything left behind returned to you.', place: '' }
          ],
          actionLabel: '',
          actionLink: { type: 'none', target: '' }
        }, { variant: { tone: 'inverse' } }),
        b.place('content.text', {
          eyebrow: 'From you',
          heading: 'What we ask of you',
          body: [
            '**A way to decide.** One of you, or one group chat, that can say yes. Decisions that wait for three families take longer than any supplier.',
            '**An honest budget.** A number you can live with, including what you would rather not spend. We work back from it, not towards it.',
            '**A list of what matters.** Five things that must happen, and five that must not. The rest is ours to propose.'
          ]
        }),
        b.place('cta.banner', {
          eyebrow: 'Ready to start?',
          heading: 'The first call is the whole first stage.',
          lead: 'Tell us the date and the place, or that you have neither yet.',
          primaryLabel: 'Enquire about your date',
          primaryLink: pageLink('enquire'),
          secondaryLabel: 'See the packages',
          secondaryLink: pageLink('services')
        })
      ]),

      kitPage({ key: 'about', title: 'About', route: '/about/', description: 'Elodie Marsh, the planner behind {siteName}, and how she works.' }, (b) => [
        b.place('intro.page', {
          eyebrow: 'About',
          heading: 'Elodie Marsh plans the day, and is there for it',
          lead: 'A planner, a designer of tables and paper, and the person who answers when you write.',
          image: sampleImage('gd-planner')
        }, { variant: { tone: 'brand', layout: 'side' }, overrides: { media: { base: { objectPosition: '50% 15%' } } } }),
        b.place('content.text', {
          eyebrow: 'The planner',
          heading: 'A practice of one, with good company',
          body: [
            'Elodie trained in event production and moved to weddings because she liked the problem: a day that feels unhurried to the people in it, and takes several hundred decisions to make so.',
            'She takes a limited number of celebrations a year, for up to a hundred and twenty guests, and brings in assistants she has worked with for years. She is based in Aldermere and works along the Saltings coast, further by agreement.',
            'This is a demonstration profile. The practice, the planner and her history are fictional.'
          ]
        }),
        b.place('media.gallery', {
          eyebrow: '',
          heading: 'Things she has laid, tied and carried',
          lead: 'Details from the example celebrations on this site.',
          images: [
            { image: sampleImage('gd-orchard-detail'), caption: 'Apricots and roses for the orchard supper' },
            { image: sampleImage('gd-coast-portrait'), caption: 'A bouquet tied that morning' },
            { image: sampleImage('gd-townhall-detail'), caption: 'Ribbon on every end chair' },
            { image: sampleImage('gd-coast-detail'), caption: 'Two glasses, one flat stone' }
          ]
        }, { variant: { tone: 'muted' } }),
        b.place('features.grid', {
          eyebrow: 'How she works',
          heading: 'Four promises',
          lead: '',
          items: [
            { icon: 'handshake', title: 'One planner throughout', description: 'The person who takes your first call plans your day and is there for it.', linkLabel: '', link: { type: 'none', target: '' } },
            { icon: 'file-text', title: 'The fee first', description: 'You have the scope, the fee and the payment dates before you decide.', linkLabel: '', link: { type: 'none', target: '' } },
            { icon: 'list-checks', title: 'Plans with a second plan', description: 'Every outdoor plan has an indoor one, agreed with you before the invitations go out.', linkLabel: '', link: { type: 'none', target: '' } },
            { icon: 'scale', title: 'No supplier favours', description: 'No commissions, no arrangements, no paid recommendations. If she has worked with a supplier before, she says so.', linkLabel: '', link: { type: 'none', target: '' } }
          ]
        }, { variant: { layout: 'large' } }),
        b.place('content.text', {
          eyebrow: 'Good to know',
          heading: 'Who she is not for',
          body: [
            'If you want a planner to choose everything and tell you nothing, this is the wrong practice. Elodie plans with you, not for you, and the decisions stay yours.',
            'If you want a hundred-and-fifty-guest wedding at a venue three hours away in ten weeks, ask her anyway. She will tell you straight away what can be done.'
          ]
        }, { variant: { tone: 'inverse' } }),
        b.place('cta.banner', {
          eyebrow: 'Write to Elodie',
          heading: 'Tell her the date, or tell her you do not have one.',
          lead: '',
          primaryLabel: 'Enquire about your date',
          primaryLink: pageLink('enquire'),
          secondaryLabel: 'See the process',
          secondaryLink: pageLink('process')
        }, { variant: { layout: 'line' } })
      ]),

      kitPage({ key: 'enquire', title: 'Enquire', route: '/enquire/', description: 'Enquire about your date with {siteName}. An unknown date or venue is welcome.', inMenu: false }, (b) => [
        b.place('intro.page', {
          eyebrow: 'Enquire',
          heading: 'Enquire about your date',
          lead: 'A date here is a request, not a booking. We do not hold dates until a package is agreed.',
          image: sampleImage('gd-coast')
        }, { variant: { tone: 'brand', layout: 'side' }, overrides: { media: { base: { objectPosition: '32% 50%' } } } }),
        b.place('contact.form', {
          eyebrow: '',
          heading: 'Two answers are enough',
          lead: 'Your names and an email. Leave the rest open, or answer “we do not know yet”.',
          fields: [
            { label: 'Your names', name: 'names', type: 'text', required: true, placeholder: '' },
            { label: 'Email', name: 'email', type: 'email', required: true, placeholder: '' },
            { label: 'Date or date range', name: 'date', type: 'text', required: false, placeholder: '', hint: 'June 2027, or “we do not know yet”.' },
            { label: 'Location', name: 'location', type: 'text', required: false, placeholder: '', hint: 'A town, a venue, or “still looking”.' },
            { label: 'Approximate guest count', name: 'guests', type: 'text', required: false, placeholder: '', hint: '60, “around 40”, or “not sure”.' },
            { label: 'Service you would like to discuss', name: 'service', type: 'select', required: false, options: ENQUIRY_SERVICES },
            { label: 'Anything else', name: 'message', type: 'textarea', required: false, placeholder: '', hint: 'The kind of day you picture, what worries you, who is involved.' }
          ],
          formName: 'enquiry',
          endpoint: '',
          accessKey: '',
          directHeading: 'Prefer to write or call?',
          details: [
            { label: 'Email', value: EMAIL, link: { type: 'email', target: EMAIL } },
            { label: 'Telephone', value: PHONE_LABEL, link: { type: 'tel', target: PHONE_LINK } },
            { label: 'Calls', value: 'Weekday mornings, 9 to 12', link: { type: 'none', target: '' } },
            { label: 'Studio', value: 'By appointment, Aldermere', link: { type: 'none', target: '' } }
          ],
          actionNote: 'We reply within three working days, and check your date when we do.',
          submitLabel: 'Send my enquiry',
          successMessage: 'Thank you. We have your enquiry and will reply within three working days.',
          errorMessage: 'We could not confirm that your enquiry arrived. Please try again, or email us.',
          privacyNotice: toRichText('We use what you send only to reply to your enquiry.')
        })
      ])
    ],
    collections: [
      {
        key: 'celebrations',
        settings: {
          name: 'Celebrations',
          singularName: 'Celebration',
          route: '/celebrations/',
          kind: 'structured',
          description: 'Example celebrations planned by {siteName}: the setting, the season, the scope and the day in pictures.',
          termArchives: false,
          authorArchives: false,
          pageSize: 12,
          taxonomies: {
            categories: {
              label: 'Kinds of celebration',
              terms: { supper: { label: 'Supper' }, ceremony: { label: 'Civic ceremony' }, elopement: { label: 'Elopement' } }
            }
          },
          fields: {
            setting: { type: 'string', label: 'Setting', default: '' },
            season: { type: 'string', label: 'Season', default: '' },
            scope: { type: 'string', label: 'Scope', default: '' },
            guestCount: { type: 'string', label: 'Guest count', default: '' },
            credits: { type: 'string', label: 'Supplier credits', default: '', multiline: true, description: 'The suppliers of a real celebration, each named with their agreement. Left empty, the page shows no credits.' },
            exampleNote: { type: 'string', label: 'Example note', default: '', description: 'Shown above the title and on the celebration’s row in the index: clear this when the celebration is a real one.' },
            portrait: { type: 'image', label: 'Portrait picture', default: { assetId: null, alt: '' } },
            detail: { type: 'image', label: 'Detail picture (square)', default: { assetId: null, alt: '' } },
            arrivalImage: { type: 'image', label: 'Picture among the guests', default: { assetId: null, alt: '' } },
            arrivalLine: { type: 'string', label: 'A line from the day', default: '' },
            planningLine: { type: 'string', label: 'Planning line', default: '', description: 'The one decision the day turned on, shown on a solid field beside the detail picture. Left empty, the detail stands beside the text.' },
            planningText: { type: 'string', label: 'Planning text', default: '', multiline: true },
            closingImage: { type: 'image', label: 'Last picture', default: { assetId: null, alt: '' } },
            closingText: { type: 'string', label: 'Close of the day', default: '', multiline: true },
            gallery: { type: 'gallery', label: 'More pictures', default: [] }
          },
          cardFields: ['setting', 'season', 'scope']
        },
        entryLayout: 'wedding-planner-celebration',
        archiveLayout: 'wedding-planner-celebrations',
        inMenu: true,
        entries: [
          {
            title: 'The Orchard Supper',
            slug: 'orchard-supper',
            terms: { categories: ['supper'] },
            publishedAt: '2026-09-18',
            draft: false,
            authors: [{ credit: 'Elodie Marsh' }],
            excerpt: 'One long table in a walled orchard, a supper cooked by the host family’s friend and no top table at all.',
            featuredImage: sampleRef('gd-orchard'),
            values: {
              setting: 'A walled orchard, set for one long table',
              season: 'Late summer',
              scope: 'Full planning',
              guestCount: 'Forty-eight guests',
              credits: '',
              exampleNote: 'Example celebration: fictional people and a fictional day.',
              portrait: sampleRef('gd-orchard-portrait'),
              detail: sampleRef('gd-orchard-detail'),
              arrivalImage: sampleRef('gd-orchard-guests'),
              arrivalLine: 'The bowls went round before everyone had found a seat.',
              planningLine: 'Nobody sat out of earshot of the cook.',
              planningText: 'We began with the table. A single run of trestles, ending a few metres short of the far wall, decided the lighting, the walk from the ceremony lawn and where the kitchen tent stood. The barn at the end of the lane was cleared and measured in case of rain, and not needed.',
              closingImage: sampleRef('gd-orchard-evening'),
              closingText: 'The speeches came after the main course and were short. When the lamps came on nobody moved to the dance floor, because there wasn’t one: people pulled their chairs closer, finished the apricots and talked across the table until the candles went. The couple walked the length of the orchard once, on their own, and came back to their seats.'
            },
            body: [
              'Two families, forty-eight guests and one long table. The couple wanted a supper that felt like a very good Sunday lunch, so the food came out in stoneware bowls too heavy to hold for long, and everyone had to pass them on.',
              'By the second bowl, cousins who had not met were serving each other. The design stayed close to what was growing: apricots and roses, olive linen, and place cards written by hand the week before. Nothing was bought that the couple could not have found in the orchard or the village.'
            ].join('\n\n')
          },
          {
            title: 'The Town\u00a0Hall Wedding',
            slug: 'town-hall-wedding',
            terms: { categories: ['ceremony'] },
            publishedAt: '2026-06-06',
            draft: false,
            authors: [{ credit: 'Elodie Marsh' }],
            excerpt: 'A civil ceremony in a council hall, dressed in plum and cream, with a paper suite designed to match.',
            featuredImage: sampleRef('gd-townhall'),
            values: {
              setting: 'A council hall with a wooden floor and tall windows',
              season: 'Early summer',
              scope: 'Partial planning',
              guestCount: 'Eighty guests',
              credits: '',
              exampleNote: 'Example celebration: fictional people and a fictional day.',
              portrait: sampleRef('gd-townhall-portrait'),
              detail: sampleRef('gd-townhall-detail'),
              arrivalImage: sampleRef('gd-townhall-ceremony'),
              arrivalLine: 'Eighty people, one room and one long plum runner.',
              planningLine: 'One hour, and not a single table dragged.',
              planningText: 'The hall’s floor could not be scraped, and there was an hour between the vows and the meal. So the tables stood dressed along the walls from the morning, and only the chairs moved: out in rows for the ceremony, then back in around supper. The caterers walked it through twice beforehand.',
              closingImage: sampleRef('gd-townhall-meal'),
              closingText: 'By the time the sun came round to the tall windows, the aisle had gone and there was bread where it had been. Guests sat down in the chairs they had been married from, more or less, beside people they had only seen the backs of an hour before. The ribbon stayed on until somebody’s niece collected the lot.'
            },
            body: [
              'The couple loved the hall for its floor and its windows, and wanted to be married and fed in the same light. They asked for a day that looked designed and was not fussy, in two colours they could actually find.',
              'We chose plum and cream and held to them: the runner, a ribbon on the end chair of every row, and a paper suite that carried both colours onto the tables. We brought three options for each choice and left the couple to say which.'
            ].join('\n\n')
          },
          {
            title: 'The Coastal Elopement',
            slug: 'coastal-elopement',
            terms: { categories: ['elopement'] },
            publishedAt: '2026-04-11',
            draft: false,
            authors: [{ credit: 'Elodie Marsh' }],
            excerpt: 'Two people, two witnesses and a driftwood arch on a headland, with the tide table on the run sheet.',
            featuredImage: sampleRef('gd-coast'),
            values: {
              setting: 'A grassy headland above a shingle beach',
              season: 'Spring',
              scope: 'Day coordination',
              guestCount: 'The couple and two witnesses',
              credits: '',
              exampleNote: 'Example celebration: fictional people and a fictional day.',
              portrait: sampleRef('gd-coast-portrait'),
              detail: sampleRef('gd-coast-detail'),
              arrivalImage: sampleRef('gd-coast-vows'),
              arrivalLine: 'The sea was so loud that the vows were said twice.',
              planningLine: 'The tide had the first say.',
              planningText: 'Elopements fail on small things: a path that is shut, a licence that needs a venue, a beach that is under water at the wrong hour. We walked the headland, read the tide table and set the ceremony for the ebb, with a sheltered second spot a few minutes inland.',
              closingImage: sampleRef('gd-coast-walk'),
              closingText: 'The run sheet was one page, and its last line was the time the tide turned. Until then the beach was theirs. The witnesses took the chairs back to the car, we took the arch, and the two of them walked out along the wet shingle in their coats with nowhere to be until dinner.'
            },
            body: [
              'Two people who wanted to marry somewhere quiet, with two witnesses and an afternoon to themselves afterwards. They had chosen the headland. They wanted someone to make sure it worked.',
              'The styling was a driftwood arch, two chairs and a bouquet tied by hand that morning. Everything went up from the car in one trip and came back down in the same one. Afterwards there were two glasses, a bottle and a flat stone. Nobody needed a table.'
            ].join('\n\n')
          }
        ]
      }
    ]
  },
  {
    header: (b) => [
      b.place('shell.header', {
        siteName: '{siteName}',
        ctaLabel: 'Enquire about your date',
        ctaLink: pageLink('enquire')
      })
    ],
    footer: (b) => [
      b.place('shell.footer', {
        siteName: '{siteName}',
        tagline: 'Wedding planning and design for suppers, town halls and headlands.',
        copyright: '© {year} {siteName}.',
        contact: [
          { label: 'Enquire about your date', link: pageLink('enquire') },
          { label: EMAIL, link: { type: 'email', target: EMAIL } },
          { label: PHONE_LABEL, link: { type: 'tel', target: PHONE_LINK } }
        ]
      })
    ]
  }
);
