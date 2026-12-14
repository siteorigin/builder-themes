/**
 * The Journal kit: a site built around a blog. Home opens on the newest post, the journal itself is a collection
 * with four sample posts on Foundation's notebook page. Readers can try a note at home, send one in or mark up
 * a correction on a fresh sheet.
 */
import type { SiteKit } from '@catalogue/content';
import type { ContentBuilder } from '@catalogue/content-dsl';
import type { GraphNode } from '@shared/types';
import { crease, RULE, row, SHEET, SLIM } from '../collections/notebook';
import { OPEN_FACTS, OPEN_FORM } from '../layouts/parts';
import { contactLines } from './contact-lines';
import { tok } from '@catalogue/dsl';
import { collectionLink, kitPage, pageLink, sampleImage, sampleRef, siteKit } from '@catalogue/content-dsl';

const JOURNAL = '@collection:journal';

/** What the editors write themselves, in the notebook's blue. */
const BY_HAND = { textStyle: tok('text.h3'), color: tok('color.brand'), maxWidth: '30em', fontStyle: 'italic', fontWeight: '400', fontSize: '1.25rem', lineHeight: '1.6' };

/** A line of a note as it was printed, set large enough to mark up. */
const PRINTED = { textStyle: tok('text.h2'), maxWidth: '24em', layout: 'block', fontWeight: '400', fontSize: '1.75rem', lineHeight: '1.5' };

/** The three who keep the notebook: what each one asks, and the part of the drawing they are asking about. */
const WRITERS = [
  { name: 'Hannah Wells', asks: 'Where does the dog go when that drawer is open?', does: 'Kitchens, small rooms and the questions worth asking before anything is drawn.', part: '0% 50%' },
  { name: 'Sofia Alvarez', asks: 'What color is that wall after lunch?', does: 'Color, paint and cloth, each tested on a real wall first.', part: '50% 50%' },
  { name: 'Marcus Lee', asks: 'Did we measure with the stool pulled out?', does: 'Checks every measurement, price and date before a note goes out.', part: '100% 50%' }
];

/** What each thing on the table is doing there, down the margin beside the picture of them. */
const LEFT_OUT = ['The blue is the chair’s. There was not enough left for the cushion.', 'A chair we drew before we sat in one.', 'Three whites. By four o’clock two of them were gray.', 'The handle that hit the oven door.'];

