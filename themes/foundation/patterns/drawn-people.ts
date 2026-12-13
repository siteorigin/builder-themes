/**
 * The drawn patterns about other people: whose names you may use, what they said, who does the work and what they ask.
 * Each is one simple shape in the look's own colours, and every quote and client here is plainly a space to fill.
 */
import { tok } from '@catalogue/dsl';
import { pageLink, sampleImage } from '@catalogue/content-dsl';
import type { ContentBuilder } from '@catalogue/content-dsl';
import type { StyleProps } from '@shared/types';
import { ACROSS, ground, inlineLink, layers } from '../content-styles';

const BARE = { base: { background: 'transparent', paddingBlock: '0px' } } as const;

/** A shopfront: the striped awning, what the shop is for, and the names along the bottom of the window. */
export function awning(b: ContentBuilder): string[] {
  const stripes = (w: string) => {
    const scallop = (color: string, x: string) => ({
      image: `radial-gradient(circle at 50% 0, var(--so-color-${color}) calc(${w} / 2 - 1px), transparent calc(${w} / 2))`,
      position: `${x} 100%`, size: `calc(2 * ${w}) calc(${w} / 2)`, repeat: 'repeat-x' as const
    });
    return layers(
      scallop('brand', `calc(${w} / -2)`),
      scallop('accent', `calc(${w} / 2)`),
      { image: `repeating-linear-gradient(90deg, var(--so-color-brand) 0 ${w}, var(--so-color-accent) ${w} calc(2 * ${w}))`, position: '0 0', size: `100% calc(100% - ${w} / 2)` }
    );
  };
  return [
    b.el('front', 'section', { name: 'Shopfront', styles: { base: { background: tok('color.background'), color: tok('color.text') } } }, [
      b.el('awning', 'div', { name: 'Awning', styles: { base: { height: '11rem', customCss: stripes('5rem') }, phone: { height: '6.5rem', customCss: stripes('3rem') } } }, []),
      b.el('front-words', 'div', { name: 'Words', styles: { base: { ...ACROSS, layout: 'stack', gap: tok('space.lg'), paddingBlockStart: tok('space.3xl'), paddingBlockEnd: tok('space.2xl') }, phone: { paddingBlockStart: tok('space.2xl'), gap: tok('space.md') } } }, [
        b.text('front-title', 'h1', 'Shops worth crossing the road for', { name: 'Headline', styles: { base: { textStyle: tok('text.display'), maxWidth: '10.5em', fontSize: 'clamp(3rem, 1rem + 7vw, 7rem)', lineHeight: '1', letterSpacing: '-0.035em' } } }),
        b.link('front-link', pageLink('contact'), 'Show us your front window', 'primary', { name: 'Button', styles: { base: { alignSelf: 'start' } } })
      ])
    ]),
    b.place('logos.strip', { heading: 'Doors we have had a hand in' }, { overrides: { root: { base: { paddingBlockStart: tok('space.lg') } } } })
  ];
}

