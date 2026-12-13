/**
 * The Risk broker kit: Fairwater Cover, a small fictional insurance and risk broker arranging personal and business
 * protection (life cover, income protection, critical illness cover, key person and shareholder protection) for
 * families and owner-managed businesses. Set in the Spruce style.
 *
 * Route plan
 *   /                          Home                         static page (key `home`): plaque, figures, needs by life
 *                                                           stage, the people, a claim step by step, the cover,
 *                                                           broker or insurer, a way to begin
 *   /cover/                    Cover index                  collection `cover` (structured), archive layout
 *   /cover/<slug>/             Cover type (3 entries)       collection `cover`, entry layout
 *   /business-protection/      Business protection          static page: one owner, two losses, key person and
 *                                                           shareholder protection, an invitation from Luis
 *   /claims/                   When you claim               static page: every job in a claim and whose it is, the
 *                                                           documents, questions, the notice that the insurer decides
 *   /glossary/                 Policy words                static page: a searchable index of terms with examples
 *   /broker-or-insurer/        Broker or insurer?           static page: the difference, side by side, how we are paid
 *   /people/                   People directory             collection `people` (structured), archive layout
 *   /people/<slug>/            Profile (3 entries)          collection `people`, entry layout
 *   /search/                   Search                       static page, from the header
 *   /privacy/                  Privacy notice               static page, from the form and footer
 *   /disclosures/              Disclosures                  static page, footer only (layout `tenure-disclosures`)
 *   /contact/                  Contact                      static page: the ledger, the form, its notice
 *
 * Linked from: the header (Cover; Business protection; When you claim; Broker or insurer?; People; the action
 * "Review my cover"), the footer (grouped, plus Disclosures), Home (the kinds of cover and the people are connected
 * to their collections).
 *
 * Honest content: no insurer names or logos, no claims-paid figures or premiums, no client counts, awards or
 * testimonials. How the broker is paid and every regulated fact are bracketed placeholders for the owner.
 */
import type { SiteKit } from '@catalogue/content';
import { tok } from '@catalogue/dsl';
import type { LinkValue } from '@shared/types';
import { collectionLink, kitPage, pageLink, sampleImage, sampleRef, siteKit } from '@catalogue/content-dsl';
import { table } from '../defaults';
import { clientDocument } from '../layouts/index';
import { personId as entryIdFor, personLink as entryLink, EXAMPLE_NOTICE, connect, contactItems, footer, header, peopleSettings, PEOPLE_GRID_FIELDS, row, SERVICE_FIELDS, servicesSettings, COVER_FIELDS, NO_LINK, personDetails, underFirm, adviserQuestion, DEMO_PROFILE, registrationBlock, privacyPage, searchPage, PRIVACY_LINE } from './shared';

const PHONE = '+44 20 7946 0587';
const EMAIL = 'cover@fairwater.example';
const OFFICE = '22 Tanner’s Yard, Elmsford';
const ACTION = 'Review my cover';
const muted = { variant: { tone: 'muted' } };
/** How this practice opens its inner pages, and the plaque every page closes on, standing on the footer. */
const opening = { variant: { tone: 'inverse' } };
const closing = { variant: { tone: 'inverse' } };
const tel = { type: 'tel', target: PHONE.replace(/[^\d+]/g, '') };
/** The ledger beside each closing banner (its own default is the flagship's). */
const CONTACTS = [
  { label: 'Telephone', value: PHONE, link: tel },
  { label: 'Email', value: EMAIL, link: { type: 'email', target: EMAIL } },
  { label: 'Office hours', value: 'Monday to Friday, 9am to 5.30pm', link: { type: 'none', target: '' } }
];

/** A stage of the process, with an optional time. */
const step = (title: string, description: string, timing = '') => ({ title, timing, description });

/** A person at the brokerage, as a People entry. */
/** Where each person's own work is explained, beside the button on their profile. */
const WORK: Record<string, [string, LinkValue]> = {
  'kwame-mensah': ['What happens when you claim', pageLink('claims')],
  'joanna-wright': ['Why use a broker', pageLink('broker-or-insurer')],
  'luis-ortega': ['Business protection', pageLink('business-protection')],
};

/** A person at the firm, as a People entry. */
function person(o: { name: string; slug: string; date: string; principal?: boolean; role: string; focus: string; motto: string; areas: string; email: string; photo: string; bio: string[] ; registered?: boolean }) {
  const first = o.name.split(' ')[0];
  return {
    entryId: entryIdFor(o.slug),
    title: o.name,
    slug: o.slug,
    draft: false,
    publishedAt: o.date,
    excerpt: o.focus,
    featuredImage: sampleRef(o.photo),
    values: {
      role: o.role,
      principal: o.principal ?? false,
      focus: o.focus,
      motto: o.motto,
      areas: o.areas,
      details: personDetails({ email: o.email, phone: PHONE, first }),
      invite: `Speak to ${first} about your cover`,
      inviteLink: { type: 'email', target: o.email },
      workLabel: WORK[o.slug]?.[0] ?? '',
      workLink: WORK[o.slug]?.[1] ?? NO_LINK,
      qualifications: '',
      registration: o.registered === false ? underFirm(first) : DEMO_PROFILE,
      registerLink: NO_LINK
    },
    body: o.bio.join('\n\n')
  };
}

/** The jobs in a claim, in order, and which of them are the client's. */
const CLAIM_JOBS: [string, boolean][] = [
  ['Call us', true],
  ['Check the policy', false],
  ['Explain the cover', false],
  ['List the papers', false],
  ['Send the papers', true],
  ['Help with the forms', false],
  ['Check the details', true],
  ['Submit the claim', false],
  ['Follow it up', false],
  ['Explain the decision', false],
  ['Review your cover', false]
];

