/**
 * Alternating features (`features.alternating`), from PageSugar's `alternating-features-01`: a product tour as a run of
 * rows under one heading, each a short column of copy beside a larger framed picture, the picture swapping sides from
 * row to row on wide screens and following its copy on a phone.
 *
 * Why this exists beside Content with image (`content.media`): that section gives one subject a whole section, with
 * points and two actions. A tour of three or four subjects built from it is three or four sections, each with its own
 * padding and heading level, and a new subject means a new placement. Here the subjects are one list under one heading,
 * set closer than sections are and as headings one level below it.
 *
 * Which side a row's picture takes is a field of the row, set to alternate in the defaults: nothing in the style
 * vocabulary can key a style to an item's place in its list (docs/builder-gaps.md §13), so the swap cannot follow the
 * row's position by itself. A row can only show or hide nodes by its own fields, so the picture is drawn twice, once on
 * each side, and the row's field shows one of them; the copy comes first in the page either way, so a screen reader
 * and the keyboard meet a row's heading before its picture.
 *
 * Spacing: 8 (eyebrow to title), 12 (title to text, and text to the link's target), 24 (copy to picture on a phone), 72 (copy beside
 * picture, heading group to rows) and the section step between rows from tablet up.
 */
import { P, eq, item, ne, tok } from '@catalogue/dsl';
import { FOUNDATION } from './pack';
import { eyebrowStyles, headingBlock, headingLevel, mutedStyles, sectionShell } from './common';
import type { ResponsiveStyles, VariantAxis } from '@shared/types';

const { managed } = FOUNDATION;

/** The dark tone's quieter ink: its text mixed a little towards its ground, a solid colour rather than an opacity. */
const INVERSE_MUTED = 'color-mix(in srgb, var(--so-color-on-inverse) 78%, var(--so-color-inverse))';

/**
 * A row's picture, framed alike on either side: the large radius, clipped, with a hairline in the ground's own ink so a
 * pale photograph keeps its edge and a faint fill that holds the frame while it loads, on every tone. No shadow: a tour
 * of several framed pictures has no one surface that floats.
 */
const frame = (side: 'start' | 'end'): ResponsiveStyles => ({
  base: {
    minWidth: '0px',
    radius: tok('radius.lg'),
    overflow: 'clip',
    border: '1px solid color-mix(in srgb, currentColor 10%, transparent)',
    background: 'color-mix(in srgb, currentColor 4%, transparent)'
  },
  // Seven of the row's twelve columns; on the start side it moves before the copy, which then takes the other five.
  desktop: { columnSpan: '7', ...(side === 'start' ? { order: -1 } : {}) }
});

const picture = { width: 'fill', aspectRatio: '3/2', objectFit: 'cover' } as const;

/** Both pictures of a row take the shape an option names. */
const shape = (aspectRatio: string) => ({ 'picture-start': { base: { aspectRatio } }, 'picture-end': { base: { aspectRatio } } });

/** The tones. On the dark one the rows' eyebrows take the accent and their text the tone's quieter ink. */
function tone(): VariantAxis {
  return {
    label: 'Tone',
    default: 'default',
    options: {
      default: { label: 'Default' },
      muted: { label: 'Soft background', styles: { root: { base: { background: tok('color.surface-alt') } } } },
      inverse: {
        label: 'Dark',
        styles: {
          root: { base: { background: tok('color.inverse'), color: tok('color.on-inverse') } },
          eyebrow: { base: { color: tok('color.accent') } },
          'row-eyebrow': { base: { color: tok('color.accent') } },
          lead: { base: { color: INVERSE_MUTED } },
          'row-text': { base: { color: INVERSE_MUTED } }
        }
      }
    }
  };
}

const row = (eyebrow: string, title: string, text: string, side: 'start' | 'end', linkLabel = '') => ({
  eyebrow,
  title,
  text,
  image: { assetId: null, alt: '' },
  side,
  linkLabel,
  link: { type: 'none', target: '' }
});

