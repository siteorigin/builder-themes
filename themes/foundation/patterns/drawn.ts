/**
 * The patterns that are drawn rather than stacked from ready sections, each round one simple shape: a joint, a fold, a
 * full stop. Like the drawn page layouts they stand on type and flat colour, so they look finished before a site has a
 * photograph of its own, and their colours are the look's.
 */
import { tok } from '@catalogue/dsl';
import { pageLink } from '@catalogue/content-dsl';
import type { ContentBuilder } from '@catalogue/content-dsl';
import type { StyleProps } from '@shared/types';

const ACROSS: StyleProps = { width: 'fill', maxWidth: 'calc(var(--so-container-content) + 2 * var(--so-container-gutter))', marginInline: 'auto', paddingInline: tok('container.gutter') };
const ground = (background: string, color: string): StyleProps => ({ background: tok(background), color: tok(color) });
const BALANCE = 'text-wrap: balance; overflow-wrap: anywhere';
const HUGE = 'font-size: clamp(3rem, 1rem + 7.6vw, 7.5rem); line-height: 1; letter-spacing: -0.035em; ' + BALANCE;
/** A link as a line of the text's own colour, tall enough to touch. */
const inline = (color: string): { base: StyleProps } => ({ base: { textStyle: tok('text.h3'), color: tok(color), textDecorationLine: 'underline', customCss: 'display: inline-flex; align-items: center; min-height: 44px; align-self: start; text-underline-offset: 0.2em' } });

/** An opening over a morning: the sun comes up behind the words, and what the morning costs is set in the ground. */
export function sunrise(b: ContentBuilder): string[] {
  const sun = (x: string, size: string) => `radial-gradient(circle at ${x} 100%, var(--so-color-accent) 0 calc(${size} - 1px), transparent ${size}), var(--so-color-background)`;
  return [
    b.el('morning', 'section', { name: 'Morning', styles: { base: { color: tok('color.text'), background: sun('81%', '15.5rem'), paddingBlockStart: tok('space.section'), paddingBlockEnd: tok('space.3xl'), minHeight: '34rem', layout: 'stack', justify: 'end' }, tablet: { background: sun('80%', '10rem') }, phone: { background: sun('70%', '8.5rem'), minHeight: '30rem', justify: 'start', paddingBlockStart: tok('space.2xl'), paddingBlockEnd: '10rem' } } }, [
      b.el('morning-words', 'div', { name: 'Words', styles: { base: ACROSS } }, [
        b.text('morning-title', 'h1', 'A morning in your kitchen', { name: 'Headline', styles: { base: { textStyle: tok('text.display'), maxWidth: '6.4em', customCss: HUGE } } })
      ])
    ]),
    b.el('ground', 'section', { name: 'What it costs', styles: { base: { ...ground('color.inverse', 'color.on-inverse'), paddingBlock: tok('space.2xl') } } }, [
      b.el('ground-words', 'div', { name: 'Words', styles: { base: { ...ACROSS, layout: 'grid', gridTemplate: 'minmax(0, 1fr) auto', align: 'center', gap: tok('space.xl') }, phone: { layout: 'stack', gap: tok('space.lg'), align: 'start' } } }, [
        b.text('ground-text', 'p', 'Two hours at home, $350, with the advice in writing.', { name: 'Offer', styles: { base: { textStyle: tok('text.h2'), maxWidth: '22em', customCss: BALANCE } } }),
        b.link('ground-link', pageLink('contact'), 'Choose a morning', 'light', { name: 'Button', styles: { base: { background: tok('color.on-inverse'), color: tok('color.inverse') } } })
      ])
    ])
  ];
}

const PARTS = [
  ['Plan the room', 'Where everything goes, measured and drawn to scale.'],
  ['Choose the finishes', 'Every color, timber and cloth, named so you can buy it.'],
  ['Run the work', 'The trades booked in order, and somebody on site to answer them.']
];