/** The newest note across two pages, and the older ones under it. A note with no drawing shows its picture instead. */
function openNotebook(b: ContentBuilder): string[] {
  const nodes = b.nodes as Record<string, GraphNode>;
  const art = (id: string, styles: Parameters<ContentBuilder['image']>[2]) => [
    b.image(`${id}-drawing`, { $item: 'field.drawing' }, { ...styles, name: 'Drawing', when: { $item: 'field.drawing' } }),
    b.image(`${id}-picture`, { $item: 'featuredImage' }, { ...styles, name: 'Picture', when: { $item: 'featuredImage' }, unless: { $item: 'field.drawing' } })
  ];
  const newest = b.el('newest', 'article', { name: 'Newest note', link: { $item: 'entryLink' }, styles: {
    base: { layout: 'grid', gridTemplate: 'repeat(2, minmax(0, 1fr))', gap: '0px', background: tok('color.surface'), customCss: crease, color: tok('color.text'), textDecorationLine: 'none', textAlign: 'start', fontStyle: 'normal', lineHeight: '1.5', outlineOffset: '-6px' },
    'base:hover': { color: tok('color.brand') },
    // One column of both pages' parts, the title straight under the drawing and the second thoughts after it.
    phone: { layout: 'stack', gap: tok('space.sm'), customCss: 'background-size: 0px 100%', paddingInline: tok('space.md'), paddingBlockEnd: tok('space.lg') }
  } }, [
    b.el('newest-left', 'div', { name: 'Left page', styles: { base: { layout: 'stack', gap: '0px', paddingInlineStart: tok('space.xl'), paddingInlineEnd: tok('space.2xl'), paddingBlockStart: tok('space.lg'), paddingBlockEnd: tok('space.lg') }, phone: { customCss: 'display: contents' } } }, [
      ...art('newest', { styles: { base: { width: 'fill', aspectRatio: '3/2', objectFit: 'contain' }, phone: { marginBlockStart: tok('space.md'), order: -2 } } }),
      // A note with neither is a page nobody has drawn on yet: its ruled lines.
      b.el('newest-undrawn', 'div', { name: 'Not drawn yet', unless: { $item: 'field.drawing' }, styles: { base: { layout: 'stack', flexGrow: 1 }, phone: { hidden: true } } }, [
        b.el('newest-lines', 'div', { name: 'Ruled lines', unless: { $item: 'featuredImage' }, styles: { base: { minHeight: '20rem', background: 'repeating-linear-gradient(transparent 0 calc(2.5rem - 1px), color-mix(in srgb, var(--so-color-brand) 30%, transparent) calc(2.5rem - 1px) 2.5rem)', flexGrow: 1 } } }, [])
      ]),
      b.text('newest-crossed', 'p', { $item: 'field.crossedOut' }, { name: 'First thought', when: { $item: 'field.crossedOut' }, styles: { base: { textStyle: tok('text.h1'), color: tok('color.muted'), paddingBlockStart: tok('space.sm'), fontStyle: 'italic', fontWeight: '400', textDecorationLine: 'line-through', textDecorationThickness: '0.07em', textDecorationColor: tok('color.brand'), customCss: 'text-wrap: balance' }, phone: { fontSize: '1.5rem' } } }),
      b.text('newest-changed', 'p', { $item: 'field.changed' }, { name: 'Changed since', when: { $item: 'field.changed' }, styles: { base: { ...BY_HAND, paddingBlockStart: tok('space.xs'), fontSize: '1.5rem', lineHeight: '1.35', customCss: 'text-wrap: balance' }, phone: { fontStyle: 'italic', fontWeight: '400', fontSize: '1.1875rem', lineHeight: '1.4' } } })
    ]),
    b.el('newest-right', 'div', { name: 'Right page', styles: { base: { layout: 'stack', justify: 'center', gap: tok('space.lg'), paddingInline: tok('space.2xl'), paddingBlock: tok('space.xl') }, tablet: { paddingInline: tok('space.lg') }, phone: { customCss: 'display: contents' } } }, [
      b.text('newest-title', 'h2', { $item: 'title' }, { name: 'Title', styles: { base: { textStyle: tok('text.display') }, tablet: { textStyle: tok('text.h1') }, phone: { textStyle: tok('text.h1'), paddingBlockStart: tok('space.sm'), order: -1 } } }),
      b.text('newest-excerpt', 'p', { $item: 'excerpt' }, { name: 'Excerpt', when: { $item: 'excerpt' }, styles: { base: { textStyle: tok('text.lead'), maxWidth: '28em' }, phone: { order: -1 } } }),
      b.el('newest-who', 'p', { name: 'Date and writer', collapseEmpty: true, styles: { base: { ...BY_HAND, layout: 'row', wrap: true, columnGap: tok('space.sm') } } }, [
        b.text('newest-date', 'span', { $item: 'publishedAt' }, { name: 'Date', datetime: { $item: 'publishedAt' }, when: { $item: 'publishedAt' } }),
        b.text('newest-writer', 'span', { $item: 'author' }, { name: 'Writer', when: { $item: 'author' } })
      ])
    ])
  ]);
  nodes.lead = { id: 'lead', kind: 'repeat', name: 'The newest note', list: { $query: { collectionId: JOURNAL, limit: 1 }, empty: 'The first page is still blank.' }, children: [newest] } as GraphNode;
  const older = b.el('older', 'article', { name: 'Earlier note', link: { $item: 'entryLink' }, styles: {
    base: { layout: 'row', columnGap: tok('space.md'), align: 'center', minWidth: '0px', paddingInlineStart: tok('space.xl'), paddingInlineEnd: tok('space.sm'), paddingBlock: tok('space.lg'), borderBlockStart: '2px solid color-mix(in srgb, var(--so-color-brand) 38%, transparent)', color: tok('color.text'), textDecorationLine: 'none', outlineOffset: '-6px', customCss: 'flex: 1 1 13rem' },
    'base:hover': { color: tok('color.brand'), textDecorationLine: 'underline' },
    tablet: { layout: 'stack', gap: tok('space.sm'), align: 'stretch', paddingInlineStart: tok('space.md'), paddingInlineEnd: tok('space.md'), outlineOffset: '-6px', customCss: 'flex: 1 1 9rem' },
    phone: { layout: 'row', align: 'center', columnGap: tok('space.md'), paddingInlineStart: tok('space.md'), paddingInlineEnd: tok('space.md'), paddingBlock: tok('space.sm'), customCss: 'flex: none' }
  } }, [
    ...art('older', { styles: { base: { aspectRatio: '1/1', objectFit: 'cover', minWidth: '0px', customCss: 'flex: 0 0 38%' }, tablet: { width: 'fill', customCss: 'flex: none' }, phone: { width: 'auto', minWidth: '0px', customCss: 'flex: 0 0 24%' } } }),
    b.text('older-title', 'h3', { $item: 'title' }, { name: 'Title', styles: { base: { textStyle: tok('text.h3'), minWidth: '0px' } } })
  ]);
  nodes.earlier = { id: 'earlier', kind: 'repeat', name: 'Earlier notes', list: { $query: { collectionId: JOURNAL, offset: 1, limit: 3 } }, children: [older] } as GraphNode;
  return [
    b.el('notebook', 'section', { name: 'Notebook', styles: { base: { paddingInline: tok('container.gutter'), paddingBlockStart: tok('space.lg'), paddingBlockEnd: tok('space.xl') }, phone: { paddingInline: tok('space.sm'), paddingBlockStart: tok('space.md') } } }, [
      b.el('notebook-sheet', 'div', { name: 'Open notebook', styles: { base: { ...SHEET, layout: 'stack', gap: '0px', overflow: 'hidden' } } }, [
        b.text('notebook-title', 'h1', 'Notes on making a home work', { name: 'Heading', styles: { base: { textStyle: tok('text.h3'), color: tok('color.brand'), paddingInline: tok('space.xl'), paddingBlock: tok('space.md'), borderBlockEnd: '2px solid color-mix(in srgb, var(--so-color-brand) 38%, transparent)', fontStyle: 'italic', fontWeight: '400', fontSize: '1.5rem' }, phone: { paddingInline: tok('space.md'), paddingBlock: tok('space.sm'), fontStyle: 'italic', fontWeight: '400', fontSize: '1.1875rem' } } }),
        // Set for the message a journal with no notes shows; a note sets its own type over it.
        b.el('first-page', 'div', { name: 'First page', styles: { base: { ...BY_HAND, maxWidth: '100%', width: 'fill', textAlign: 'center', fontSize: '1.5rem', lineHeight: '1.5', minHeight: '8rem', customCss: 'align-content: center' }, phone: { fontSize: '1.1875rem' } } }, ['lead']),
        b.el('before', 'div', { name: 'Earlier notes', styles: { base: { layout: 'row', wrap: true, gap: '0px', align: 'stretch' }, phone: { layout: 'stack', gap: '0px' } } }, ['earlier'])
      ]),
      b.link('all-notes', collectionLink('journal'), 'All notes', 'text', { icon: 'arrow-right', iconPosition: 'end', styles: { base: { minHeight: '44px', marginBlockStart: tok('space.md'), marginInlineStart: 'max(0px, calc((100% - var(--so-container-content)) / 2))' } } })
    ])
  ];
}

/** From the sheet's edge to where the writing starts: the margin's quarter of the sheet and the room after its line. The
 * second is the same length measured from the form, which is that much narrower than the sheet. */
const MARGIN = 'calc(25% + 2px + var(--so-space-xl))';
const BACK_TO_THE_EDGE = 'calc(-1 * ((100% + 2px + var(--so-space-xl) + var(--so-space-2xl)) / 3 + 2px + var(--so-space-xl)))';

/** The form with no boxes: each question is written in the margin and answered beside it on the paper's own lines. On a
 * narrow sheet the question comes first and its lines under it. */
