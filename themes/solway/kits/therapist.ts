/**
 * The Willow Counselling kit (solway-therapist) follows the questions a visitor to a solo practice might ask.
 * Approach is a long reading page. First call walks through the conversation and two ways to meet. Fees covers
 * practical arrangements. Contact keeps the urgent contacts ahead of the form and asks for no medical history.
 * Areas of support is a collection with an archive and a page per area. The practice is fictional.
 *
 * Held once, in therapist-content.ts: the fees, session length, contact details, FAQ and the four areas, so the pages
 * and the collection entries never disagree. The header carries one action ("Enquire") and a phone number; a
 * solo practice has no team page, so the practitioner is introduced on Home and in a profile on About.
 */
import type { SiteKit } from '@catalogue/content';
import { collectionLink, kitPage, pageLink, sampleImage, siteKit } from '@catalogue/content-dsl';
import { connect } from './connect';
import {
  ADDRESS_LINES,
  ADDRESS_ONE_LINE,
  AREAS,
  AREA_FIELDS,
  CALL_LENGTH,
  CALL_TIME,
  EMAIL_LINK,
  EMAIL_TEXT,
  FAQ_ITEMS,
  FEE_IN_PERSON,
  FEE_ONLINE,
  HOURS,
  NOTICE,
  FORM_PHONE,
  PHONE_LINK,
  PHONE_TEXT,
  PRACTITIONER,
  SESSION_LENGTH,
  URGENT_HELP,
  areaEntry,
  areaEntryId
} from './therapist-content';

const NONE = { type: 'none', target: '' };
const FIRST_CALL = pageLink('first-call');
const FIRST_SESSION = { ...FIRST_CALL, anchor: 'session' };