/** Services joined to the invitation under them, each by a tooth that fits into it as a drawer front fits its side. */
export function dovetail(b: ContentBuilder): string[] {
  const three: StyleProps = { ...ACROSS, layout: 'grid', gridTemplate: 'repeat(3, minmax(0, 1fr))', gap: tok('space.2xl') };
  // A tooth, wider at its foot: the middle of it is square, and a corner is cut from each side.
  const sand = 'var(--so-color-surface-alt)';
  const tooth = (cut: string) => `linear-gradient(${sand}, ${sand}) 50% 0 / calc(100% - 2 * ${cut}) 100% no-repeat, linear-gradient(to top right, ${sand} 50%, transparent 50.5%) 100% 0 / ${cut} 100% no-repeat, linear-gradient(to top left, ${sand} 50%, transparent 50.5%) 0 0 / ${cut} 100% no-repeat`;
  return [
    b.el('parts', 'section', { name: 'Services', styles: { base: { ...ground('color.surface-alt', 'color.text'), paddingBlockStart: tok('space.section'), paddingBlockEnd: tok('space.2xl') }, phone: { paddingBlockStart: tok('space.3xl') } } }, [
      b.el('parts-row', 'div', { name: 'Columns', styles: { base: three, phone: { layout: 'stack', gap: tok('space.xl') } } }, PARTS.map(([name, text], i) =>
        b.el(`part-${i + 1}`, 'div', { name, styles: { base: { layout: 'stack', gap: tok('space.sm') } } }, [
          b.text(`part-${i + 1}-name`, 'h2', name, { name: 'Service', styles: { base: { textStyle: tok('text.h1'), customCss: BALANCE } } }),
          b.text(`part-${i + 1}-text`, 'p', text, { name: 'Text', styles: { base: { textStyle: tok('text.lead'), customCss: 'text-wrap: pretty' } } })
        ])))
    ]),
    b.el('joint', 'section', { name: 'Invitation', styles: { base: { ...ground('color.brand', 'color.on-brand'), paddingBlockEnd: tok('space.section') }, phone: { paddingBlockEnd: tok('space.3xl') } } }, [
      b.el('teeth', 'div', { name: 'Joint', styles: { base: three, phone: { gridTemplate: 'repeat(3, minmax(0, 1fr))', gap: tok('space.lg') } } }, PARTS.map((_, i) =>
        b.el(`tooth-${i + 1}`, 'div', { name: 'Tooth', styles: { base: { minHeight: '5rem', background: tooth('2rem') }, phone: { minHeight: '2.5rem', background: tooth('0.75rem') } } }, []))),
      b.el('joint-words', 'div', { name: 'Words', styles: { base: { ...ACROSS, layout: 'stack', gap: tok('space.lg'), paddingBlockStart: tok('space.3xl') }, phone: { paddingBlockStart: tok('space.2xl') } } }, [
        b.text('joint-title', 'h2', 'Take one, or all three. They fit.', { name: 'Headline', styles: { base: { textStyle: tok('text.display'), maxWidth: '13em', customCss: BALANCE } } }),
        b.link('joint-link', pageLink('contact'), 'Talk to the studio', 'link', { name: 'Link', styles: inline('color.on-brand') })
      ])
    ])
  ];
}

const FOLDS = [
  ['Measure', 'We draw the room as it is, sockets and all.'],
  ['Try it two ways', 'Two plans side by side, with the furniture you already own.'],
  ['Draw it properly', 'The plan you chose, in drawings a builder can price.'],
  ['Make it happen', 'The trades in order, and a note from us every Friday.']
];

/** The stages on the folds of one long sheet, which catch the light on one side and not on the other. */
export function concertina(b: ContentBuilder): string[] {
  const light = 'var(--so-color-accent)';
  const shade = 'color-mix(in srgb, var(--so-color-accent) 82%, var(--so-color-inverse))';
  // Each fold's two sloping edges are cut by the page's own colour, up on one fold and down on the next.
  const page = 'var(--so-color-background)';
  const cut = (paint: string, up: boolean) => `linear-gradient(to ${up ? 'bottom right' : 'bottom left'}, ${page} 50%, transparent 50.4%) 0 0 / 100% 2.5rem no-repeat, linear-gradient(to ${up ? 'top left' : 'top right'}, ${page} 50%, transparent 50.4%) 0 100% / 100% 2.5rem no-repeat, ${paint}`;
  const side = (paint: string, narrows: boolean) => `linear-gradient(to ${narrows ? 'top right' : 'bottom right'}, ${page} 50%, transparent 50.8%) 0 0 / 1.25rem 100% no-repeat, linear-gradient(to ${narrows ? 'top left' : 'bottom left'}, ${page} 50%, transparent 50.8%) 100% 0 / 1.25rem 100% no-repeat, ${paint}`;
  return [
    b.el('stages', 'section', { name: 'Stages', styles: { base: { background: tok('color.background'), color: tok('color.text'), paddingBlock: tok('space.section') }, phone: { paddingBlock: tok('space.3xl') } } }, [
      b.el('stages-words', 'div', { name: 'Words', styles: { base: { ...ACROSS, layout: 'stack', gap: tok('space.2xl') } } }, [
        b.el('stages-top', 'div', { name: 'Heading', styles: { base: { layout: 'row', wrap: true, justify: 'space-between', align: 'end', gap: tok('space.lg') } } }, [
          b.text('stages-title', 'h2', 'From your floor to a finished room', { name: 'Headline', styles: { base: { textStyle: tok('text.display'), maxWidth: '11em', customCss: BALANCE } } }),
          b.link('stages-link', pageLink('contact'), 'Book the first visit', 'primary', { name: 'Button' })
        ]),
        b.el('sheet', 'div', { name: 'Folded sheet', styles: { base: { layout: 'row', wrap: true, gap: '0px', align: 'stretch' }, phone: { layout: 'stack', gap: '0px' } } }, FOLDS.map(([name, text], i) => {
          const paint = i % 2 ? shade : light;
          return b.el(`fold-${i + 1}`, 'div', { name, styles: {
            base: { layout: 'stack', gap: tok('space.md'), color: tok('color.inverse'), minHeight: '26rem', minWidth: '0px', paddingInline: tok('space.lg'), paddingBlock: tok('space.3xl'), background: cut(paint, i % 2 === 0), customCss: 'flex: 1 1 15rem' },
            phone: { minHeight: '0px', paddingInline: tok('space.xl'), paddingBlock: tok('space.xl'), background: side(paint, i % 2 === 0), customCss: 'flex: 0 0 auto' }
          } }, [
            b.text(`fold-${i + 1}-name`, 'h3', name, { name: 'Stage', styles: { base: { textStyle: tok('text.h2'), customCss: BALANCE } } }),
            b.text(`fold-${i + 1}-text`, 'p', text, { name: 'Text', styles: { base: { textStyle: tok('text.lead'), customCss: 'text-wrap: pretty' } } })
          ]);
        }))
      ])
    ])
  ];
}

