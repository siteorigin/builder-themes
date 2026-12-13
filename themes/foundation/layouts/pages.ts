/**
 * Four page layouts that are drawn, rather than stacked from ready sections: what a thing costs, what people ask, what
 * a policy says and who does what. Each stands on type and colour alone, as a page added to a site has no pictures yet,
 * and each takes more or fewer rows: duplicate one, or delete it.
 */
import { tok } from '@catalogue/dsl';
import { pageLink } from '@catalogue/content-dsl';
import type { ContentBuilder } from '@catalogue/content-dsl';
import type { StyleProps } from '@shared/types';

/** The page's columns, centred in the window with its gutters. */
const ACROSS: StyleProps = { width: 'fill', maxWidth: 'calc(var(--so-container-content) + 2 * var(--so-container-gutter))', marginInline: 'auto', paddingInline: tok('container.gutter') };

// These links stand alone in a row or stack. Keep a full tap target even when a heading wraps or its size changes.
const LINE_LINK: StyleProps = { minHeight: '44px', textDecorationLine: 'underline', customCss: 'align-content: center' };

/** How far a colour runs from the window's edge to a line inside the page's columns, `share` of the way across them. */
const upTo = (share: number) => `calc(50% - ${Math.round((0.5 - share) * 1000) / 1000} * min(var(--so-container-content), 100% - 2 * var(--so-container-gutter)))`;

const PRICES = [
  { price: 'Free', name: 'A first call', text: 'Fifteen minutes. Tell us which room is not working and when you would like it finished. We say whether we can help, and who can if we cannot.', keep: '' },
  { price: '$350', name: 'A visit at home', text: 'Two hours, with the room as it is on an ordinary day. We measure, ask, and move a few things while we are there.', keep: 'You keep the measurements and a written list, most urgent first.' },
  { price: 'From $1,900', name: 'One room', text: 'Three weeks. Two ways to arrange it, then the one you choose, drawn properly.', keep: 'You keep the plan, the drawings, and every color and fabric by name.' },
  { price: 'By quote', name: 'The whole house', text: 'Six to ten weeks to draw every room. Then we run the trades until your keys come back.', keep: 'You keep drawings any builder can price, ours or yours.' }
];

/** Services: what each costs stands in a column of the brand's colour down the window's edge, what you get beside it. */
export function servicesPage(b: ContentBuilder): string[] {
  const columns = (phone = 'minmax(0, 3fr) minmax(0, 7fr)'): { base: StyleProps; phone: StyleProps } => ({
    base: { layout: 'grid', gridTemplate: 'minmax(0, 28fr) minmax(0, 72fr)', gap: '0px', align: 'start' },
    phone: { gridTemplate: phone }
  });
  const beside: StyleProps = { paddingInlineStart: tok('space.2xl') };
  const besideSmall: StyleProps = { paddingInlineStart: tok('space.md') };
  const rows = PRICES.map((p, n) => {
    const id = `service-${n + 1}`;
    const { base, phone } = columns();
    return b.el(id, 'div', { name: p.name, styles: { base, phone } }, [
      b.text(`${id}-price`, 'p', p.price, { name: 'Price', styles: { base: { textStyle: tok('text.h2'), color: tok('color.on-brand'), paddingInlineEnd: tok('space.md'), customCss: 'text-wrap: balance' }, phone: { fontSize: '1.1875rem', lineHeight: '1.3', paddingBlockStart: tok('space.2xs'), paddingInlineEnd: tok('space.xs') } } }),
      b.el(`${id}-words`, 'div', { name: 'Words', styles: { base: { layout: 'stack', gap: tok('space.sm'), ...beside }, phone: besideSmall } }, [
        b.text(`${id}-name`, 'h2', p.name, { name: 'Service', styles: { base: { textStyle: tok('text.h2') }, phone: { fontSize: 'clamp(1.375rem, 6.6vw, 1.75rem)', lineHeight: '1.2' } } }),
        b.text(`${id}-text`, 'p', p.text, { name: 'What happens', styles: { base: { textStyle: tok('text.lead'), maxWidth: '32em' }, phone: { textStyle: tok('text.body') } } }),
        ...(p.keep ? [b.text(`${id}-keep`, 'p', p.keep, { name: 'What you keep', styles: { base: { textStyle: tok('text.h3'), color: tok('color.brand'), maxWidth: '26em', customCss: 'text-wrap: balance' }, phone: { fontSize: '1.1875rem', lineHeight: '1.35' } } })] : []),
        ...(n === 0 ? [b.link(`${id}-button`, pageLink('contact'), 'Book the call', 'primary', { name: 'Button', styles: { base: { marginBlockStart: tok('space.xs'), alignSelf: 'start' } } })] : [])
      ])
    ]);
  });
  const { base, phone } = columns();
  return [
    b.el('services', 'section', {
      name: 'Services and prices',
      styles: {
        base: { position: 'relative', paddingBlockStart: tok('space.3xl'), paddingBlockEnd: tok('space.section'), color: tok('color.text'), background: tok('color.background') },
        phone: { paddingBlock: tok('space.2xl') }
      }
    }, [
      // With neither left nor right fixed the band starts at the inline start, just as the price column does.
      b.el('services-band', 'div', { name: 'Price column', styles: {
        base: { position: 'absolute', top: '0px', bottom: '0px', width: upTo(0.28), background: tok('color.brand'), pointerEvents: 'none' },
        phone: { width: upTo(0.3) }
      } }, []),
      b.el('services-rows', 'div', { name: 'Rows', styles: { base: { ...ACROSS, position: 'relative', layout: 'stack', gap: tok('space.3xl') }, phone: { gap: tok('space.2xl') } } }, [
        b.el('services-title-row', 'div', { name: 'Title', styles: { base, phone } }, [
          b.el('services-title', 'div', { name: 'Words', styles: { base: { layout: 'stack', gap: tok('space.md'), ...beside, columnStart: '2' }, phone: { ...besideSmall, columnStart: '2' } } }, [
            b.text('services-heading', 'h1', '{pageTitle}', { name: 'Page title', styles: { base: { textStyle: tok('text.display') }, phone: { fontSize: 'clamp(1.75rem, 8.5vw, 2.25rem)', lineHeight: '1.12' } } }),
            b.text('services-lead', 'p', 'What each service costs, how long it takes and what you keep.', { name: 'Introduction', styles: { base: { textStyle: tok('text.lead'), color: tok('color.muted') } } })
          ])
        ]),
        ...rows
      ])
    ])
  ];
}