/** A story, and what it comes to in numbers, sewn on as a patch. */
export function patch(b: ContentBuilder): string[] {
  return [
    b.el('cloth', 'section', { name: 'Cloth', styles: { base: { ...ground('color.brand', 'color.on-brand'), paddingBlock: tok('space.section') }, phone: { paddingBlock: tok('space.3xl') } } }, [
      b.el('cloth-words', 'div', { name: 'Words', styles: { base: { ...ACROSS, layout: 'grid', gridTemplate: 'minmax(0, 6fr) minmax(0, 5fr)', columnGap: tok('space.3xl'), align: 'end' }, tablet: { columnGap: tok('space.xl') }, phone: { gridTemplate: 'minmax(0, 1fr)', rowGap: tok('space.2xl') } } }, [
        b.el('story', 'div', { name: 'Story', styles: { base: { layout: 'stack', gap: tok('space.lg'), alignSelf: 'start' } } }, [
          b.text('story-title', 'h2', 'We mend what we can', { name: 'Headline', styles: { base: { textStyle: tok('text.display') } } }),
          b.text('story-text', 'p', 'A sound chair deserves another cover. A good cabinet can take a new door. We look at what you own before we draw anything new.', { name: 'Story', styles: { base: { textStyle: tok('text.lead'), maxWidth: '30em' } } }),
          b.link('story-link', pageLink('about'), 'How we work', 'link', { name: 'Link', styles: inlineLink('color.on-brand') })
        ]),
        b.el('patch', 'div', { name: 'Patch', styles: { base: { ...ground('color.accent', 'color.inverse'), paddingInline: tok('space.sm'), paddingBlock: tok('space.sm'), rotate: -2, marginBlockStart: tok('space.3xl') }, phone: { marginBlockStart: '0px' } } }, [
          b.el('stitches', 'div', { name: 'Stitches', styles: { base: { border: '3px dashed var(--so-color-inverse)', layout: 'stack', gap: tok('space.lg'), paddingInline: tok('space.xl'), paddingBlock: tok('space.xl') }, phone: { paddingInline: tok('space.md'), paddingBlock: tok('space.lg') } } }, [['1', 'visit, to see what can stay'], ['0', 'things thrown out until you say so']].map(([n, label], i) =>
            b.el(`figure-${i + 1}`, 'p', { name: 'Figure', styles: { base: { layout: 'row', wrap: true, align: 'center', columnGap: tok('space.md'), rowGap: tok('space.xs'), textStyle: tok('text.display'), fontSize: 'clamp(5.5rem, 2rem + 8vw, 10rem)', lineHeight: '0.95', customCss: 'font-variant-numeric: lining-nums' } } }, [
              b.text(`figure-${i + 1}-value`, 'span', n, { name: 'Number', styles: { base: { minWidth: '0.75em', maxWidth: '100%' } } }),
              b.text(`figure-${i + 1}-label`, 'span', label, { name: 'Label', styles: { base: { textStyle: tok('text.h3'), minWidth: '0px', customCss: 'flex: 1 1 9em; text-wrap: balance' } } })
            ])))
        ])
      ])
    ])
  ];
}

/** The latest posts as the ribbons of a book, each with its picture and cut to a swallowtail at the end. */
export function ribbons(b: ContentBuilder): string[] {
  const silk = 'var(--so-color-brand)';
  const ribbon = layers(
    { image: `linear-gradient(${silk}, ${silk})`, position: '0 0', size: '100% calc(100% - 3rem + 1px)' },
    { image: `linear-gradient(to bottom right, ${silk} 50%, transparent 50.5%)`, position: '0 100%', size: '50% 3rem' },
    { image: `linear-gradient(to bottom left, ${silk} 50%, transparent 50.5%)`, position: '100% 100%', size: '50% 3rem' }
  );
  const on = { base: { color: tok('color.on-brand') } };
  return [
    b.place('blog.posts', { heading: 'Worth keeping your place in', showCategories: false, count: 3 }, {
      variant: { layout: 'grid' },
      overrides: {
        heading: { base: { textStyle: tok('text.display'), maxWidth: '11em' } },
        card: { base: { background: 'transparent', customCss: ribbon, border: '0px solid transparent', radius: '0px', shadow: 'none', paddingInline: '0px', paddingBlockStart: '0px', paddingBlockEnd: 'calc(3rem + var(--so-space-lg))' } },
        cardImage: { base: { radius: '0px' } },
        cardBody: { base: { ...ground('color.brand', 'color.on-brand'), paddingInline: tok('space.lg'), paddingBlock: tok('space.lg') } },
        cardTitle: { base: { ...on.base, textStyle: tok('text.h2') }, tablet: { textStyle: tok('text.h3') } }, cardMeta: on, cardText: on
      }
    })
  ];
}

/** The questions in one speech bubble, whose tail points at the place to ask another. */
export function bubble(b: ContentBuilder): string[] {
  const questions = b.place('faq.list', { eyebrow: '', heading: 'Can I ask you something?', lead: '' }, {
    overrides: { root: BARE, container: { base: { maxWidth: '100%' } }, heading: { base: { textStyle: tok('text.h2') } } }
  });
  return [
    b.el('asking', 'section', { name: 'Questions', styles: { base: { background: tok('color.background'), color: tok('color.text'), paddingBlock: tok('space.section') }, phone: { paddingBlock: tok('space.3xl') } } }, [
      b.el('asking-words', 'div', { name: 'Words', styles: { base: { ...ACROSS, layout: 'stack', gap: '0px' }, phone: { paddingInline: tok('space.sm') } } }, [
        b.el('bubble', 'div', { name: 'Speech bubble', styles: { base: { background: tok('color.surface-alt'), radius: '3rem', paddingBlock: tok('space.3xl') }, phone: { radius: '1.75rem', paddingBlock: tok('space.xl') } } }, [questions]),
        b.el('tail', 'div', { name: 'Tail', styles: { base: { marginInlineStart: '6rem', width: '5rem', height: '5rem', background: tok('color.surface-alt'), clipPath: 'polygon(0% 0%, 100% 0%, 0% 100%)' }, phone: { marginInlineStart: '2.5rem', width: '3rem', height: '3rem' } } }, []),
        b.link('ask-link', pageLink('contact'), 'Yes. Ask us anything else', 'link', { name: 'Link', styles: { base: { ...inlineLink('color.brand').base, textStyle: tok('text.h2'), marginInlineStart: '6rem', paddingBlockStart: tok('space.xs') }, phone: { marginInlineStart: tok('space.md') } } })
      ])
    ])
  ];
}