const WRITTEN_ON = {
  root: OPEN_FORM.root,
  inner: OPEN_FORM.inner,
  body: {
    base: { width: 'fill', maxWidth: '100%', paddingInlineStart: MARGIN, paddingInlineEnd: tok('space.2xl') },
    tablet: { paddingInline: '0px' },
    phone: { paddingInline: '0px' }
  },
  fieldRow: {
    base: {
      columnSpan: 'full', columnGap: tok('space.xl'), marginBlockEnd: tok('space.lg'), marginInlineStart: BACK_TO_THE_EDGE,
      customCss: 'grid-template-columns: calc((100% + var(--so-space-2xl)) / 4 + 2px) minmax(0, 1fr)'
    },
    tablet: { marginInlineStart: '0px', gridTemplate: 'minmax(0, 1fr)' },
    phone: { marginInlineStart: '0px', gridTemplate: 'minmax(0, 1fr)' }
  },
  label: {
    base: { textStyle: tok('text.h3'), color: tok('color.brand'), alignSelf: 'start', paddingBlockStart: '0.375rem', paddingInline: tok('space.lg'), fontStyle: 'italic', fontWeight: '400', fontSize: '1.3125rem', lineHeight: '1.35', customCss: 'text-wrap: balance' },
    tablet: { paddingBlockStart: '0px', paddingInline: '0px', fontSize: '1.1875rem', lineHeight: '1.5' },
    phone: { paddingBlockStart: '0px', paddingInline: '0px', fontSize: '1.1875rem', lineHeight: '1.5' }
  },
  field: {
    base: {
      textStyle: tok('text.lead'),
      background: 'transparent',
      radius: '0px',
      paddingInlineStart: '0px',
      paddingBlock: '0px',
      // Each line is a full touch target. The rule follows the line height when the reader enlarges the type.
      border: '0px solid transparent',
      lineHeight: 'max(44px, 2.25em)',
      minHeight: 'max(44px, 2.25em)',
      customCss: 'background-image: linear-gradient(to top, color-mix(in srgb, var(--so-color-text) 55%, transparent) 1px, transparent 1px); background-size: 100% 1lh'
    }
  }
};

/** The part of a sheet a form is written on: the margin's line runs down it, behind the questions and their answers. */
const answered = (b: ContentBuilder, id: string, name: string, children: string[]) => b.el(id, 'div', { name, styles: {
  base: { layout: 'stack', position: 'relative', gap: tok('space.lg'), paddingBlockStart: tok('space.lg'), paddingBlockEnd: tok('space.2xl') },
  tablet: { ...SLIM, marginInlineStart: tok('space.md'), paddingInlineEnd: tok('space.lg') },
  phone: { ...SLIM, marginInlineStart: tok('space.sm'), paddingInlineEnd: tok('space.md') }
} }, [
  // The same logical border as the rest of the sheet, so the rule follows the margin when the reader writes from the right.
  b.el(`${id}-line`, 'div', { name: 'Margin line', styles: {
    base: { position: 'absolute', pointerEvents: 'none', top: '0px', bottom: '0px', width: 'calc(25% + 2px)', borderInlineEnd: RULE },
    tablet: { hidden: true }, phone: { hidden: true }
  } }, []),
  ...children
]);

const sheet = (b: ContentBuilder, id: string, name: string, rows: string[]) =>
  b.el(id, 'section', { name, styles: {
    base: { paddingInline: tok('container.gutter'), paddingBlockStart: tok('space.xl'), paddingBlockEnd: tok('space.3xl') },
    phone: { paddingInline: tok('space.sm'), paddingBlockStart: tok('space.sm'), paddingBlockEnd: tok('space.2xl') }
  } }, [
    b.el('sheet', 'div', { name: 'Sheet', styles: { base: SHEET } }, rows)
  ]);

/** A reader can follow one of the printed notes, then write a note of their own. */
function atHome(b: ContentBuilder) {
  return [
    b.place('media.compare', {
      eyebrow: 'At home with Sofia',
      heading: 'The same white twice',
      headingLevel: 'h1',
      lead: 'In the photograph, the first patch on each wall came from the same tin. Would you have guessed?',
      firstImage: sampleImage('drawn-white'),
      firstLabel: 'In the notebook',
      firstCaption: 'Light from the window hits one square head on and skims the other.',
      secondImage: sampleImage('test-patches'),
      secondLabel: 'In the room',
      secondCaption: 'We tried two whites side by side. The order is the same on each wall.',
      shape: 'landscape',
      startPosition: 52,
      sliderLabel: 'Show more of the drawing'
    }, { variant: { layout: 'split' }, overrides: {
      root: { base: { paddingBlock: tok('space.2xl'), paddingBlockEnd: tok('space.lg') } },
      heading: { base: { textStyle: tok('text.display') } },
      frame: { base: { radius: '0px', shadow: tok('shadow.frame') } },
      firstLabel: { base: BY_HAND },
      secondLabel: { base: BY_HAND }
    } }),
    sheet(b, 'experiment', 'Color exercise', [
      row(b, 'method', 'Method', [
        b.text('method-aside', 'p', 'Allow a week. It might rain for the first three days.', { name: 'Timing', styles: { base: BY_HAND } })
      ], [
        b.place('block.checklist', {
          heading: 'Try it in your room',
          headingLevel: 'h2',
          lead: 'You’ll need two sample pots, a brush and four large pieces of white card. Print this list to keep it by the window.',
          items: [
            { task: 'Make two copies of each color', note: 'Paint right to the edges. Write the name in pencil on the back before you put the pots away.' },
            { task: 'Set one pair on each wall', note: 'Stand two cards opposite the window and two beside it. Put the colors in the same order.' },
            { task: 'Look up from your usual chair', note: 'Check in the morning and again under the reading lamp. Write down what you see before you turn the cards over.' },
            { task: 'Pick a white to live with', note: 'Which one did you stop noticing? Try it beside the curtains and against the floor.' }
          ],
          showProgress: false
        }, { overrides: OPEN_FACTS })
      ], { start: 'space.2xl', end: 'space.lg' }),
      row(b, 'result', 'A note from the reader', [
        b.text('result-aside', 'p', 'Over to you.', { name: 'Invitation', styles: { base: BY_HAND } })
      ], [
        b.text('result-question', 'h2', 'Did the same white win twice?', { name: 'Question', styles: { base: { textStyle: tok('text.h2') } } }),
        b.link('send-result', pageLink('write-for-us'), 'Tell us what changed', 'text', { icon: 'arrow-right', iconPosition: 'end' })
      ], { start: 'space.lg', end: 'space.2xl' })
    ])
  ];
}

