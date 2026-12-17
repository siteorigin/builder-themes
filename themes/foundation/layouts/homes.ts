/**
 * Three Homes and a landing page, drawn to stand with no photograph: a studio's front page, a visitor's own trouble to
 * choose from, a product as its order sheet, and an offer whose price stays beside the case for it.
 */
import { tok } from '@catalogue/dsl';
import { pageLink } from '@catalogue/content-dsl';
import type { ContentBuilder } from '@catalogue/content-dsl';
import type { StyleProps } from '@shared/types';
import { ACROSS } from '../content-styles';

const MORE = { base: { minHeight: '44px', alignSelf: 'start' } } as const;
const SMALL_TITLE: StyleProps = { fontSize: 'min(10.4vw, var(--so-text-display-size))', lineHeight: '1.08' };

const SERVICES = [
  ['Home visit', 'We rearrange the furniture with you and leave a list of changes. Two hours, $350.'],
  ['Room design', 'A measured plan, colors and a shopping list in three weeks. From $1,900.'],
  ['The whole house', 'We draw every room and run the trades. By quote.']
];
const STUDIO = [
  ['Hannah Wells', 'Founder'],
  ['Marcus Lee', 'Project manager'],
  ['Sofia Alvarez', 'Interior designer']
];

/** A studio's front page: what it does, across the window beside a printer's flower, then three columns of their own lengths. */
export function studioHome(b: ContentBuilder): string[] {
  const column: StyleProps = { layout: 'stack', gap: tok('space.lg'), minWidth: '0px' };
  const heading = { base: { textStyle: tok('text.h2') } };
  const entry = (id: string, title: string, detail: string) =>
    b.el(id, 'div', { name: title, styles: { base: { layout: 'stack', gap: tok('space.2xs') } } }, [
      b.text(id + '-title', 'h3', title, { name: 'Name', styles: { base: { textStyle: tok('text.h3'), color: tok('color.brand') } } }),
      b.text(id + '-detail', 'p', detail, { name: 'Details', styles: { base: { textStyle: tok('text.body') } } })
    ]);
  return [
    b.el('studio', 'section', { name: 'Studio', styles: { base: { ...ACROSS, paddingBlock: tok('space.hero'), color: tok('color.text') } } }, [
      b.el('masthead', 'div', { name: 'Masthead', styles: {
        base: { layout: 'grid', gridTemplate: 'minmax(0, 1fr) 14%', align: 'start', gap: tok('space.md'), paddingBlockEnd: tok('space.xl'), borderBlockEnd: 'var(--so-space-2xs) solid var(--so-color-brand)' },
        phone: { gridTemplate: 'minmax(0, 1fr) 14%', gap: tok('space.xs'), paddingBlockEnd: tok('space.lg') }
      } }, [
        b.text('name', 'h1', 'Good rooms', { name: 'Headline', styles: { base: { textStyle: tok('text.display'), color: tok('color.brand'), fontSize: 'max(var(--so-text-h2-size), min(var(--so-container-content), 100vw - 2 * var(--so-container-gutter)) * 0.128)', lineHeight: '1.08', letterSpacing: '-0.045em' } } }),
        b.el('flower', 'div', { name: 'Printer’s flower', styles: { base: { width: 'fill', aspectRatio: '1/1', radius: '50%', background: 'radial-gradient(circle, var(--so-color-background) 12%, transparent 13%), repeating-conic-gradient(var(--so-color-brand) 0deg 12deg, transparent 12deg 20deg)' } } }, [])
      ]),
      b.el('columns', 'div', { name: 'Columns', styles: {
        base: { layout: 'grid', gridTemplate: 'minmax(0, 5fr) minmax(0, 4fr) minmax(0, 3fr)', gap: tok('space.2xl'), paddingBlockStart: tok('space.2xl') },
        tablet: { gap: tok('space.lg') }, phone: { layout: 'stack', gap: tok('space.2xl'), paddingBlockStart: tok('space.xl') }
      } }, [
        b.el('lead', 'div', { name: 'Introduction', styles: { base: column } }, [
          b.text('practice', 'h2', 'Interior design in Millbrook', { name: 'Specialty', styles: { base: { textStyle: tok('text.h1') } } }),
          b.text('approach', 'p', 'Show us where you drop your keys, where the dog sleeps and which chair gets the morning sun. We start drawing there.', { name: 'Approach', styles: { base: { textStyle: tok('text.lead'), maxWidth: '21em' } } }),
          b.link('work', pageLink('work'), 'See the work', 'text', { name: 'Projects', styles: MORE })
        ]),
        b.el('services', 'div', { name: 'Services', styles: { base: column } }, [
          b.text('services-title', 'h2', 'Services', { name: 'Heading', styles: heading }),
          ...SERVICES.map(([name, detail], i) => entry(`service-${i}`, name, detail)),
          b.link('fees', pageLink('pricing'), 'Full pricing', 'text', { name: 'Pricing', styles: MORE })
        ]),
        b.el('people', 'div', { name: 'People', styles: { base: column } }, [
          b.text('people-title', 'h2', 'People', { name: 'Heading', styles: heading }),
          ...STUDIO.map(([name, role], i) => entry(`person-${i}`, name, role)),
          b.link('about', pageLink('about'), 'Meet the studio', 'text', { name: 'About', styles: MORE })
        ])
      ]),
      b.el('call', 'div', { name: 'First call', styles: { base: { layout: 'row', align: 'center', wrap: true, gap: tok('space.lg'), paddingBlockStart: tok('space.xl'), marginBlockStart: tok('space.2xl'), borderBlockStart: '1px solid color-mix(in srgb, currentColor 14%, transparent)', justify: 'space-between' } } }, [
        b.text('offer', 'p', 'The first call is free', { name: 'Offer', styles: heading }),
        b.link('contact', pageLink('contact'), 'Book a consultation', 'primary', { name: 'Contact' })
      ])
    ])
  ];
}