/** Questions: the questions are the page, at the size of headlines on the dark ground, each opening where it stands. */
export function questionsPage(b: ContentBuilder): string[] {
  return [
    b.place('faq.list', { eyebrow: '', heading: '{pageTitle}', headingLevel: 'h1', lead: '' }, {
      variant: { tone: 'inverse' },
      overrides: {
        root: { base: { paddingBlock: tok('space.3xl') }, phone: { paddingBlock: tok('space.2xl') } },
        container: { base: { customCss: 'display: flex; flex-direction: column', rowGap: tok('space.xl') } },
        heading: { base: { textStyle: tok('text.h3'), color: tok('color.accent') } },
        summary: { base: { paddingBlock: tok('space.lg') }, phone: { paddingBlock: tok('space.md') } },
        question: { base: { textStyle: tok('text.display'), customCss: 'text-wrap: balance; max-width: 20em' }, phone: { customCss: 'font-size: 1.75rem; line-height: 1.2' } },
        answer: { base: { textStyle: tok('text.lead'), maxWidth: '38em' } }
      }
    }),
    b.el('ask', 'section', { name: 'Ask your own', styles: { base: { background: tok('color.accent'), color: tok('color.inverse'), paddingBlock: tok('space.xl') } } }, [
      b.el('ask-line', 'p', { name: 'Line', styles: { base: { ...ACROSS, layout: 'row', wrap: true, columnGap: tok('space.md'), align: 'baseline', textStyle: tok('text.h2') } } }, [
        b.text('ask-words', 'span', 'Have another question?', { name: 'Words' }),
        b.link('ask-link', pageLink('contact'), 'Ask the studio', 'link', { name: 'Link', styles: { base: { ...LINE_LINK, textStyle: tok('text.h2'), color: tok('color.inverse'), outlineColor: tok('color.inverse') } } })
      ])
    ])
  ];
}

const IN_SHORT = [
  ['When you write to us,', 'we keep your name, your email address and what you tell us about the project, so that we can answer you.'],
  ['If we work together,', 'the builders and suppliers on the job see your address and the drawings. Nobody else does.'],
  ['If we do not,', 'your message is deleted after twelve months.'],
  ['We never sell any of it,', 'and we never pass it to advertisers.'],
  ['Ask what we hold about you,', 'and we will reply within two working days. You can have it corrected, or have it removed.']
] as const;