export const THERAPIST_KIT: SiteKit = siteKit(
  {
    id: 'solway-therapist',
    name: 'Willow Counselling',
    description:
      'A solo counselling practice with a personal introduction, areas of support, a guide to the free first call, session fees and a short enquiry form.',
    siteTypes: ['business'],
    tags: ['counsellor', 'counselling', 'therapist', 'psychotherapy', 'mental health', 'therapy practice', 'solo practitioner', 'introductory call', 'fees'],
    variation: 'sage-practice',
    sampleSiteName: 'Willow Counselling',
    siteDescription: '{siteName} offers one-to-one counselling for adults in Redland, Bristol, in person and online.',
    pages: [
      kitPage({ key: 'home', title: 'Home', route: '/', description: 'One-to-one counselling for adults in Redland, Bristol, in person or online. Start with a short introductory call.' }, (b) => [
        // 1. Two people and the space between them, where the client sets the pace.
        b.place('hero.between', {
          heading: 'Say as much or as little as you like.',
          title: `Counselling with ${PRACTITIONER}`,
          lead: `For adults, one to one, in Redland or online. Sessions are ${SESSION_LENGTH}, ${FEE_ONLINE} online or ${FEE_IN_PERSON} in person.`,
          primaryLabel: 'Request a free first call',
          primaryLink: pageLink('contact'),
          note: '',
          // The person a visitor would meet, beside her name.
          image: sampleImage('therapist-practitioner', `${PRACTITIONER}, counsellor, in the consulting room`)
        }),
        // 2. The practitioner and the way of working, in her own words, beside the room.
        b.place(
          'content.media',
          {
            eyebrow: 'Who you will meet',
            heading: `Hello, I’m ${PRACTITIONER.split(' ')[0]}`,
            body: [
              'I work with adults, one to one, and I keep my practice small so that every session has my full attention. Mostly we talk: you say what is on your mind, at your own pace, and I listen and ask the questions that help you hear yourself.',
              'When you would like something practical to take away, we can look at that together too. You decide how much of either you want.'
            ],
            points: [
              { text: 'The same person every week, in the same quiet room' },
              { text: 'We decide together how often to meet' },
              { text: 'No jargon, and no pressure to say more than you want to' }
            ],
            image: sampleImage('therapist-listening'),
            actionLabel: `More about ${PRACTITIONER.split(' ')[0]}`,
            actionLink: pageLink('about'),
            linkLabel: 'How I work',
            link: pageLink('approach')
          }
        ),
        // 3. What people bring, as a short list: each area in a sentence, with who it suits on its own page.
        connect(
          b,
          b.place('features.grid', {
            eyebrow: 'Areas of support',
            heading: 'What people come to counselling for',
            lead: 'These are some of the things people bring. You can come without knowing what to call it.',
            items: AREAS.map((a) => ({
              icon: a.icon,
              image: sampleImage(a.picture),
              title: a.title,
              description: a.excerpt,
              suits: '',
              duration: '',
              format: '',
              fee: '',
              linkLabel: a.linkLabel,
              link: { type: 'entry', target: areaEntryId(a) }
            }))
          }, { variant: { layout: 'list', tone: 'muted' } }),
          'items',
          {
            query: { collectionId: 'support', sort: [{ field: 'entryOrder' }] },
            fields: {
              image: 'featuredImage',
              title: 'title',
              description: 'excerpt',
              linkLabel: 'field.linkText',
              link: 'entryLink'
            }
          }
        ),
        // 4. The first session, as the things nobody has to do.
        b.place(
          'content.visit',
          {
            heading: 'You do not have to',
            lead: '',
            steps: [
              {
                when: '',
                title: 'know where to begin.',
                description: `You send a line or two, and we have a ${CALL_LENGTH} call. I will ask the first question, and there is no charge.`,
                note: ''
              },
              {
                when: '',
                title: 'come to the room.',
                description: 'Some people do, and others would rather talk by video from home. We find a time that can be yours each week.',
                note: ''
              },
              {
                when: '',
                title: 'tell me everything.',
                description: `In the first ${SESSION_LENGTH} I explain how confidentiality and my notes work. Then we talk about what brought you here, in as much or as little detail as you like.`,
                note: ''
              },
              {
                when: '',
                title: 'decide today.',
                description: 'Book another session, take some time to think, or leave it there. Any of those is fine.',
                note: ''
              }
            ],
            actionLabel: 'What happens on the first call?',
            actionLink: FIRST_CALL,
            actionStyle: 'text'
          },
          { variant: { layout: 'phrase' } }
        ),
        // 5. Two ways to meet, each keeping its own practical details.
        b.place('features.alternating', {
          eyebrow: 'Where we meet',
          heading: 'In the room, or on screen',
          lead: 'The conversation is the same either way. Choose whichever helps you speak more easily, and change your mind if it does not.',
          items: [
            {
              eyebrow: 'In person',
              title: 'A quiet room in Redland',
              text: 'A calm, daylit room on the ground floor, with two comfortable chairs and a window onto a small garden. It is a short walk from Redland station and step-free from the street, and you will not meet other clients.',
              suits: 'People who find it easier to talk face to face',
              duration: SESSION_LENGTH,
              fee: FEE_IN_PERSON,
              format: 'In the room, Redland',
              image: sampleImage('therapist-room-detail'),
              side: 'auto',
              linkLabel: 'Fees and practical information',
              link: pageLink('fees')
            },
            {
              eyebrow: 'Online',
              title: 'By video, from a private space',
              text: 'Sessions by video call, from home or anywhere private. You will need a quiet space, a device with a camera and sound, and a steady connection. I send the link before each session.',
              suits: 'People who live further away, travel less easily or prefer home',
              duration: SESSION_LENGTH,
              fee: FEE_ONLINE,
              format: 'By video, anywhere private',
              image: sampleImage('therapist-online'),
              side: 'auto',
              linkLabel: 'Your first session',
              link: FIRST_SESSION
            }
          ]
        }, { variant: { tone: 'muted' } }),
        // 6. Questions people ask before they get in touch.
        b.place('faq.list', {
          eyebrow: 'Questions',
          heading: 'Before our first conversation',
          actionLabel: 'Ask me a question',
          actionLink: pageLink('contact'),
          items: FAQ_ITEMS
        }),
        // 7. The one action, with the call and email beside it.
        b.place('cta.banner', {
          eyebrow: '',
          heading: 'Whenever you are ready',
          lead: 'A line or two is enough. I reply within two working days.',
          primaryLabel: 'Would you like to arrange a first call?',
          primaryLink: pageLink('contact'),
          facts: [],
          altNote: 'You can also ring',
          altLabel: `Call ${PHONE_TEXT}`,
          altLink: PHONE_LINK
        }, { variant: { tone: 'default', layout: 'quiet' } })
      ]),

      kitPage(
        {
          key: 'first-call',
          title: 'First call',
          route: '/first-call/',
          description: 'What to write, what I ask on a free introductory call and how a first session works in Redland or by video.'
        },
        (b) => [
          b.place('content.letter', {
            heading: 'What do I write?',
            headingLevel: 'h1',
            opening: 'If you’ve opened an email three times and closed it again, you can borrow this line.',
            turn: '“Could we find a time to talk?”',
            closing: 'That’s enough. Add your name and a way for me to reply. We can leave the rest for the call.',
            signature: PRACTITIONER.split(' ')[0],
            actionLabel: 'Write to me',
            actionLink: pageLink('contact')
          }, { variant: { tone: 'opening', position: 'center' } }),
          b.place('content.steps', {
            eyebrow: 'The first call',
            heading: `${CALL_TIME} on the phone`,
            lead: 'The call is free. It’s a chance to hear my voice, ask a question or two and see how you feel about talking to me.',
            steps: [
              {
                icon: 'mail',
                when: 'Before',
                title: 'We agree a time',
                description: 'I reply within two working days. Let me know if you’d prefer an email, or if there’s a good time to ring.',
                note: 'You can ask me to leave no voicemail.'
              },
              {
                icon: 'phone',
                when: 'On the call',
                title: 'I start us off',
                description: 'I’ll ask how you’d like me to address you and what made you get in touch. It’s fine to say you’re unsure.',
                note: 'You can ask about fees, privacy or how I work.'
              },
              {
                icon: 'calendar',
                when: 'After',
                title: 'Take your time',
                description: 'We can agree a date for a session, or you can get back to me later. You can also leave it there.',
                note: 'I only hold a time once we’ve both agreed to it.'
              }
            ]
          }, { variant: { layout: 'row', notes: 'plain' } }),
          b.place('tabs.showcase', {
            eyebrow: 'If you decide to meet',
            heading: 'Your first session',
            lead: `I’ll keep ${SESSION_LENGTH} for you. We’ll start by talking about privacy and how I keep notes, wherever we meet.`,
            tabs: [
              {
                label: 'In Redland',
                icon: 'map-pin',
                heading: 'The door on the left',
                image: sampleImage('therapist-room'),
                copy: [
                  `The room is at ${ADDRESS_ONE_LINE}. Go through the arch and take the door on the left. There’s a bell beside it.`,
                  'The entrance and room are on one level. If it would help to have me meet you at the arch, ask when we agree a time.',
                  `An in-person session is ${FEE_IN_PERSON}.`
                ],
                actionLabel: 'Travel and access',
                actionLink: { ...pageLink('fees'), anchor: 'practical' }
              },
              {
                label: 'By video',
                icon: 'video',
                heading: 'Somewhere you can talk',
                image: sampleImage('therapist-online'),
                copy: [
                  'I’ll send a link ahead of time. Find a place where you can speak privately and a spot to put down your phone or laptop.',
                  'We’ll agree what to do if the connection drops. If finding a private space is difficult, we can talk about another time or the room in Redland.',
                  `A video session is ${FEE_ONLINE}.`
                ],
                actionLabel: 'Fees and payment',
                actionLink: pageLink('fees')
              }
            ]
          }, { variant: { layout: 'media-first', tone: 'muted' }, anchor: 'session' }),
          b.place('cta.banner', {
            eyebrow: '',
            heading: 'A question before you write?',
            lead: 'You can ring me or leave a message with a time to call back. I won’t ask you to tell your story on the phone.',
            primaryLabel: `Call ${PHONE_TEXT}`,
            primaryLink: PHONE_LINK,
            secondaryLabel: 'Send an enquiry',
            secondaryLink: pageLink('contact'),
            facts: []
          }, { variant: { layout: 'quiet', tone: 'default' } })
        ]
      ),

      kitPage({ key: 'approach', title: 'Approach', route: '/approach/', description: 'How counselling with {siteName} works: conversation first, at your pace, with practical ideas when you want them.' }, (b) => [
        // The page practises what it says: eight lines are the short version, and each opens on as much more as you want.
        b.place('faq.list', {
          eyebrow: '',
          heading: 'How I work',
          headingLevel: 'h1',
          lead: 'These lines are the short version. Open any of them for the rest.',
          structuredData: false,
          items: [
            {
              question: 'You talk. Mostly, I listen.',
              answer: [
                'Counselling is, above all, a conversation with someone whose only job in that session is to listen to you. I will not tell you what to do. I will ask questions, reflect back what I hear and sometimes say what I notice, and you can tell me when I have got it wrong.',
                'My way of working is integrative: mainly talking and listening, with ideas borrowed from other approaches when they help. If you would like something practical, such as a way of slowing down a racing mind, we can try it. If you would rather simply talk, that is fine too. I will always say if I think something is outside what I can help with.'
              ]
            },
            {
              question: 'Say as much or as little as you like.',
              answer: [
                'We begin by getting to know each other. I will ask what has brought you here and what you hope might be different, and you can say as much or as little as you like. Nobody needs to tell their whole story in the first session. By the end of the third or fourth session we will both have a sense of whether this is useful, and we can say so if it is not.'
              ]
            },
            {
              question: 'Come for a few weeks, or much longer.',
              linkLabel: 'See the fees',
              link: pageLink('fees'),
              answer: [
                `Most people meet weekly or fortnightly for ${SESSION_LENGTH}, at the same time each time. Some come for a few weeks to think through one situation; others stay much longer. We check in about how it’s going, and you can end at any point, with or without a reason.`
              ]
            },
            {
              question: 'There is no homework.',
              answer: [
                'Some people like to carry something from the session into their week, such as a question to think about or something to notice. Others prefer to leave it in the room. Both are fine, and neither is homework.'
              ]
            },
            {
              question: 'Tell me when something is not working.',
              answer: [
                'It can be hard to tell someone they’ve misunderstood you. You can stop me, ask me to explain a question or bring it up the next time we meet. We can change the pace, too.'
              ]
            },
            {
              question: 'I explain privacy and its limits before we start.',
              answer: [
                'What you tell me stays with me. I keep short, secure notes so that I can remember where we left off, and you can ask to see them. The usual limits apply: I would only share something without your agreement if I believed you or someone else were at serious risk of harm, or if the law required it, and I would tell you first wherever I could. I also take my own work to supervision, without any identifying details.'
              ]
            },
            {
              question: 'I am not a doctor or an emergency service.',
              linkLabel: 'Urgent contacts',
              link: URGENT_HELP,
              answer: [
                'It is not a diagnosis, a medical treatment or an emergency service. I cannot prescribe or advise about medication, and I will suggest you speak to your GP if I think that would help. If you need help now, please use the urgent contacts below.'
              ]
            },
            {
              question: 'Stop whenever you want to.',
              answer: [
                'You decide when to finish. If you’d like a final session, we can look back at what has changed and what you want to keep hold of. You’re welcome to get in touch again later.'
              ]
            }
          ]
        }, { variant: { layout: 'reading', tone: 'opening' }, overrides: { container: { base: { 'var:headingShare': 3 } } } }),
        b.place('cta.banner', {
          eyebrow: '',
          heading: 'If this sounds like a good fit',
          lead: `A ${CALL_LENGTH} call costs nothing and commits you to nothing.`,
          primaryLabel: 'Shall we find a time to talk?',
          primaryLink: pageLink('contact'),
          secondaryLabel: 'See the fees',
          secondaryLink: pageLink('fees'),
          facts: [],
          altNote: 'You can also ring',
          altLabel: `Call ${PHONE_TEXT}`,
          altLink: PHONE_LINK
        }, { variant: { tone: 'default', layout: 'quiet' } })
      ]),

      kitPage({ key: 'about', title: 'About', route: '/about/', description: `About ${PRACTITIONER}, the counsellor at {siteName}, and the room in Redland where sessions take place.` }, (b) => [
        // The listener from Home, on their own.
        b.place('hero.quiet', {
          heading: 'Mostly, I listen.',
          title: `${PRACTITIONER}, counsellor`,
          lead: 'One to one with adults, in person in Redland and online.',
          primaryLabel: 'Ask about an introductory call',
          primaryLink: pageLink('contact')
        }, { variant: { face: 'listening' } }),
        // The person herself: a portrait and her biography on the page itself. Credentials are the owner's to add and are left empty.
        b.place(
          'team.grid',
          {
            heading: `About ${PRACTITIONER.split(' ')[0]}`,
            people: [
              {
                portrait: sampleImage('therapist-practitioner', `${PRACTITIONER} in the counselling room`),
                name: PRACTITIONER,
                role: 'Counsellor',
                bio: `${PRACTITIONER.split(' ')[0]} came to counselling after a first career in adult education, where she learned how much people find their own answers when nobody is hurrying them. She works with adults one to one, in person in Redland and online, and keeps her practice small so that each session has her full attention. Away from work she walks a lot, reads slowly and is still learning to keep a garden alive.`,
                focus: 'Adults with anxiety and worry, low mood, stress and burnout, or a life change or loss',
                days: 'Monday to Thursday, and Friday until 2pm, in Redland or online',
                credentials: '',
                linkLabel: 'About the first call',
                link: FIRST_CALL
              }
            ]
          },
          { variant: { layout: 'roster' } }
        ),
        b.place(
          'content.media',
          {
            eyebrow: 'The room',
            heading: 'A quiet place to talk',
            body: [
              'Sessions take place in a calm, daylit room on the ground floor of a converted coach house in Redland. It is kept simple on purpose: two comfortable chairs, a small table with water and tissues, a few plants and a window onto a garden.',
              'The room is step-free from the street, and there is a waiting area where you will not meet other clients. If you have any access needs, tell me and I will do what I can to meet them.',
              `It is at ${ADDRESS_LINES.join(', ')}, a short walk from Redland station and several bus routes. There is on-street parking nearby. Check the signs for times and charges.`
            ],
            points: [],
            image: sampleImage('therapist-room'),
            actionLabel: 'Fees and practical information',
            actionLink: pageLink('fees')
          },
          { variant: { tone: 'muted', layout: 'media-end' } }
        ),
        // What the first session is like when the words do not come, from the person who will be in the room.
        b.place('content.letter', {
          heading: 'What if you get here and don’t know what to say?',
          opening: 'I will ask what brought you here, and what you hope might be different.\n\nPerhaps all you know is that something isn’t right.',
          turn: 'We can begin there.',
          closing: `You don’t have to tell me your whole story in the first ${SESSION_LENGTH}.`,
          signature: PRACTITIONER.split(' ')[0],
          actionLabel: `Ask about a free ${CALL_LENGTH} call`,
          actionLink: pageLink('contact')
        })
      ]),

      kitPage(
        { key: 'fees', title: 'Fees and practical information', route: '/fees/', description: 'What counselling sessions at {siteName} cost, how to pay and cancel, and how to find the room in Redland.' },
        (b) => [
          // The one about to speak, from Home: what is paid for is their time.
          b.place('hero.quiet', {
            heading: 'Fifty minutes, all yours.',
            title: `${FEE_IN_PERSON} in person, ${FEE_ONLINE} online`,
            lead: 'What sessions cost, how to pay, and everything practical about coming to the room or meeting online.',
            primaryLabel: 'How to pay and find the room',
            primaryLink: { ...pageLink('fees'), anchor: 'practical' }
          }, { variant: { face: 'speaking' } }),
          // The one place the fees live in full. The figures come from therapist-content.ts, as on Home and in each area.
          b.place('pricing.menu', {
            eyebrow: '',
            heading: 'What sessions cost',
            lead: 'The same for every area of support, set out here before you get in touch.',
            items: [
              {
                category: 'Sessions',
                name: 'Introductory call',
                description: 'A short call to ask questions and see whether we would be a good fit.',
                duration: CALL_TIME,
                qualifier: '',
                price: 'Free',
                tags: '',
                linkLabel: 'How the call works',
                link: FIRST_CALL
              },
              {
                category: 'Sessions',
                name: 'In person',
                description: 'One to one, in the room in Redland.',
                duration: SESSION_LENGTH,
                qualifier: '',
                unit: 'per session',
                price: FEE_IN_PERSON,
                tags: '',
                linkLabel: '',
                link: NONE
              },
              {
                category: 'Sessions',
                name: 'Online',
                description: 'One to one, by video call.',
                duration: SESSION_LENGTH,
                qualifier: '',
                unit: 'per session',
                price: FEE_ONLINE,
                tags: '',
                linkLabel: '',
                link: NONE
              }
            ],
            note: `Fees are due at the end of each session. Please give ${NOTICE}’ notice to change or cancel; sessions cancelled later are charged at the full fee.`
          }),
          b.place(
            'layout.split',
            {},
            {
              anchor: 'practical',
              variant: { tone: 'muted', divider: 'line' },
              slots: {
                primary: [
                  b.place(
                    'block.facts',
                    {
                      heading: 'Finding the room',
                      items: [
                        { icon: 'map-pin', label: 'Address', value: ADDRESS_ONE_LINE, link: NONE },
                        { icon: 'footprints', label: 'Getting here', value: 'A short walk from Redland station; several bus routes stop nearby.', link: NONE },
                        { icon: 'car', label: 'Parking', value: 'On-street parking nearby. Check the signs for times and charges.', link: NONE },
                        { icon: 'accessibility', label: 'Access', value: 'Step-free from the street, with a waiting area. Tell me if you need anything else.', link: NONE },
                        { icon: 'clock', label: 'Session times', value: `${HOURS[0].day}, ${HOURS[0].time}; ${HOURS[1].day}, ${HOURS[1].time}. Online sessions can sometimes be arranged outside these times.`, link: NONE }
                      ]
                    },
                    { variant: { tone: 'default', layout: 'list' } }
                  )
                ],
                secondary: [
                  b.place('block.callout', {
                    icon: 'wallet',
                    heading: 'Paying',
                    headingLevel: 'h2',
                    text: 'By bank transfer or card at the end of each session. Receipts are sent by email, and I can provide them for an employer or insurer if you ask.'
                  }),
                  b.place('block.callout', {
                    icon: 'leaf',
                    heading: 'Lower-cost sessions',
                    headingLevel: 'h2',
                    text: 'Some sessions are offered at a reduced fee for people on a low income. If the fee is a barrier, tell me when you get in touch; you do not need to explain.',
                    actionLabel: 'Get in touch',
                    actionLink: pageLink('contact')
                  })
                ]
              }
            }
          ),
          b.place('cta.banner', {
            eyebrow: '',
            heading: 'Before any fee at all',
            lead: `The first step is a free ${CALL_LENGTH} call.`,
            primaryLabel: 'Shall we talk it over first?',
            primaryLink: pageLink('contact'),
            facts: [],
            altNote: 'You can also ring',
            altLabel: `Call ${PHONE_TEXT}`,
            altLink: PHONE_LINK
          }, { variant: { tone: 'default', layout: 'quiet' } })
        ]
      ),

      kitPage({ key: 'contact', title: 'Contact', route: '/contact/', description: 'Request an introductory call with {siteName}, or ask a question. No medical history needed.' }, (b) => [
        b.place('intro.page', {
          eyebrow: 'Contact',
          heading: 'Request an introductory call',
          lead: 'Tell me how to reach you or simply ask a question. Please keep anything private for our conversation.',
          facts: [
            { icon: 'clock', label: CALL_TIME },
            { icon: 'banknote', label: 'It is free' },
            { icon: 'mail', label: 'I reply within two working days' }
          ],
          actionLabel: 'Write to me',
          actionLink: { ...pageLink('contact'), anchor: 'request' },
          actionOn: 'phone',
          image: sampleImage('therapist-room-detail')
        }),
        // Crisis signposting before the form, not under it: someone who needs help now should not have to scroll past an
        // enquiry to find it, and on a phone each number is one tap. That this practice is not an emergency service is
        // said in the FAQ; here the numbers alone, kept compact so the form is still near the top.
        b.place('layout.section', {}, {
          anchor: 'urgent-help',
          slots: {
            content: [
              b.place('block.facts', {
                heading: 'If you need help right now',
                items: [
                  { icon: 'phone', label: 'In an emergency', value: '999', link: { type: 'tel', target: '999' } },
                  { icon: 'phone', label: 'Urgent help, any time', value: 'NHS 111', link: { type: 'tel', target: '111' } },
                  { icon: 'phone', label: 'Samaritans, free, any time', value: '116 123', link: { type: 'tel', target: '116123' } }
                ]
              }, { variant: { layout: 'grid' } })
            ]
          }
        }),
        b.place('contact.form', {
          offlinePhone: FORM_PHONE,
          offlineEmail: EMAIL_TEXT,
          offlineMessage: 'Please ring or email me while the form is unavailable. If you leave a message, let me know a good time to call.',
          heading: 'Get in touch',
          lead: 'I read every message myself and reply within two working days, by email unless you ask me to call.',
          fields: [
            { label: 'Name', name: 'name', type: 'text', required: true },
            { label: 'Email', name: 'email', type: 'email', required: true },
            { label: 'Phone', name: 'phone', type: 'tel', required: false, hint: 'Optional. Leave it blank if you prefer email.' },
            {
              label: 'How would you like to meet?',
              name: 'format',
              type: 'choice',
              required: false,
              options: [
                { label: 'In person', value: 'in-person' },
                { label: 'Online', value: 'online' },
                { label: 'Not sure yet', value: 'not-sure' }
              ]
            },
            { label: 'When are you usually free for a short call?', name: 'times', type: 'text', required: false, hint: 'For example, Tuesday mornings. Tell me here if you’d prefer no voicemail.' },
            { label: 'A question for me?', name: 'message', type: 'textarea', required: false, hint: 'A sentence or two is plenty. You can leave this blank.' }
          ],
          submitLabel: 'Send enquiry',
          successMessage: 'Thank you. Your enquiry has been sent, and I will reply within two working days.',
          errorMessage: 'Your enquiry could not be sent. Please try again, or call or email me using the details below.',
          note: 'Please do not include medical history or other sensitive details here. We can talk about what you want to share when we speak.',
          privacyNotice: 'I use your details only to reply to your enquiry. I do not add you to any mailing list.'
        }, { anchor: 'request' }),
        // Keep the direct routes available even after the owner connects the form.
        b.place(
          'contact.details',
          {
            heading: 'Where and when we would meet',
            lead: 'In the room in Redland, or online from wherever you are private and comfortable.',
            items: [
              { icon: 'map-pin', label: 'Address', value: ADDRESS_ONE_LINE, link: { ...pageLink('fees'), anchor: 'practical' } },
              { icon: 'phone', label: 'Phone', value: PHONE_TEXT, link: PHONE_LINK },
              { icon: 'mail', label: 'Email', value: EMAIL_TEXT, link: EMAIL_LINK }
            ],
            hoursLabel: 'Session times',
            hours: HOURS,
            directionsLabel: 'The room and video appointments',
            directionsLink: FIRST_SESSION
          },
          { variant: { tone: 'muted' } }
        ),
      ])
    ],
    collections: [
      {
        key: 'support',
        settings: {
          name: 'Areas of support',
          singularName: 'Area of support',
          kind: 'structured',
          hasBody: true,
          pages: { detail: true, archive: true },
          route: '/support/',
          description: 'The things people most often bring to counselling at {siteName}, with the practical details of each.',
          fields: AREA_FIELDS,
          cardFields: ['duration', 'format', 'fee'],
          taxonomies: {}
        },
        entryLayout: 'service-entry',
        archiveLayout: 'service-list',
        inMenu: true,
        entries: AREAS.map(areaEntry)
      }
    ]
  },
  {
    // A short menu, with a direct route to the first conversation.
    header: (b) => [
      b.place('shell.header', {
        siteName: '{siteName}',
        links: [
          { label: 'Approach', link: pageLink('approach'), sub: false },
          { label: 'Areas of support', link: collectionLink('support'), sub: false },
          { label: 'About', link: pageLink('about'), sub: false },
          { label: 'First call', link: FIRST_CALL, sub: false },
          { label: 'Fees', link: pageLink('fees'), sub: false }
        ],
        ctaLabel: 'Enquire',
        ctaLink: pageLink('contact'),
        phoneLabel: PHONE_TEXT,
        phoneLink: PHONE_LINK
      })
    ],
    footer: (b) => [
      b.place('shell.footer', {
        siteName: '{siteName}',
        tagline: 'One-to-one counselling for adults in Redland, Bristol, in person and online.',
        links: [
          { label: 'Approach', link: pageLink('approach'), column: '1' },
          { label: 'Areas of support', link: collectionLink('support'), column: '1' },
          { label: 'About', link: pageLink('about'), column: '1' },
          { label: 'First call', link: FIRST_CALL, column: '1' },
          { label: 'Fees and practical information', link: pageLink('fees'), column: '1' },
          { label: 'Contact', link: pageLink('contact'), column: '1' }
        ],
        contact: [
          { label: ADDRESS_LINES.join('\n'), link: { ...pageLink('fees'), anchor: 'practical' } },
          { label: PHONE_TEXT, link: PHONE_LINK },
          { label: EMAIL_TEXT, link: EMAIL_LINK }
        ],
        hoursHeading: 'Session times',
        hours: HOURS.map((h) => ({ days: h.day, times: h.time })),
        copyright: '© {year} {siteName}.'
      })
    ]
  }
);
