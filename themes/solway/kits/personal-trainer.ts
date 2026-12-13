/**
 * The Steady Strength kit (solway-personal-trainer): a solo personal trainer's website. Home follows the trainer's
 * order (what is offered, how training works, who the coach is, how a programme is shaped, then the enquiry), Coaching
 * carries the formats, a session, the fees and the first-session facts, and Programmes are a collection with a page
 * each. Everything here is fictional and written in the coach's own plain voice.
 *
 * What it will not do: it invents no client, quote, transformation or figure. "Client stories" is an honest page
 * (how coaching goes in practice, a typical first month, and a section for clients' own words that stays hidden
 * until the owner adds some), and Home's client-story area is a training-process explanation for the same reason.
 * Fees are the fictional studio's example rates. Qualifications are left for the owner to enter.
 */
import type { KitCollection, SiteKit } from '@catalogue/content';
import { collectionLink, kitPage, pageLink, sampleImage, sampleRef, siteKit } from '@catalogue/content-dsl';

/** An entry as a kit writes it: with the fixed ID (`entryId`) other content links to, which the entry type omits. */
type KitEntry = KitCollection['entries'][number];

const RATE = { studio: '£55', short: '£42', video: '£36', outdoorPair: '£30', plan: '£95' };
const NO_LINK = { type: 'none', target: '' };
const PHONE = '01632 960 471';
const PHONE_LINK = { type: 'tel', target: '01632960471' };
const EMAIL = 'hello@steadystrength.example';
const EMAIL_LINK = { type: 'email', target: EMAIL };

/** The programmes' collection, as a link to its index and as the `programmes` entries' key. */
const PROGRAMMES = collectionLink('programmes');

/** One row of a Readable table cell: plain words. */
const cell = (text: string) => [{ text }];
const row = (id: string, ...cells: string[]) => ({
  id,
  cells: Object.fromEntries(cells.map((c, i) => [`col_${i}`, cell(c)]))
});