const TROUBLES = ['The kitchen is dark by three', 'Nobody sits in the front room', 'There is a baby due in June', 'We have just got the keys'];

/** A centred Home: the visitor's own trouble, said as they would say it, each line a way in. */
export function centeredHome(b: ContentBuilder): string[] {
  const centered: StyleProps = { layout: 'stack', align: 'center', textAlign: 'center' };
  return [
    b.el('troubles', 'section', { name: 'Which is yours', styles: { base: { background: tok('color.accent'), color: tok('color.inverse'), paddingBlockStart: tok('space.hero'), paddingBlockEnd: tok('space.section') }, phone: { paddingBlockEnd: tok('space.3xl') } } }, [
      b.el('troubles-words', 'div', { name: 'Words', styles: { base: { ...ACROSS, ...centered, gap: tok('space.2xl') }, phone: { gap: tok('space.xl') } } }, [
        b.text('title', 'h1', 'Which of these is your house?', { name: 'Headline', styles: { base: { textStyle: tok('text.h3') } } }),
        b.el('lines', 'div', { name: 'Lines', styles: { base: { ...centered, gap: tok('space.sm'), width: 'fill' }, phone: { gap: tok('space.lg') } } }, TROUBLES.map((line, i) =>
          b.link(`line-${i + 1}`, pageLink('contact'), line, 'link', { name: 'Line', styles: {
            base: { textStyle: tok('text.display'), color: tok('color.inverse'), textDecorationLine: 'none', fontSize: 'clamp(2.125rem, 0.9rem + 5vw, 4.875rem)', lineHeight: '1.12', minHeight: '44px', customCss: 'text-wrap: balance' },
            'base:hover': { textDecorationLine: 'underline' }
          } })
        ))
      ])
    ]),
    b.el('start', 'section', { name: 'How it starts', styles: { base: { background: tok('color.inverse'), color: tok('color.on-inverse'), paddingBlock: tok('space.3xl') }, phone: { paddingBlock: tok('space.2xl') } } }, [
      b.el('start-words', 'div', { name: 'Words', styles: { base: { ...ACROSS, ...centered, gap: tok('space.lg') } } }, [
        b.text('start-title', 'h2', 'They all start with the same phone call', { name: 'Heading', styles: { base: { textStyle: tok('text.h1'), maxWidth: '16em' } } }),
        b.text('start-text', 'p', 'Fifteen minutes, free. Tell us about the room. If we can help, we come and see it: two hours, $350, and you keep the notes. If we cannot, we say who can.', { name: 'Text', styles: { base: { textStyle: tok('text.lead'), maxWidth: '32em' } } }),
        b.link('start-button', pageLink('contact'), 'Book the call', 'light', { name: 'Button', styles: { base: { background: tok('color.on-inverse'), color: tok('color.inverse') } } })
      ])
    ])
  ];
}

const CONTENTS = [
  ['Measured plan', 'See where the sofa fits and how much space you’ll have to walk behind it.'],
  ['Finishes schedule', 'Hand your painter a list of colors and finishes for each wall.'],
  ['Shopping list', 'Look up the size, fabric and supplier for each new piece.']
];