/** A policy: the whole of it in large print first, each paragraph hung from the words it turns on, then the full text. */
export function policyPage(b: ContentBuilder, full: string): string[] {
  const size = 'font-size: clamp(1.375rem, 1.05rem + 1.35vw, 2.125rem); line-height: 1.42; letter-spacing: -0.01em';
  return [
    b.el('short', 'section', { name: 'In large print', styles: { base: { paddingBlockStart: tok('space.3xl'), paddingBlockEnd: tok('space.section') }, phone: { paddingBlockStart: tok('space.2xl'), paddingBlockEnd: tok('space.3xl') } } }, [
      b.el('short-words', 'div', { name: 'Words', styles: { base: { ...ACROSS, layout: 'stack', gap: tok('space.xl') }, phone: { gap: tok('space.lg') } } }, [
        b.text('short-title', 'h1', '{pageTitle}', { name: 'Page title', styles: { base: { textStyle: tok('text.display'), paddingBlockEnd: tok('space.lg') }, phone: { paddingBlockEnd: '0px' } } }),
        ...IN_SHORT.map(([turn, rest], n) =>
          b.el(`short-${n + 1}`, 'p', { name: 'Paragraph', styles: { base: { customCss: `display: block; max-width: 30em; padding-inline-start: 2.4em; text-indent: -2.4em; text-wrap: pretty; ${size}` }, phone: { customCss: 'padding-inline-start: 1.1em; text-indent: -1.1em' } } }, [
            b.text(`short-${n + 1}-turn`, 'strong', turn, { name: 'Opening words', styles: { base: { textStyle: tok('text.h2'), color: tok('color.brand'), customCss: 'font-size: 1.12em; line-height: 1; letter-spacing: inherit' } } }),
            b.text(`short-${n + 1}-rest`, 'span', rest, { name: 'The rest' })
          ])
        )
      ])
    ]),
    b.place('content.text', { eyebrow: '', heading: 'The same, in full', body: full }, { variant: { tone: 'muted' } })
  ];
}

const STAGES = [
  { name: 'The first call', you: 'Say which room bothers you, and roughly what you would spend on it.', us: 'We say whether we can help. It takes fifteen minutes and costs nothing.', end: 'A date for the visit' },
  { name: 'The visit', you: 'Leave the room as it is on an ordinary day. Show us what has to stay.', us: 'We measure everything and ask a great many questions. Two hours, $350.', end: 'A written list, yours to keep' },
  { name: 'The drawing', you: 'Mark up both plans. This is the cheap time to change your mind.', us: 'We draw the room two ways, then the one you choose, down to the fabric.', end: 'Drawings any builder can price' },
  { name: 'The work', you: 'Come and look whenever you like. Decide the few things only you can.', us: 'We run the trades, and write every Friday with what was done.', end: 'Your keys back' }
];

/** How we work: your part on one ground and ours on the other, meeting in a band at the end of every stage. */
export function processPage(b: ContentBuilder): string[] {
  const halves = { layout: 'grid', gridTemplate: 'minmax(0, 1fr) minmax(0, 1fr)', gap: '0px' } as const;
  const left = { paddingInlineEnd: tok('space.2xl') };
  const right = { paddingInlineStart: tok('space.2xl') };
  const ground = `linear-gradient(90deg, var(--so-color-background) 50%, var(--so-color-surface-alt) 50%)`;
  const words = { textStyle: tok('text.lead'), customCss: 'text-wrap: pretty' };
  const small = { customCss: 'font-size: 1.0625rem; line-height: 1.5; text-wrap: pretty' };
  return [
    b.el('who', 'section', { name: 'Who does what', styles: { base: { background: ground, color: tok('color.text') } } }, [
      b.el('who-heads', 'div', { name: 'Title and sides', styles: { base: { ...ACROSS, ...halves, rowGap: tok('space.3xl'), paddingBlockStart: tok('space.3xl'), paddingBlockEnd: tok('space.md') }, phone: { gridTemplate: 'minmax(0, 1fr) minmax(0, 1fr)', rowGap: tok('space.xl'), paddingBlockStart: tok('space.2xl') } } }, [
        b.text('who-title', 'h1', '{pageTitle}', { name: 'Page title', styles: { base: { textStyle: tok('text.h3'), color: tok('color.brand'), customCss: 'grid-column: 1 / -1' } } }),
        b.text('who-you', 'p', 'You', { name: 'Your side', styles: { base: { textStyle: tok('text.display'), customCss: 'font-size: clamp(3rem, 1rem + 8vw, 7.5rem); line-height: 1' } } }),
        b.text('who-us', 'p', 'Us', { name: 'Our side', styles: { base: { textStyle: tok('text.display'), ...right, customCss: 'font-size: clamp(3rem, 1rem + 8vw, 7.5rem); line-height: 1' }, phone: { paddingInlineStart: tok('space.md') } } })
      ]),
      ...STAGES.flatMap((s, n) => {
        const id = `stage-${n + 1}`;
        return [
          b.el(id, 'div', { name: s.name, styles: { base: { ...ACROSS, ...halves, rowGap: tok('space.md'), paddingBlock: tok('space.2xl') }, phone: { gridTemplate: 'minmax(0, 1fr) minmax(0, 1fr)', paddingBlock: tok('space.xl') } } }, [
            b.text(`${id}-name`, 'h2', s.name, { name: 'Stage', styles: { base: { textStyle: tok('text.h2'), customCss: 'grid-column: 1 / -1' } } }),
            b.text(`${id}-you`, 'p', s.you, { name: 'Your part', styles: { base: { ...words, ...left }, phone: { ...small, paddingInlineEnd: tok('space.sm') } } }),
            b.text(`${id}-us`, 'p', s.us, { name: 'Our part', styles: { base: { ...words, ...right }, phone: { ...small, paddingInlineStart: tok('space.md') } } })
          ]),
          b.el(`${id}-band`, 'div', { name: 'Where we meet', styles: { base: { background: tok('color.brand'), color: tok('color.on-brand'), paddingBlock: tok('space.md') } } }, [
            b.text(`${id}-end`, 'p', s.end, { name: 'What you have', styles: { base: { ...ACROSS, textStyle: tok('text.h2'), textAlign: 'center', customCss: 'text-wrap: balance' }, phone: { customCss: 'font-size: 1.5rem; line-height: 1.25' } } })
          ])
        ];
      }),
      b.el('who-start', 'div', { name: 'Start', styles: { base: { ...ACROSS, ...halves, paddingBlock: tok('space.3xl') }, phone: { gridTemplate: 'minmax(0, 1fr) minmax(0, 1fr)', paddingBlock: tok('space.2xl') } } }, [
        b.link('who-button', pageLink('contact'), 'Book the first call', 'primary', { name: 'Button', styles: { base: { customCss: 'justify-self: start' }, phone: { customCss: 'margin-inline-end: 0.75rem; text-wrap: balance' } } })
      ])
    ])
  ];
}