/** Everyone who asks for a review goes to the form itself; the Contact page opens on a claim. */
const REVIEW = { ...pageLink('contact'), anchor: 'enquiry' };
const review = (heading: string, lead: string) => ({ eyebrow: '', heading, lead, primaryLabel: ACTION, primaryLink: REVIEW, secondaryLabel: '', secondaryLink: null, contacts: CONTACTS });

export const RISK_BROKER_KIT: SiteKit = siteKit(
  {
    id: 'risk-broker',
    name: 'Insurance broker',
    description:
      'For an insurance broker arranging life, income protection, critical illness and business cover. Opens on a year of pay that stops, with the cover that bridges the gap, then the number to call for a claim. With each kind of cover drawn month by month, a searchable glossary, who does what in a claim, broker profiles and a review form.',
    siteTypes: ['business'],
    tags: ['insurance broker', 'life insurance', 'income protection', 'critical illness', 'business protection', 'key person insurance', 'mortgage protection', 'glossary', 'claims', 'insurance'],
    variation: 'spruce',
    siteDescription: '{siteName} is an independent insurance broker arranging life, income and business protection for families and owner-managed businesses.',
    pages: [
      kitPage({ key: 'home', title: 'Home', route: '/', description: '{siteName}: protection for families and businesses, arranged and explained by a broker you can call.' }, (b) => {
        // The same year the Cover pages are drawn on: Sam falls ill in March, and five months fall out of the row.
        const hero = b.place('hero.year', {
          heading: 'When sick pay stops',
          lead: 'Sam falls ill in March. The employer pays until the end of May, then income protection pays part of Sam’s wage until work starts again in November. We are independent insurance brokers, and we arrange cover like this.',
          firstLabel: 'The employer pays',
          dropLabel: 'Income protection pays',
          lastLabel: 'Back at work',
          months: 'January, February, March, April, May, June, July, August, September, October, November, December',
          dropFrom: 6,
          dropTo: 10,
          event: 'Sam falls ill',
          eventMonth: 3,
          items: [
            { label: 'Starting a family', link: { type: 'anchor', target: 'stages' } },
            { label: 'Running a business', link: pageLink('business-protection') },
            { label: 'Making a claim', link: pageLink('claims') }
          ],
          primaryLabel: ACTION,
          primaryLink: REVIEW
        }, { variant: { layout: 'line' } });
        const figures = b.place(
          'stats.row',
          {
            eyebrow: '',
            heading: '',
            lead: '',
            items: [
              { value: '1', unit: 'broker', label: 'by name, from the first review to any claim', context: '', link: collectionLink('people'), linkLabel: 'Meet the brokers' },
              { value: '8', unit: 'jobs', label: 'of the eleven in a claim are ours to do, from checking the policy to following it up', context: '', link: pageLink('claims'), linkLabel: 'When you claim' },
              { value: '12', unit: 'months', label: 'at most between reviews of your cover, as your life changes', context: '', link: pageLink('broker-or-insurer'), linkLabel: 'Why use a broker' }
            ],
            note: ''
          },
          { variant: { layout: 'three-columns' } }
        );
        const stages = b.place('features.grid', {
          eyebrow: 'Where you are now',
          heading: 'What to think about at each stage of life',
          lead: 'Most people buy cover once and forget it. The right cover changes as life does.',
          advisedByLabel: 'Talk to',
          items: [
            { title: 'Starting a family', description: 'If one income stopped, would the household manage? Life cover and income protection, sized to the years the children depend on you.', advisers: 'Joanna Wright', advisersLink: entryLink('joanna-wright'), linkLabel: '', link: null },
            { title: 'Buying a home', description: 'Cover that would clear or keep paying the mortgage, written so the money goes where it is needed quickly.', advisers: 'Joanna Wright', advisersLink: entryLink('joanna-wright'), linkLabel: '', link: null },
            { title: 'Running a business', description: 'What happens to the business if a key person or an owner dies or is seriously ill.', advisers: 'Luis Ortega', advisersLink: entryLink('luis-ortega'), linkLabel: 'Business protection', link: pageLink('business-protection') },
            { title: 'Later life', description: 'Looking again at old policies: what is still needed, what can stop, and how cover fits your will.', advisers: 'Kwame Mensah', advisersLink: entryLink('kwame-mensah'), linkLabel: '', link: null }
          ]
        }, { variant: { tone: 'muted' }, anchor: 'stages' });
        // The claim is what a broker is for, so it is the first thing under the hero: one call, and the page that explains it.
        const claims = b.place('cta.banner', {
          eyebrow: 'When you claim',
          heading: 'One call, and we deal with the insurer',
          lead: 'A policy is only as good as the claim. Ring us first, and the broker who arranged your cover will see it through.',
          primaryLabel: `Call ${PHONE}`,
          primaryLink: tel,
          secondaryLabel: 'How a claim runs',
          secondaryLink: pageLink('claims'),
          contacts: [
            { label: 'What to have ready', value: 'Nothing but your name', link: NO_LINK },
            { label: 'Office hours', value: 'Monday to Friday, 9am to 5.30pm', link: NO_LINK }
          ]
        }, { variant: { tone: 'inverse' }, name: 'Making a claim' });
        const cover = connect(
          b,
          b.place('features.grid', { eyebrow: 'Cover we arrange', heading: 'The kinds of cover, explained one at a time', lead: '' }, { variant: { layout: 'ledger' } }),
          'items',
          'cover',
          SERVICE_FIELDS,
          'asc'
        );
        const people = connect(
          b,
          b.place('team.grid', { eyebrow: 'Our brokers', heading: 'Three brokers, one of them yours', lead: 'You will deal with the same person when you take out cover, when you review it and if you ever claim.' }),
          'people',
          'people',
          PEOPLE_GRID_FIELDS
        );
        const broker = b.place(
          'content.media',
          {
            eyebrow: 'Broker or insurer?',
            heading: 'We work for you, not for an insurer',
            body: [
              'An insurer can only sell you its own policies. We compare cover from across the market, and recommend what fits, or tell you when what you have is already right.',
              'We will always tell you how we are paid before you decide.'
            ],
            points: [],
            image: sampleImage('meeting-table'),
            actionLabel: '',
            linkLabel: 'Broker or insurer?',
            link: pageLink('broker-or-insurer')
          },
          { variant: { layout: 'plaque' } }
        );
        const begin = b.place(
          'cta.banner',
          {
            eyebrow: 'Start with a review',
            heading: 'Bring the policies you already have',
            lead: 'We will read them with you, tell you what they cover and what they do not, and only then suggest anything new. The review carries no charge.',
            primaryLabel: ACTION,
            primaryLink: REVIEW,
            secondaryLabel: 'Policy words',
            secondaryLink: pageLink('glossary'),
            contacts: CONTACTS
          },
          { variant: { tone: 'inverse' } }
        );
        // The claim, then the brokers who handle it; only then the stages of life, the cover for them and the case for a broker.
        return [hero, claims, people, stages, cover, broker, figures, begin];
      }),

      kitPage({ key: 'business-protection', title: 'Business protection', route: '/business-protection/', description: 'One person wins orders and owns shares. How key person cover and shareholder protection address those two different losses.' }, (b) => {
        const workshop = b.place('layout.section', {}, {
          name: 'The workshop',
          variant: { spacing: 'none', width: 'full' },
          slots: { content: [
            b.image('workshop', sampleImage('joinery-workshop'), { name: 'Joinery workshop', styles: {
              base: { width: 'fill', aspectRatio: '10/3', objectFit: 'cover', objectPosition: '50% 48%' },
              tablet: { aspectRatio: '3/1' },
              phone: { aspectRatio: '21/10', objectPosition: '50% 57%' }
            } })
          ] }
        });
        const emphasis = { color: tok('color.brand'), fontWeight: 600 };
        const example = b.place('layout.section', {}, {
          name: 'One person, two roles',
          variant: { spacing: 'compact' },
          overrides: {
            root: { desktop: { paddingBlockStart: tok('space.2xl') } },
            container: { base: { gap: tok('space.md') } }
          },
          slots: { content: [
            b.text('title', 'h1', 'Business protection', { styles: { textStyle: tok('text.display') } }),
            b.el('roles', 'p', { name: 'Two roles', styles: {
              textStyle: tok('text.h2'), maxWidth: '24em', customCss: 'font-size: calc((var(--so-text-h2-size) + var(--so-text-h3-size)) / 2); line-height: 1.24'
            } }, [
              b.text('imagine', 'span', 'Imagine that the person who '),
              b.text('orders', 'strong', 'wins most of the orders', { styles: emphasis }),
              b.text('also', 'span', ' also '),
              b.text('shares', 'strong', 'owns a share', { styles: emphasis }),
              b.text('business', 'span', ' of the business.')
            ]),
            b.text('loss', 'p', 'If that person died, the business would have two different problems to solve.', { styles: { textStyle: tok('text.lead') } })
          ] }
        });

        // One person, two losses: the page divides down its middle, and each half answers the same questions in the same order.
        const side = (id: 'work' | 'share', heading: string, paragraphs: string[], owner: string, recipient: string, agreement: string) => {
          const answer = (key: string, question: string, text: string) => b.el(`${id}-${key}`, 'p', { name: question }, [
            b.text(`${id}-${key}-question`, 'strong', question),
            b.text(`${id}-${key}-answer`, 'span', ` ${text}`)
          ]);
          const start = id === 'work';
          // Each half's colour runs to the page's edge; its words keep to the page's own margins.
          const edge = 'max(var(--so-container-gutter), calc(50vw - var(--so-container-content) / 2))';
          return b.el(id, 'div', { name: heading, styles: {
            base: {
              layout: 'stack', gap: tok('space.lg'), paddingBlock: tok('space.2xl'),
              background: start ? tok('color.surface-alt') : tok('color.inverse'), color: start ? tok('color.text') : tok('color.on-inverse'),
              customCss: 'padding-inline: var(--so-container-gutter)'
            },
            desktop: {
              paddingBlock: tok('space.3xl'),
              customCss: start ? `padding-inline: ${edge} var(--so-space-2xl)` : `padding-inline: var(--so-space-2xl) ${edge}`
            }
          } }, [
            b.text(`${id}-heading`, 'h2', heading, { styles: { textStyle: tok('text.h1') } }),
            b.rich(`${id}-cover`, paragraphs, { name: 'What the policy covers', styles: { textStyle: tok('text.lead') } }),
            b.el(`${id}-terms`, 'div', { name: 'Policy details', styles: { layout: 'stack', gap: tok('space.md') } }, [
              answer('owner', 'Who owns the policy?', owner),
              answer('recipient', 'Who receives the money?', recipient),
              answer('agreement', 'What else is needed?', agreement)
            ])
          ]);
        };
        const work = side('work', 'The orders still have to come in.', [
          'The workshop could lose income while it finds someone to win new orders. It may also have to pay for recruitment and training.',
          'Key person cover can help the business meet those costs if the person dies or develops an illness covered by the policy.'
        ], 'The business. It also pays the premiums.', 'The business.',
        'Usually the owners need no separate agreement. Ask your accountant how to arrange the policy and how it will be taxed.');
        const share = side('share', 'Their family may inherit a share of the business.', [
          'The family may prefer to sell their share. The other owners may want to buy it but need the money to do so.',
          'Shareholder protection can provide that money. You may also hear it called buy-and-sell cover.'
        ], 'In one common arrangement, each owner takes out a policy on their own life and places it in trust for the others.',
        'In that arrangement, the trustees receive the money for the remaining owners. Other policies may pay the owners directly.',
        'A written agreement between the owners sets out how the shares can be bought and sold. Your solicitor draws it up to work alongside the policies.');

        const both = b.place('layout.section', {}, {
          name: 'Deciding on cover',
          variant: { spacing: 'compact' },
          slots: { content: [
            b.text('both', 'h2', 'Does the business need both?', { styles: { textStyle: tok('text.h2') } }),
            b.rich('assessment', [
              'It depends on what the person does and what they own. Someone can be essential to the business without owning any of it. An owner may have little part in its day-to-day work.',
              'We look at the income the business could lose, the cost of replacing the person and the value of the shares. We work with your accountant and solicitor where needed.'
            ], { styles: { textStyle: tok('text.lead'), maxWidth: '38em' } }),
            b.text('notice', 'p', 'This is general information. The right arrangement depends on your business, its ownership and its tax position.', { styles: { textStyle: tok('text.small') } })
          ] }
        });
        const luis = b.place('cta.banner', {
          eyebrow: '',
          heading: 'Talk to Luis Ortega',
          lead: 'Tell Luis who owns the business and whose work it depends on. If you already have policies or an agreement between the owners, bring them along.',
          portrait: sampleImage('p-luis-ortega'),
          primaryLabel: 'Write to Luis',
          primaryLink: { type: 'email', target: 'luis@fairwater.example' },
          contacts: [{ label: 'Ask for Luis', value: PHONE, link: tel }]
        }, { variant: { tone: 'sheet', layout: 'compact' }, overrides: { root: { base: { background: tok('color.surface-alt') } } } });
        const losses = b.place('layout.section', {}, {
          name: 'Two losses',
          variant: { spacing: 'none', width: 'full' },
          slots: { content: [
            b.el('losses', 'div', { name: 'Two losses', styles: { base: { layout: 'grid', columns: 1, gap: '0px' }, desktop: { columns: 2 } } }, [work, share])
          ] }
        });
        return [workshop, example, losses, both, luis];
      }),

      kitPage({ key: 'claims', title: 'When you claim', route: '/claims/', description: 'What happens when you claim through {siteName}: who does what, the documents usually needed, and reviewing your cover afterwards.' }, (b) => {
        return [
          // Every job in a claim, whose it is drawn as on Home, so the page answers the question before it explains.
          b.place('hero.jobs', {
            heading: 'Three of these are yours.',
            lead: 'An example of a claim, from the first call to the last. The other eight are our work, and there is no charge for it.',
            items: CLAIM_JOBS.map(([text, yours]) => ({ text, yours })),
            theirLabel: 'You',
            ourLabel: 'We',
            note: 'The insurer decides every claim under the terms of the policy. We help you make it and follow it up, but we cannot promise the outcome.',
            primaryLabel: `Call ${PHONE}`,
            primaryLink: tel
          }),
          b.place('content.steps', {
            eyebrow: 'Documents',
            heading: 'What the insurer usually asks for',
            lead: 'Every insurer differs, and we will tell you exactly what yours needs. These are the usual ones.',
            steps: [
              step('The policy details', 'The policy number or schedule. If you cannot find it, we have a copy.'),
              step('Proof of what has happened', 'A death certificate, or medical evidence from your doctor or specialist, which we can ask for with your consent.'),
              step('Proof of identity', 'For the person claiming, and for executors if the claim is on an estate.'),
              step('Where to pay', 'Bank details, or the details of the trust or estate the policy is written into.')
            ],
            actionLabel: '',
            actionLink: null
          }, { variant: { layout: 'split', numbering: 'plain' } }),
          b.place(
            'faq.list',
            {
              eyebrow: 'Questions',
              heading: 'What people ask about claiming',
              openFirst: true,
              lead: 'If yours is not here, call us and a broker will answer it.',
              items: [
                { question: 'How long does a claim take?', answer: 'It depends on the cover and the evidence needed. We will tell you what the insurer is waiting for and when we expect to hear from them.' },
                { question: 'What if the insurer turns the claim down?', answer: 'We will ask for the reasons in writing and explain them. If you disagree, we help you complain to the insurer, and then to the independent complaints service if needed.' },
                { question: 'Is there a charge for helping with a claim?', answer: 'No. Help with a claim is part of looking after the policy.' }
              ]
            },
            muted
          ),
          b.place('layout.section', {}, { variant: { spacing: 'none', width: 'full' }, name: 'By the telephone', slots: { content: [b.image('telephone', sampleImage('rainy-window'), { name: 'Photograph', styles: { base: { width: '100%', aspectRatio: '21/8', objectFit: 'cover', objectPosition: '50% 70%' }, phone: { aspectRatio: '5/4' } } })] } }),
          b.place('cta.banner', { ...review('Need to make a claim?', 'Call your broker, or the office if you are not sure who that is. You do not need any papers to hand to begin.'), primaryLabel: `Call ${PHONE}`, primaryLink: tel, secondaryLabel: 'Policy words', secondaryLink: pageLink('glossary') }, closing)
        ];
      }),

      kitPage({
        key: 'glossary', title: 'Policy words', route: '/glossary/',
        description: 'A guide to the terms in the examples from {siteName}, from the broker who arranges the cover to the wait before a payment.'
      }, (b) => [
        b.place('content.glossary', {
          eyebrow: 'Reading your cover',
          heading: 'Policy words',
          headingLevel: 'h1',
          lead: 'A guide to the examples on this site. Find a word from your papers, then ask us how it applies to your policy.',
          searchLabel: 'Find a word or phrase',
          indexLabel: 'First letter of a policy word',
          allLabel: 'All',
          countLabel: 'Showing {count} of {total}',
          emptyLabel: 'No match for “{query}”. Try a shorter phrase or ask us to look it up.',
          items: [
            {
              term: 'Broker', meaning: 'The person who compares the options with you and helps you arrange cover.',
              example: 'In our example, Joanna checks the wording of two policies with Sam.',
              linkLabel: 'Meet our brokers', link: collectionLink('people')
            },
            {
              term: 'Claim', meaning: 'A request for the insurer to make a payment under the policy.',
              example: 'We can help you put the request together. The insurer makes the decision.',
              linkLabel: 'Who does what in a claim', link: pageLink('claims')
            },
            {
              term: 'Commission', meaning: 'The payment we receive from an insurer for arranging a policy. We show you the amount in writing.',
              linkLabel: 'How we are paid', link: pageLink('broker-or-insurer')
            },
            {
              term: 'Definition', meaning: 'The precise meaning of a word in the policy. Two policies can use the same word and define it differently.',
              example: 'For critical illness cover, ask to see the definition of the condition itself.',
              linkLabel: 'The example of critical illness cover', link: entryLink('critical-illness-cover')
            },
            {
              term: 'Exclusion', meaning: 'Something the policy says it will not cover. Ask us to point out any exclusions that apply to you.'
            },
            {
              term: 'Insurer', meaning: 'The company providing the cover. Its name is on your policy.',
              linkLabel: 'The difference between a broker and an insurer', link: pageLink('broker-or-insurer')
            },
            {
              term: 'Lump sum', meaning: 'One payment, as distinct from a series of smaller payments.',
              example: 'In our example of life cover, the family compares a single payment with a monthly income.',
              linkLabel: 'Compare the two payments', link: entryLink('life-cover')
            },
            {
              term: 'Schedule', meaning: 'The part of the paperwork that lists the details of your particular cover.',
              example: 'When you call, the policy number on your schedule can help us find the file.'
            },
            {
              term: 'Waiting period', meaning: 'The gap in our income protection example between Sam stopping work and the cover starting to pay.',
              example: 'Sam stops in March. In one version of the example the payments start in April, in the other in June.',
              linkLabel: 'Compare the two waiting periods', link: entryLink('income-protection')
            }
          ],
          note: 'The wording in your own policy is the place to check what it covers. Keep the schedule with it so we can read them together.'
        }),
        b.place('cta.banner', {
          ...review('A word we have missed?', 'Call us with the page in front of you. If you write, leave out policy numbers, medical details and copies of your documents.'),
          primaryLabel: `Call ${PHONE}`, primaryLink: tel, secondaryLabel: 'Ask a broker', secondaryLink: REVIEW
        }, closing)
      ]),

      kitPage({ key: 'broker-or-insurer', title: 'Broker or insurer?', route: '/broker-or-insurer/', description: 'The difference between buying cover through a broker and going straight to an insurer, and how {siteName} is paid.' }, (b) => {
        const paid = b.place('block.disclosure', {
          label: 'How we are paid',
          text: 'We confirm how we are paid, and how much, in writing before you take out any policy. The insurer pays us a commission, and we charge you no fee.',
          linkLabel: 'Read our disclosures',
          link: pageLink('disclosures')
        });
        return [
          b.place('intro.page', { eyebrow: '', heading: 'Why use a broker at all?', lead: 'You can buy most cover straight from an insurer. Here is what a broker does differently, and what it costs you.', image: sampleImage('one-or-many') }, { variant: { layout: 'panorama' } }),
          b.place('data.table', {
            eyebrow: '',
            heading: 'Going direct, or through us',
            firstAnswer: true,
            lead: '',
            caption: '',
            levelColumn: '',
            rowHeaders: true,
            table: table(
              [{ label: 'Compared' }, { label: 'Straight to an insurer' }, { label: 'Through a broker' }],
              [
                ['Who they act for', 'The insurer', 'You'],
                ['Policies you see', 'That insurer’s own', 'A range from across the market'],
                ['Help with the small print', 'On that policy', 'On every policy compared'],
                ['Help with a claim', 'From the insurer’s claims team', 'From your broker, alongside the insurer'],
                ['Reviews of your cover', 'Rarely', 'At least once a year']
              ]
            ),
            note: ''
          }, { variant: { measure: 'facing' } }),
          // How the firm is paid comes straight after the comparison it qualifies, before the questions: at content width so
          // the note hangs from the page's edge like the sections around it (it caps its own measure), and at the standard
          // spacing so it joins the table's band on the same ground, one section's room below it.
          b.place('layout.section', {}, { slots: { content: [paid] }, name: 'How we are paid' }),
          b.place(
            'content.text',
            {
              eyebrow: 'The difference',
              heading: 'Who is working for whom',
              body: [
                'An insurer’s staff can tell you about that insurer’s policies. They work for the insurer.',
                'A broker compares policies from across the market, explains the differences in the small print, and recommends what fits you. We work for you, and if you need to claim, we help you make it.',
                'Going direct can be the right choice for simple cover. We will say so if it is.'
              ]
            },
            muted
          ),
          b.place(
            'faq.list',
            {
              eyebrow: 'Questions',
              heading: 'About using a broker',
              numbered: true,
              lead: 'If yours is not here, call us and a broker will answer it.',
              items: [
                { question: 'How much does the insurer pay you?', answer: 'That depends on the policy. Our written recommendation shows you how much the insurer will pay us if you go ahead.' },
                { question: 'Do you look at every insurer?', answer: 'We compare policies from a wide range of insurers, but not every one. We name every insurer we looked at in our written recommendation.' },
                { question: 'Can you look at cover I already have?', answer: 'Yes, and that is where we usually start. Sometimes the best advice is to keep what you have.' }
              ]
            }
          ),
          b.place('cta.banner', { ...review('See what your cover really does', 'Bring the policies you have. We will read them with you before suggesting anything.'), secondaryLabel: 'Policy words', secondaryLink: pageLink('glossary') }, closing)
        ];
      }),

      searchPage('Search the brokerage', 'Look for a broker, a type of cover or help with a claim.', ['When you claim', 'Life cover', 'Income protection', 'Policy words']),

      privacyPage({
        opening, phone: PHONE, email: EMAIL, office: OFFICE,
        question: 'Choose the kinds of cover you recognise and tell us what has changed, such as a move or the start of a business. It is fine to leave a box unticked.',
        leaveOut: 'Please leave out policy numbers, medical details and copies of your documents. Your broker will explain how to pass on anything else we need.'
      }),

      kitPage({ key: 'disclosures', title: 'Disclosures', route: '/disclosures/', description: 'The regulatory information {siteName} publishes: registration, complaints and client documents.' }, (b) => [
        // What a client of a broker most often needs here is the way to complain, so it is the page's main thing: the
        // working days it takes, drawn in the blocks the kit draws a year in.
        b.place('hero.year', {
          heading: 'If we let you down',
          lead: 'Call or write, to your broker or to anyone else here. Someone who was not involved reads the file and replies to you in writing within five working days. It does not affect any claim, or any cover you have with us.',
          months: 'Mon, Tue, Wed, Thu, Fri, Mon',
          firstLabel: 'You tell us',
          dropLabel: 'Someone else here looks into it',
          lastLabel: 'We reply',
          dropFrom: 2,
          dropTo: 5,
          event: '',
          eventMonth: 0,
          items: [],
          primaryLabel: `Call ${PHONE}`,
          primaryLink: tel
        }, { name: 'A complaint, day by day' }),
        b.place('content.text', {
          eyebrow: '',
          heading: 'If you disagree with our answer',
          body: ['The independent complaints service for insurance can look at it, at no charge to you. We will tell you how to reach them when we reply.', 'We act for you, not for an insurer, and that is the least you should expect of us.']
        }, { name: 'Taking it further' }),
        b.place('layout.split', {}, {
          variant: { tone: 'muted' },
          slots: {
            primary: [registrationBlock(b)],
            secondary: [b.place('block.disclosure', { label: 'About the cover we arrange', text: 'Every policy has its own terms, conditions and exclusions, and an insurer pays a claim only within them. We explain them before you agree to anything.' })]
          },
          name: 'Registration and cover'
        }),
        b.place('layout.section', {}, { variant: { tone: 'default' }, slots: { content: [b.place('block.download', { heading: 'Documents we will give you', headingLevel: 'h2', files: [
            clientDocument('Terms of business', 'What we do for you, who we act for, how we are paid and how either of us can end the arrangement.'),
            clientDocument('How we are paid', 'The fees and commission we receive, and when we tell you about each.'),
            clientDocument('Privacy notice', 'What we keep about you, why we keep it, who we share it with to arrange cover and for how long.')
          ] })] }, name: 'Documents' })
      ]),

      kitPage({ key: 'contact', title: 'Contact', route: '/contact/', description: 'Ask {siteName} to review your cover, or call about a claim.' }, (b) => {
        return [
          // Someone with a claim should ring, so the numbers and the two reasons to come open the page, before any form.
          b.place('intro.page', {
            eyebrow: 'Making a claim',
            heading: 'Something has happened? Ring us now.',
            lead: 'A broker picks up, Monday to Friday, 9am to 5.30pm. You do not need the policy to hand.',
            actionLabel: `Call ${PHONE}`,
            actionLink: tel,
            routes: [
              { label: 'How a claim runs', text: 'Who does what, from the first call to the decision', link: pageLink('claims') },
              { label: 'Not a claim? A cover review', text: 'Tell us what you have, and we will arrange a time', link: { type: 'anchor', target: 'enquiry' } }
            ]
          }, { variant: { tone: 'inverse', layout: 'statement' } }),
          b.place('contact.form', {
            eyebrow: '',
            heading: 'What cover do you have now?',
            contacts: contactItems({ phone: PHONE, email: EMAIL }).map(({ icon: _icon, ...item }) => item),
            lead: `Tick what you recognise and leave the rest. Your broker replies within one working day to go through it, by telephone or at ${OFFICE}.`,
            endpoint: '',
            accessKey: '',
            fields: [
              ...['Life cover', 'Income protection', 'Critical illness cover', 'Cover for a business'].map((label) => ({ label, name: label.toLowerCase().replace(/ /g, '_'), type: 'checkboxes', required: false, options: ['Through work', 'My own', 'I am not sure'] })),
              { label: 'Name', name: 'name', type: 'text', required: true, placeholder: '' },
              { label: 'Email', name: 'email', type: 'email', required: true, placeholder: '' },
              { label: 'Phone', name: 'phone', type: 'tel', required: false, placeholder: '' },
              adviserQuestion(['Kwame Mensah', 'Joanna Wright', 'Luis Ortega']),
              { label: 'What has changed since you took it out?', name: 'message', type: 'textarea', required: false, placeholder: '', hint: 'A new home, a child, a business. Please leave out medical details and policy numbers; we will ask for them securely. Sending this does not put any cover in place.' }
            ],
            submitLabel: 'Ask for a review',
            nextSteps: 'A broker replies within one working day to arrange a time to go through your cover, by telephone or at our office.',
            privacyNotice: PRIVACY_LINE
          }, { variant: { layout: 'inventory' }, anchor: 'enquiry', name: 'Enquiry form' })
        ];
      })
    ],
    collections: [
      {
        key: 'people',
        settings: peopleSettings('The brokers of {siteName}.'),
        entryLayout: 'tenure-person-number',
        archiveLayout: 'tenure-people-brokers',
        inMenu: true,
        entries: [
          person({ name: 'Kwame Mensah', principal: true, slug: 'kwame-mensah', date: '2026-08-03', role: 'Principal broker', focus: 'Family protection and reviews of cover in later life', motto: 'The best time to read a policy is before you need it.', areas: 'Life cover, Critical illness, Later life', email: 'kwame@fairwater.example', photo: 'p-kwame-mensah', bio: ['Kwame founded the brokerage to give families someone to call when they need their cover most, not only when they buy it.', 'He reviews old policies with people approaching retirement, and leads the firm’s claims support.'] }),
          person({ name: 'Joanna Wright', principal: true, slug: 'joanna-wright', date: '2026-08-02', role: 'Principal, family protection', focus: 'Young families, new homes and the self-employed', motto: 'Start with what would happen if your income stopped.', areas: 'Life cover, Income protection, Families', email: 'joanna@fairwater.example', photo: 'p-joanna-wright', bio: ['Joanna works with couples and young families, often when a new home or a first child has made the question of cover feel real.', 'She reads what an employer already provides first, so clients pay only for the cover they lack.'] }),
          person({ name: 'Luis Ortega', principal: true, slug: 'luis-ortega', date: '2026-08-01', role: 'Principal, business protection', focus: 'Key person and shareholder protection for owner-managed businesses', motto: 'Plan for the day the business has to carry on without you.', areas: 'Business protection, Claims', email: 'luis@fairwater.example', photo: 'p-luis-ortega', bio: ['Luis advises owners and directors on protecting the business from the loss of a key person or an owner.', 'He works alongside clients’ accountants and solicitors, so the policies and the agreements behind them fit together.'] })
        ]
      },
      {
        key: 'cover',
        settings: { ...servicesSettings('The kinds of cover {siteName} arranges, each explained.', COVER_FIELDS), name: 'Cover', singularName: 'Cover type', route: '/cover/' },
        entryLayout: 'tenure-cover-entry',
        archiveLayout: 'tenure-cover-index',
        inMenu: true,
        entries: [
          {
            title: 'Life cover',
            entryId: entryIdFor('life-cover'),
            slug: 'life-cover',
            draft: false,
            publishedAt: '2026-09-01',
            excerpt: 'A sum paid if you die during the policy, to clear a mortgage or keep the household going.',
            values: {
              suitedTo: 'Anyone with people who depend on them',
              advisedBy: 'Joanna Wright and Kwame Mensah',
              invitation: 'Go through life cover with Joanna',
              invitationText: 'Joanna arranges cover for young households. Kwame reviews the policies you took out years ago.',
              adviserPortrait: sampleRef('p-joanna-wright'),
              inviteLabel: 'Write to Joanna',
              inviteLink: { type: 'email', target: 'joanna@fairwater.example' },
              inTheYear: 'Nothing this year. It pays the family if Sam dies while the policy runs.',
              from: 0,
              to: 0,
              single: false,
              yearHeading: 'Suppose Sam dies in May, with nineteen years of the policy left to run.',
              yearEvent: 'Sam’s death',
              yearEventMonth: 5,
              yearPay: 'Sam’s pay',
              yearPayText: 'The last of it arrives in May.',
              yearPayUntil: 5,
              yearPayAgain: 0,
              year: [
                { title: 'As a single sum', text: 'Paid to the family once the claim is agreed, to clear the mortgage or to keep.', from: 7, to: 0, single: true },
                { title: 'As an income', text: 'A smaller amount every month from July, until the nineteen years are up.', from: 7, to: 0, single: false }
              ],
              facts: [row('Pays', 'A lump sum, or an income for the family'), row('Ask about', 'Who receives the payment'), row('Review', 'When you move, marry or have a child')]
            },
            body: [
              'Our example starts with a family who want to know how they would pay the mortgage if one parent died. We compare two ways of paying a claim.',
              '## How much, and for how long',
              'Which bills would still arrive each month? How long would your family need help with them? We can set those dates and amounts beside the cover you already have.',
              '## Who receives the payment?',
              'Ask us to show you who would receive the money under each arrangement. If you are considering a trust, we can prepare the questions for your solicitor.'
            ].join('\n\n')
          },
          {
            title: 'Income protection',
            entryId: entryIdFor('income-protection'),
            slug: 'income-protection',
            draft: false,
            publishedAt: '2026-09-02',
            excerpt: 'A monthly income if illness or injury stops you working, until you recover or retire.',
            values: {
              suitedTo: 'The employed and the self-employed',
              advisedBy: 'Joanna Wright',
              invitation: 'Ask Joanna what your income would need',
              invitationText: 'Joanna works with families and the self-employed, and starts from what you spend each month.',
              adviserPortrait: sampleRef('p-joanna-wright'),
              inviteLabel: 'Write to Joanna',
              inviteLink: { type: 'email', target: 'joanna@fairwater.example' },
              adviserLink: entryLink('joanna-wright'),
              inTheYear: 'Part of Sam’s pay every month, after a three-month wait, until work starts again.',
              from: 6,
              to: 10,
              single: false,
              yearHeading: 'Alex injures a hand in February and is back at work in September.',
              yearEvent: 'The injury',
              yearEventMonth: 2,
              yearPay: 'Alex’s pay',
              yearPayText: 'Sick pay until the end of March.',
              yearPayUntil: 3,
              yearPayAgain: 9,
              year: [
                { title: 'With a three-month wait', text: 'Part of Alex’s pay each month from June. Nothing for April and May.', from: 6, to: 8, single: false },
                { title: 'With a one-month wait', text: 'The same amount, from April. This policy costs more.', from: 4, to: 8, single: false }
              ],
              facts: [row('Pays', 'Part of your income, monthly'), row('Starts', 'After a waiting period you choose'), row('Review', 'When your income changes')]
            },
            body: [
              'Income protection replaces part of your earnings while illness or injury keeps you from working. It can pay more than once, and for as long as the policy says.',
              '## Start with what you already have',
              'We look first at what your employer provides, so you pay only for the gap. If you work for yourself, the gap usually starts at once.',
              '## How long could you wait?',
              'The longer you can manage on savings before it begins, the less it costs. We work out that number of months with you.'
            ].join('\n\n')
          },
          {
            title: 'Critical illness cover',
            entryId: entryIdFor('critical-illness-cover'),
            slug: 'critical-illness-cover',
            draft: false,
            publishedAt: '2026-09-03',
            excerpt: 'A lump sum if you are diagnosed with a serious illness the policy names, to give you room to recover.',
            values: {
              suitedTo: 'Households that could not absorb a long illness',
              advisedBy: 'Kwame Mensah',
              invitation: 'Read the definitions with Kwame',
              invitationText: 'Kwame goes through the illnesses a policy names, line by line, and says where it stops.',
              adviserPortrait: sampleRef('p-kwame-mensah'),
              inviteLabel: 'Write to Kwame',
              inviteLink: { type: 'email', target: 'kwame@fairwater.example' },
              adviserLink: entryLink('kwame-mensah'),
              inTheYear: 'A single sum, if the illness is one the policy names and it meets the definition.',
              from: 5,
              to: 0,
              single: true,
              yearHeading: 'Sam is diagnosed in April and goes on working.',
              yearEvent: 'The diagnosis',
              yearEventMonth: 4,
              yearPay: 'Sam’s pay',
              yearPayText: 'It never stops, so income protection would pay nothing.',
              yearPayUntil: 12,
              yearPayAgain: 0,
              year: [
                { title: 'If the illness meets the definition', text: 'A single sum, to spend on whatever the year needs.', from: 6, to: 0, single: true },
                { title: 'If it does not', text: 'Nothing. Two policies can define the same illness differently.', from: 0, to: 0, single: false }
              ],
              facts: [row('Pays', 'A lump sum on diagnosis'), row('Covers', 'The illnesses the policy defines'), row('Read with', 'Your broker, line by line')]
            },
            body: [
              'Critical illness cover pays a lump sum if you are diagnosed with one of the conditions the policy defines. It does not matter whether you carry on working.',
              '## The definition decides',
              'Policies differ more than most people expect: in the illnesses they name, and in how serious one has to be. We read the definitions with you, so you know what is and is not covered before you choose.',
              '## What people use it for',
              'Time off for someone else, travel to treatment, a mortgage paid down. The money is yours to decide about.'
            ].join('\n\n')
          }
        ]
      }
    ]
  },
  {
    header: (b) =>
      header(b, {
        links: [
          { label: 'Cover', link: collectionLink('cover') },
          { label: 'Policy words', link: pageLink('glossary'), sub: true },
          { label: 'Business protection', link: pageLink('business-protection') },
          { label: 'When you claim', link: pageLink('claims') },
          { label: 'Broker or insurer?', link: pageLink('broker-or-insurer') },
          { label: 'People', link: collectionLink('people') }
        ],
        ctaLabel: ACTION,
        ctaLink: REVIEW,
        phone: PHONE,
        email: EMAIL,
        info: `${OFFICE}. Monday to Friday, 9am to 5.30pm`,
        surface: 'inverse'
      }),
    footer: (b) =>
      footer(b, {
        tagline: 'An independent insurance broker for families and owner-managed businesses.',
        disclosure: `${EXAMPLE_NOTICE} The information on this site is general information, not personal advice.`,
        columns: [
          ['Cover', [{ label: 'Kinds of cover', link: collectionLink('cover') }, { label: 'Policy words', link: pageLink('glossary') }, { label: 'Business protection', link: pageLink('business-protection') }, { label: 'When you claim', link: pageLink('claims') }]],
          ['The firm', [{ label: 'Broker or insurer?', link: pageLink('broker-or-insurer') }, { label: 'People', link: collectionLink('people') }, { label: 'Contact', link: pageLink('contact') }]]
        ],
        phone: PHONE,
        email: EMAIL,
        office: OFFICE,
        layout: 'blocks',
        legal: [{ label: 'Disclosures', link: pageLink('disclosures') }]
      })
  }
);