/** One thing a client said, with a pair of quotation marks the size of a door. */
export function marks(b: ContentBuilder): string[] {
  // Each mark is a disc with a square corner, as it is cut in a broad, plain type.
  const mark = (id: string) => b.el(id, 'div', { name: 'Quotation mark', styles: {
    base: { width: '10rem', layout: 'stack', gap: '0px' }, phone: { width: '5rem' }
  } }, [
    b.el(`${id}-stroke`, 'div', { name: 'Stroke', styles: { base: { width: '50%', aspectRatio: '1/1', background: tok('color.brand') } } }, []),
    b.el(`${id}-dot`, 'div', { name: 'Dot', styles: { base: { width: 'fill', aspectRatio: '1/1', background: tok('color.brand'), radiusStartEnd: '50%', radiusEndStart: '50%', radiusEndEnd: '50%' } } }, [])
  ]);
  return [
    b.el('saying', 'section', { name: 'What a client said', styles: { base: { ...ground('color.surface-alt', 'color.text'), paddingBlockEnd: tok('space.section') }, phone: { paddingBlockEnd: tok('space.3xl') } } }, [
      b.el('saying-words', 'div', { name: 'Words', styles: { base: { ...ACROSS, layout: 'stack', gap: tok('space.2xl') }, phone: { gap: tok('space.xl') } } }, [
        b.el('marks', 'div', { name: 'Quotation marks', styles: { base: { layout: 'row', gap: tok('space.xl') }, phone: { gap: tok('space.md') } } }, [mark('first'), mark('second')]),
        b.text('saying-quote', 'blockquote', 'Share a client’s own words about what changed in the room, with their permission.', { name: 'Quote', styles: { base: { textStyle: tok('text.display'), maxWidth: '20em', fontSize: 'clamp(2rem, 1.2rem + 3vw, 4rem)', lineHeight: '1.1', customCss: 'text-wrap: balance' } } }),
        b.text('saying-who', 'p', 'Client’s name and room', { name: 'Who said it', styles: { base: { textStyle: tok('text.lead'), alignSelf: 'end' }, phone: { alignSelf: 'start' } } })
      ])
    ])
  ];
}

const THREE = [
  ['Hannah Wells', 'draws it', 'brand', 'on-brand'],
  ['Sofia Alvarez', 'picks what it is made of', 'accent', 'inverse'],
  ['Marcus Lee', 'gets it built', 'inverse', 'on-inverse']
];