const ground = (background: string, color: string): StyleProps => ({ background: tok(background), color: tok(color) });

const LENGTHS = [
  { price: '$350', name: 'A visit at home', action: 'Arrange a visit', length: '24rem', phone: '78%', paint: ground('color.accent', 'color.inverse'), parts: ['Two hours in the room with you', 'Everything measured', 'A written list, most urgent first'] },
  { price: 'From $1,900', name: 'One room', action: 'Discuss a room', length: '34rem', phone: '89%', paint: ground('color.brand', 'color.on-brand'), parts: ['Everything in the visit', 'Two plans, then the one you choose', 'Every color and fabric by name', 'A shopping list with prices'] },
  { price: 'By quote', name: 'The whole house', action: 'Request a quote', length: '46rem', phone: '100%', paint: ground('color.inverse', 'color.on-inverse'), parts: ['Everything above, for every room', 'Drawings any builder can price', 'The trades booked and looked after', 'A note every Friday', 'A last walk round with you'] }
];

/** Pricing: the packages hang side by side from one line like lengths of cloth, and the more there is in one, the longer it is. */
export function pricingPage(b: ContentBuilder): string[] {
  return [
    b.el('prices', 'section', { name: 'Packages', styles: { base: { paddingBlockStart: tok('space.3xl'), paddingBlockEnd: tok('space.3xl') }, phone: { paddingBlockStart: tok('space.2xl'), paddingBlockEnd: tok('space.2xl') } } }, [
      b.el('prices-words', 'div', { name: 'Words', styles: { base: { ...ACROSS, layout: 'stack', gap: tok('space.md'), paddingBlockEnd: tok('space.2xl') }, phone: { paddingBlockEnd: tok('space.xl') } } }, [
        b.text('prices-title', 'h1', '{pageTitle}', { name: 'Page title', styles: { base: { textStyle: tok('text.display') } } }),
        b.text('prices-lead', 'p', 'The longer it is, the more of it we do. Whichever you take, the price is agreed in writing first.', { name: 'Introduction', styles: { base: { textStyle: tok('text.lead'), maxWidth: '34em', customCss: 'text-wrap: pretty' } } })
      ]),
      b.el('lengths', 'div', { name: 'Lengths', styles: { base: { layout: 'grid', gap: '0px', align: 'start', width: 'fill', customCss: 'grid-template-columns: repeat(auto-fit, minmax(min(100%, 14rem), 1fr))' }, phone: { layout: 'stack', gap: '0px' } } }, LENGTHS.map((p, n) => {
        const id = `length-${n + 1}`;
        return b.el(id, 'div', { name: p.name, styles: { base: { ...p.paint, layout: 'stack', gap: tok('space.sm'), minHeight: p.length, paddingInline: tok('container.gutter'), paddingBlockStart: tok('space.xl'), paddingBlockEnd: tok('space.xl') }, phone: { minHeight: '0px', width: p.phone, paddingBlockStart: tok('space.lg'), paddingBlockEnd: tok('space.xl') } } }, [
          b.text(`${id}-price`, 'p', p.price, { name: 'Price', styles: { base: { textStyle: tok('text.stat'), customCss: 'font-size: clamp(2.25rem, 1rem + 2.6vw, 3.75rem); line-height: 1.1; text-wrap: balance' }, phone: { customCss: 'font-size: 2.25rem; line-height: 1.1' } } }),
          b.text(`${id}-name`, 'h2', p.name, { name: 'Package', styles: { base: { textStyle: tok('text.h3'), customCss: 'order: -1' } } }),
          b.el(`${id}-parts`, 'ul', { name: 'What is in it', styles: { base: { layout: 'stack', gap: tok('space.sm'), paddingBlock: tok('space.md'), textStyle: tok('text.lead'), customCss: 'list-style-type: none; padding-inline-start: 0' } } }, p.parts.map((t, i) => b.el(`${id}-part-${i + 1}`, 'li', { name: 'Part' }, [b.text(`${id}-part-${i + 1}-text`, 'span', t, { name: 'Text' })]))),
          b.link(`${id}-link`, pageLink('contact'), p.action, 'link', { name: 'Link', styles: {
            base: { ...LINE_LINK, textStyle: tok('text.h3'), color: p.paint.color, outlineColor: p.paint.color, alignSelf: 'start', marginBlockStart: 'auto' }
          } })
        ]);
      }))
    ])
  ];
}

