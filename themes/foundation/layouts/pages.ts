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
      b.text(`${id}-price`, 'p', p.price, { name: 'Price', styles: { base: { textStyle: tok('text.h2'), color: tok('color.on-brand'), customCss: 'order: -1; text-wrap: balance; padding-inline-end: 1rem' }, phone: { customCss: 'order: -1; font-size: 1.1875rem; line-height: 1.3; padding-block-start: 0.25rem; padding-inline-end: 0.5rem' } } }),
      b.el(`${id}-words`, 'div', { name: 'Words', styles: { base: { layout: 'stack', gap: tok('space.sm'), ...beside }, phone: besideSmall } }, [
        b.text(`${id}-name`, 'h2', p.name, { name: 'Service', styles: { base: { textStyle: tok('text.h2') }, phone: { customCss: 'font-size: clamp(1.375rem, 6.6vw, 1.75rem); line-height: 1.2' } } }),
        b.text(`${id}-text`, 'p', p.text, { name: 'What happens', styles: { base: { textStyle: tok('text.lead'), maxWidth: '32em', customCss: 'text-wrap: pretty' }, phone: { customCss: 'font-size: 1.0625rem; line-height: 1.55' } } }),
        ...(p.keep ? [b.text(`${id}-keep`, 'p', p.keep, { name: 'What you keep', styles: { base: { textStyle: tok('text.h3'), color: tok('color.brand'), maxWidth: '26em', customCss: 'text-wrap: balance' }, phone: { customCss: 'font-size: 1.1875rem; line-height: 1.35' } } })] : []),
        ...(n === 0 ? [b.link(`${id}-button`, pageLink('contact'), 'Book the call', 'primary', { name: 'Button', styles: { base: { customCss: 'margin-block-start: 0.5rem; align-self: start' } } })] : [])
      ])
    ]);
  });
  const { base, phone } = columns();
  return [
    b.el('services', 'section', {
      name: 'Services and prices',
      styles: {
        base: { paddingBlockStart: tok('space.3xl'), paddingBlockEnd: tok('space.section'), color: tok('color.text'), background: `linear-gradient(90deg, var(--so-color-brand) ${upTo(0.28)}, var(--so-color-background) ${upTo(0.28)})` },
        phone: { paddingBlockStart: tok('space.2xl'), paddingBlockEnd: tok('space.2xl'), background: `linear-gradient(90deg, var(--so-color-brand) ${upTo(0.3)}, var(--so-color-background) ${upTo(0.3)})` }
      }
    }, [
      b.el('services-rows', 'div', { name: 'Rows', styles: { base: { ...ACROSS, layout: 'stack', gap: tok('space.3xl') }, phone: { gap: tok('space.2xl') } } }, [
        b.el('services-title-row', 'div', { name: 'Title', styles: { base, phone } }, [
          b.el('services-title', 'div', { name: 'Words', styles: { base: { layout: 'stack', gap: tok('space.md'), ...beside, customCss: 'grid-column: 2' }, phone: { ...besideSmall } } }, [
            b.text('services-heading', 'h1', '{pageTitle}', { name: 'Page title', styles: { base: { textStyle: tok('text.display') }, phone: { customCss: 'font-size: clamp(1.75rem, 8.5vw, 2.25rem); line-height: 1.12' } } }),
            b.text('services-lead', 'p', 'On the left, what it costs. On the right, what you get for it.', { name: 'Introduction', styles: { base: { textStyle: tok('text.lead'), color: tok('color.muted') } } })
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
        b.text('ask-words', 'span', 'Yours is not here?', { name: 'Words' }),
        b.link('ask-link', pageLink('contact'), 'Ask it', 'link', { name: 'Link', styles: { base: { textStyle: tok('text.h2'), color: tok('color.inverse'), textDecorationLine: 'underline' } } })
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