/** Three people as three lengths of cloth, woven through the same house. */
export function weave(b: ContentBuilder): string[] {
  // Four rows of weft. A length goes over the first and under the next; its neighbour the other way about.
  const ROWS = [0, 1, 2, 3].map((r) => [r, 3 + r * 23, 20 + r * 23]);
  const band = (color: (r: number) => string, between: string) => `linear-gradient(to bottom, ${between} 0 3%, ${ROWS.map(([r, from, to]) => `${color(r)} ${from}% ${to}%, ${between} ${to}% ${r === 3 ? 100 : to + 6}%`).join(', ')})`;
  const rows = (paint: string, odd: boolean) => band((r) => ((r % 2 === 0) === odd ? paint : 'transparent'), paint);
  const weft = band(() => 'var(--so-color-surface-alt)', 'transparent');
  const gap = 'min(var(--so-space-sm), 2.5vw)';
  const strips: StyleProps = { ...ACROSS, layout: 'grid', gridTemplate: 'repeat(3, minmax(0, 1fr))', gap: tok('space.2xl') };
  return [
    b.el('cloth', 'section', { name: 'Woven', styles: { base: { background: tok('color.background'), color: tok('color.text'), paddingBlockStart: tok('space.section') }, phone: { paddingBlockStart: tok('space.3xl') } } }, [
      b.el('cloth-words', 'div', { name: 'Words', styles: { base: { ...ACROSS, layout: 'grid', gridTemplate: 'minmax(0, 7fr) minmax(0, 5fr)', columnGap: tok('space.3xl'), align: 'end', paddingBlockEnd: tok('space.2xl') }, phone: { layout: 'stack', gap: tok('space.md') } } }, [
        b.text('cloth-title', 'h2', 'It takes all three of us', { name: 'Headline', styles: { base: { textStyle: tok('text.display') } } }),
        b.text('cloth-text', 'p', 'None of us can finish a room alone. One of the three is always at the end of your phone.', { name: 'Story', styles: { base: { textStyle: tok('text.lead') } } })
      ]),
      // Names can wrap onto another row at large text sizes. The weave below always has all three colours.
      b.el('lengths', 'div', { name: 'People', styles: {
        base: strips,
        phone: { layout: 'row', wrap: true, rowGap: '0px', columnGap: gap, align: 'stretch' }
      } }, THREE.map(([name, does, paint, ink], i) =>
        b.el(`length-${i + 1}`, 'div', { name, styles: {
          base: { ...ground(`color.${paint}`, `color.${ink}`), layout: 'stack', gap: tok('space.xs'), paddingInline: tok('space.lg'), paddingBlock: tok('space.xl') },
          tablet: { paddingInline: tok('space.sm') },
          phone: { paddingInline: tok('space.xs'), paddingBlock: tok('space.md'), minWidth: '0px', customCss: 'flex: 1 1 5.25rem' }
        } }, [
          b.text(`length-${i + 1}-name`, 'h3', name, { name: 'Name', styles: { base: { textStyle: tok('text.h2') }, tablet: { textStyle: tok('text.h3') }, phone: { textStyle: tok('text.h3'), fontSize: 'clamp(0.9375rem, 4.2vw, 1.0625rem)' } } }),
          b.text(`length-${i + 1}-does`, 'p', does, { name: 'What they do', styles: { base: { textStyle: tok('text.lead') }, phone: { textStyle: tok('text.body'), fontSize: '0.9375rem', lineHeight: '1.4' } } })
        ])
      )),
      b.el('loom', 'div', { name: 'Loom', styles: { base: { background: weft } } }, [
        b.el('threads', 'div', { name: 'Lengths', styles: { base: strips, phone: { gridTemplate: strips.gridTemplate, gap } } }, THREE.map(([, , paint], i) =>
          b.el(`length-${i + 1}-cloth`, 'div', { name: 'Cloth', styles: { base: { height: '20rem', background: rows(`var(--so-color-${paint})`, i % 2 === 0) }, phone: { height: '12rem' } } }, [])
        ))
      ])
    ])
  ];
}