const ASK = [
  { first: 'Ask Hannah', when: 'when you do not know where to start.', who: 'Hannah Wells, founder and lead designer. At every first visit, and through every drawing before you see it.', paint: ground('color.brand', 'color.on-brand') },
  { first: 'Ask Marcus', when: 'when it will be finished.', who: 'Marcus Lee, project manager. Keeps the dates, the budget and the builders, and writes to you every Friday.', paint: ground('color.accent', 'color.inverse') },
  { first: 'Ask Sofia', when: 'whether it will still look right in the evening.', who: 'Sofia Alvarez, interior designer. Chooses cloth, timber and paint, and keeps a drawer of things that went wrong.', paint: ground('color.surface-alt', 'color.text') }
];

/** Team: a band of colour for each person, the name as large as the window allows, and what to ask them. */
export function teamPage(b: ContentBuilder): string[] {
  return [
    b.el('team-top', 'section', { name: 'Title', styles: { base: { paddingBlock: tok('space.2xl') }, phone: { paddingBlock: tok('space.xl') } } }, [
      b.text('team-title', 'h1', '{pageTitle}', { name: 'Page title', styles: { base: { ...ACROSS, textStyle: tok('text.h1') } } })
    ]),
    b.el('team', 'section', { name: 'People', styles: { base: { layout: 'stack', gap: '0px' } } }, ASK.map((p, n) => {
      const id = `person-${n + 1}`;
      return b.el(id, 'div', { name: p.first, styles: { base: { ...p.paint, paddingBlockStart: tok('space.xl'), paddingBlockEnd: tok('space.2xl') } } }, [
        b.el(`${id}-words`, 'div', { name: 'Words', styles: { base: { ...ACROSS, layout: 'grid', gridTemplate: 'minmax(0, 7fr) minmax(0, 5fr)', columnGap: tok('space.2xl'), rowGap: tok('space.sm'), align: 'start' }, phone: { layout: 'stack', gap: tok('space.sm') } } }, [
          b.text(`${id}-name`, 'h2', p.first, { name: 'Who to ask', styles: { base: { textStyle: tok('text.display'), customCss: 'grid-column: 1 / -1; font-size: clamp(3.25rem, 0.5rem + 12.5vw, 12rem); line-height: 1; letter-spacing: -0.035em' } } }),
          b.text(`${id}-when`, 'p', p.when, { name: 'What to ask', styles: { base: { textStyle: tok('text.h2'), customCss: 'text-wrap: balance' } } }),
          b.text(`${id}-who`, 'p', p.who, { name: 'Who it is', styles: { base: { textStyle: tok('text.lead'), customCss: 'text-wrap: pretty; padding-block-start: 0.35em' }, phone: { customCss: 'padding-block-start: 0' } } })
        ])
      ]);
    }))
  ];
}