/** Three packages, each lying inside the one that contains it. */
export function nested(b: ContentBuilder): string[] {
  const level = (id: string, name: string, price: string, text: string, paint: StyleProps, inner: string[], outer = false) =>
    b.el(id, 'div', { name, styles: {
      base: { ...paint, layout: 'grid', gridTemplate: inner.length ? 'minmax(0, 5fr) minmax(0, 8fr)' : 'minmax(0, 1fr)', gap: tok('space.lg'), align: 'stretch', paddingInlineStart: tok('space.xl'), paddingInlineEnd: inner.length ? '0px' : tok('space.xl'), paddingBlockStart: tok('space.xl'), paddingBlockEnd: inner.length ? '0px' : tok('space.3xl'), ...(outer ? {} : {}) },
      tablet: { layout: 'stack', paddingInlineEnd: inner.length ? '0px' : tok('space.lg'), gap: tok('space.xl') },
      phone: { layout: 'stack', paddingInlineStart: tok('space.md'), paddingInlineEnd: inner.length ? '0px' : tok('space.md'), paddingBlockStart: tok('space.lg'), gap: tok('space.xl') }
    } }, [
      b.el(`${id}-words`, 'div', { name: 'Words', styles: { base: { layout: 'stack', gap: tok('space.xs'), paddingBlockEnd: inner.length ? tok('space.xl') : '0px', paddingInlineEnd: tok('space.md') }, tablet: { paddingBlockEnd: '0px' } } }, [
        b.text(`${id}-name`, 'h3', name, { name: 'Package', styles: { base: { textStyle: tok('text.h1'), customCss: BALANCE } } }),
        b.text(`${id}-price`, 'p', price, { name: 'Price', styles: { base: { textStyle: tok('text.h3') } } }),
        b.text(`${id}-text`, 'p', text, { name: 'What it adds', styles: { base: { textStyle: tok('text.body'), maxWidth: '28em', paddingBlockStart: tok('space.xs'), customCss: 'text-wrap: pretty' } } })
      ]),
      ...inner
    ]);
  const visit = level('visit', 'A visit', '$350', 'Two hours with you in the room, and a written list, most urgent first.', ground('color.inverse', 'color.on-inverse'), []);
  const room = level('room', 'A room', 'From $1,900', 'The visit, then two plans to choose from and the drawings.', ground('color.accent', 'color.inverse'), [visit]);
  const house = level('house', 'A house', 'By quote', 'Every room drawn, and the trades run until your keys come back.', ground('color.surface-alt', 'color.text'), [room], true);
  return [
    b.el('packages', 'section', { name: 'Packages', styles: { base: { background: tok('color.background'), color: tok('color.text'), paddingBlock: tok('space.section') }, phone: { paddingBlock: tok('space.3xl') } } }, [
      b.el('packages-words', 'div', { name: 'Words', styles: { base: { ...ACROSS, layout: 'stack', gap: tok('space.2xl') } } }, [
        b.text('packages-title', 'h2', 'Each one has the smaller one in it', { name: 'Headline', styles: { base: { textStyle: tok('text.display'), maxWidth: '12em', customCss: BALANCE } } }),
        house,
        b.link('packages-link', pageLink('contact'), 'Start with the visit', 'primary', { name: 'Button', styles: { base: { alignSelf: 'start' } } })
      ])
    ]),
    b.place('faq.list', { eyebrow: '', heading: 'Questions about pricing' }, { variant: { tone: 'muted' } })
  ];
}

