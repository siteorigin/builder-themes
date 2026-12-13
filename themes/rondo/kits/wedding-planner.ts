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
 *   /venues/                       static page   Venue guide with a checklist for a viewing
 *   /celebrations/                 collection    Celebrations: the archive, on the kit's own archive layout
 *   /celebrations/<slug>/          collection    one celebration, on the `wedding-planner-celebration` layout
 *   /journal/                      collection    field notes by subject
 *   /search/, /privacy/            static pages  site search and enquiry privacy
 *
 * Menu order (pages first, then collections marked inMenu): Packages, Process, About, Venue guide, Celebrations and
 * Journal. The header's project action is "Enquire about your date".
 *
 * Home order: a concise statement (hero.turn); selected celebrations (blog.posts, grid); the package overview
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
import { venueQuestions } from '../work';
import { journal } from './journal';
import { footerLinks, notice, utilityPages } from './practical';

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
      'Yes. Leave the date and the place blank if you like. On the first call we’ll look at your guest list and work out how much room you need.'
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
const TIERS = [
  {
    name: 'Day Coordination',
    pricePrefix: 'From',
    price: '£1,400',
    description: 'You have planned it. We join you a month before and run the day.',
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
    name: 'Partial Planning',
    pricePrefix: 'From',
    price: '£3,800',
    description: 'You have a date and a venue. We take it from there.',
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
    name: 'Full Planning',
    pricePrefix: 'From',
    price: '£7,500',
    description: 'We start with the first viewing and stay for the morning after.',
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
      'A first dance seen from overhead opens this wedding planner’s site. Browse example celebrations and planning fees, take a checklist to a venue visit, read the journal or enquire before you have a date. Made for the Warm style.',
    siteTypes: ['business', 'personal'],
    tags: ['wedding', 'wedding planner', 'event planner', 'events', 'elopement', 'celebrations', 'packages', 'wedding packages', 'venue guide', 'checklist', 'journal'],
    variation: 'warm',
    sampleSiteName: 'Gathered Days',
    siteDescription:
      '{siteName} plans and designs weddings, suppers and elopements, from the first call to the last dance.',
    pages: [
      kitPage({ key: 'home', title: 'Home', route: '/', description: '{siteName}: wedding planning and design, with three packages and a year of good company.', inMenu: false }, (b) => [
        // The first dance from straight overhead, the skirt one great circle turning on the kit's pink.
        b.place('hero.turn', {
          eyebrow: '',
          heading: 'Weddings with a point of view.',
          lead: 'Big suppers, civic ceremonies and elopements for two, around Aldermere and along the Saltings coast.',
          primaryLabel: 'Enquire about your date',
          primaryLink: pageLink('enquire'),
          secondaryLabel: '',
          image: sampleImage('gd-dance')
        }),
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
          featuredTitle: 'Full Planning',
          featuredDescription: 'From the first venue viewing to the morning-after breakfast. From £7,500, a sample price.',
          featuredImage: sampleImage('gd-courtyard'),
          featuredLabel: 'Everything it covers',
          featuredLink: pageLink('services'),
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
          heading: 'When and where would you like to get married?',
          lead: 'A season or a town will do. We hold a date once we’ve agreed a package.',
          details: [
            { label: 'Email', value: EMAIL, link: { type: 'email', target: EMAIL } },
            { label: 'The full enquiry', value: 'Guest numbers, packages and what matters most', link: pageLink('enquire') }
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
          privacyNotice: notice('We use these details to check the diary and reply.'),
          submitLabel: 'Send my date',
          actionNote: 'We reply within three working days.',
          successMessage: 'Thank you. We have your details and will reply within three working days.',
          errorMessage: `That did not send. Please try again, or email ${EMAIL}.`
        }, { variant: { tone: 'muted' }, overrides: SECONDARY_SECTION })
      ]),

      kitPage({ key: 'services', title: 'Packages', route: '/services/', description: 'The packages {siteName} offers, what each includes, what moves the price and how pricing works.' }, (b) => [
        // The packages as the tiers of a cake, each opening on what is in it.
        b.place('pricing.tiers', {
          heading: 'How much shall we take on?',
          headingLevel: 'h1',
          lead: '',
          tiers: TIERS,
          note: 'Sample prices for one wedding. Open a tier to see what is in it.'
        }, { anchor: 'packages' }),
        b.place('content.text', {
          eyebrow: '',
          heading: 'You pay us for planning, and suppliers for the rest',
          body: [
            'After the first call you have the scope, the fee and the payment dates on one page, before you decide anything. The venue, the food, the flowers and the band are paid directly, on their own quotes, and we compare those with you.',
            'We take nothing from suppliers, so no recommendation of ours is paid for. If we have worked with a supplier before, we say so.'
          ]
        }, { variant: { tone: 'inverse' } }),
        b.place('data.table', {
          eyebrow: '',
          heading: 'Five things that change the fee',
          lead: '',
          caption: 'What changes a fee, and how',
          table: PRICE_TABLE
        }, { variant: { narrow: 'stack' } }),
        b.place('cta.banner', {
          eyebrow: '',
          heading: 'Send the date and the place. We will say which one fits.',
          lead: '',
          primaryLabel: 'Enquire about your date',
          primaryLink: pageLink('enquire'),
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
          actionLabel: 'Take our guide to a viewing',
          actionLink: pageLink('venues')
        }, { overrides: { stepImage: { base: { objectPosition: '72% 50%' } } } }),
        b.place('content.schedule', {
          eyebrow: 'The planning calendar',
          pinDays: true,
          heading: 'When things usually happen',
          lead: 'Count back from the wedding. If you’re starting closer to the date, we’ll combine some of the meetings.',
          items: [
            { day: 'Before the day', time: '12 months', title: 'Date and place', details: 'Settle the season, the venue or the shortlist, and the rough guest count.', place: '' },
            { day: 'Before the day', time: '9 months', title: 'Core suppliers', details: 'Catering, photography and music, booked from compared quotes.', place: '' },
            { day: 'Before the day', time: '6 months', title: 'Design direction', details: 'Tables, paper and flowers agreed, and the invitations commissioned.', place: '' },
            { day: 'Before the day', time: '3 months', title: 'Invitations and logistics', details: 'Invitations out, accommodation and transport settled, the timeline drafted.', place: '' },
            { day: 'Before the day', time: '1 month', title: 'Final numbers', details: 'Check the guest count, dietary needs and seating, then confirm the details with each supplier.', place: '' },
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
        // Her name, then the hall she booked in case of rain.
        b.place('intro.page', {
          eyebrow: '',
          heading: 'Elodie Marsh',
          lead: 'I plan your wedding and run it on the day.',
          image: sampleImage('gd-doors'),
          phoneImage: sampleImage('gd-doors-tall')
        }, { variant: { tone: 'default', layout: 'named' } }),
        b.place('features.grid', {
          eyebrow: '',
          heading: 'We’d agreed on the garden. We’d booked the hall too.',
          lead: '',
          items: [
            { icon: 'handshake', title: 'One planner', description: 'I take your first call and stay until the last chair is stacked.', linkLabel: '', link: { type: 'none', target: '' } },
            { icon: 'file-text', title: 'The fee first', description: 'You know what I charge, and when you pay it, before you decide.', linkLabel: '', link: { type: 'none', target: '' } },
            { icon: 'list-checks', title: 'Somewhere dry', description: 'We agree on an indoor plan before the invitations go out.', linkLabel: '', link: { type: 'none', target: '' } },
            { icon: 'scale', title: 'No commissions', description: 'Nobody pays me to recommend them. If I have worked with a supplier before, I say so.', linkLabel: '', link: { type: 'none', target: '' } }
          ]
        }, { variant: { layout: 'large' } }),
        b.place('media.gallery', {
          eyebrow: '',
          heading: 'Laid, tied and carried',
          lead: 'Details from the example celebrations on this site.',
          images: [
            { image: sampleImage('gd-orchard-detail'), caption: 'Apricots and roses for the orchard supper' },
            { image: sampleImage('gd-coast-portrait'), caption: 'A bouquet tied that morning' },
            { image: sampleImage('gd-townhall-detail'), caption: 'Ribbon on every end chair' },
            { image: sampleImage('gd-coast-detail'), caption: 'Two glasses, one flat stone' }
          ]
        }, { variant: { tone: 'muted' } }),
        b.place('content.text', {
          eyebrow: '',
          heading: 'A practice of one',
          body: [
            'I trained in event production and moved to weddings because I liked the problem: several hundred decisions, and a day on which nobody should notice any of them.',
            'I take a limited number of celebrations a year, for up to a hundred and twenty guests, with assistants I have worked with for years. I live in Aldermere and work along the Saltings coast, further by agreement.'
          ]
        }),
        b.place('content.text', {
          eyebrow: '',
          heading: 'Who I’m not for',
          body: [
            'If you’d like someone to make every decision for you, I’m probably the wrong planner. We plan it together and the decisions stay yours.',
            'If you want a hundred and fifty guests, three hours away, in ten weeks, ask me anyway. I’ll tell you straight away what can be done.'
          ]
        }, { variant: { tone: 'inverse' } }),
        b.place('cta.banner', {
          eyebrow: '',
          heading: 'Have you got a date in mind?',
          lead: '',
          primaryLabel: 'Enquire about your date',
          primaryLink: pageLink('enquire')
        }, { variant: { layout: 'line' } })
      ]),

      kitPage({ key: 'enquire', title: 'Enquire', route: '/enquire/', description: 'Enquire about your date with {siteName}. An unknown date or venue is welcome.', inMenu: false }, (b) => [
        // The page opens on the card itself.
        b.place('contact.form', {
          eyebrow: '',
          heading: 'Enquire about your date',
          headingLevel: 'h1',
          lead: 'Your names and email address are enough to start. We hold a date once we’ve agreed a package.',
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
          privacyNotice: notice('We use your plans to check our availability and suggest a package.'),
          submitLabel: 'Send my enquiry',
          successMessage: 'Thank you. We have your enquiry and will reply within three working days.',
          errorMessage: 'We could not confirm that your enquiry arrived. Please try again, or email us.'
        }, { variant: { layout: 'invitation', tone: 'inverse' } })
      ]),
      kitPage({
        key: 'venues', title: 'Venue guide', route: '/venues/',
        description: 'Walk through a wedding venue with {siteName}. Six questions to ask, a room set two ways and a note from the coast.'
      }, (b) => [
        b.place('intro.page', {
          eyebrow: 'A guide to venues', heading: 'Visit at the hour you’ll use it.',
          lead: 'A courtyard in morning sun can be quite cold by supper. Go back at six, take a seat and stay for a while.',
          image: sampleImage('gd-courtyard')
        }, { variant: { layout: 'cover' } }),
        b.place('media.compare', {
          eyebrow: 'The town hall', heading: 'One room, an hour apart',
          lead: 'We had eighty guests and a floor we couldn’t drag a table across. We laid the tables along the walls in the morning. Only the chairs had to move.',
          firstImage: sampleImage('gd-townhall'), firstLabel: 'The ceremony', firstNote: 'Count the chairs on either side of the aisle.',
          secondImage: sampleImage('gd-townhall-meal'), secondLabel: 'Supper', secondNote: 'Ask who will carry them back to the tables.'
        }, { variant: { layout: 'pair', shape: 'landscape' } }),
        venueQuestions(b),
        b.place('blog.featured', {
          eyebrow: 'From the journal', collection: '@collection:journal', category: 'venues', readMoreLabel: 'Read the note',
          showAuthor: true, showReadMore: true
        }, { variant: { layout: 'image-right', panel: 'field' } }),
        b.place('cta.banner', {
          eyebrow: '', heading: 'Shall we look together?', lead: 'Bring us a shortlist, or just a corner of the country.',
          primaryLabel: 'Arrange a call', primaryLink: pageLink('enquire')
        }, { variant: { layout: 'line' } })
      ]),
      ...utilityPages(EMAIL,
        'We use your names, email and any dates or places you suggest to check the diary and reply. If you include guest numbers or a budget, we use them to suggest a package. There’s no need to share a guest list.')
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
      },
      journal('Notes from {siteName} on hosting a supper, walking a venue and making room for the people you love.', [
        {
          title: 'Pass the bowl',
          author: 'Elodie Marsh', date: '2026-11-06', subject: 'Tables', picture: 'gd-orchard-detail',
          excerpt: 'I ask for a serving bowl at the first table meeting. One with two handles, if the kitchen has one.',
          body: [
            'We lay out two places, put a jug of water between them and set down the bowl. Then I ask the person opposite me to pass it down the table. It is a quick way to find out which flowers are in the way.',
            '## A place to put it down',
            'At the Orchard Supper the cook wanted to send several dishes out together. We moved the roses into low bowls and drew an empty oval on the plan between each pair of jugs.',
            'The ovals never appeared on a place card. They were there for the person elbow deep in a conversation, looking for somewhere to set down the potatoes.'
          ]
        },
        {
          title: 'Where the ribbons went',
          author: 'Elodie Marsh', date: '2026-07-08', subject: 'Rooms', picture: 'gd-townhall-detail',
          excerpt: 'One room for the vows and the meal, an hour to change it and a floor the hall keeper loved.',
          body: [
            'The first drawing had a ribbon on the back of every chair. At the walk-through I kept catching the tails between my knees as I moved a chair. After the fourth one we stopped.',
            '## Try a single row',
            'We set out one row with a ribbon on the aisle end only. From the doorway it drew a plum line all the way to the front. From the side it told the team which chairs to lift first.',
            'Those chairs went to the ends of the tables for supper. The guests came back to the same ribbons in quite a different room.'
          ]
        },
        {
          title: 'The walk back',
          author: 'Elodie Marsh', date: '2026-04-23', subject: 'Venues', picture: 'gd-coast-walk',
          excerpt: 'When a couple show me the spot where they want to say their vows, I ask where they would like to go afterwards.',
          body: [
            'On the headland there were four people to look after. Two of them wanted a few minutes alone. The witnesses wanted to set out glasses and open a bottle. Everybody wanted a coat.',
            '## Draw the return journey',
            'We walked back from the grass to the lane and marked the fork where the witnesses could take the shorter path. Then we walked the other way round, slowly, with the bags.',
            'The timing went on the sheet. So did a name beside each coat. On the day the couple could take the longer walk together without wondering who was carrying what.'
          ]
        }
      ])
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
        legal: footerLinks(),
        siteName: '{siteName}',
        tagline: 'Wedding planning and design for suppers, town halls and headlands.',
        copyright: '© {year} {siteName}.',
        contact: [
          { label: 'Enquire about your date', link: pageLink('enquire') },
          { label: EMAIL, link: { type: 'email', target: EMAIL } },
          { label: PHONE_LABEL, link: { type: 'tel', target: PHONE_LINK } }
        ]
      }, { variant: { layout: 'ribbon' } })
    ]
  }
);