/** About: what changed and what did not, held together by an ampersand as tall as the story. */
export function aboutPage(b: ContentBuilder): string[] {
  const half = (id: string, name: string, heading: string, text: string, styles: { base: StyleProps; tablet?: StyleProps; phone: StyleProps }) =>
    b.el(id, 'div', { name, styles: { base: { layout: 'stack', gap: tok('space.md'), ...styles.base }, ...(styles.tablet ? { tablet: styles.tablet } : {}), phone: styles.phone } }, [
      b.text(`${id}-heading`, 'h2', heading, { name: 'Heading', styles: { base: { textStyle: tok('text.h2'), customCss: 'text-wrap: balance' } } }),
      b.text(`${id}-text`, 'p', text, { name: 'Text', styles: { base: { textStyle: tok('text.lead'), maxWidth: '30em', customCss: 'text-wrap: pretty' } } })
    ]);
  return [
    b.el('story', 'section', { name: 'The story', styles: { base: { paddingBlockStart: tok('space.3xl'), paddingBlockEnd: tok('space.3xl'), ...ground('color.surface-alt', 'color.text'), customCss: 'overflow: hidden' }, phone: { paddingBlockStart: tok('space.2xl'), paddingBlockEnd: tok('space.2xl') } } }, [
      b.el('story-words', 'div', { name: 'Words', styles: { base: { ...ACROSS, layout: 'grid', gridTemplate: 'minmax(0, 4fr) minmax(0, 4fr) minmax(0, 4fr)', columnGap: tok('space.lg'), rowGap: tok('space.xl') }, phone: { layout: 'stack', gap: tok('space.md') } } }, [
        b.text('story-title', 'h1', '{pageTitle}', { name: 'Page title', styles: { base: { textStyle: tok('text.h3'), color: tok('color.brand'), customCss: 'grid-column: 1 / -1' } } }),
        half('then', 'Then', 'Two of us and a van', 'We worked on family homes around Millbrook, a room at a time, and did the measuring in the evenings once the children were in bed.', { base: { customCss: 'grid-column: 1; grid-row: 2; align-self: start' }, phone: {} }),
        b.text('and', 'p', '&', { name: 'And', styles: { base: { textStyle: tok('text.display'), color: tok('color.brand'), textAlign: 'center', customCss: 'grid-column: 2; grid-row: 2 / 4; align-self: center; font-size: clamp(15rem, 33vw, 31rem); line-height: 0.8; margin-inline: -20%' }, phone: { customCss: 'font-size: 13rem; line-height: 0.85; align-self: center' } } }),
        half('now', 'Now', 'the same first question', 'What happens in this room on an ordinary day? There are three of us now, with a workroom on Harbor Lane. Whoever asks you that still sees the job through to the last day.', { base: { customCss: 'grid-column: 3; grid-row: 3; align-self: end; margin-block-start: 8rem' }, phone: { customCss: 'margin-block-start: 0' } })
      ])
    ]),
    b.el('come', 'section', { name: 'Come and see', styles: { base: { ...ground('color.brand', 'color.on-brand'), paddingBlock: tok('space.2xl') } } }, [
      b.el('come-line', 'p', { name: 'Line', styles: { base: { ...ACROSS, layout: 'row', wrap: true, columnGap: tok('space.md'), align: 'baseline', textStyle: tok('text.h2') } } }, [
        b.text('come-words', 'span', 'The workroom is open on weekdays, nine to five.', { name: 'Words' }),
        b.link('come-link', pageLink('contact'), 'Come and see it', 'link', { name: 'Link', styles: { base: { ...LINE_LINK, textStyle: tok('text.h2'), color: tok('color.on-brand'), outlineColor: tok('color.on-brand') } } })
      ])
    ])
  ];
}

/** Contact: every way to reach the place in one large sentence, each of them a link, and the form under it. */
export function contactPage(b: ContentBuilder): string[] {
  const words = (id: string, t: string) => b.text(id, 'span', t, { name: 'Words' });
  const way = (id: string, t: string, type: 'tel' | 'email', target: string) => b.link(id, { type, target }, t, 'link', { name: 'Link', styles: { base: { color: tok('color.brand'), textDecorationLine: 'underline', customCss: 'display: inline; font-size: inherit; font-family: inherit; font-weight: inherit; line-height: inherit; letter-spacing: inherit; text-decoration-thickness: 0.06em; text-underline-offset: 0.14em' } } });
  return [
    b.el('reach', 'section', { name: 'How to reach us', styles: { base: { paddingBlockStart: tok('space.3xl'), paddingBlockEnd: tok('space.section') }, phone: { paddingBlockStart: tok('space.2xl') } } }, [
      b.el('reach-words', 'div', { name: 'Words', styles: { base: { ...ACROSS, layout: 'stack', gap: tok('space.lg') } } }, [
        b.text('reach-title', 'h1', '{pageTitle}', { name: 'Page title', styles: { base: { textStyle: tok('text.h3'), color: tok('color.brand') } } }),
        b.el('reach-sentence', 'p', { name: 'Sentence', styles: { base: { textStyle: tok('text.display'), customCss: 'display: block; line-height: 1.18; text-wrap: pretty' }, phone: { customCss: 'display: block; font-size: clamp(1.5rem, 8vw, 2.5rem); line-height: 1.22' } } }, [
          words('reach-1', 'Call'), way('reach-phone', '+1 555 0134', 'tel', '+15550134'),
          words('reach-2', 'and Marcus will pick up. Write to'), way('reach-email', 'hello@example.com', 'email', 'hello@example.com'),
          words('reach-3', 'and you will hear back within two working days. Or come to 12 Harbor Lane, Millbrook, any weekday from nine to five.')
        ])
      ])
    ]),
    // Not connected to any form service until the author connects it.
    b.place('contact.form', {
      eyebrow: '', heading: 'Or put it in writing here', lead: '',
      privacyNotice: ['We use your contact details only to reply to your message.'],
      endpoint: '', accessKey: ''
    }, { variant: { tone: 'muted' } })
  ];
}