function writeForUs(b: ContentBuilder) {
  return [sheet(b, 'reader', 'Reader contributions', [
    row(b, 'invitation', 'Invitation', [
      b.text('editors', 'p', 'A letter from the editors', { name: 'From', styles: { base: BY_HAND } })
    ], [
      b.text('invite-title', 'h1', 'A page for your room', { name: 'Title', styles: { base: { textStyle: tok('text.display'), maxWidth: '11em' } } }),
      b.text('invite-lead', 'p', 'What did you change your mind about once you lived there? Tell us about one thing you tried, how long you gave it and what you did next.', {
        name: 'Brief', styles: { base: { textStyle: tok('text.lead'), maxWidth: '34em' } }
      })
    ], { start: 'space.2xl', end: 'space.md' }),
    row(b, 'model', 'Example', [
      b.text('model-aside', 'p', 'A first line is enough.', { name: 'Length', styles: { base: BY_HAND } })
    ], [
      b.el('model-line', 'p', { name: 'First line', styles: { base: PRINTED, phone: { fontSize: '1.375rem' } } }, [
        b.text('model-first', 'span', 'We moved the table ', { name: 'Beginning' }),
        b.text('model-out', 'span', 'for the light', { name: 'First thought', styles: { base: { color: tok('color.muted'), textDecorationLine: 'line-through', textDecorationColor: tok('color.brand') } } }),
        b.text('model-ink', 'span', ' so we could see the front gate.', { name: 'Second thought', styles: { base: { color: tok('color.brand'), fontStyle: 'italic' } } })
      ]),
      b.text('reply', 'p', 'Send your own words and leave out addresses and other people’s names. If we’d like to run the piece, we’ll write back to agree the wording, credit and terms before it goes to print.', {
        name: 'What happens next', styles: { base: { textStyle: tok('text.body'), maxWidth: '48em' } }
      })
    ], { start: 'space.md', end: 'space.sm' }),
    answered(b, 'contribute', 'A note for the editors', [
      b.place('block.signup', {
        eyebrow: '', heading: '', lead: '',
        fields: [
          { label: 'Your name', name: 'name', type: 'text', required: true, placeholder: '' },
          { label: 'Where can we write back?', name: 'email', type: 'email', required: true, placeholder: '' },
          { label: 'Your first lines', name: 'message', type: 'textarea', required: true, placeholder: '' }
        ],
        messageRows: 4,
        pairFields: false,
        formName: 'reader-notes',
        submitLabel: 'Send to the editors',
        privacyNotice: ['We use your email to reply about this piece. We won’t publish your details or add you to the newsletter.'],
        successMessage: 'Thank you. We’ll read your lines and reply by email.',
        endpoint: '',
        accessKey: ''
      }, { overrides: WRITTEN_ON })
    ])
  ])];
}

/** One sheet of paper on another. */
const ON_PAPER = 'box-shadow: 0 0 0 1px color-mix(in srgb, var(--so-color-text) 14%, transparent), -0.25rem 0 0.75rem color-mix(in srgb, var(--so-color-text) 10%, transparent)';

/**
 * The drawer the notes used to stay in, pulled open: the first thought of each stands up out of it, struck out, and is the
 * way to the note that says what was done instead. A note with no first thought shows its title.
 *
 * A later slip lies over the one before it, and focus cannot raise a slip, so the focus ring is drawn inside the paper,
 * further in than the overlap reaches. Overlap and inset are in px, as the padding around the words is, so enlarged
 * text moves neither.
 */