/** The product is its own order sheet, with the price and action on a perforated stub. */
export function productHome(b: ContentBuilder): string[] {
  // Both sheets occupy the same cell. Giving the front one a rotation too keeps it above the tilted back.
  const sheet = { columnStart: '1', customCss: 'grid-row: 1' };
  const stacked: StyleProps = { layout: 'stack', gap: tok('space.2xs') };
  const pad: StyleProps = { paddingInline: tok('space.2xl'), paddingBlock: tok('space.2xl') };
  const compact: StyleProps = { paddingInline: tok('space.lg'), paddingBlock: tok('space.xl') };
  return [
    b.el('pack', 'section', { name: 'Product', styles: { base: { background: 'color-mix(in srgb, var(--so-color-brand) 12%, var(--so-color-surface-alt))', paddingBlockStart: tok('space.hero'), paddingBlockEnd: tok('space.section') }, phone: { paddingBlockEnd: tok('space.2xl') } } }, [
      b.el('papers', 'div', { name: 'Papers', styles: { base: { ...ACROSS, layout: 'grid', gridTemplate: 'minmax(0, 1fr)' }, phone: { gridTemplate: 'minmax(0, 1fr)' } } }, [
        b.el('back', 'div', { name: 'Backing sheet', styles: { base: { background: tok('color.accent'), ...sheet, rotate: -2.5, maxHeight: 'calc(var(--so-container-content))' }, phone: { columnStart: '1', rotate: -1 } } }, []),
        b.el('order', 'div', { name: 'Order sheet', styles: {
          base: { ...sheet, rotate: 0, layout: 'grid', gridTemplate: 'minmax(0, 7fr) minmax(0, 3fr)', gap: '0px', background: tok('color.surface'), shadow: tok('shadow.md') },
          phone: { layout: 'stack', columnStart: '1' }
        } }, [
          b.el('description', 'div', { name: 'Description', styles: { base: { ...pad, layout: 'stack', gap: tok('space.lg') }, tablet: compact, phone: compact } }, [
            b.text('name', 'h1', 'The room design pack', { name: 'Product name', styles: { base: { textStyle: tok('text.display'), maxWidth: '10em' }, phone: SMALL_TITLE } }),
            b.text('summary', 'p', 'We design the room around your furniture. You buy what’s missing at your own pace.', { name: 'Summary', styles: { base: { textStyle: tok('text.lead'), maxWidth: '29em' } } }),
            b.el('contents', 'div', { name: 'Contents', styles: { base: { layout: 'stack', gap: tok('space.lg'), marginBlockStart: tok('space.lg') }, phone: { marginBlockStart: tok('space.xs') } } }, CONTENTS.map(([name, detail], i) =>
              b.el(`part-${i}`, 'div', { name, styles: { base: { layout: 'grid', gridTemplate: 'minmax(0, 2fr) minmax(0, 3fr)', gap: tok('space.lg'), align: 'baseline' }, tablet: stacked, phone: stacked } }, [
                b.text(`part-${i}-name`, 'h2', name, { name: 'Item', styles: { base: { textStyle: tok('text.h3'), color: tok('color.brand') } } }),
                b.text(`part-${i}-text`, 'p', detail, { name: 'Use', styles: { base: { textStyle: tok('text.body') } } })
              ])
            ))
          ]),
          b.el('stub', 'div', { name: 'Order stub', styles: {
            base: { position: 'relative', background: tok('color.brand'), color: tok('color.on-brand') }
          } }, [
            // Straddle the join. A negative inline margin follows the stub to the other side in right-to-left text.
            b.el('perforation', 'div', { name: 'Perforation', styles: {
              base: { position: 'absolute', top: '0px', bottom: '0px', pointerEvents: 'none', width: '12px', marginInlineStart: '-6px', background: 'radial-gradient(circle, var(--so-color-surface) 0 5px, transparent 6px)', customCss: 'background-size: 100% var(--so-space-lg)' },
              phone: { width: 'fill', height: '12px', top: '-6px', marginInlineStart: '0px', customCss: 'background-size: var(--so-space-lg) 100%' }
            } }, []),
            b.el('stub-words', 'div', { name: 'Price and order', styles: {
              base: { ...pad, layout: 'stack', gap: tok('space.lg') }, tablet: compact, phone: compact
            } }, [
              b.text('price', 'p', 'From $1,900', { name: 'Price', styles: { base: { textStyle: tok('text.h2'), customCss: 'text-wrap: balance' } } }),
              b.text('delivery', 'p', 'Per room, ready in three weeks.', { name: 'Delivery', styles: { base: { textStyle: tok('text.lead'), customCss: 'text-wrap: balance' } } }),
              b.link('order-link', pageLink('contact'), 'Request a pack', 'light', { name: 'Order', styles: { base: { alignSelf: 'start', outlineColor: tok('color.on-brand') } } }),
              b.text('call', 'p', 'Tell us about your room on a free 15‑minute call before you decide.', { name: 'First call', styles: { base: { textStyle: tok('text.body') } } })
            ])
          ])
        ])
      ])
    ])
  ];
}