/** The panel by the door: where to press, where to speak, and a form for when nobody answers. */
export function intercom(b: ContentBuilder): string[] {
  const holes = 'radial-gradient(circle, var(--so-color-accent) 0 0.4375rem, transparent 0.5rem) 0 0 / 1.75rem 1.75rem';
  return [
    b.el('panel', 'section', { name: 'Ring the studio', styles: { base: { ...ground('color.inverse', 'color.on-inverse'), paddingBlock: tok('space.section') }, phone: { paddingBlock: tok('space.2xl') } } }, [
      b.el('panel-words', 'div', { name: 'Words', styles: { base: { ...ACROSS, layout: 'grid', gridTemplate: '14rem minmax(0, 1fr)', columnGap: tok('space.3xl'), align: 'center' }, phone: { gridTemplate: 'minmax(0, 1fr)', rowGap: tok('space.xl') } } }, [
        b.el('speaker', 'div', { name: 'Speaker', styles: { base: { width: '14rem', aspectRatio: '1/1', background: holes }, phone: { width: '7rem' } } }, []),
        b.el('press', 'div', { name: 'Ways to reach us', styles: { base: { layout: 'stack', gap: tok('space.sm') } } }, [
          b.text('press-title', 'h2', 'Ring the studio', { name: 'Heading', styles: { base: { textStyle: tok('text.h3') } } }),
          b.link('press-phone', { type: 'tel', target: '+15550134' }, '+1 555 0134', 'link', { name: 'Phone', styles: { base: { textStyle: tok('text.display'), color: tok('color.on-inverse'), textDecorationLine: 'none', customCss: 'font-size: clamp(2.625rem, 1rem + 6.6vw, 6.75rem); line-height: 1.1; letter-spacing: -0.03em' }, 'base:hover': { textDecorationLine: 'underline' } } }),
          b.text('press-place', 'p', 'Or at the door, weekdays nine to five: 12 Harbor Lane, Millbrook', { name: 'Address', styles: { base: { textStyle: tok('text.lead'), customCss: 'text-wrap: pretty' } } })
        ])
      ])
    ]),
    // Not connected to any form service until the author connects it.
    b.place('contact.form', {
      eyebrow: '', heading: 'Nobody in? Leave a message', lead: '',
      privacyNotice: ['We use your contact details only to reply to your message.'],
      endpoint: '', accessKey: ''
    }, { variant: { tone: 'muted' } })
  ];
}

/** A closing line whose full stop is the button. */
export function fullStop(b: ContentBuilder): string[] {
  return [
    b.el('closing', 'section', { name: 'Closing', styles: { base: { ...ground('color.inverse', 'color.on-inverse'), paddingBlock: tok('space.section') }, phone: { paddingBlock: tok('space.3xl') } } }, [
      b.el('closing-words', 'div', { name: 'Words', styles: { base: { ...ACROSS, layout: 'row', wrap: true, align: 'end', columnGap: tok('space.lg'), rowGap: tok('space.lg') } } }, [
        b.text('closing-title', 'h2', 'Let’s make a start', { name: 'Headline', styles: { base: { textStyle: tok('text.display'), minWidth: '0px', maxWidth: 'min(5.9em, calc(100% - 13rem))', customCss: 'font-size: clamp(3.75rem, 1rem + 10.5vw, 10.5rem); line-height: 0.95; letter-spacing: -0.04em; ' + BALANCE }, phone: { maxWidth: '100%' } } }),
        b.link('closing-link', pageLink('contact'), 'Book a call', 'link', { name: 'Full stop', styles: {
          base: { textStyle: tok('text.h3'), background: tok('color.accent'), color: tok('color.inverse'), textDecorationLine: 'none', textAlign: 'center', radius: '50%', width: '11rem', aspectRatio: '1/1', paddingInline: tok('space.md'), customCss: 'display: inline-flex; align-items: center; justify-content: center; flex: none' },
          'base:hover': { textDecorationLine: 'underline' },
          phone: { width: '7.5rem', marginInlineStart: 'auto', customCss: 'display: inline-flex; align-items: center; justify-content: center; flex: none; font-size: 1.125rem' }
        } })
      ])
    ])
  ];
}

