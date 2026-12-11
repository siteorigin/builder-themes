/**
 * The Willow Counselling kit (solway-therapist): the site of a solo counsellor in Redland, Bristol. Home follows the
 * visitor's questions in order (who is this for, what do you help with, who will I meet, what happens first, where and
 * how much, what else might I ask, how do I start); Approach carries the one long reading page; Fees holds the fees
 * and practical arrangements; Contact is a gentle enquiry that asks for no medical history. Areas of support is a
 * collection with an archive and a detail page each. Everything is fictional and illustrative.
 *
 * Held once, in therapist-content.ts: the fees, session length, contact details, FAQ and the four areas, so the pages
 * and the collection entries never disagree. The header carries one action ("Send an enquiry") and a phone number; a
 * solo practice has no team page, so the practitioner is introduced on Home and in a profile on About.
 */
import type { SiteKit } from '@catalogue/content';
import { collectionLink, kitPage, pageLink, sampleImage, siteKit } from '@catalogue/content-dsl';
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
  PHONE_LINK,
  PHONE_TEXT,
  PRACTITIONER,
  SESSION_LENGTH,
  areaEntry,
  areaEntryId
} from './therapist-content';

const NONE = { type: 'none', target: '' };

export const THERAPIST_KIT: SiteKit = siteKit(
  {
    id: 'solway-therapist',
    name: 'Willow Counselling',
    description:
      'For a solo counsellor, psychotherapist or small therapy practice: leads with the practitioner’s introduction and areas of support, then first-session steps, a fees and practical-information page and an introductory-call enquiry form.',
    siteTypes: ['business'],
    tags: ['counsellor', 'counselling', 'therapist', 'psychotherapy', 'mental health', 'therapy practice', 'solo practitioner', 'introductory call', 'fees'],
    variation: 'sage-practice',
    siteDescription: '{siteName} offers one-to-one counselling for adults in Redland, Bristol, in person and online.',
    pages: [
      kitPage({ key: 'home', title: 'Home', route: '/', description: 'One-to-one counselling for adults in Redland, Bristol, in person or online. Start with a short introductory call.' }, (b) => [
        // 1. A person and a place, and the practical answers, on the first screen.
        b.place('hero.split', {
          eyebrow: 'Counselling in Redland, Bristol',
          heading: 'One-to-one counselling for adults, with time to think things through',
          lead: `I’m ${PRACTITIONER}, a counsellor working in Redland and by video. You can start with a short introductory call, with no commitment to anything more.`,
          primaryLabel: 'Request an introductory call',
          primaryLink: pageLink('contact'),
          secondaryLabel: 'How I work',
          secondaryLink: pageLink('approach'),
          facts: [
            { icon: 'map-pin', label: 'Redland, Bristol' },
            { icon: 'clock', label: `${SESSION_LENGTH} per session` },
            { icon: 'layers', label: 'In person or online' }
          ],
          image: sampleImage('therapist-practitioner')
        }),
        // 2. What people bring: the service guide, each area a panel with its own page.
        b.place(
          'features.grid',
          {
            eyebrow: 'Areas of support',
            heading: 'What people come to counselling for',
            lead: 'These are some of the things people bring. You do not have to fit one of them, or know exactly what it is you are dealing with.',
            items: AREAS.map((a) => ({
              icon: a.icon,
              title: a.title,
              description: a.excerpt,
              suits: a.suits,
              duration: '',
              format: '',
              linkLabel: 'Read about this area',
              link: { type: 'entry', target: areaEntryId(a) }
            }))
          },
          { variant: { layout: 'sticky-split' } }
        ),
        // 3. The practitioner and the way of working, in her own words, beside the room.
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
              { text: 'No set number of sessions; we look at how it is going as we go' },
              { text: 'Plain language and no pressure to say more than you want to' }
            ],
            image: sampleImage('therapist-room'),
            actionLabel: `More about ${PRACTITIONER.split(' ')[0]}`,
            actionLink: pageLink('about'),
            linkLabel: 'How I work',
            link: pageLink('approach')
          },
          { variant: { tone: 'muted' } }
        ),
        // 4. The first session, step by step.
        b.place(
          'content.steps',
          {
            eyebrow: 'Your first session',
            heading: 'What happens when you get in touch',
            lead: 'Not knowing what to expect is a common reason for putting it off. Here is how it goes, from the first message to the end of the first session.',
            steps: [
              {
                icon: 'phone',
                when: 'After you get in touch',
                title: 'A short introductory call',
                description: `You send an enquiry and I reply to arrange a ${CALL_LENGTH} call. It is a chance to say what you are looking for, ask me anything and see whether it feels right.`,
                note: 'There is no charge and no obligation to book.'
              },
              {
                icon: 'calendar',
                when: 'Before we meet',
                title: 'Choose how and when we meet',
                description: 'We agree whether you would rather come to the room or meet by video, and find a regular time that works for you.',
                note: 'Online sessions need a private space and a steady connection. In person, arrive a few minutes early.'
              },
              {
                icon: 'message-circle',
                when: 'In the first session',
                title: 'The first session',
                description: `We spend ${SESSION_LENGTH} talking about what brought you here, at whatever level of detail you choose. I explain how confidentiality and notes work and answer any questions.`,
                note: 'There is nothing to prepare, and you choose how much to say.'
              },
              {
                icon: 'door-open',
                when: 'At the end of it',
                title: 'Decide what comes next',
                description: 'At the end we talk about whether and how to carry on. You can book another session, take some time to think, or leave it there.',
                note: ''
              }
            ],
            actionLabel: 'Request an introductory call',
            actionLink: pageLink('contact'),
            actionStyle: 'primary'
          },
          { variant: { layout: 'split' } }
        ),
        // Practical facts straight after the steps: where, how long, how much, how to reach me. Standard spacing, so the
        // panel joins the steps' band above (the same ground) and keeps a full section's room before the tinted band below.
        b.place(
          'layout.section',
          {},
          {
            variant: {},
            slots: {
              content: [
                b.place(
                  'block.facts',
                  {
                    heading: 'The practical details',
                    items: [
                      { icon: 'map-pin', label: 'Where', value: `${ADDRESS_ONE_LINE}. A short walk from Redland station; step-free from the street.`, link: NONE },
                      { icon: 'clock', label: 'Sessions', value: `${SESSION_LENGTH}, usually weekly or fortnightly at a regular time.`, link: NONE },
                      { icon: 'banknote', label: 'Fees', value: `${FEE_IN_PERSON} in person, ${FEE_ONLINE} online. The introductory call is free.`, link: pageLink('fees') },
                      { icon: 'phone', label: 'Call', value: PHONE_TEXT, link: PHONE_LINK },
                      { icon: 'mail', label: 'Email', value: EMAIL_TEXT, link: EMAIL_LINK }
                    ]
                  },
                  { variant: { layout: 'grid', tone: 'muted' } }
                )
              ]
            }
          }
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
              text: 'A calm, daylit room on the ground floor, with two comfortable chairs, a window onto a small garden and no clock in your eyeline. There is a waiting area, and you will not meet other clients.',
              suits: 'People who find it easier to talk face to face',
              duration: `${SESSION_LENGTH}, ${FEE_IN_PERSON}`,
              format: 'In the room, Redland',
              image: sampleImage('therapist-room-detail'),
              side: 'end',
              linkLabel: 'Fees and practical information',
              link: pageLink('fees')
            },
            {
              eyebrow: 'Online',
              title: 'By video, from wherever you are',
              text: 'Sessions by secure video call, from home or anywhere private. You will need a quiet space, a device with a camera and sound, and a steady connection. I send the link before each session.',
              suits: 'People who live further away, travel less easily or prefer home',
              duration: `${SESSION_LENGTH}, ${FEE_ONLINE}`,
              format: 'By video, anywhere private',
              image: sampleImage('therapist-online'),
              side: 'start',
              linkLabel: 'Ask about online sessions',
              link: pageLink('contact')
            }
          ]
        }, { variant: { tone: 'muted' } }),
        // 6. Questions people ask before they get in touch.
        b.place('faq.list', {
          eyebrow: 'Questions',
          heading: 'Things people often ask before they get in touch',
          items: FAQ_ITEMS.map((f) => ({ question: f.question, answer: f.answer }))
        }),
        // 7. The one action, with the call and email beside it.
        b.place('cta.banner', {
          eyebrow: 'Introductory call',
          heading: 'Arrange a short introductory call',
          lead: `A ${CALL_LENGTH} call to say what you are looking for and ask anything you like. There is no obligation to book a session afterwards.`,
          primaryLabel: 'Request an introductory call',
          primaryLink: pageLink('contact'),
          facts: [
            { icon: 'clock', label: `A call takes ${CALL_TIME}` },
            { icon: 'banknote', label: 'It is free, with no obligation' }
          ],
          altNote: 'Prefer to talk?',
          altLabel: `Call ${PHONE_TEXT}`,
          altLink: PHONE_LINK
        })
      ]),

      kitPage({ key: 'approach', title: 'Approach', route: '/approach/', description: 'How counselling with {siteName} works: conversation first, at your pace, with practical ideas when you want them.' }, (b) => [
        b.place('intro.page', {
          eyebrow: 'Approach',
          heading: 'How I work',
          lead: 'A plain account of what counselling with me is like, so you can decide whether it feels right before you get in touch.',
          actionLabel: `About ${PRACTITIONER.split(' ')[0]}`,
          actionLink: pageLink('about')
        }),
        b.place(
          'content.media',
          {
            eyebrow: 'In the room',
            heading: 'Conversation first',
            body: [
              'Counselling is, above all, a conversation with someone whose only job in that hour is to listen to you. I will not tell you what to do. I will ask questions, reflect back what I hear and sometimes say what I notice, and you can tell me when I have got it wrong.',
              'My way of working is integrative: mainly talking and listening, with ideas borrowed from other approaches when they help. If you would like something practical, such as a way of slowing down a racing mind, we can try it. If you would rather simply talk, that is fine too.'
            ],
            points: [
              { text: 'Unhurried: the hour is yours, and I do not watch the clock' },
              { text: 'Collaborative: we decide together what to focus on' },
              { text: 'Honest: I will say if I think something is outside what I can help with' }
            ],
            image: sampleImage('therapist-room')
          },
          { variant: { layout: 'media-end' } }
        ),
        b.place(
          'content.text',
          {
            eyebrow: 'Sessions in more detail',
            heading: 'What working together looks like',
            body: [
              '### The first few sessions',
              'We begin by getting to know each other. I will ask what has brought you here and what you hope might be different, and you can say as much or as little as you like. Nobody needs to tell their whole story in the first hour. By the end of the third or fourth session we will both have a sense of whether this is useful, and we can say so if it is not.',
              '### How often, and for how long',
              `Most people meet weekly or fortnightly for ${SESSION_LENGTH}, at the same time each time. Some come for a few weeks to think through one situation; others stay much longer. We agree how it is going every so often, and you can end at any point, with or without a reason.`,
              '### Between sessions',
              'Some people like to carry something from the session into their week, such as a question to think about or something to notice. Others prefer to leave it in the room. Both are fine, and neither is homework.',
              '### What I ask of you',
              'To come when you can, to tell me when something is not working, and to let me know if your circumstances change. Counselling can stir things up before it settles them, and if a session leaves you feeling raw you can always tell me at the next one.',
              '### Confidentiality and your notes',
              'What you tell me stays with me. I keep short, secure notes so that I can remember where we left off, and you can ask to see them. The usual limits apply: I would only share something without your agreement if I believed you or someone else were at serious risk of harm, or if the law required it, and I would tell you first wherever I could. I also take my own work to supervision, without any identifying details.',
              '### What counselling is not',
              'It is not a diagnosis, a medical treatment or an emergency service. I cannot prescribe or advise about medication, and I will suggest you speak to your GP if I think that would help. If you are worried about your immediate safety, please use the urgent contacts on the [Contact page](/contact/).',
              '### Ending',
              'When it is time to finish, we will take a session or two to look back at what has changed and what you want to keep hold of. You are always welcome to get in touch again later.'
            ]
          },
          { variant: { tone: 'muted' } }
        ),
        b.place('cta.banner', {
          eyebrow: 'Next step',
          heading: 'If this sounds like a good fit',
          lead: `The best way to find out is to talk. A ${CALL_LENGTH} introductory call costs nothing and commits you to nothing.`,
          primaryLabel: 'Request an introductory call',
          primaryLink: pageLink('contact'),
          secondaryLabel: 'See the fees',
          secondaryLink: pageLink('fees'),
          facts: [
            { icon: 'clock', label: `Sessions last ${SESSION_LENGTH}` },
            { icon: 'video', label: 'In person in Redland, or online' }
          ],
          altNote: 'Prefer to talk?',
          altLabel: `Call ${PHONE_TEXT}`,
          altLink: PHONE_LINK
        })
      ]),

      kitPage({ key: 'about', title: 'About', route: '/about/', description: `About ${PRACTITIONER}, the counsellor at {siteName}, and the room in Redland where sessions take place.` }, (b) => [
        b.place('intro.page', {
          eyebrow: '',
          heading: `About ${PRACTITIONER.split(' ')[0]}`,
          lead: 'A little about who you will be talking to, and the room where sessions take place.'
        }),
        // The practitioner: portrait beside the full biography. Credentials are the owner's to add and are left empty.
        b.place(
          'team.grid',
          {
            heading: 'Your counsellor',
            people: [
              {
                portrait: sampleImage('therapist-practitioner', `${PRACTITIONER} in the counselling room`),
                name: PRACTITIONER,
                role: 'Counsellor',
                bio: `${PRACTITIONER.split(' ')[0]} came to counselling after a first career in adult education, where she learned how much people find their own answers when nobody is hurrying them. She works with adults one to one, in person in Redland and online, and keeps her practice small so that each session has her full attention. Away from work she walks a lot, reads slowly and is still learning to keep a garden alive.`,
                focus: 'Adults with anxiety and worry, low mood, stress and burnout, or a life change or loss',
                days: 'Monday to Thursday, and Friday until 2pm, in Redland or online',
                credentials: '',
                linkLabel: 'Ask about an introductory call',
                link: pageLink('contact')
              }
            ]
          },
          { variant: { layout: 'profile' } }
        ),
        b.place(
          'content.media',
          {
            eyebrow: 'The room',
            heading: 'A quiet place to talk',
            body: [
              'Sessions take place in a calm, daylit room on the ground floor of a converted coach house in Redland. It is deliberately plain: two comfortable chairs, a small table with water and tissues, a few plants and a window onto a garden.',
              'The room is step-free from the street, and there is a waiting area where you will not meet other clients. If you have any access needs, tell me and I will do what I can to meet them.'
            ],
            points: [{ text: 'A short walk from Redland station and several bus routes' }, { text: 'On-street parking nearby, free after 6pm' }, { text: `Address: ${ADDRESS_LINES.join(', ')}` }],
            image: sampleImage('therapist-room-detail'),
            actionLabel: 'Fees and practical information',
            actionLink: pageLink('fees')
          },
          { variant: { tone: 'muted', layout: 'media-end' } }
        ),
        b.place('cta.banner', {
          eyebrow: 'Introductory call',
          heading: 'Say hello',
          lead: `If you would like to talk it over, the first step is a ${CALL_LENGTH} introductory call. You can ask me anything, including whether I am the right person for you.`,
          primaryLabel: 'Request an introductory call',
          primaryLink: pageLink('contact'),
          facts: [
            { icon: 'clock', label: `A call takes ${CALL_TIME}` },
            { icon: 'map-pin', label: 'Redland, Bristol, or online' }
          ],
          altNote: 'Prefer to talk?',
          altLabel: `Call ${PHONE_TEXT}`,
          altLink: PHONE_LINK
        })
      ]),

      kitPage(
        { key: 'fees', title: 'Fees and practical information', route: '/fees/', description: 'What counselling sessions at {siteName} cost, how to pay and cancel, and how to find the room in Redland.' },
        (b) => [
          b.place('intro.page', {
            eyebrow: '',
            heading: 'Fees and practical information',
            lead: 'What sessions cost, how to pay, and everything practical about coming to the room or meeting online.',
            facts: [
              { icon: 'banknote', label: `${FEE_IN_PERSON} in person, ${FEE_ONLINE} online` },
              { icon: 'clock', label: `Sessions last ${SESSION_LENGTH}` }
            ],
            actionLabel: 'How to pay and find the room',
            actionLink: { ...pageLink('fees'), anchor: 'practical' }
          }),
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
                linkLabel: 'Request a call',
                link: pageLink('contact')
              },
              {
                category: 'Sessions',
                name: 'Individual session, in person',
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
                name: 'Individual session, online',
                description: 'One to one, by secure video call.',
                duration: SESSION_LENGTH,
                qualifier: '',
                unit: 'per session',
                price: FEE_ONLINE,
                tags: 'Online',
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
                        { icon: 'car', label: 'Parking', value: 'On-street parking nearby, free after 6pm.', link: NONE },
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
                    text: 'By bank transfer or card at the end of each session. Receipts are sent by email, and I can provide them for an employer or insurer if you ask.'
                  }),
                  b.place('block.callout', {
                    icon: 'leaf',
                    heading: 'Lower-cost sessions',
                    text: 'Some sessions are offered at a reduced fee for people on a low income. If the fee is a barrier, tell me when you get in touch; you do not need to explain.',
                    actionLabel: 'Get in touch',
                    actionLink: pageLink('contact')
                  })
                ]
              }
            }
          ),
          b.place('cta.banner', {
            eyebrow: 'Introductory call',
            heading: 'Ready to talk it over?',
            lead: `The first step is a free ${CALL_LENGTH} call. Tell me what you are looking for and we will find a time.`,
            primaryLabel: 'Request an introductory call',
            primaryLink: pageLink('contact'),
            facts: [
              { icon: 'clock', label: `A call takes ${CALL_TIME}` },
              { icon: 'banknote', label: 'It is free, with no obligation' }
            ],
            altNote: 'Prefer to talk?',
            altLabel: `Call ${PHONE_TEXT}`,
            altLink: PHONE_LINK
          })
        ]
      ),

      kitPage({ key: 'contact', title: 'Contact', route: '/contact/', description: 'Request an introductory call with {siteName}, or ask a question. No medical history needed.' }, (b) => [
        b.place('intro.page', {
          eyebrow: 'Contact',
          heading: 'Request an introductory call',
          lead: 'Tell me a little about what you are looking for, or simply ask a question. You do not need to explain everything now.'
        }),
        // Crisis signposting before the form, not under it: someone who needs help now should not have to scroll past an
        // enquiry to find it, and on a phone each number is one tap. That this practice is not an emergency service is
        // said in the FAQ; here the numbers alone, kept compact so the form is still near the top.
        b.place('layout.section', {}, {
          variant: { spacing: 'compact', width: 'reading' },
          slots: {
            content: [
              b.place('block.facts', {
                heading: 'If you need help right now',
                items: [
                  { icon: 'phone', label: 'In an emergency', value: '999', link: { type: 'tel', target: '999' } },
                  { icon: 'phone', label: 'Urgent help, any time', value: 'NHS 111', link: { type: 'tel', target: '111' } },
                  { icon: 'phone', label: 'Samaritans, free, any time', value: '116 123', link: { type: 'tel', target: '116123' } }
                ]
              })
            ]
          }
        }),
        b.place('contact.form', {
          offlinePhone: PHONE_TEXT,
          offlineEmail: EMAIL_TEXT,
          offlineMessage: 'Online enquiries are not switched on yet, so this form cannot send. Please call or email me instead.',
          heading: 'Send an enquiry',
          lead: 'I read every message myself and reply within two working days, by email unless you ask me to call.',
          fields: [
            { label: 'Name', name: 'name', type: 'text', required: true },
            { label: 'Email', name: 'email', type: 'email', required: true },
            { label: 'Phone', name: 'phone', type: 'tel', required: false, hint: 'Optional. Add it if you would rather I called.' },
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
            { label: 'When are you usually free for a short call?', name: 'times', type: 'text', required: false, hint: 'Optional. For example, weekday evenings.' },
            { label: 'Anything you would like me to know first?', name: 'message', type: 'textarea', required: false, hint: 'Optional. A sentence or two is plenty.' }
          ],
          submitLabel: 'Send enquiry',
          successMessage: 'Thank you. Your enquiry has been sent, and I will reply within two working days.',
          errorMessage: 'Your enquiry could not be sent. Please try again, or call or email me using the details below.',
          note: 'Please do not include medical history or other sensitive details here. We can talk about what you want to share when we speak.',
          privacyNotice: 'I use your details only to reply to your enquiry. I do not add you to any mailing list.'
        }),
        // The conventional route stays on the page, beside the form's own, for anyone who would rather ring.
        b.place(
          'contact.details',
          {
            heading: 'Or contact me directly',
            lead: 'A call or email is just as welcome. If I do not pick up, leave a message and I will ring you back.',
            items: [
              { icon: 'phone', label: 'Phone', value: PHONE_TEXT, link: PHONE_LINK },
              { icon: 'mail', label: 'Email', value: EMAIL_TEXT, link: EMAIL_LINK },
              { icon: 'map-pin', label: 'Address', value: ADDRESS_LINES.join(', '), link: NONE }
            ],
            hoursLabel: 'Session times',
            hours: HOURS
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
        archiveLayout: 'service-archive',
        inMenu: true,
        entries: AREAS.map(areaEntry)
      }
    ]
  },
  {
    // One appointment action and the phone number, in a calm opaque bar; four links keep a solo practice's menu short.
    header: (b) => [
      b.place('shell.header', {
        siteName: '{siteName}',
        links: [
          { label: 'Approach', link: pageLink('approach'), sub: false },
          { label: 'Areas of support', link: collectionLink('support'), sub: false },
          { label: 'About', link: pageLink('about'), sub: false },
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
          { label: 'Fees and practical information', link: pageLink('fees'), column: '1' },
          { label: 'Contact', link: pageLink('contact'), column: '1' }
        ],
        contact: [
          { label: ADDRESS_LINES.join('\n'), link: NONE },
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
