/** A model from above, made of the same card as the Business kit. Each piece can be moved in the editor. */
import type { ContentBuilder } from '@catalogue/content-dsl';
import { pageLink } from '@catalogue/content-dsl';
import { tok } from '@catalogue/dsl';
import type { StyleProps } from '@shared/types';

function plan(b: ContentBuilder) {
  const ink = tok('color.mat-strong');
  const card = tok('color.mat-soft');
  const paper = tok('color.surface');
  const thickness = 'min(0.875rem, 1.1vw)';
  const seam = '1px solid var(--so-color-mat-strong)';

  // Turned, the arc's empty foot leaves a faint dashed line; the last pixel and a half is cut off.
  const swing = 'clip-path: inset(0 0 1.5px)';

  // Measure from the top and the start edge, in hundredths of the plan. The whole plan turns over in RTL. What stands
  // against an outside wall runs 1 into it: turned, two edges that only meet let a hairline of card through.
  const piece = (id: string, name: string, x: number, y: number, w: number, h: number, style: StyleProps = {}) =>
    b.el(id, 'div', { name, styles: { base: {
      position: 'absolute', top: `${y}%`, marginInlineStart: `${x}%`, width: `${w}%`, height: `${h}%`,
      background: ink, ...style
    } } }, []);

  const curved = { radius: tok('radius.frame') };
  const cushion = { background: paper, border: seam, radius: '15%' };
  return b.el('floor', 'div', { name: 'Floor plan', styles: { base: {
    layout: 'block', position: 'relative', width: '95%', alignSelf: 'center', aspectRatio: '5/4',
    border: `${thickness} solid var(--so-color-mat-strong)`, background: card, shadow: tok('shadow.md'), rotate: -3
  } } }, [
    // Two rooms opening onto a common hall.
    piece('partition', 'Between the rooms', 42, -1, 2, 61),
    piece('bed-wall', 'Bedroom wall', -1, 57.5, 27, 2.5),
    piece('kitchen-wall', 'Kitchen wall', 59, 57.5, 42, 2.5),
    piece('door', 'Bedroom door', 40.5, 37.5, 2, 20),
    piece('swing', 'Swing of the door', 26, 37.5, 16, 20, {
      background: 'transparent', borderInlineStart: seam, borderBlockStart: seam, radiusStartStart: '100%', customCss: swing
    }),
    piece('breakfast', 'Kitchen counter', 43.5, -1, 57.5, 12),
    piece('basin', 'Sink', 65, 1, 11, 8, { background: paper, radius: '10%' }),
    piece('tap', 'Tap', 70, -1, 1, 5),
    ...Array.from({ length: 6 }, (_, i) =>
      piece(`seat-${i + 1}`, `Kitchen chair ${i + 1}`, 62 + i % 3 * 10, i < 3 ? 23 : 40, 7, 9, {
        ...cushion, ...(i === 4 ? { rotate: 12, top: '43%' } : {})
      })),
    piece('table', 'Kitchen table', 59, 29, 33, 15, { ...curved, shadow: tok('shadow.sm') }),
    piece('bed', 'Bed', 9, 0, 24, 38, cushion),
    piece('cover', 'Quilt', 9, 11, 24, 27, { radiusEndStart: '10%', radiusEndEnd: '10%' }),
    piece('pillow-start', 'Pillow', 11, 2, 9, 7, cushion),
    piece('pillow-end', 'Pillow', 22, 2, 9, 7, { ...cushion, rotate: 6 }),
    piece('bookcase', 'Bookcase', -1, 94, 13, 7),
    piece('armchair', 'Reading chair', 11, 76, 15, 18, { ...curved, rotate: 28 }),
    piece('seat-pad', 'Seat cushion', 13, 77, 12, 14, { ...cushion, rotate: 28 }),
    piece('lamp', 'Reading lamp', 25, 87, 7, 8.75, { ...cushion, radius: '50%' }),
    piece('bench', 'Bench by the front door', 78, 89, 23, 12),
    piece('doormat', 'Mat in the hall', 53, 87, 13, 11, { background: 'transparent', border: '1px dashed var(--so-color-mat-strong)' }),
    piece('threshold', 'Front step', 50, 99, 18, 0, { height: `calc(${thickness} + 1.2%)`, background: card }),
    piece('front-door', 'Front door', 50, 77.5, 1.5, 22.5),
    piece('front-swing', 'Opening into the hall', 50, 77.5, 18, 22.5, {
      background: 'transparent', borderInlineEnd: seam, borderBlockStart: seam, radiusStartEnd: '100%', customCss: swing
    }),
    ...[17, 68].map((y, i) =>
      piece(`window-${i + 1}`, i ? 'Reading window' : 'Bedroom window', 0, y, 0, 23, {
        marginInlineStart: `calc(0px - ${thickness})`, width: thickness, background: paper, borderInlineStart: seam, borderInlineEnd: seam
      }))
  ]);
}

export const floorPlan = (b: ContentBuilder) => [b.place('layout.split', {}, {
  slots: {
    primary: [
      b.text('house-type', 'p', 'Whole house design', { name: 'Service', styles: { base: { textStyle: tok('text.eyebrow'), color: tok('color.brand') } } }),
      b.text('house-title', 'h1', 'Start with the doors', { name: 'Title', styles: { base: { textStyle: tok('text.h1'), maxWidth: '10em' } } }),
      b.text('house-text', 'p', 'Stand in the hall with two bags of groceries. Where do you put them down to take off your shoes? That’s how we find a place for a bench.', {
        name: 'Introduction', styles: { base: { textStyle: tok('text.lead'), color: tok('color.muted'), maxWidth: '27em', paddingBlockStart: tok('space.md') } }
      }),
      b.link('house-quote', pageLink('contact'), 'Ask for a quote', 'primary', { name: 'Contact', styles: { base: { alignSelf: 'start', marginBlockStart: tok('space.lg') } } })
    ],
    secondary: [plan(b)]
  },
  overrides: {
    // An opening on the header's own ground starts by an opening's room (REVIEW D1).
    root: { base: { paddingBlockStart: tok('space.hero') } },
    container: { base: { 'var:primaryShare': 5, align: 'center' }, phone: { rowGap: tok('space.2xl') } },
    primary: { base: { gap: tok('space.xs') } }
  }
})];