export const featuresAlternating = managed({
  componentId: 'features.alternating',
  name: 'Alternating features',
  description:
    'A tour of features or services under one heading: each row a short title and text beside a large picture, the picture swapping sides from row to row on wide screens. Each row says which side its picture takes.',
  category: 'content',
  tags: ['features', 'alternating', 'zigzag', 'tour', 'services', 'image', 'photo', 'rows', 'how it works', 'split'],
  icon: 'arrow-left-right',
  properties: {
    ...P.group('Text', {
      eyebrow: P.str('Eyebrow', 'How we work'),
      heading: P.str('Heading', 'From the first visit to the last cushion'),
      headingLevel: headingLevel('h2'),
      lead: P.text('Supporting text', 'Most projects take six to ten weeks from the first meeting to final drawings. This is what happens along the way.')
    }),
    items: P.list(
      'Rows',
      'Row',
      {
        eyebrow: P.str('Eyebrow', ''),
        title: P.required(P.str('Title', 'Feature')),
        text: P.text('Text', 'Say what this is and why it matters, in two or three sentences.'),
        image: P.image('Picture'),
        side: {
          ...P.choice('Picture side', 'end', [
            ['end', 'After the text'],
            ['start', 'Before the text']
          ]),
          description: 'Which side of the text the picture takes on wide screens; alternate it from row to row. On a phone the picture always follows the text.'
        },
        linkLabel: P.str('Link label', ''),
        link: P.link('Link')
      },
      [
        row('First visit', 'Two hours in your home, at a fixed fee', 'We measure every room, photograph what is there and talk through how you use the space. Within the week you get a written summary and honest budget guidance, for $350.', 'end', 'What the visit covers'),
        row('Design', 'Drawings any builder can price', 'Measured plans, elevations and a schedule of finishes, revised with you until they are right. They are yours to keep, whether or not we manage the build.', 'start'),
        row('The build', 'Samples at home, and a note every Friday', 'Take fabrics, tiles and timber home for a week and choose them in your own light. Once work starts, a short note each Friday says what was done and what comes next.', 'end')
      ],
      { titleField: 'title', min: 1, max: 6 }
    )
  },
  parts: {
    root: { nodeId: 'root', label: 'Section', styleControls: ['paddingBlock', 'background'] },
    heading: { nodeId: 'heading', label: 'Heading', styleControls: ['textStyle', 'color'] },
    rows: { nodeId: 'rows', label: 'Rows', styleControls: ['gap'] },
    rowTitle: { nodeId: 'row-title', label: 'Row title', styleControls: ['textStyle', 'color'] },
    rowText: { nodeId: 'row-text', label: 'Row text', styleControls: ['textStyle', 'color'] }
  },
  variantAxes: {
    tone: tone(),
    shape: {
      label: 'Picture shape',
      default: 'default',
      options: {
        default: { label: 'Landscape' },
        square: { label: 'Square', styles: shape('1/1') },
        wide: { label: 'Wide', styles: shape('16/9') }
      }
    }
  },
  examples: [
    {
      description: 'A physiotherapy clinic walking a new patient through a course of treatment',
      props: {
        eyebrow: 'New patients',
        heading: 'What a course of treatment looks like',
        lead: 'No referral needed. Most people need four to six sessions.',
        items: [
          { eyebrow: 'Week one', title: 'An assessment that finds the cause', text: 'Forty-five minutes on how the pain started, how you move and what makes it worse, then treatment the same day.', side: 'end' },
          { eyebrow: 'Weeks two to four', title: 'Hands-on treatment and a plan for home', text: 'Each session builds on the last, with a few exercises to do between visits, shown on video so you can follow them.', side: 'start' },
          { eyebrow: 'Afterwards', title: 'A check-in a month later', text: 'A short call to see how you are getting on, at no charge, and a session booked only if you need one.', side: 'end' }
        ]
      }
    }
  ],
  build: (b) =>
    sectionShell(
      b,
      [
        // The section's heading a step above the rows' titles, so the tour's introduction stays the first thing read
        // at every width (the rows' titles take the section-title style, which a heading of the same size would tie).
        headingBlock(b, { style: 'text.h1' }),
        b.el(
          'rows',
          'ul',
          {
            name: 'Rows',
            // A tour reads in order, but each row stands on its own: a plain list, set a section's step apart from tablet
            // up so each row reads as its own subject without the full padding between two sections.
            styles: { base: { layout: 'stack', gap: tok('space.3xl') }, tablet: { gap: tok('space.section') }, desktop: { gap: tok('space.section') } }
          },
          [
            b.repeat('row-items', 'items', [
              b.el(
                'row',
                'li',
                {
                  name: 'Row',
                  // Twelve columns from desktop: the copy takes five and the picture seven on whichever side it is on.
                  styles: {
                    base: { layout: 'grid', columns: 1, rowGap: tok('space.lg'), align: 'center' },
                    tablet: { rowGap: tok('space.xl') },
                    desktop: { columns: 12, columnGap: tok('space.3xl') }
                  }
                },
                [
                  b.el('row-copy', 'div', { name: 'Row copy', styles: { base: { layout: 'stack', gap: '0', align: 'start', minWidth: '0px' }, desktop: { columnSpan: '5' } } }, [
                    b.text('row-eyebrow', 'p', item('eyebrow'), { name: 'Eyebrow', when: item('eyebrow'), styles: { ...eyebrowStyles, marginBlockEnd: tok('space.xs') } }),
                    b.text('row-title', 'h3', item('title'), { name: 'Title', styles: { textStyle: tok('text.h2'), maxWidth: '16em', customCss: 'text-wrap: balance' } }),
                    // The text keeps the line breaks its author typed (Custom CSS: there is no white-space property).
                    b.text('row-text', 'p', item('text'), { name: 'Text', when: item('text'), styles: { ...mutedStyles, textStyle: tok('text.lead'), maxWidth: '30em', marginBlockStart: tok('space.sm'), customCss: 'white-space: pre-line' } }),
                    // A thumb-sized target: its 44px box adds about 12px above the label, so the label reads a full step under the text.
                    b.link('row-link', item('link'), item('linkLabel'), 'text', { name: 'Link', when: item('linkLabel'), styles: { width: 'fit', minHeight: '44px', justify: 'start', textAlign: 'start', marginBlockStart: tok('space.sm') } })
                  ]),
                  b.el('frame-start', 'figure', { name: 'Picture (before the text)', when: eq(item('side'), 'start'), styles: frame('start') }, [
                    b.image('picture-start', item('image'), { name: 'Picture', fallbackAlt: '', styles: picture })
                  ]),
                  b.el('frame-end', 'figure', { name: 'Picture (after the text)', when: ne(item('side'), 'start'), styles: frame('end') }, [
                    b.image('picture-end', item('image'), { name: 'Picture', fallbackAlt: '', styles: picture })
                  ])
                ]
              )
            ])
          ]
        )
      ],
      { inner: { base: { gap: tok('space.3xl') } } }
    )
});