function drawer(b: ContentBuilder): string {
  const slip = b.el('slip', 'article', {
    name: 'Slip of paper',
    link: { $item: 'entryLink' },
    styles: {
      base: { layout: 'stack', gap: tok('space.sm'), minWidth: '0px', minHeight: '18rem', textStyle: tok('text.body'), paddingInlineStart: tok('space.lg'), paddingInlineEnd: tok('space.xl'), paddingBlockStart: tok('space.lg'), paddingBlockEnd: tok('space.2xl'), background: tok('color.surface'), color: tok('color.text'), radius: tok('radius.picture'), textDecorationLine: 'none', marginInlineEnd: '-8px', rotate: -2.5, customCss: `flex: 1 1 0; ${ON_PAPER}`, translateY: '1.5rem' },
      'base:hover': { translateY: '0.25rem', background: 'color-mix(in srgb, var(--so-color-brand) 7%, var(--so-color-surface))' },
      'base:focus': { translateY: '0.25rem', outlineOffset: '-12px' },
      tablet: { minHeight: '14rem', paddingInlineStart: tok('space.md'), paddingInlineEnd: tok('space.md'), paddingBlockStart: tok('space.md') },
      phone: { minHeight: '0px', paddingInlineStart: tok('space.md'), paddingInlineEnd: tok('space.md'), paddingBlockStart: tok('space.md'), paddingBlockEnd: '2.25rem', marginInlineEnd: '0px', marginBlockEnd: '-8px', rotate: -1.5, customCss: 'flex: none', translateY: '0.75rem' }
    }
  }, [
    b.text('slip-crossed', 'p', { $item: 'field.crossedOut' }, { name: 'First thought', when: { $item: 'field.crossedOut' }, styles: { base: { ...BY_HAND, fontSize: 'clamp(1.375rem, 2.7vw, 2.25rem)', lineHeight: '1.2', textDecorationThickness: '2px', textDecorationLine: 'line-through', customCss: 'text-wrap: balance' }, phone: { fontSize: '1.5rem', lineHeight: '1.3' } } }),
    b.text('slip-title', 'p', { $item: 'title' }, { name: 'Title', styles: { base: { textStyle: tok('text.small'), color: tok('color.muted'), fontStyle: 'normal', customCss: 'text-wrap: balance' } } })
  ]);
  (b.nodes as Record<string, GraphNode>).slips = { id: 'slips', kind: 'repeat', name: 'First thoughts', list: { $query: { collectionId: '@collection:journal', limit: 4 }, empty: 'Nothing in the drawer yet.' }, children: [slip] } as GraphNode;
  return b.el('drawer', 'section', { name: 'The drawer', styles: { base: { paddingInline: tok('container.gutter'), paddingBlockEnd: tok('space.section'), overflow: 'hidden' }, phone: { paddingBlockEnd: tok('space.3xl') } } }, [
    b.el('drawer-inner', 'div', { name: 'Content', styles: { base: { layout: 'stack', gap: '0px', width: 'fill', maxWidth: tok('container.content'), marginInline: 'auto' } } }, [
      b.text('drawer-title', 'h2', 'All our first thoughts went in a drawer', { name: 'Heading', styles: { base: { textStyle: tok('text.h1'), maxWidth: '14em', paddingBlockEnd: tok('space.xl') } } }),
      b.el('slips-row', 'div', { name: 'In the drawer', styles: { base: { layout: 'row', gap: '0px', align: 'stretch', paddingInlineStart: tok('space.xl'), paddingInlineEnd: 'calc(var(--so-space-xl) + 8px)', marginBlockEnd: '-1.5rem', textStyle: tok('text.h3'), color: tok('color.brand'), fontStyle: 'italic', fontWeight: '400', lineHeight: '6rem' }, tablet: { paddingInlineStart: tok('space.md'), paddingInlineEnd: 'calc(var(--so-space-md) + 8px)' }, phone: { layout: 'stack', gap: '0px', align: 'stretch', paddingInlineStart: tok('space.md'), paddingInlineEnd: tok('space.md'), marginBlockEnd: '0px' } } }, ['slips']),
      // Its front, in front of the papers, with the pull it opens by.
      b.el('drawer-front', 'div', { name: 'Drawer front', styles: { base: { layout: 'stack', gap: tok('space.xl'), align: 'center', background: tok('color.inverse'), color: tok('color.on-inverse'), paddingInline: tok('space.2xl'), paddingBlockStart: tok('space.xl'), paddingBlockEnd: tok('space.3xl'), radiusEndStart: '0.75rem', radiusEndEnd: '0.75rem', position: 'relative', customCss: 'box-shadow: inset 0 0.5rem 0 color-mix(in srgb, var(--so-color-on-inverse) 22%, var(--so-color-inverse))' }, phone: { paddingInline: tok('space.md'), paddingBlockStart: tok('space.lg'), paddingBlockEnd: tok('space.2xl'), gap: tok('space.lg') } } }, [
        b.el('pull', 'div', { name: 'Pull', styles: { base: { width: '11rem', height: '1.25rem', radius: tok('radius.pill'), background: tok('color.accent') }, phone: { width: '7rem', height: '1rem' } } }, []),
        b.text('drawer-text', 'p', 'Now they stay in the note, struck out, with what we did instead. One decision in one room. If we change our minds again, we keep the date.', { name: 'Text', styles: { base: { textStyle: tok('text.h2'), color: tok('color.on-inverse'), maxWidth: '27em', fontWeight: '400', lineHeight: '1.35', textAlign: 'center', customCss: 'text-wrap: balance' }, phone: { fontWeight: '400', fontSize: '1.375rem', lineHeight: '1.4', textAlign: 'start' } } })
      ])
    ])
  ]);
}