/** What there is to know and what to do about it, kept upright between two bookends. */
export function bookends(b: ContentBuilder): string[] {
  const iron = 'linear-gradient(var(--so-color-brand), var(--so-color-brand))';
  const ends = (thick: string, foot: string) => `${iron} 0 0 / ${thick} 100% no-repeat, ${iron} 0 100% / ${foot} ${thick} no-repeat, ${iron} 100% 0 / ${thick} 100% no-repeat, ${iron} 100% 100% / ${foot} ${thick} no-repeat`;
  return [
    b.el('shelf', 'section', { name: 'Shelf', styles: { base: { background: tok('color.background'), color: tok('color.text'), paddingBlock: tok('space.section') }, phone: { paddingBlock: tok('space.3xl') } } }, [
      b.el('shelf-words', 'div', { name: 'Words', styles: { base: ACROSS } }, [
        b.el('ends', 'div', { name: 'Bookends', styles: { base: { background: ends('1.5rem', '8rem'), layout: 'grid', gridTemplate: 'minmax(0, 7fr) minmax(0, 5fr)', columnGap: tok('space.3xl'), align: 'end', paddingInline: 'calc(1.5rem + var(--so-space-2xl))', paddingBlockStart: tok('space.2xl'), paddingBlockEnd: 'calc(1.5rem + var(--so-space-2xl))' }, phone: { background: ends('0.875rem', '3.5rem'), layout: 'stack', gap: tok('space.2xl'), align: 'start', paddingInline: 'calc(0.875rem + var(--so-space-md))', paddingBlockStart: tok('space.lg'), paddingBlockEnd: 'calc(0.875rem + var(--so-space-lg))' } } }, [
          b.el('facts', 'div', { name: 'Facts', styles: { base: { layout: 'stack', gap: tok('space.md') } } }, [
            b.text('facts-title', 'h2', 'A visit at home', { name: 'Heading', styles: { base: { textStyle: tok('text.display'), customCss: BALANCE } } }),
            b.text('facts-text', 'p', 'Two hours, $350. Your written advice comes within the week.', { name: 'Facts', styles: { base: { textStyle: tok('text.h3'), maxWidth: '20em', customCss: BALANCE } } })
          ]),
          b.el('next', 'div', { name: 'Next', styles: { base: { layout: 'stack', gap: tok('space.sm') } } }, [
            b.text('next-title', 'h3', 'The first call is free', { name: 'Heading', styles: { base: { textStyle: tok('text.h2'), color: tok('color.brand'), customCss: BALANCE } } }),
            b.link('next-link', pageLink('contact'), 'Book a call', 'link', { name: 'Link', styles: inline('color.text') })
          ])
        ])
      ])
    ])
  ];
}

/** A newsletter sign-up as the letter slot in a front door: the brass, the dark behind it, and the one field in the gap. */
export function letterSlot(b: ContentBuilder): string[] {
  // Not connected to any form service until the author connects it.
  const signup = b.place('block.signup', {
    heading: '', lead: '', endpoint: '', accessKey: '',
    privacyNotice: ['Your address is for these letters only. You can unsubscribe at any time.']
  }, {
    variant: { tone: 'inverse' },
    overrides: {
      root: { base: { border: '0.75rem solid var(--so-color-accent)', radius: '0px', shadow: 'none', maxWidth: 'none' } },
      inner: { base: { paddingInline: tok('space.xl'), paddingBlock: tok('space.lg') }, phone: { paddingInline: tok('space.sm'), paddingBlock: tok('space.md') } },
      body: { base: { width: 'fill' } }
    }
  });
  return [
    b.el('door', 'section', { name: 'Front door', styles: { base: { ...ground('color.brand', 'color.on-brand'), paddingBlock: tok('space.section') }, phone: { paddingBlock: tok('space.3xl') } } }, [
      b.el('door-words', 'div', { name: 'Words', styles: { base: { ...ACROSS, layout: 'stack', gap: tok('space.xl') } } }, [
        b.text('door-title', 'h2', 'Post something through our door', { name: 'Headline', styles: { base: { textStyle: tok('text.display'), maxWidth: '11em', customCss: BALANCE } } }),
        signup,
        b.text('door-text', 'p', 'Your email address will do. We write back when a room has taught us something.', { name: 'Text', styles: { base: { textStyle: tok('text.lead'), maxWidth: '32em', customCss: 'text-wrap: pretty' } } })
      ])
    ])
  ];
}