/** Each project's ground and the shape on it: a rounded worktop, a low bed, the sun across a corner, a round table. */
const ROOMS = [
  { name: 'Kitchen', line: 'The corner everyone walked into is round now.', paint: ground('color.surface-alt', 'color.text'), shape: (r: string) => `radial-gradient(circle ${r} at 100% 100%, var(--so-color-brand) 99.7%, transparent 100%)` },
  { name: 'Bedroom', line: 'The bed went under the window, and the wardrobe went.', paint: ground('color.brand', 'color.on-brand'), shape: () => 'linear-gradient(0deg, var(--so-color-accent) 52%, transparent 52.2%)' },
  { name: 'Reading room', line: 'A chair, a lamp, and the sun until half past four.', paint: ground('color.inverse', 'color.on-inverse'), shape: () => 'linear-gradient(to top left, var(--so-color-accent) 49.8%, transparent 50%)' },
  { name: 'Dining room', line: 'A round table seats eight where a long one sat six.', paint: ground('color.accent', 'color.inverse'), shape: (r: string) => `radial-gradient(circle calc(${r} * 0.6) at 66% calc(100% - ${r} * 0.4), var(--so-color-background) 99.6%, transparent 100%)` }
] as const;

/** Portfolio: a cover for each project, edge to edge, its shape taken from the room. The shape has its own space under
 * the words, so a photograph set as its background takes its place and no words ever lie on it. */
export function portfolioPage(b: ContentBuilder): string[] {
  return [
    b.el('covers-top', 'section', { name: 'Title', styles: { base: { paddingBlock: tok('space.2xl') }, phone: { paddingBlock: tok('space.xl') } } }, [
      b.text('covers-title', 'h1', '{pageTitle}', { name: 'Page title', styles: { base: { ...ACROSS, textStyle: tok('text.display') } } })
    ]),
    b.el('covers', 'section', { name: 'Projects', styles: { base: { layout: 'grid', gap: '0px', customCss: 'grid-template-columns: repeat(auto-fit, minmax(min(100%, max(22rem, 34%)), 1fr))' }, phone: { layout: 'stack', gap: '0px' } } }, ROOMS.map((r, n) => {
      const id = `cover-${n + 1}`;
      const shape = (height: string): StyleProps => ({ minHeight: height, background: r.shape(height) });
      return b.el(id, 'article', { name: r.name, styles: { base: { ...r.paint, layout: 'stack', gap: tok('space.md') } } }, [
        b.el(`${id}-words`, 'div', { name: 'Words', styles: { base: { layout: 'stack', gap: tok('space.sm'), paddingInline: tok('container.gutter'), paddingBlockStart: tok('space.xl') }, phone: { paddingBlockStart: tok('space.lg') } } }, [
          b.text(`${id}-name`, 'h2', r.name, { name: 'Project', styles: { base: { textStyle: tok('text.display') } } }),
          b.text(`${id}-line`, 'p', r.line, { name: 'What changed', styles: { base: { textStyle: tok('text.lead'), maxWidth: '20em', customCss: 'text-wrap: balance' } } })
        ]),
        b.el(`${id}-shape`, 'div', { name: 'Shape or photograph', styles: { base: { ...shape('min(29rem, 36vw)'), customCss: 'flex: 1 1 auto' }, tablet: shape('21rem'), phone: shape('16rem') } }, [])
      ]);
    }))
  ];
}

const HOURS = [['Monday to Friday', 'Nine to five'], ['Saturday', 'By arrangement'], ['Sunday', 'Closed']];
const WAYS = [['By car', 'There are two spaces in front, and free parking on Mill Street after ten.'], ['On foot', 'Ten minutes from the station. Turn left at the bridge and keep the river on your right.'], ['With a stroller or a wheelchair', 'The step at the front is high. Ring from the gate on the side and we will let you in there.']];