const ADVICE = [
  ['Keep the oak table', 'It seats eight and it is paid for. The room only feels small because the table stands across it.'],
  ['Turn it round', 'Lengthways, there is a clear way from the door to the garden, and nobody has to get up to let somebody out.'],
  ['Buy the lamp first', 'You will not need the big light again. Leave the paint until you have lived with it for two weeks.']
];

/** A landing page for one offer: the case for it down the page, and the offer itself staying beside it, price and button in reach. */
export function landingPage(b: ContentBuilder): string[] {
  const reading: StyleProps = { paddingInlineStart: 'max(var(--so-container-gutter), calc((100vw - var(--so-container-content)) / 2))', paddingInlineEnd: tok('space.3xl') };
  return [
    b.el('offer-page', 'section', { name: 'Offer', styles: { base: { layout: 'grid', gridTemplate: 'minmax(0, 65fr) minmax(0, 35fr)', gap: '0px' }, phone: { layout: 'stack', gap: '0px' } } }, [
      b.el('case', 'div', { name: 'The case for it', styles: { base: { ...reading, layout: 'stack', gap: tok('space.2xl'), paddingBlockStart: tok('space.section'), paddingBlockEnd: tok('space.section') }, tablet: { paddingInlineStart: tok('container.gutter'), paddingInlineEnd: tok('space.xl') }, phone: { paddingInline: tok('container.gutter'), paddingBlockStart: tok('space.2xl'), paddingBlockEnd: tok('space.3xl') } } }, [
        b.text('case-title', 'h1', 'Is there a room you keep rearranging?', { name: 'Headline', styles: { base: { textStyle: tok('text.display'), fontSize: 'clamp(2.75rem, 1.2rem + 5vw, 6rem)', lineHeight: '1.04' }, phone: { fontSize: 'clamp(1.75rem, 0.5rem + 10vw, 3.25rem)' } } }),
        b.text('case-text', 'p', 'Show us how you use it. We measure, move things about with you, and leave you with a page of advice you can act on, whether or not you ever call us again.', { name: 'Text', styles: { base: { textStyle: tok('text.lead'), maxWidth: '32em' } } }),
        b.text('advice-title', 'h2', 'The sort of thing we write down', { name: 'Heading', styles: { base: { textStyle: tok('text.h3'), color: tok('color.brand'), paddingBlockStart: tok('space.xl') } } }),
        ...ADVICE.map(([what, why], i) => b.el(`advice-${i + 1}`, 'div', { name: what, styles: { base: { layout: 'stack', gap: tok('space.sm') } } }, [
          b.text(`advice-${i + 1}-what`, 'h3', what, { name: 'Advice', styles: { base: { textStyle: tok('text.h1') } } }),
          b.text(`advice-${i + 1}-why`, 'p', why, { name: 'Why', styles: { base: { textStyle: tok('text.lead'), maxWidth: '30em' } } })
        ]))
      ]),
      // The colour runs the length of the page; the price and the button travel down it. On a phone they are a strip that stays at the foot of the screen.
      b.el('edge', 'aside', { name: 'The offer', styles: {
        base: { background: tok('color.brand'), color: tok('color.on-brand') },
        phone: { position: 'sticky', bottom: '0px', zIndex: 1, paddingInline: tok('container.gutter'), paddingBlock: tok('space.sm') }
      } }, [
        b.el('edge-words', 'div', { name: 'Words', styles: {
          base: { position: 'sticky', top: '0px', minHeight: '100vh', layout: 'stack', justify: 'end', gap: tok('space.md'), paddingInline: tok('space.2xl'), paddingBlock: tok('space.2xl') },
          tablet: { paddingInline: tok('space.lg'), paddingBlock: tok('space.xl') },
          phone: { position: 'static', minHeight: '0px', layout: 'row', wrap: true, justify: 'space-between', align: 'center', gap: tok('space.xs'), paddingInline: '0px', paddingBlock: '0px' }
        } }, [
          b.text('edge-price', 'p', '$350', { name: 'Price', styles: { base: { textStyle: tok('text.display'), fontSize: 'clamp(3.5rem, 8.5vw, 8rem)', lineHeight: '1' }, phone: { fontSize: 'min(2rem, 9vw + 0.125rem)', lineHeight: '1', maxWidth: '100%' } } }),
          b.text('edge-name', 'p', 'A visit at home. Two hours, with a written page of advice to keep.', { name: 'What it is', styles: { base: { textStyle: tok('text.h3'), customCss: 'text-wrap: balance' }, phone: { hidden: true } } }),
          b.link('edge-button', pageLink('contact'), 'Book a visit', 'light', { name: 'Button', styles: { base: { background: tok('color.on-brand'), color: tok('color.brand'), alignSelf: 'start', marginBlockStart: tok('space.md') }, phone: { alignSelf: 'center', paddingInline: tok('space.md'), marginBlockStart: '0px' } } })
        ])
      ])
    ])
  ];
}