export const JOURNAL_KIT: SiteKit = siteKit(
  {
    id: 'journal',
    name: 'Journal',
    description:
      'An illustrated journal for a writer, studio or small publication. Four notes open on the pages of a notebook, with an exercise to try at home, a newsletter and space for readers to send stories and corrections.',
    siteTypes: ['publication', 'personal'],
    tags: ['blog', 'journal', 'newsletter', 'articles', 'writer', 'personal blog', 'magazine', 'editorial', 'news', 'submissions'],
    sampleSiteName: 'The Quiet Room',
    siteDescription: '{siteName}: notes on making calm, practical homes, from the people who design them.',
    // A pale blue page with the lead story on white: a publication, not a studio.
    variation: 'harbour',
    pages: [
      kitPage({ key: 'home', title: 'Home', route: '/' }, (b) => [
        // The notebook itself, open at the newest note: what was drawn and crossed out on one page, what came of it on the
        // other, and the notes before it along the foot, each known by its drawing.
        ...openNotebook(b),
        // The next page of the notebook: what was on the table, each thing named in the margin beside the picture of it, then
        // who writes, and the last line left for the reader's address.
        b.el('table', 'section', { name: 'On the table', styles: { base: { paddingInline: tok('container.gutter'), paddingBlockStart: tok('space.lg'), paddingBlockEnd: tok('space.3xl') }, phone: { paddingInline: tok('space.sm'), paddingBlockStart: '0px', paddingBlockEnd: tok('space.2xl') } } }, [
          b.el('table-sheet', 'div', { name: 'Sheet', styles: { base: SHEET } }, [
            row(b, 'table-opening', 'Opening', [], [
              b.text('table-heading', 'h2', 'Written at the table, not from the showroom', { name: 'Heading', styles: { base: { textStyle: tok('text.h1'), maxWidth: '14em' } } })
            ], { start: 'space.2xl', end: 'space.lg' }),
            row(b, 'lying-there', 'What was lying there', [
              b.el('left-out', 'div', { name: 'Notes', styles: { base: { layout: 'stack', gap: tok('space.md'), justify: 'space-between', paddingInlineEnd: tok('space.md'), paddingBlock: tok('space.sm'), flexGrow: 1 }, tablet: { paddingBlock: '0px' }, phone: { paddingBlock: '0px' } } }, LEFT_OUT.map((words, n) =>
                b.text(`left-out-${n + 1}`, 'p', words, { name: 'Note', styles: { base: { ...BY_HAND, fontSize: '1.3125rem', lineHeight: '1.35', customCss: 'text-wrap: balance' } } })
              ))
            ], [
              b.image('table-picture', sampleImage('on-the-table'), { name: 'Picture', styles: { base: { aspectRatio: '16/9', objectFit: 'cover', objectPosition: '50% 60%', radius: tok('radius.picture'), width: 'calc(100% + 4.5rem)', maxWidth: 'calc(100% + 4.5rem)', marginInlineStart: '-3.25rem', rotate: -0.9 }, tablet: { width: 'calc(100% + 2rem)', marginInlineStart: '-1.5rem' }, phone: { aspectRatio: '5/4', width: 'calc(100% + 1.25rem)', marginInlineStart: '-1.25rem' } } })
            ], { start: 'space.md', end: 'space.lg' }, true),
            row(b, 'who-writes', 'Who writes', [], [
              b.text('table-text', 'p', 'What was lying there when the last four notes were written. The people who design the rooms write them: what worked, what we changed and what we would do differently next time.', { name: 'Text', styles: { base: { textStyle: tok('text.lead'), maxWidth: '34em' } } }),
              b.link('table-about', pageLink('about'), 'About us', 'text', { icon: 'arrow-right', iconPosition: 'end', styles: { base: { minHeight: '44px' } } })
            ], { start: 'space.md', end: 'space.xl' }),
            row(b, 'next-note', 'The next note', [], [
              b.text('next-title', 'h2', 'A new note, now and then', { name: 'Heading', styles: { base: { textStyle: tok('text.h2') } } }),
              b.text('next-text', 'p', 'We write when a project teaches us something worth trying at home.', { name: 'Text', styles: { base: { textStyle: tok('text.lead'), maxWidth: '34em' } } })
            ], { start: 'space.lg', end: 'space.sm' }),
            // Not connected to any form service until the author connects it.
            answered(b, 'your-address', 'Your address', [
              b.place('block.signup', {
                eyebrow: '',
                heading: '',
                lead: '',
                fields: [{ label: 'Where shall we send it?', name: 'email', type: 'email', required: true, placeholder: '' }],
                submitLabel: 'Send me the next one',
                privacyNotice: ['We use your email only for these notes. You can unsubscribe at any time.'],
                successMessage: 'Thank you. The next note will come to your inbox.',
                endpoint: '',
                accessKey: ''
              }, { overrides: WRITTEN_ON })
            ])
          ])
        ])
      ]),
      kitPage({
        key: 'at-home', title: 'At home', route: '/at-home/',
        description: 'A week with two whites and two walls. Follow a paint test from {siteName} and print the checklist for your own room.'
      }, atHome),
      // A publication's About: what it is for and who writes it, with no pictures of rooms to sell.
      kitPage({ key: 'about', title: 'About', route: '/about/', description: 'Who writes {siteName}.' }, (b) => [
        b.el('about', 'section', { name: 'About', styles: { base: { paddingInline: tok('container.gutter'), paddingBlock: tok('space.3xl') }, phone: { paddingBlock: tok('space.xl') } } }, [
          b.el('about-inner', 'div', { name: 'Content', styles: { base: { layout: 'stack', gap: tok('space.2xl'), width: 'fill', maxWidth: tok('container.content'), marginInline: 'auto' } } }, [
            b.text('letter-title', 'h1', 'A notebook kept in public', { name: 'Title', styles: { base: { textStyle: tok('text.display') } } }),
            // One wall, and what each of the three asks about it.
            b.el('wall', 'div', { name: 'One kitchen, three people', styles: { base: { ...SHEET, overflow: 'hidden' } } }, [
              b.image('wall-drawing', sampleImage('drawn-wall'), { name: 'Drawing', styles: { base: { width: 'fill', aspectRatio: '12/5', objectFit: 'cover' }, phone: { hidden: true } } }),
              b.el('asked', 'div', { name: 'What each one asks', styles: { base: { layout: 'grid', gridTemplate: 'repeat(3, minmax(0, 1fr))', gap: '0px' }, phone: { layout: 'stack', gap: '0px' } } }, WRITERS.map((w, n) =>
                b.el(`asks-${n + 1}`, 'div', { name: w.name, styles: { base: { layout: 'stack', gap: tok('space.2xs'), minWidth: '0px', paddingInline: tok('space.xl'), paddingBlockEnd: tok('space.2xl') }, phone: { paddingInline: tok('space.md'), paddingBlockEnd: tok('space.xl') } } }, [
                  b.image(`part-${n + 1}`, sampleImage('drawn-wall'), { name: 'Their part of the drawing', styles: { base: { hidden: true }, phone: { hidden: false, width: 'fill', aspectRatio: '1/1', objectFit: 'cover', objectPosition: w.part } } }),
                  b.el(`lead-${n + 1}`, 'div', { name: 'Line to the drawing', styles: { base: { alignSelf: 'center', width: '2px', height: '5rem', marginBlockStart: '-1.75rem', background: tok('color.brand') }, phone: { height: '3.5rem', marginBlockStart: '-1.25rem' } } }, []),
                  b.text(`question-${n + 1}`, 'p', w.asks, { name: 'Question', styles: { base: { ...BY_HAND, fontSize: '1.5rem', lineHeight: '1.35', textAlign: 'center', customCss: 'text-wrap: balance' } } }),
                  b.text(`writer-${n + 1}`, 'h2', w.name, { name: 'Name', styles: { base: { textStyle: tok('text.h4'), paddingBlockStart: tok('space.sm'), textAlign: 'center' } } }),
                  b.text(`does-${n + 1}`, 'p', w.does, { name: 'What they write about', styles: { base: { textStyle: tok('text.body'), color: tok('color.muted'), textAlign: 'center', customCss: 'text-wrap: balance' } } })
                ])
              ))
            ]),
            b.link('at-home', pageLink('at-home'), 'Try Sofia’s paint test at home', 'text', { icon: 'arrow-right', iconPosition: 'end', styles: { base: { alignSelf: 'center' } } })
          ])
        ]),
        drawer(b)
      ]),
      kitPage({
        key: 'write-for-us', title: 'Write for us', route: '/write-for-us/',
        description: 'Send a first line to the editors of {siteName}. What to include in a note and how we work with writers.'
      }, writeForUs),
      kitPage({ key: 'contact', title: 'Contact', route: '/contact/', description: 'Write to {siteName}.' }, (b) => [
        // A note already corrected, as a reader's correction is made: the words struck out, the right ones in the margin.
        sheet(b, 'marked-up', 'Corrections', [
          row(b, 'opening', 'Opening', [], [
            b.text('title', 'h1', 'Did we get something wrong?', { name: 'Title', styles: { base: { textStyle: tok('text.display'), maxWidth: '13em' } } })
          ], { start: 'space.2xl', end: 'space.lg' }),
          row(b, 'example', 'A corrected note', [
            b.el('margin-note', 'div', { name: 'Correction', styles: { base: { layout: 'stack', gap: tok('space.2xs'), rotate: -1.5 } } }, [
              b.text('right-words', 'p', 'A week. It rained for all three.', { name: 'The right words', styles: { base: { ...BY_HAND, fontSize: '1.625rem', lineHeight: '1.35', customCss: 'text-wrap: balance' } } }),
              b.text('corrected-on', 'p', 'October 9, Marcus', { name: 'Date and who', styles: { base: BY_HAND } })
            ])
          ], [
            b.el('printed', 'p', { name: 'The printed line', styles: { base: PRINTED, phone: { fontSize: '1.375rem', lineHeight: '1.5' } } }, [
              b.text('before', 'span', 'Live with the squares for', { name: 'Before' }),
              b.text('struck', 'span', 'three days,', { name: 'Struck out', styles: { base: { color: tok('color.muted'), textDecorationLine: 'line-through', textDecorationColor: tok('color.brand'), textDecorationThickness: '2px' } } }),
              b.text('after', 'span', 'checking at the hours you use the room most, and only then decide.', { name: 'After' })
            ]),
            b.link('printed-in', collectionLink('journal'), 'Find “Choosing a white that stays white” in the journal', 'link', { name: 'Where it was printed', styles: { base: { textStyle: tok('text.small'), align: 'center', minHeight: '44px', alignSelf: 'start', customCss: 'display: inline-flex' } } })
          ], { start: 'space.md', end: 'space.lg' }, true),
          answered(b, 'yours', 'Your correction', [
            b.place('block.signup', {
              eyebrow: '',
              heading: '',
              lead: '',
              fields: [
                { label: 'Which note is it?', name: 'note', type: 'text', required: true, placeholder: 'Title or link' },
                { label: 'What does it say?', name: 'says', type: 'text', required: false, placeholder: '' },
                { label: 'What should it say?', name: 'message', type: 'textarea', required: true, placeholder: '' },
                { label: 'Where can we write back?', name: 'email', type: 'email', required: true, placeholder: '' }
              ],
              formName: 'corrections',
              submitLabel: 'Send the correction',
              privacyNotice: ['We use your email to follow up on the correction. It stays off the page and off our mailing list.'],
              successMessage: 'Thank you for reading so closely. We’ll check the note and write back.',
              endpoint: '',
              accessKey: ''
            }, { overrides: WRITTEN_ON }),
            b.el('anything-else', 'div', { name: 'Anything else', styles: { base: { layout: 'row', wrap: true, align: 'center', columnGap: tok('space.xs'), paddingInlineStart: MARGIN }, tablet: { paddingInlineStart: '0px' }, phone: { paddingInlineStart: '0px' } } }, [
              b.link('send-story', pageLink('write-for-us'), 'Suggest a story', 'link', { styles: { base: { minHeight: '44px', align: 'center', customCss: 'display: inline-flex' } } }),
              b.text('anything-text', 'p', 'or write to', { name: 'Anything else' }),
              // The site's own email, from Site details, once its owner has filled it in. Corrections keep their own address.
              contactLines(b, ['email'], { layout: 'inline', name: 'Address' })
            ])
          ])
        ])
      ])
    ],
    collections: [
      {
        key: 'journal',
        settings: {
          name: 'Journal',
          singularName: 'Post',
          route: '/journal/',
          kind: 'editorial',
          // The groupings the ready-made Posts blog starts with, with the terms the sample posts are filed under.
          taxonomies: {
            categories: {
              label: 'Categories',
              terms: { planning: { label: 'Planning' }, color: { label: 'Color' }, 'small-spaces': { label: 'Small spaces' } }
            },
            tags: {
              label: 'Tags',
              terms: { kitchens: { label: 'Kitchens' }, lighting: { label: 'Lighting' }, paint: { label: 'Paint' }, reading: { label: 'Reading' } }
            }
          },
          // What the notebook keeps in its margin beside a note.
          fields: {
            drawing: { type: 'image', label: 'Drawing', default: { assetId: null, alt: '' }, description: 'A sketch made while deciding. It stands in the margin of the note and opens it in the index.' },
            crossedOut: { type: 'string', label: 'First thought', default: '', description: 'What you were going to do, before you changed your mind. It is shown crossed out.' },
            changed: { type: 'string', label: 'Changed since', default: '', multiline: true, description: 'What you did instead, or would say differently now, with the date. Left empty, the margin says nothing.' }
          }
        },
        entryLayout: 'notebook',
        archiveLayout: 'spread',
        inMenu: true,
        entries: [
          {
            title: 'Start with the chair, not the sofa',
            terms: { categories: ['planning'], tags: ['reading'] },
            publishedAt: '2026-11-18',
            draft: false,
            authors: [{ credit: 'Sofia Alvarez' }],
            excerpt: 'I drew the sofa first. By the time I got to the blue chair, the only place left for it was in the path of the door.',
            featuredImage: sampleRef('cobalt-chair'),
            values: { drawing: sampleRef('drawn-chair'), crossedOut: 'Against the wall.', changed: 'December 3: a hand’s width out, turned to the light.' },
            body: [
              'So I rubbed out the sofa. On the second plan there was just the window, the swing of the door and a little blue bean for the chair.',
              '## Where the book goes',
              'Try this with a book open on your knees. Sit with your back to the window and your head casts a shadow across the page. Turn sideways and the light comes across both pages. That small turn takes rather a lot of room behind the chair.',
              'I’d allowed a hand’s width at the back. Once I sat down I wanted the same again at the side, for a cup I could reach without looking up.',
              '## Now draw the sofa',
              'Leave the book open on the arm and walk in from the hall with a basket of washing. The bit of floor you cross belongs to the door. The bit you can still see along the far wall is how much sofa to buy.'
            ].join('\n\n')
          },
          {
            title: 'Three questions to ask before you plan a kitchen',
            terms: { categories: ['planning'], tags: ['kitchens', 'lighting'] },
            publishedAt: '2026-10-14',
            draft: false,
            authors: [{ credit: 'Hannah Wells' }],
            excerpt: 'The dog was missing from my first kitchen plan. So was the child doing spelling at the table.',
            featuredImage: sampleRef('school-morning'),
            values: { drawing: sampleRef('drawn-kitchen'), crossedOut: 'Cutlery here.', changed: 'October 20: move it to the stove. The dog sleeps here.' },
            body: [
              'I’d drawn the room at dinnertime. To find a home for the cutlery drawer I had to start again at breakfast.',
              '## What did you make this morning?',
              'Walk me through the toast. Where did you put the bread down to butter it? Where did the crumbs go? I draw the route with a pencil, all the way to the bin.',
              '## Who else was there?',
              'Pull the cutlery drawer right out. It takes up roughly the space of a sleeping dog. And a chair pulled back from the table takes up the rest. We moved the drawer next to the stove.',
              '## Where was the light?',
              'The brightest patch was at the end of the table. It seemed a pity to give it to the toaster when somebody was trying to tell a b from a d. We left that end free for the schoolbooks.'
            ].join('\n\n')
          },
          {
            title: 'Choosing a white that stays white',
            terms: { categories: ['color'], tags: ['paint', 'lighting'] },
            publishedAt: '2026-09-02',
            draft: false,
            authors: [{ credit: 'Sofia Alvarez' }],
            excerpt: 'I painted the same white on two walls of one room. By lunchtime I could not have told you they came out of the same tin.',
            featuredImage: sampleRef('test-patches'),
            values: { drawing: sampleRef('drawn-white'), crossedOut: 'Give it three days.', changed: 'October 9: give it a week. It rained for all three.' },
            body: [
              'Every white carries a little of another color, and the light in a room brings it out. The name on the tin will not warn you.',
              '## Look at the undertone first',
              'Hold the swatches against a sheet of plain printer paper. Next to it, a warm white leans yellow or pink and a cool one leans blue or green, and that lean is what the room will exaggerate.',
              '## Test large, on two walls',
              'Paint each sample at least the size of a sheet of newspaper, one on the wall facing the window and one beside it. Do not tidy the edges. A small chip reads differently from a whole wall, and a neat one is harder to disbelieve.',
              '## Look morning, evening and under lamps',
              'North light cools a white and evening lamps warm it. Live with the squares for a week, checking at the hours you use the room most, and only then decide. The one you stop noticing is the one to buy.'
            ].join('\n\n')
          },
          {
            title: 'A reading corner in a square meter',
            terms: { categories: ['small-spaces'], tags: ['reading', 'lighting'] },
            publishedAt: '2026-07-21',
            draft: false,
            authors: [{ credit: 'Hannah Wells' }],
            excerpt: 'There was room on the landing for a chair and a lamp. The trouble was finding somewhere to put a cup of tea.',
            featuredImage: sampleRef('landing-chair'),
            values: { drawing: sampleRef('drawn-corner'), crossedOut: 'A smaller chair.', changed: 'August 2: turn it instead. The table fits in the corner.' },
            body: [
              'On squared paper the seat looked enormous. I kept shaving a little off each arm until I’d drawn a chair I wouldn’t want to sit in.',
              '## Cut the chair out',
              'I traced the original chair at the same scale onto a scrap of paper, cut it out and turned it in the square. Two little triangles of floor appeared, one behind each arm.',
              'The narrow one took the foot of the lamp. In the other I drew a circle the size of a saucer, then a slightly bigger one for the table.',
              '## Try it with your eyes on the page',
              'Sit back, open a book and reach for the cup. If you have to lean forward, pull the table a little closer. That last inch is much easier to find with your hand than with a ruler.'
            ].join('\n\n')
          }
        ]
      }
    ]
  },
  {
    header: (b) => [b.place('shell.header', { siteName: '{siteName}', surface: 'inverse' }, { overrides: { link: { phone: { textStyle: tok('text.h3'), fontWeight: '400', fontSize: '1.75rem', paddingBlock: tok('space.xs'), fontStyle: 'italic' } } } })],
    // The back of the notebook: who kept it and where to write, set in the middle of a plain page as a colophon is.
    footer: (b) => [b.place('shell.footer', {
      linksHeading: '',
      contactHeading: '',
      contact: [
        { label: 'hello@example.com', link: { type: 'email', target: 'hello@example.com' } },
        { label: 'corrections@example.com', link: { type: 'email', target: 'corrections@example.com' } }
      ],
      siteName: '{siteName}',
      tagline: 'Kept in Millbrook by Hannah Wells, Marcus Lee and Sofia Alvarez. Letters and corrections are welcome.',
      copyright: '© {year} {siteName}.'
    }, { variant: { tone: 'light' }, overrides: {
      root: { base: { background: tok('color.surface'), paddingBlock: tok('space.3xl'), textAlign: 'center' }, phone: { paddingBlock: tok('space.2xl') } },
      columns: { base: { gridAutoFlow: 'row', gridTemplate: 'repeat(2, minmax(0, 15rem))', justify: 'center', rowGap: tok('space.xl'), columnGap: tok('space.lg') }, phone: { gridTemplate: 'minmax(0, 1fr)' } },
      brandStack: { base: { gap: tok('space.sm'), columnSpan: 'full', align: 'center' } },
      brand: { base: { textStyle: tok('text.h2'), fontStyle: 'italic', fontWeight: '400' } },
      tagline: { base: { textStyle: tok('text.h3'), color: tok('color.text'), maxWidth: '26em', fontWeight: '400', lineHeight: '1.6', customCss: 'text-wrap: balance' } },
      linkGroup: { base: { align: 'center' } },
      copyright: { base: { width: 'fill', textAlign: 'center', maxWidth: '100%' } }
    } })]
  }
);