export const PERSONAL_TRAINER_KIT: SiteKit = siteKit(
  {
    id: 'solway-personal-trainer',
    name: 'Steady Strength',
    description:
      'For a solo personal trainer or strength coach: leads with strength for everyday life and a twelve-week plan drawn week by week, with in-person, outdoor and online coaching fees, programmes with a page each, an honest client-stories page and a consultation enquiry form.',
    siteTypes: ['business'],
    variation: 'track-day',
    tags: ['personal trainer', 'fitness coach', 'strength training', 'online coaching', 'outdoor training', 'programmes', 'gym', 'fitness'],
    sampleSiteName: 'Steady Strength',
    siteDescription:
      '{siteName} is a personal training and coaching practice in Calder Bridge: one-to-one strength coaching in a private studio, outdoors or online, with programmes written around your week.',
    pages: [
      kitPage(
        {
          key: 'home',
          title: 'Home',
          route: '/',
          description: 'Personal training and online coaching for adults who want to get stronger at their own pace.'
        },
        (b) => [
          b.place('hero.sentence', {
            before: 'Strong enough',
            after: 'for the shopping.',
            title: 'Personal training in Calder Bridge',
            lead: 'One to one, for adults, built around your week and where you are starting from.',
            image: sampleImage('trainer-shopping'),
            primaryLabel: 'Request a consultation',
            primaryLink: pageLink('contact'),
            secondaryLabel: 'How coaching works',
            secondaryLink: pageLink('coaching')
          }),
          // What a coach sells is a plan that builds, so the plan is drawn: Strength Block, a column a week.
          b.place(
            'content.progress',
            {
              eyebrow: 'Strength Block, week by week',
              heading: 'Twelve weeks with a clear shape',
              lead: 'You can see where you are and what comes next, and the plan is written down before you start.',
              stages: [
                { id: 'stage-1', when: '', title: 'Settle in', description: 'We set your working loads and practise the main lifts until they feel familiar.', weeks: 4, level: 4, easier: false },
                { id: 'stage-2', when: '', title: 'Build', description: 'Gradual, written increases, with an easier week built in when you need it.', weeks: 6, level: 10, easier: true },
                { id: 'stage-3', when: '', title: 'Review', description: 'We hold steady, look back and choose the next block.', weeks: 2, level: 10, easier: false }
              ],
              note: 'A longer bar means a harder week. The outline marks an easier week. We’ll adjust the plan together.',
              actionLabel: 'Read about Strength Block',
              actionLink: { type: 'entry', target: 'en_progstrengthblock' }
            },
            { variant: { tone: 'inverse' } }
          ),
          b.place(
            'team.grid',
            {
              eyebrow: 'Your coach',
              heading: 'Meet Nia',
              focusLabel: 'Coaches',
              people: [
                {
                  portrait: sampleImage('trainer-portrait', 'Nia Hargreaves, personal trainer, in the studio'),
                  name: 'Nia Hargreaves',
                  role: 'Personal trainer and strength coach',
                  bio: 'I started training in my thirties, mostly because I was tired of feeling stiff at my desk, and I have coached people one to one ever since.\n\nI work with adults of all ages and starting points, many of whom have never thought of themselves as gym people. I explain what we are doing and why, I keep sessions unhurried, and I would rather you leave feeling capable than flattened.\n\nYou will always train with me, never with someone I have handed you to.',
                  focus: 'Adults new to strength training, or coming back to it',
                  credentials: '',
                  linkLabel: 'More about Nia',
                  link: pageLink('about')
                }
              ]
            },
            { variant: { tone: 'muted', layout: 'profile' } }
          ),
          b.place(
            'features.grid',
            {
              eyebrow: 'Ways to train',
              heading: 'Choose where and how you train',
              lead: 'The coaching is the same wherever it happens: a plan written for you, and someone paying attention to how you move.',
              items: [
                {
                  image: sampleImage('trainer-space'),
                  icon: 'dumbbell',
                  title: 'In the studio',
                  description:
                    'One-to-one sessions in a small private studio with a barbell rack, kettlebells and a quiet floor. Just you and your coach.',
                  suits: 'Anyone who likes equipment, company and a little structure',
                  duration: '45 or 60 minutes',
                  format: 'In person, one to one',
                  fee: `${RATE.short} or ${RATE.studio}`,
                  linkLabel: 'About studio sessions',
                  link: { ...pageLink('coaching'), anchor: 'formats' }
                },
                {
                  image: sampleImage('trainer-outdoor'),
                  icon: 'leaf',
                  title: 'Outdoors',
                  description:
                    'Walking, carrying, pulling and bodyweight work in a local park, one to one or with a friend. Simple kit, fresh air and a plan B for the rain.',
                  suits: 'People who would rather not be indoors, or who like to keep things simple',
                  duration: '60 minutes',
                  format: 'In person, one to one or in a pair',
                  fee: `${RATE.outdoorPair} each in a pair`,
                  linkLabel: 'About outdoor sessions',
                  link: { ...pageLink('coaching'), anchor: 'formats' }
                },
                {
                  image: sampleImage('trainer-online'),
                  icon: 'video',
                  title: 'Online',
                  description:
                    'A written plan you follow at home or in a gym near you, with a live video session or a weekly check-in to keep it on track.',
                  suits: 'Busy weeks, travel, or living too far to come to the studio',
                  duration: '45 minutes, or a weekly check-in',
                  format: 'Video call and a shared plan',
                  fee: `${RATE.video} live or ${RATE.plan} a month`,
                  linkLabel: 'About online coaching',
                  link: { ...pageLink('coaching'), anchor: 'formats' }
                }
              ]
            },
            { variant: { tone: 'default' } }
          ),
          b.place(
            'features.grid',
            {
              eyebrow: 'Programmes',
              heading: 'Programmes with a clear shape',
              lead: 'Every programme has a beginning, a middle and a review, so you always know what you are working towards. These are the four most people start with.',
              items: [
                {
                  icon: 'footprints',
                  image: { assetId: null, alt: '' },
                  title: 'Foundations',
                  description:
                    'Eight weeks of two short sessions a week to learn the main movements and settle into a routine.',
                  suits: 'New to strength training, or coming back after a long break',
                  duration: '8 weeks, two sessions a week',
                  format: 'Studio or online',
                  fee: `${RATE.short} in the studio or ${RATE.video} online`,
                  linkLabel: 'Read about Foundations',
                  link: { type: 'entry', target: 'en_progfoundations' }
                },
                {
                  icon: 'dumbbell',
                  image: { assetId: null, alt: '' },
                  title: 'Strength Block',
                  description:
                    'Twelve weeks of steady, progressive lifting built around a handful of main lifts, with a review at the end.',
                  suits: 'People who already train and want a structure to follow',
                  duration: '12 weeks, two or three sessions a week',
                  format: 'Studio',
                  fee: `${RATE.studio} for an hour`,
                  linkLabel: 'Read about Strength Block',
                  link: { type: 'entry', target: 'en_progstrengthblock' }
                },
                {
                  icon: 'leaf',
                  image: { assetId: null, alt: '' },
                  title: 'Steady Outdoors',
                  description:
                    'Six weeks of walking, carrying and bodyweight work in the park, with two short routines to do on your own.',
                  suits: 'People who prefer fresh air and simple equipment',
                  duration: '6 weeks, one session a week',
                  format: 'Outdoors, one to one or in a pair',
                  fee: `${RATE.outdoorPair} each in a pair`,
                  linkLabel: 'Read about Steady Outdoors',
                  link: { type: 'entry', target: 'en_progsteadyoutdoors' }
                },
                {
                  icon: 'video',
                  image: { assetId: null, alt: '' },
                  title: 'Online Check-in',
                  description:
                    'A written plan you follow in your own time, with a weekly video check-in and changes whenever your week changes.',
                  suits: 'Busy schedules, regular travel, or living out of the area',
                  duration: 'Rolling, month to month',
                  format: 'Online',
                  fee: `${RATE.plan} a month`,
                  linkLabel: 'Read about Online Check-in',
                  link: { type: 'entry', target: 'en_progonlinecheckin' }
                }
              ]
            },
            { variant: { layout: 'sticky-split' } }
          ),
          b.place(
            'content.media',
            {
              eyebrow: 'Progress, in practice',
              heading: 'What we look at instead of before-and-after photos',
              body: [
                'Progress in strength training is mostly quiet: a heavier carry, a staircase that feels easier, a movement that stopped being a worry. I keep notes on what you lift and how each session felt, and we look at them together at every review.',
                'I do not use before-and-after photographs, and I will not promise a number on a scale. What I can promise is a plan that fits your week, and a coach who is paying attention.'
              ],
              points: [
                { text: 'Notes from every session, shared with you' },
                { text: 'A review every four to six weeks' },
                { text: 'Changes to the plan whenever life changes' }
              ],
              image: sampleImage('trainer-strength'),
              actionLabel: '',
              actionLink: NO_LINK,
              linkLabel: 'How coaching goes in practice',
              link: pageLink('client-stories')
            },
            { variant: { tone: 'muted', layout: 'media-end' } }
          ),
          // Clients' own words, used only with their permission: empty until the owner adds some, and an empty section shows nothing.
          b.place('testimonials.grid', { eyebrow: '', heading: 'In their own words', items: [], showPortraits: false }, { variant: { layout: 'beside' } }),
          b.place('faq.list', {
            eyebrow: 'Questions',
            heading: 'What it’s like to start',
            actionLabel: 'Send me a question',
            actionLink: EMAIL_LINK,
            startingState: 'first',
            items: [
              {
                question: 'Do I need to be fit already?',
                answer:
                  'No. We start from where you are, and the first sessions are built to feel manageable. You will never be asked to keep up with anyone else.'
              },
              {
                question: 'What if I have an injury or a health condition?',
                answer:
                  'Tell me in our first conversation. I am a trainer, not a clinician, so I will not diagnose anything. Where it makes sense to check with your GP or physiotherapist first I will say so, and I am happy to work alongside their advice.'
              },
              {
                question: 'How often should I train?',
                answer:
                  'Most people start with one or two sessions a week. Your plan can also include short routines to do on your own, if you would like them.'
              },
              {
                question: 'What should I wear and bring?',
                answer:
                  'Anything you are comfortable moving in, trainers and a bottle of water. The studio has everything else.'
              },
              {
                question: 'Can I switch between the studio, outdoors and online?',
                answer:
                  'Yes. Plenty of people mix them across a month. Tell me before the week begins and I will adjust the plan.'
              },
              {
                question: 'How do I pay, and what if I need to cancel?',
                answer:
                  'The fees are on the Coaching page. Sessions are paid for in advance, and I ask for 24 hours’ notice to move one.'
              }
            ]
          }),
          b.place('contact.details', {
            eyebrow: 'Consultation',
            heading: 'Twenty minutes on the phone, then you decide',
            lead: 'Tell me what you want to be able to do. I will say how I would start.',
            items: [
              { icon: 'phone', label: 'Ring me', value: PHONE, link: PHONE_LINK },
              { icon: 'mail', label: 'Email', value: EMAIL, link: EMAIL_LINK },
              { icon: 'map-pin', label: 'Studio', value: 'Unit 4, Foundry Yard, Calder Bridge', link: NO_LINK }
            ],
            hoursLabel: 'Training hours',
            hours: [
              { day: 'Monday to Friday', time: '6:30 am to 7:30 pm' },
              { day: 'Saturday', time: '8:00 am to 12:30 pm' },
              { day: 'Sunday', time: 'Closed' }
            ],
            directionsLabel: '',
            directionsLink: NO_LINK,
            actionLabel: 'Request a consultation',
            actionStyle: 'primary',
            actionLink: pageLink('contact')
          }, { variant: { tone: 'opening', layout: 'large' } })
        ]
      ),
      kitPage(
        { key: 'coaching', title: 'Coaching', route: '/coaching/', description: 'Where you can train, how a session runs, how a programme is structured and what it costs.' },
        (b) => [
          b.place('intro.page', {
            eyebrow: 'Coaching',
            heading: 'Three places to train, one clear plan',
            lead: 'Three places to train, sessions that run the same way every time, and programmes with a clear shape. Here is how it all fits together.',
            facts: [
              { icon: 'clock', label: '45 or 60 minute sessions' },
              { icon: 'layers', label: 'Studio, outdoors or online' }
            ],
            actionLabel: 'Request a consultation',
            actionLink: pageLink('contact')
          }, { variant: { layout: 'headline', facts: 'plain' } }),
          b.place(
            'features.alternating',
            {
              eyebrow: 'Where you train',
              heading: 'Choose where to train',
              lead: 'You can stay with one or mix them. The plan travels with you.',
              items: [
                {
                  eyebrow: 'In person',
                  title: 'The studio',
                  text: 'A small private studio with a barbell rack, kettlebells, bands and a quiet wooden floor. Nobody else is training while you are, so there is nothing to feel self-conscious about.',
                  suits: 'Anyone who likes equipment, company and a little structure',
                  duration: '45 or 60 minutes',
                  format: 'In person, one to one',
                  fee: `${RATE.short} or ${RATE.studio}`,
                  image: sampleImage('trainer-space'),
                  side: 'auto',
                  linkLabel: '',
                  link: NO_LINK
                },
                {
                  eyebrow: 'In person',
                  title: 'Outdoors',
                  text: 'Sessions in a local park, early morning or evening: loaded carries, step-ups, rows on a bar or a tree, and a lot of walking and talking. We train in all but the worst weather, and move indoors if we have to.',
                  suits: 'People who prefer fresh air, or want to keep the kit simple',
                  duration: '60 minutes',
                  format: 'In person, one to one or in a pair',
                  fee: `${RATE.outdoorPair} each in a pair`,
                  image: sampleImage('trainer-outdoor'),
                  side: 'auto',
                  linkLabel: '',
                  link: NO_LINK
                },
                {
                  eyebrow: 'Online',
                  title: 'Online coaching',
                  text: 'A written plan for the equipment you have, a live video session when you want one, and a weekly check-in by video or message. You send me your notes and I change the plan when it needs changing.',
                  suits: 'Busy weeks, travel, or living too far from the studio',
                  duration: '45 minutes, or a weekly check-in',
                  format: 'Video call and a shared plan',
                  fee: `${RATE.video} live or ${RATE.plan} a month`,
                  image: sampleImage('trainer-online'),
                  side: 'auto',
                  linkLabel: '',
                  link: NO_LINK
                }
              ]
            },
            { anchor: 'formats' }
          ),
          b.place(
            'content.steps',
            {
              eyebrow: 'How a session works',
              heading: 'Every session has the same simple shape',
              lead: 'Whatever the format, a session with me runs like this. Here is an hour, so you always know what comes next.',
              steps: [
                {
                  icon: 'message-circle',
                  when: 'About 5 minutes',
                  title: 'Check-in',
                  description: 'How has the week been, and how are you feeling today? Sleep, stress and sore knees all change what we do.',
                  note: ''
                },
                {
                  icon: 'flame',
                  when: 'About 10 minutes',
                  title: 'Warm-up',
                  description: 'A few simple mobility drills and light sets of the movements we will use, so your body is ready for them.',
                  note: ''
                },
                {
                  icon: 'dumbbell',
                  when: '30 to 40 minutes',
                  title: 'The main work',
                  description: 'The part of the plan for today: usually three or four exercises, with time to rest and ask questions between sets.',
                  note: ''
                },
                {
                  icon: 'wind',
                  when: 'About 5 minutes',
                  title: 'Wind-down and notes',
                  description: 'We slow down, I write up what you did, and we agree what, if anything, to do before we next meet.',
                  note: ''
                }
              ],
              actionLabel: '',
              actionLink: NO_LINK
            },
            { variant: { tone: 'muted', layout: 'row' } }
          ),
          b.place('data.table', {
            eyebrow: 'Programme structure',
            heading: 'How a twelve-week programme is shaped',
            lead: 'We start with movements you already know. Each week we add a little, then make time to look back.',
            caption: 'A typical twelve weeks',
            note: 'A missed week doesn’t put you behind. We use the first session back to adjust the plan.',
            table: {
              columns: [
                { id: 'col_0', label: 'Stage' },
                { id: 'col_1', label: 'What we do' }
              ],
              rows: [
                row('row_1', 'Week 1: starting point', 'A movement check, a conversation about goals and worries, and a first plan.'),
                row('row_2', 'Weeks 2 to 4: learning', 'Technique on the main movements at comfortable loads, building the habit of showing up.'),
                row('row_3', 'Weeks 5 to 10: building', 'Gradual, written increases in load or volume, with the plan adjusted around your week.'),
                row('row_4', 'Weeks 11 and 12: review', 'We look back over the notes together and decide what the next block should be.')
              ]
            }
          }, { variant: { layout: 'column' } }),
          b.place(
            'pricing.menu',
            {
              eyebrow: 'Fees',
              heading: 'What a session costs',
              lead: 'What each kind of session costs, how long it lasts and how to ask about it.',
              items: [
                {
                  category: 'Getting started',
                  name: 'Introductory consultation',
                  description: 'A short call to talk through what you want and whether this suits you.',
                  duration: '20 min',
                  qualifier: '',
                  price: 'Free',
                  tags: '',
                  linkLabel: '',
                  link: NO_LINK
                },
                {
                  category: 'In person',
                  name: 'One-to-one session, studio',
                  description: 'A full session in the private studio.',
                  duration: '60 min',
                  qualifier: '',
                  unit: 'per session',
                  price: RATE.studio,
                  tags: '',
                  linkLabel: '',
                  link: NO_LINK
                },
                {
                  category: 'In person',
                  name: 'Short session, studio',
                  description: 'A shorter session for a tighter week.',
                  duration: '45 min',
                  qualifier: '',
                  unit: 'per session',
                  price: RATE.short,
                  tags: '',
                  linkLabel: '',
                  link: NO_LINK
                },
                {
                  category: 'In person',
                  name: 'Outdoor session, in a pair',
                  description: 'Train in the park with a friend or partner.',
                  duration: '60 min',
                  qualifier: '',
                  unit: 'per person',
                  price: RATE.outdoorPair,
                  tags: '',
                  linkLabel: '',
                  link: NO_LINK
                },
                {
                  category: 'Online',
                  name: 'Online session',
                  description: 'A live one-to-one video session.',
                  duration: '45 min',
                  qualifier: '',
                  unit: 'per session',
                  price: RATE.video,
                  tags: '',
                  linkLabel: '',
                  link: NO_LINK
                },
                {
                  category: 'Online',
                  name: 'Online Check-in programme',
                  description: 'A written plan, a weekly video check-in and changes whenever you need them.',
                  duration: '',
                  qualifier: '',
                  unit: 'per month',
                  price: RATE.plan,
                  tags: '',
                  linkLabel: '',
                  link: NO_LINK
                }
              ],
              note: 'Sessions are paid for in advance. Please give 24 hours’ notice to move or cancel a session.'
            },
            { variant: { tone: 'muted' }, anchor: 'fees' }
          ),
          b.place(
            'layout.split',
            {},
            {
              variant: { divider: 'line' },
              slots: {
                primary: [
                  b.place('block.facts', {
                    heading: 'Your first session in brief',
                    items: [
                      { icon: 'map-pin', label: 'Where', value: 'Unit 4, Foundry Yard, Calder Bridge, or a park or video call if you prefer', link: NO_LINK },
                      { icon: 'clock', label: 'How long', value: 'About an hour, including time to talk', link: NO_LINK },
                      { icon: 'user', label: 'What to wear', value: 'Whatever you normally move in, and trainers', link: NO_LINK },
                      { icon: 'heart', label: 'What to bring', value: 'A bottle of water, and a note of any injuries or medication you want me to know about', link: NO_LINK },
                      { icon: 'phone', label: 'Running late?', value: PHONE, link: PHONE_LINK }
                    ]
                  })
                ],
                secondary: [
                  b.place('block.callout', {
                    icon: 'info',
                    eyebrow: '',
                    heading: 'A note on health',
                    text: 'I am a personal trainer, not a clinician. If you have an injury or a medical condition, tell me, and where it makes sense I will ask you to check with your GP or physiotherapist first.',
                    actionLabel: '',
                    actionLink: NO_LINK
                  })
                ]
              }
            }
          ),
          b.place('cta.banner', {
            eyebrow: '',
            heading: 'Studio, outdoors or your living room?',
            lead: 'Tell me which appeals, and when in the week works best.',
            primaryLabel: 'Ask for a 20-minute call',
            primaryLink: pageLink('contact'),
            facts: [],
            altNote: 'Or ring me',
            altLabel: `Call ${PHONE}`,
            altLink: PHONE_LINK
          }, { variant: { tone: 'brand', layout: 'question' } })
        ]
      ),
      kitPage(
        { key: 'about', title: 'About', route: '/about/', description: 'Who your coach is, how she works and what the studio is like.' },
        (b) => [
          b.place('intro.page', {
            eyebrow: 'About {siteName}',
            heading: 'One coach, there for every session',
            lead: 'A small, independent coaching practice in Calder Bridge, run by one person.',
            actionLabel: 'See how coaching works',
            actionLink: pageLink('coaching'),
            image: sampleImage('trainer-coaching')
          }, { variant: { layout: 'headline' } }),
          b.place(
            'team.grid',
            {
              eyebrow: 'Your coach',
              heading: 'Hello, I am Nia',
              focusLabel: 'Coaches',
              people: [
                {
                  portrait: sampleImage('trainer-portrait', 'Nia Hargreaves, personal trainer, in the studio'),
                  name: 'Nia Hargreaves',
                  role: 'Personal trainer and strength coach',
                  bio: 'I started strength training in my thirties, mostly because I was tired of feeling stiff at a desk all day, and I have coached people one to one ever since.\n\nThe people I work with are mostly adults who have never thought of themselves as gym people, and some who used to be and stopped. We start from where you are, I explain what we are doing and why, and I keep the sessions unhurried.\n\nOutside work I walk a lot, cook for friends and lift on Sunday mornings with whoever will come.',
                  focus: 'Adults new to strength training, or coming back to it',
                  credentials: '',
                  link: NO_LINK
                }
              ]
            },
            { variant: { layout: 'profile' } }
          ),
          // The Home's line carried on: each answer is larger than the last, and the largest is the reader's own.
          b.place('content.growing', {
            heading: 'Strong enough for what?',
            answers: [
              { id: 'answer-1', text: 'Getting up off the floor.' },
              { id: 'answer-2', text: 'Three flights, with the shopping.' },
              { id: 'answer-3', text: 'Something heavy.' },
              { id: 'answer-4', text: 'Whatever you say.' }
            ]
          }),
          b.place(
            'content.text',
            {
              eyebrow: 'How I coach',
              heading: 'Coaching you can ask questions of, plans you can follow, no performance',
              body: [
                'I think a good session should end with you knowing what you did and why you did it. I explain each exercise, I show you before I ask you to try it, and you can ask me to stop or slow down at any point.',
                'Your plan is written down, so it still works in a week when I am not in the room. I take notes on how each session went and we use them to decide what to change, rather than guessing.'
              ]
            },
            { variant: { tone: 'muted' } }
          ),
          b.place(
            'content.media',
            {
              eyebrow: 'The studio',
              heading: 'A quiet, private space',
              body: [
                'The studio is a small unit with natural light, a wooden floor and enough equipment for everything in the programmes: a barbell rack, dumbbells and kettlebells, bands, mats and a bench. There is no music you did not choose, and no one else training while you are there.',
                'If you would rather not come to the studio at all, we can train in the park or online.'
              ],
              points: [{ text: 'Private, one person at a time' }, { text: 'Water and a place to change' }, { text: 'Calder Bridge, with parking nearby' }],
              image: sampleImage('trainer-space'),
              actionLabel: '',
              actionLink: NO_LINK,
              linkLabel: 'See where and how we train',
              link: { ...pageLink('coaching'), anchor: 'formats' }
            },
            { variant: { layout: 'media-end' } }
          ),
          b.place('cta.banner', {
            eyebrow: '',
            heading: 'Which one is yours?',
            lead: 'It is the first thing I will ask. Any answer is a good one.',
            primaryLabel: 'Ask for a 20-minute call',
            primaryLink: pageLink('contact'),
            secondaryLabel: 'Read the questions people ask',
            secondaryLink: pageLink('faqs'),
            facts: [],
            altNote: 'Or ring me',
            altLabel: `Call ${PHONE}`,
            altLink: PHONE_LINK
          }, { variant: { tone: 'brand', layout: 'question' } })
        ]
      ),
      kitPage(
        {
          key: 'client-stories',
          title: 'Client stories',
          route: '/client-stories/',
          description: 'How coaching goes in practice, what a typical first month looks like, and where clients’ own words will appear.'
        },
        (b) => [
          b.place('intro.page', {
            eyebrow: 'Client stories',
            heading: 'Twelve weeks, written down',
            lead: 'This is an example plan for an imaginary beginner, so you can see how the work builds. Real clients’ stories join it when they choose to share them.',
            actionLabel: 'Request a consultation',
            actionLink: pageLink('contact')
          }, { variant: { layout: 'headline' } }),
          b.place(
            'content.progress',
            {
              eyebrow: 'An example, not a client',
              heading: 'From a sit-to-stand to a loaded squat',
              lead: 'Two studio sessions a week for someone new to strength training. Yours would start wherever you are.',
              stages: [
                { id: 'stage-1', when: '', title: 'Sit to stand', description: 'From a bench, 2 sets of 8.', weeks: 2, level: 2, easier: false },
                { id: 'stage-2', when: '', title: 'Squat to the bench', description: 'Holding a light kettlebell, 3 sets of 8.', weeks: 3, level: 4, easier: false },
                { id: 'stage-3', when: '', title: 'Squat without the bench', description: 'A heavier kettlebell, 3 sets of 6.', weeks: 4, level: 8, easier: false },
                { id: 'stage-4', when: '', title: 'The same squat, slower', description: 'Slower on the way down, 3 sets of 8.', weeks: 3, level: 10, easier: false }
              ],
              note: 'Longer bars show the harder weeks.',
              actionLabel: '',
              actionLink: NO_LINK
            },
            { variant: { tone: 'inverse' } }
          ),
          b.place('content.text', {
            eyebrow: 'From my side of the session',
            heading: 'How coaching goes in practice',
            body: [
              'Most people who get in touch are not trying to look like anyone else. They want to carry the shopping without thinking about it, keep up with grandchildren, get back to something they stopped doing, or simply feel less stiff. I would rather describe what we do together than tell you what you will get.',
              'Some weeks go well and some do not. Sleep, work and family all get a say, and the plan bends around them. A bad week means a shorter session and a lighter load, never a lecture.',
              'I do not share clients’ names, photographs or results without their say-so, and I never publish before-and-after pictures. If you would like to read what other people have said, you will find it on this page once they have chosen to say it.'
            ].join('\n\n')
          }, { variant: { tone: 'muted' } }),
          b.place(
            'content.steps',
            {
              eyebrow: 'A typical first month',
              heading: 'What the first four weeks usually look like',
              lead: 'Every person’s month is different, so treat this as a typical shape rather than a promise.',
              steps: [
                {
                  icon: 'footprints',
                  when: 'Week one',
                  title: 'We find a starting point',
                  description: 'We meet, talk about what you want and what worries you, and try some basic movements. I write your first plan and we agree when you will train.',
                  note: 'Allow an hour for the first session.'
                },
                {
                  icon: 'target',
                  when: 'Week two',
                  title: 'We learn the movements',
                  description: 'Light loads and plenty of repetition of the main patterns: squatting, hinging, pushing, pulling and carrying. I mostly watch and make small adjustments.',
                  note: 'Expect to feel it a little the day after.'
                },
                {
                  icon: 'trending-up',
                  when: 'Week three',
                  title: 'The plan gets a little harder',
                  description: 'If the movements feel steady, we add a little weight or a few more repetitions. If they do not, we stay where we are.',
                  note: 'Tell me what has been easy and what has not.'
                },
                {
                  icon: 'notebook-pen',
                  when: 'Week four',
                  title: 'We look back together',
                  description: 'We go through my notes and yours, decide what is working, and plan the next four weeks, or change format if another would suit you better.',
                  note: 'You can pause or stop at any review.'
                }
              ],
              actionLabel: '',
              actionLink: NO_LINK
            },
            { variant: { tone: 'default', layout: 'split' } }
          ),
          // Empty until the owner adds real quotes with permission: an empty section shows nothing at all.
          b.place('testimonials.grid', { eyebrow: '', heading: 'In their own words', items: [], showPortraits: false }, { variant: { layout: 'list', tone: 'default' } }),
          b.place('cta.banner', {
            eyebrow: '',
            heading: 'What would your first week look like?',
            lead: 'Ring me and we will sketch it out. There is no commitment to train.',
            primaryLabel: 'Ask for a 20-minute call',
            primaryLink: pageLink('contact'),
            facts: [],
            altNote: 'Or ring me',
            altLabel: `Call ${PHONE}`,
            altLink: PHONE_LINK
          }, { variant: { tone: 'brand', layout: 'question' } })
        ]
      ),
      kitPage({ key: 'faqs', title: 'FAQs', route: '/faqs/', description: 'Answers to the questions people ask before they start training.' }, (b) => [
        b.place('intro.page', {
          eyebrow: '',
          heading: 'Frequently asked questions',
          lead: 'The things people most often ask before their first session. If yours is not here, ask me.',
          actionLabel: 'Request a consultation',
          actionLink: pageLink('contact')
        }, { variant: { tone: 'muted', layout: 'headline' } }),
        b.place('faq.list', {
          eyebrow: 'Getting started',
          heading: 'Before you begin',
          items: [
            {
              question: 'Do I need to be fit already?',
              answer: 'No. We start from where you are, and the first sessions are built to feel manageable. You will never be asked to keep up with anyone else.'
            },
            {
              question: 'What if I have an injury or a health condition?',
              answer:
                'Tell me in our first conversation. I am a trainer, not a clinician, so I will not diagnose anything. Where it makes sense to check with your GP or physiotherapist first I will say so, and I am happy to work alongside their advice.'
            },
            {
              question: 'Will I have to fill in a health questionnaire?',
              answer: 'No long forms. I will ask a few questions in our first conversation, and you decide how much you want to tell me.'
            },
            {
              question: 'What should I wear and bring?',
              answer: 'Anything you are comfortable moving in, trainers and a bottle of water. The studio has everything else.'
            },
            {
              question: 'I have never lifted anything. Is that all right?',
              answer: 'Very much so. A lot of people I work with start there. We learn the movements with light loads first, and nothing gets heavier until it feels steady.'
            }
          ]
        }),
        b.place(
          'faq.list',
          {
            eyebrow: 'Sessions and payment',
            heading: 'Once you are training',
            items: [
              {
                question: 'How often should I train?',
                answer: 'Most people start with one or two sessions a week. Your plan can also include short routines to do on your own, if you would like them.'
              },
              {
                question: 'Can I switch between the studio, outdoors and online?',
                answer: 'Yes. Plenty of people mix them across a month. Tell me before the week begins and I will adjust the plan.'
              },
              {
                question: 'What happens if it rains?',
                answer: 'We train outdoors in most weather. If it is not safe or pleasant, we move to the studio or to a video session instead, at the same fee.'
              },
              {
                question: 'How do I pay, and what if I need to cancel?',
                answer: 'The fees are on the Coaching page. Sessions are paid for in advance, and I ask for 24 hours’ notice to move one.'
              },
              {
                question: 'Can I pause or stop whenever I want?',
                answer: 'Yes. There are no long contracts. You can pause or stop at any review, or sooner if you need to.'
              }
            ]
          },
          { variant: { tone: 'muted' } }
        ),
        b.place('cta.banner', {
          eyebrow: '',
          heading: 'What have I not answered?',
          lead: 'Ask me. You will get a straight answer, and no pressure to book.',
          primaryLabel: 'Ask for a 20-minute call',
          primaryLink: pageLink('contact'),
          facts: [],
          altNote: 'Or ring me',
          altLabel: `Call ${PHONE}`,
          altLink: PHONE_LINK
        }, { variant: { tone: 'brand', layout: 'question' } })
      ]),
      kitPage({ key: 'contact', title: 'Contact', route: '/contact/', description: 'Ask about a consultation, or call or email {siteName}.' }, (b) => [
        b.place(
          'contact.details',
          {
            eyebrow: '',
            heading: 'Ring me, or write',
            headingLevel: 'h1',
            lead: 'I answer between sessions. If I miss you, leave a message and I will ring back.',
            items: [
              { icon: 'phone', label: 'Phone', value: PHONE, link: PHONE_LINK },
              { icon: 'mail', label: 'Email', value: EMAIL, link: EMAIL_LINK },
              { icon: 'map-pin', label: 'Studio', value: 'Unit 4, Foundry Yard, Calder Bridge', link: NO_LINK }
            ],
            hoursLabel: 'Training hours',
            hours: [
              { day: 'Monday to Friday', time: '6:30 am to 7:30 pm' },
              { day: 'Saturday', time: '8:00 am to 12:30 pm' },
              { day: 'Sunday', time: 'Closed' }
            ],
            directionsLabel: '',
            directionsLink: NO_LINK,
            actionLabel: 'Request a consultation',
            actionLink: { ...pageLink('contact'), anchor: 'request' },
            actionStyle: 'primary',
            actionOn: 'phone'
          },
          { variant: { tone: 'opening', layout: 'large' } }
        ),
        b.place('contact.form', {
          privacyNotice: 'I use your details to reply and set up our first call. You won’t be added to a mailing list.',
          offlinePhone: PHONE,
          offlineEmail: EMAIL,
          offlineMessage: 'Please call or email me for a consultation while the form is unavailable.',
          eyebrow: 'Consultation',
          heading: 'Request a consultation',
          lead: 'A few details are enough. I will reply to suggest a time for a 20-minute call.',
          fields: [
            { label: 'Name', name: 'name', type: 'text', required: true, placeholder: '', hint: '' },
            { label: 'Email', name: 'email', type: 'email', required: true, placeholder: '', hint: '' },
            { label: 'Phone', name: 'phone', type: 'tel', required: false, placeholder: '', hint: 'Optional. Add it if you would rather talk.' },
            {
              label: 'Which format interests you?',
              name: 'format',
              type: 'choice',
              required: false,
              options: [
                { id: 'choice-1', label: 'In the studio', value: 'studio' },
                { id: 'choice-2', label: 'Outdoors', value: 'outdoors' },
                { id: 'choice-3', label: 'Online', value: 'online' },
                { id: 'choice-4', label: 'Not sure yet', value: 'not-sure' }
              ]
            },
            { label: 'Days and times that suit you', name: 'times', type: 'text', required: false, placeholder: '', hint: 'For example, weekday mornings or Saturdays.' },
            { label: 'Anything you would like me to know?', name: 'message', type: 'textarea', required: false, placeholder: '', hint: '' }
          ],
          submitLabel: 'Send enquiry',
          successMessage: 'Thank you. I’ll be in touch to find a time for our call.',
          note: 'Please do not include health history or other sensitive details here. We can talk about them on the call.'
        }, { anchor: 'request' }),
        b.place(
          'content.visit',
          {
            heading: 'What I will ask you',
            lead: 'You do not need good answers ready. These are the questions I start with, and why.',
            steps: [
              {
                when: 'On the call',
                title: 'What do you want to be able to do?',
                description: 'Carry the shopping up three flights, get off the floor easily, lift something heavy for the first time. We work out together whether I am the right person to help.',
                note: 'About 20 minutes, with no obligation.'
              },
              {
                when: 'In your first session',
                title: 'What worries you about starting?',
                description: 'We talk through old injuries and anything you are dreading, try some basic movements and choose the first few exercises.',
                note: 'Allow an hour, and wear what you normally move in.'
              },
              {
                when: 'Before you go home',
                title: 'What does your week really look like?',
                description: 'Your plan has to fit it. I write yours around the days, the equipment and the energy you have, in a shared document you can open on your phone.',
                note: 'We look back over it every four to six weeks.'
              }
            ]
          },
          { variant: { layout: 'questions', tone: 'muted' }, anchor: 'how-it-works' }
        ),
      ])
    ],
    collections: [
      {
        key: 'programmes',
        settings: {
          name: 'Programmes',
          singularName: 'Programme',
          kind: 'structured',
          description: 'The coaching programmes at {siteName}: who each suits, how it is structured and how long it runs.',
          hasBody: true,
          pages: { detail: true, archive: true },
          route: '/programmes/',
          taxonomies: {},
          fields: {
            sets: { type: 'string', label: 'Sessions a week', description: 'Set very large on the programme’s page, as a set is written down: 2, or 2 or 3.', default: '' },
            setLength: { type: 'string', label: 'Length of a session', description: 'After the multiplication sign: 60 min.', default: '' },
            setWords: { type: 'string', label: 'What the set is', default: '' },
            duration: { type: 'string', label: 'How long', default: '' },
            format: { type: 'string', label: 'Format', default: '' },
            location: { type: 'string', label: 'Where', default: '' },
            level: { type: 'string', label: 'Level', default: '' },
            suits: { type: 'string', label: 'Who it suits', default: '' },
            fee: { type: 'string', label: 'Fee', default: '' },
            feeNote: { type: 'string', label: 'Fee note', default: '' },
            feeLink: { type: 'link', label: 'Fees link', default: { type: 'none', target: '' } },
            feeLinkLabel: { type: 'string', label: 'Fees link words', default: '' },
            bookingLink: { type: 'link', label: 'Next step link', default: { type: 'none', target: '' } },
            bookingLabel: { type: 'string', label: 'Next step label', default: '' }
          },
          cardFields: ['duration', 'format'],
          structuredData: { type: 'Service', byPublisher: true, fields: { Service: { serviceType: 'format' } } }
        },
        entryLayout: 'service-entry-headline',
        archiveLayout: 'service-rows',
        entries: [
          {
            entryId: 'en_progfoundations',
            title: 'Foundations',
            slug: 'foundations',
            publishedAt: '2026-10-01',
            draft: false,
            excerpt: 'Eight weeks of two short sessions a week to learn the main movements and settle into a routine.',
            featuredImage: sampleRef('trainer-coaching'),
            values: {
              sets: '2',
              setLength: '45 min',
              setWords: 'A week, for eight weeks',
              duration: '8 weeks, two sessions a week',
              format: 'In the studio, or online',
              location: 'Unit 4, Foundry Yard, Calder Bridge, or by video',
              level: 'Beginner, or returning after a break',
              suits: 'People new to strength training, or coming back after a long break',
              fee: `${RATE.short} a session`,
              feeNote: `For a 45-minute session in the studio; ${RATE.video} for one online. Sessions are paid for in advance.`,
              feeLink: { ...pageLink('coaching'), anchor: 'fees' },
              feeLinkLabel: 'See all fees',
              bookingLink: pageLink('contact'),
              bookingLabel: 'Request a consultation'
            },
            body: [
              'Foundations is where most people start. It is eight weeks, with two 45-minute sessions a week, to learn the movements that everything else is built on and to settle into a routine you can keep.',
              '### What it covers',
              'Squatting, hinging, pushing, pulling and carrying, each at a comfortable load, plus the mobility work that makes them feel easier. Nothing gets heavier until it feels steady.',
              '### How it is structured',
              '- **Weeks 1 and 2:** a movement check, then technique at light loads.',
              '- **Weeks 3 to 6:** small, written increases, and your first routines to do on your own.',
              '- **Weeks 7 and 8:** we look back over the notes together and decide what comes next.',
              '### Practical arrangements',
              'Coached by Nia Hargreaves, one to one. Sessions are in the private studio, or by video if you prefer. Wear what you normally move in and bring water. If you have an injury or a health condition, tell me first and I will say whether it makes sense to check with your GP or physiotherapist.',
              '### Your next step',
              'Request a consultation and we will arrange a short call to see whether Foundations suits you.'
            ].join('\n\n')
          },
          {
            entryId: 'en_progstrengthblock',
            title: 'Strength Block',
            slug: 'strength-block',
            publishedAt: '2026-10-02',
            draft: false,
            excerpt: 'Twelve weeks of steady, progressive lifting built around a handful of main lifts, with a review at the end.',
            featuredImage: sampleRef('trainer-strength'),
            values: {
              sets: '2 or 3',
              setLength: '60 min',
              setWords: 'A week, for twelve weeks',
              duration: '12 weeks, two or three sessions a week',
              format: 'In the studio',
              location: 'Unit 4, Foundry Yard, Calder Bridge',
              level: 'Some experience of lifting',
              suits: 'People who already train and want a structure to follow',
              fee: `${RATE.studio} a session`,
              feeNote: `For a 60-minute session in the studio; ${RATE.short} for a 45-minute one. Sessions are paid for in advance.`,
              feeLink: { ...pageLink('coaching'), anchor: 'fees' },
              feeLinkLabel: 'See all fees',
              bookingLink: pageLink('contact'),
              bookingLabel: 'Request a consultation'
            },
            body: [
              'Strength Block is twelve weeks of steady, progressive lifting for people who already know their way around a barbell or a kettlebell and would like a plan with a clear shape.',
              '### What it covers',
              'A handful of main lifts, practised often, with a few accessory exercises to support them. Loads change according to the notes we keep, not a fixed table.',
              '### How it is structured',
              '- **Weeks 1 to 4:** settle in and set working loads.',
              '- **Weeks 5 to 10:** gradual, written increases, with an easier week built in when you need it.',
              '- **Weeks 11 and 12:** consolidate, then review what the next block should be.',
              '### Practical arrangements',
              'Coached by Nia Hargreaves, one to one, in the private studio. Sessions are 60 minutes, two or three a week. Bring trainers and water.',
              '### Your next step',
              'Request a consultation and tell me what you have been doing, so we can plan the first weeks around it.'
            ].join('\n\n')
          },
          {
            entryId: 'en_progsteadyoutdoors',
            title: 'Steady Outdoors',
            slug: 'steady-outdoors',
            publishedAt: '2026-10-03',
            draft: false,
            excerpt: 'Six weeks of walking, carrying and bodyweight work in the park, with two short routines to do on your own.',
            featuredImage: sampleRef('trainer-outdoor'),
            values: {
              sets: '1',
              setLength: '60 min',
              setWords: 'A week in the park, for six weeks, and two short routines of your own',
              duration: '6 weeks, one session a week',
              format: 'Outdoors, one to one or in a pair',
              location: 'A park in Calder Bridge, agreed when we book',
              level: 'All levels',
              suits: 'People who prefer fresh air and simple equipment',
              fee: `${RATE.outdoorPair} a person`,
              feeNote: 'For a 60-minute session outdoors in a pair. Sessions are paid for in advance.',
              feeLink: { ...pageLink('coaching'), anchor: 'fees' },
              feeLinkLabel: 'See all fees',
              bookingLink: pageLink('contact'),
              bookingLabel: 'Request a consultation'
            },
            body: [
              'Steady Outdoors takes training out of the studio for six weeks. One 60-minute session a week in the park, plus two short routines to do on your own, with very little kit.',
              '### What it covers',
              'Loaded carries, step-ups, rows on a bar or a tree, bodyweight squats and lunges, and a good deal of walking and talking in between.',
              '### How it is structured',
              '- **Weeks 1 and 2:** find your pace and learn the basic movements.',
              '- **Weeks 3 to 5:** a little more distance, a little more load.',
              '- **Week 6:** a longer session and a look back over what we did.',
              '### Practical arrangements',
              'Coached by Nia Hargreaves, one to one or with a friend or partner. We train in all but the worst weather and move to the studio or a video call if we have to. Wear layers and shoes you can walk in.',
              '### Your next step',
              'Request a consultation and let me know where you live, so we can pick a park that suits you.'
            ].join('\n\n')
          },
          {
            entryId: 'en_progonlinecheckin',
            title: 'Online Check-in',
            slug: 'online-check-in',
            publishedAt: '2026-10-04',
            draft: false,
            excerpt: 'A written plan you follow in your own time, with a weekly video check-in and changes whenever your week changes.',
            featuredImage: sampleRef('trainer-online'),
            values: {
              sets: '1',
              setLength: '20 min',
              setWords: 'A video check-in a week, and you train in your own time',
              duration: 'Rolling, month to month',
              format: 'Online: a shared plan and a weekly video check-in',
              location: 'Wherever you train, at home or in a gym',
              level: 'All levels',
              suits: 'Busy schedules, regular travel, or living out of the area',
              fee: `${RATE.plan} a month`,
              feeNote: 'Paid monthly in advance.',
              feeLink: { ...pageLink('coaching'), anchor: 'fees' },
              feeLinkLabel: 'See all fees',
              bookingLink: pageLink('contact'),
              bookingLabel: 'Request a consultation'
            },
            body: [
              'Online Check-in is for people who would like a coach and a plan but cannot, or would rather not, come to the studio. You train when it suits you, and we speak once a week.',
              '### What it covers',
              'A written plan for the equipment you have, with short video notes on anything unfamiliar, and a plan that changes as your weeks do.',
              '### How it is structured',
              '- **Each week:** a 20-minute video check-in, and a plan for the week ahead.',
              '- **Between check-ins:** message me if something hurts or does not make sense.',
              '- **Every month:** a review, and a decision about whether to carry on, change format or stop.',
              '### Practical arrangements',
              'Coached by Nia Hargreaves. You need a phone, tablet or laptop with a camera, and space to move. There is no long contract: pause or stop at any monthly review.',
              '### Your next step',
              'Request a consultation and tell me what you have at home, so I can plan the first fortnight around it.'
            ].join('\n\n')
          }
        ] as unknown as KitEntry[]
      }
    ]
  },
  {
    header: (b) => [
      b.place('shell.header', {
        surface: 'opening',
        siteName: '{siteName}',
        links: [
          { label: 'Coaching', link: pageLink('coaching'), sub: false },
          { label: 'Programmes', link: PROGRAMMES, sub: false },
          { label: 'About', link: pageLink('about'), sub: false },
          { label: 'Client stories', link: pageLink('client-stories'), sub: false },
          { label: 'FAQs', link: pageLink('faqs'), sub: false }
        ],
        ctaLabel: 'Request a consultation',
        ctaShortLabel: 'Request',
        ctaLink: pageLink('contact'),
        phoneLabel: PHONE,
        phoneLink: PHONE_LINK
      })
    ],
    footer: (b) => [
      b.place('shell.footer', {
        siteName: '{siteName}',
        tagline: 'Personal training and online coaching in Calder Bridge.',
        links: [
          { label: 'Coaching', link: pageLink('coaching'), column: '1' },
          { label: 'Programmes', link: PROGRAMMES, column: '1' },
          { label: 'About', link: pageLink('about'), column: '1' },
          { label: 'Client stories', link: pageLink('client-stories'), column: '1' },
          { label: 'FAQs', link: pageLink('faqs'), column: '1' },
          { label: 'Contact', link: pageLink('contact'), column: '1' }
        ],
        contact: [
          { label: 'Unit 4, Foundry Yard\nCalder Bridge', link: NO_LINK },
          { label: PHONE, link: PHONE_LINK },
          { label: EMAIL, link: EMAIL_LINK }
        ],
        hoursHeading: 'Training hours',
        hours: [
          { days: 'Monday to Friday', times: '6:30 am to 7:30 pm' },
          { days: 'Saturday', times: '8:00 am to 12:30 pm' },
          { days: 'Sunday', times: 'Closed' }
        ],
        copyright: '© {year} {siteName}.'
      })
    ]
  }
);