/** Contact for somewhere people come to: the address at the size of a poster, when the door is open, and how to find it. */
export function visitPage(b: ContentBuilder): string[] {
  const plain = { ...LINE_LINK, color: tok('color.on-brand'), outlineColor: tok('color.on-brand') };
  const list = (id: string, name: string, rows: string[][], gap: 'space.md' | 'space.xl', answer: StyleProps) => b.el(id, 'div', { name, styles: { base: { layout: 'stack', gap: tok(gap) } } }, rows.map(([what, text], n) =>
    b.el(`${id}-${n + 1}`, 'div', { name: what, styles: { base: { layout: 'stack', gap: tok('space.2xs') } } }, [
      b.text(`${id}-${n + 1}-what`, 'h2', what, { name: 'Heading', styles: { base: { textStyle: tok('text.h3') } } }),
      b.text(`${id}-${n + 1}-text`, 'p', text, { name: 'Text', styles: { base: { maxWidth: '30em', ...answer } } })
    ])));
  return [
    b.el('address', 'section', { name: 'The address', styles: { base: { ...ground('color.brand', 'color.on-brand'), paddingBlockStart: tok('space.2xl'), paddingBlockEnd: tok('space.3xl') } } }, [
      b.el('address-words', 'div', { name: 'Words', styles: { base: { ...ACROSS, layout: 'stack', gap: tok('space.lg') } } }, [
        b.text('address-title', 'h1', '{pageTitle}', { name: 'Page title', styles: { base: { textStyle: tok('text.h3') } } }),
        b.text('address-place', 'p', '12 Harbor Lane, Millbrook', { name: 'Address', styles: { base: { textStyle: tok('text.display'), customCss: 'font-size: clamp(3.25rem, 0.5rem + 13.5vw, 13rem); line-height: 0.95; letter-spacing: -0.04em' } } }),
        b.el('address-reach', 'p', { name: 'Phone and email', styles: { base: { layout: 'row', wrap: true, columnGap: tok('space.xl'), rowGap: tok('space.xs'), textStyle: tok('text.h2'), paddingBlockStart: tok('space.md') }, phone: { fontSize: '1.375rem' } } }, [
          b.link('address-phone', { type: 'tel', target: '+15550134' }, '+1 555 0134', 'link', { name: 'Phone', styles: { base: { ...plain, textStyle: tok('text.h2') }, phone: { fontSize: '1.375rem' } } }),
          b.link('address-email', { type: 'email', target: 'hello@example.com' }, 'hello@example.com', 'link', { name: 'Email', styles: { base: { ...plain, textStyle: tok('text.h2') }, phone: { fontSize: '1.375rem' } } })
        ])
      ])
    ]),
    b.el('finding', 'section', { name: 'Hours and directions', styles: { base: { paddingBlock: tok('space.3xl') }, phone: { paddingBlock: tok('space.2xl') } } }, [
      b.el('finding-words', 'div', { name: 'Words', styles: { base: { ...ACROSS, layout: 'grid', gridTemplate: 'minmax(0, 4fr) minmax(0, 8fr)', columnGap: tok('space.2xl'), rowGap: tok('space.2xl'), align: 'start' }, phone: { layout: 'stack', gap: tok('space.2xl') } } }, [
        list('hours', 'Hours', HOURS, 'space.md', { textStyle: tok('text.lead') }),
        list('ways', 'How to find it', WAYS, 'space.xl', { textStyle: tok('text.lead') })
      ])
    ])
  ];
}

const LETTER = ['We started writing because clients kept asking the same good questions, and the answers got better each time we gave them.', 'So here they are, one thing at a time, each by whoever did the work. When something went wrong we say so. That is usually the useful part.', 'If you try any of it at home, write and tell us how it went.'];

/** About as the letter it is: a greeting as large as the window allows, the letter at reading size and more, and the names of those who sign it. */
export function letterPage(b: ContentBuilder): string[] {
  return [
    b.el('letter', 'section', { name: 'The letter', styles: { base: { ...ground('color.surface', 'color.text'), paddingBlockStart: tok('space.2xl'), paddingBlockEnd: tok('space.section') }, phone: { paddingBlockEnd: tok('space.3xl') } } }, [
      b.el('letter-words', 'div', { name: 'Words', styles: { base: { ...ACROSS, layout: 'stack', gap: tok('space.2xl') }, phone: { gap: tok('space.xl') } } }, [
        b.text('letter-title', 'h1', '{pageTitle}', { name: 'Page title', styles: { base: { textStyle: tok('text.h3') } } }),
        b.text('letter-dear', 'p', 'Dear reader,', { name: 'Greeting', styles: { base: { textStyle: tok('text.display'), color: tok('color.brand'), customCss: 'font-size: clamp(3.25rem, 0.5rem + 14vw, 12rem); line-height: 0.95; letter-spacing: -0.04em' } } }),
        // The letter keeps to the right, as a page under its greeting; on a phone it takes the width.
        b.el('letter-page', 'div', { name: 'Letter', styles: { base: { layout: 'stack', gap: tok('space.lg'), maxWidth: '44rem', marginInlineStart: 'auto', width: 'fill' } } }, [
          ...LETTER.map((text, i) => b.text(`letter-${i + 1}`, 'p', text, { name: 'Paragraph', styles: { base: { textStyle: tok('text.h3'), customCss: 'font-weight: 400; line-height: 1.5; text-wrap: pretty' } } })),
          b.el('letter-signed', 'div', { name: 'Signed', styles: { base: { layout: 'stack', gap: tok('space.2xs'), paddingBlockStart: tok('space.lg') } } }, ['Hannah Wells', 'Sofia Alvarez', 'Marcus Lee'].map((name, i) =>
            b.text(`signed-${i + 1}`, 'p', name, { name: 'Name', styles: { base: { textStyle: tok('text.h1'), color: tok('color.brand'), customCss: 'font-style: italic' } } })))
        ])
      ])
    ])
  ];
}