/** The road back: what people came for first, whose they were, and what they came back for. */
export function uTurn(b: ContentBuilder): string[] {
  const arm: StyleProps = { ...ground('color.brand', 'color.on-brand'), layout: 'row', align: 'center', minHeight: '10rem', paddingBlock: tok('space.lg') };
  const said = (id: string, text: string) => b.text(id, 'h2', text, { name: 'Words on the road', styles: { base: { textStyle: tok('text.display'), fontSize: 'clamp(2rem, 0.9rem + 4.4vw, 5rem)', lineHeight: '1.1' }, phone: { fontSize: 'clamp(1rem, 0.5rem + 6.5vw, 2.5rem)' } } });
  const names = b.place('logos.strip', { heading: 'Clients' }, { overrides: { root: { base: { background: 'transparent', paddingBlock: tok('space.2xl') }, phone: { paddingInline: '0px' } }, row: { phone: { columnGap: tok('space.sm') } }, wordmark: { phone: { textStyle: tok('text.body') } } } });
  return [
    b.el('road', 'section', { name: 'There and back', styles: { base: { background: tok('color.background'), color: tok('color.text'), paddingBlock: tok('space.section') }, phone: { paddingBlock: tok('space.3xl') } } }, [
      b.el('turn', 'div', { name: 'Arrow', styles: { base: { ...ACROSS, layout: 'stack', gap: '0px' } } }, [
        b.el('out', 'div', { name: 'Out', styles: {
          base: { ...arm, paddingInlineStart: tok('space.xl'), paddingInlineEnd: '10rem', radiusStartEnd: '10rem' },
          phone: { minHeight: '6rem', paddingInlineStart: tok('space.md'), paddingInlineEnd: 'min(4rem, 18vw)', radiusStartEnd: 'min(4.5rem, 21vw)' }
        } }, [said('out-words', 'Start with 1 kitchen')]),
        b.el('bend', 'div', { name: 'The people', styles: {
          base: { borderInlineEnd: '10rem solid var(--so-color-brand)' },
          phone: { borderInlineEnd: 'min(3rem, 14vw) solid var(--so-color-brand)' }
        } }, [names]),
        // Half of the diamond lies under the words, so its tip always points back to the start of the line.
        b.el('return', 'div', { name: 'Return arrow', styles: { base: { layout: 'row', gap: '0px', align: 'stretch' } } }, [
          b.el('point', 'div', { name: 'Arrowhead', styles: {
            base: { width: '12rem', marginInlineEnd: '-6rem', flexShrink: 0, background: tok('color.brand'), clipPath: 'polygon(0% 50%, 50% 0%, 100% 50%, 50% 100%)' },
            phone: { width: 'min(5rem, 22vw)', marginInlineEnd: 'max(-2.5rem, -11vw)' }
          } }, []),
          b.el('back', 'div', { name: 'Back', styles: {
            base: { ...arm, flexGrow: 1, minWidth: '0px', paddingInlineStart: tok('space.xl'), paddingInlineEnd: '10rem', radiusEndEnd: '10rem', position: 'relative' },
            phone: { minHeight: '6rem', paddingInlineStart: tok('space.md'), paddingInlineEnd: 'min(3.5rem, 16vw)', radiusEndEnd: 'min(4.5rem, 21vw)' }
          } }, [said('back-words', 'come back for 2 more rooms')])
        ])
      ])
    ])
  ];
}

/** Three rooms with one shaft of evening light across them, and the words of somebody who lives in one. */
export function shafts(b: ContentBuilder): string[] {
  const sun = 'var(--so-color-accent)';
  const light = `linear-gradient(112deg, transparent 22%, ${sun} 22.1% 34%, transparent 34.1% 39%, ${sun} 39.1% 58%, transparent 58.1% 63%, ${sun} 63.1% 70%, transparent 70.1%)`;
  const pictures = b.place('media.gallery', {
    heading: '', lead: '', eyebrow: '',
    images: [
      { image: sampleImage('kitchen'), caption: '', action: 'image' },
      { image: sampleImage('bedroom'), caption: '', action: 'image' },
      { image: sampleImage('reading'), caption: '', action: 'image' }
    ]
  }, { overrides: { root: BARE } });
  return [
    b.el('evening', 'section', { name: 'Evening light', styles: {
      base: { color: tok('color.on-inverse'), paddingBlockStart: tok('space.section'), background: tok('color.inverse') },
      // One picture under another leaves no room for light between them: there it falls below them, on to the words.
      phone: { paddingBlockStart: tok('space.3xl') }
    } }, [
      b.el('evening-words', 'div', { name: 'Words', styles: { base: { ...ACROSS, paddingBlockEnd: tok('space.2xl') } } }, [
        b.text('evening-title', 'h2', 'Where the light gets to', { name: 'Headline', styles: { base: { textStyle: tok('text.display') } } })
      ]),
      b.el('evening-rooms', 'div', { name: 'Rooms', styles: { base: { minHeight: '26rem', paddingBlockEnd: tok('space.3xl'), background: light }, phone: { minHeight: '0px', paddingBlockEnd: '12rem', customCss: 'background-position: 0 100%; background-size: 100% 10rem; background-repeat: no-repeat' } } }, [pictures])
    ]),
    b.el('told', 'section', { name: 'What somebody said', styles: { base: { ...ground('color.accent', 'color.inverse'), paddingBlock: tok('space.2xl') } } }, [
      b.el('told-words', 'div', { name: 'Words', styles: { base: { ...ACROSS, layout: 'stack', gap: tok('space.md') } } }, [
        b.text('told-quote', 'blockquote', 'Add a short quote from someone who lives in the room, with their permission.', { name: 'Quote', styles: { base: { textStyle: tok('text.h1'), maxWidth: '22em', customCss: 'text-wrap: balance' } } }),
        b.text('told-who', 'p', 'Client’s name and room', { name: 'Who said it', styles: { base: { textStyle: tok('text.lead') } } })
      ])
    ])
  ];
}
