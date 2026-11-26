import { P, tok, type TreeBuilder } from '@catalogue/dsl';
import { FOUNDATION } from './pack';
import { eyebrowStyles, headingLevel, layoutAxis, mutedStyles, sectionShell, toneAxis } from './common';

const { managed } = FOUNDATION;

/** A hairline in the ink of whatever it sits on, so the frame keeps its edge on every tone. */
const HAIRLINE = '1px solid color-mix(in srgb, currentColor 10%, transparent)';

/** One of the window bar's three dots: decoration, so it is an empty box with nothing to announce. */
const dot = (b: TreeBuilder, n: number) =>
  b.el(`dot-${n}`, 'span', { name: `Dot ${n}`, styles: { base: { width: '10px', height: '10px', radius: tok('radius.pill'), background: 'color-mix(in srgb, currentColor 16%, transparent)' }, phone: { width: '8px', height: '8px' } } }, []);

/**
 * The actions: on a phone, full-width buttons stacked in one column, so two labels never wrap into buttons of uneven
 * widths; from tablet up (both scopes: they are exclusive), a row of buttons sized to their labels.
 */
const actions = (b: TreeBuilder) =>
  b.el(
    'actions',
    'div',
    {
      name: 'Actions',
      collapseEmpty: true,
      styles: {
        base: { layout: 'stack', align: 'stretch', width: 'fill', gap: tok('space.sm') },
        tablet: { layout: 'row', wrap: true, align: 'center', justify: 'start' },
        desktop: { layout: 'row', wrap: true, align: 'center', justify: 'start' }
      }
    },
    [
      b.link('primary', { $prop: 'primaryLink' }, { $prop: 'primaryLabel' }, 'primary', { name: 'Primary button', when: { $prop: 'primaryLabel' }, styles: { base: { width: 'fill' }, tablet: { width: 'fit' }, desktop: { width: 'fit' } } }),
      b.link('secondary', { $prop: 'secondaryLink' }, { $prop: 'secondaryLabel' }, 'secondary', { name: 'Secondary button', when: { $prop: 'secondaryLabel' }, styles: { base: { width: 'fill' }, tablet: { width: 'fit' }, desktop: { width: 'fit' } } })
    ]
  );

/**
 * Screenshot hero: the opening heading, copy and actions above one large framed picture of the product, wider than the
 * copy and on the same start edge. Ported from PageSugar's hero-product-screenshot-01.
 *
 * The strong move is the framed picture: a window with a quiet title bar (three dots and an optional title, never an
 * invented address), one hairline and the section's single elevation, running the full content width under the copy.
 * From desktop the introduction splits, heading in the wider column and the paragraph and actions beside it on its
 * baseline, so the copy uses the width above the frame instead of leaving a narrow column stranded on its start side.
 *
 * Deliberately left out of the port: PageSugar's phone-sized frame (a portrait screenshot beside the copy is a second
 * component's layout) and its bleed into the section's bottom edge, which only reads right when the next section has
 * a different ground, a judgement a non-designer placing it cannot be expected to make. A crop for phones (PageSugar's
 * narrow and medium images) needs art direction Builder does not have (docs/builder-gaps.md): meanwhile the picture
 * takes a taller ratio on a phone, so `object-fit: cover` shows a larger part of it around the author's Image focus.
 */
export const heroScreenshot = managed({
  componentId: 'hero.screenshot',
  name: 'Screenshot hero',
  description: 'Heading, supporting copy and actions above a large framed picture of the product: a screenshot, a sample page or a photograph of the work, in a window frame or a plain one.',
  category: 'hero',
  tags: ['hero', 'banner', 'screenshot', 'product', 'app', 'software', 'dashboard', 'preview', 'demo', 'intro', 'landing'],
  icon: 'app-window',
  properties: {
    ...P.group('Text', {
      eyebrow: P.str('Eyebrow', 'The design pack'),
      heading: P.str('Heading', 'Every room drawn, specified and priced before work begins'),
      headingLevel: headingLevel('h1'),
      lead: P.text('Supporting text', 'One pack gives you and your builder the floor plans, elevations, a finishes schedule and a priced shopping list, so everyone agrees before work starts.')
    }),
    ...P.group('Actions', {
      primaryLabel: P.str('Primary button label', 'Book a consultation'),
      primaryLink: P.link('Primary button link'),
      secondaryLabel: P.str('Secondary button label', 'See a sample pack'),
      secondaryLink: P.link('Secondary button link')
    }),
    ...P.group('Picture', {
      image: { ...P.image('Picture', 'A floor plan laid out with fabric, timber and stone samples for one room'), description: 'A wide picture, about 16:10: a screenshot of the product, a sample page, or a photograph of the work. On a phone a taller part of it shows, around its Image focus.' },
      frameTitle: { ...P.str('Window title', 'Sample design pack'), description: 'Shown in the window frame’s title bar, such as the page or project name. Leave it empty for a bar with only its dots.' },
      caption: { ...P.str('Caption', 'Pages from a sample pack. The project shown is illustrative.'), description: 'A short line under the picture, such as saying the names and figures in it are samples.' }
    })
  },
  parts: {
    root: { nodeId: 'root', label: 'Section', styleControls: ['paddingBlock', 'background', 'color'] },
    container: { nodeId: 'inner', label: 'Container', styleControls: ['maxWidth', 'gap'] },
    eyebrow: { nodeId: 'eyebrow', label: 'Eyebrow', styleControls: ['textStyle', 'color'] },
    heading: { nodeId: 'heading', label: 'Heading', styleControls: ['textStyle', 'color', 'maxWidth'] },
    lead: { nodeId: 'lead', label: 'Supporting text', styleControls: ['textStyle', 'color', 'maxWidth'] },
    actions: { nodeId: 'actions', label: 'Actions', styleControls: ['gap', 'justify'] },
    frame: { nodeId: 'frame', label: 'Frame', styleControls: ['radius', 'shadow', 'border', 'background'] },
    media: { nodeId: 'media', label: 'Picture', styleControls: ['aspectRatio', 'objectPosition'] },
    caption: { nodeId: 'caption', label: 'Caption', styleControls: ['textStyle', 'color'] }
  },
  variantAxes: {
    tone: toneAxis(['lead', 'caption']),
    layout: layoutAxis({
      default: { label: 'Split introduction' },
      // A short heading and one line of copy can sit centred over the frame, as a product launch often does.
      centered: {
        label: 'Centered introduction',
        styles: {
          intro: { tablet: { justify: 'center' }, desktop: { gridTemplate: 'minmax(0, 1fr)', justify: 'center' } },
          'title-group': { base: { align: 'center', textAlign: 'center', marginInline: 'auto' } },
          heading: { base: { marginInline: 'auto' } },
          'copy-group': { base: { align: 'center', textAlign: 'center', marginInline: 'auto' } },
          lead: { base: { marginInline: 'auto' } },
          actions: { base: { justify: 'center' }, tablet: { justify: 'center' }, desktop: { justify: 'center' } }
        }
      }
    }),
    frame: {
      label: 'Frame',
      default: 'window',
      options: {
        window: { label: 'Window' },
        // The picture alone, with the frame's corners, hairline and elevation: for a photograph of the work.
        plain: { label: 'Plain', styles: { chrome: { base: { hidden: true } } } }
      }
    }
  },
  build: (b) =>
    sectionShell(
      b,
      [
        b.el(
          'intro',
          'div',
          {
            name: 'Introduction',
            collapseEmpty: true,
            styles: {
              base: { layout: 'grid', columns: 1, gap: tok('space.lg') },
              // The heading takes the wider column; the paragraph and actions stand beside it on its last line.
              desktop: { gridTemplate: 'minmax(0, 7fr) minmax(0, 5fr)', columnGap: tok('space.3xl'), align: 'end' }
            }
          },
          [
            // Spacing groups by proximity: the eyebrow sits on the heading.
            b.el('title-group', 'div', { name: 'Title', collapseEmpty: true, styles: { base: { layout: 'stack', gap: tok('space.xs'), align: 'start' } } }, [
              b.text('eyebrow', 'p', { $prop: 'eyebrow' }, { name: 'Eyebrow', when: { $prop: 'eyebrow' }, styles: eyebrowStyles }),
              b.text('heading', { $prop: 'headingLevel' }, { $prop: 'heading' }, { name: 'Heading', when: { $prop: 'heading' }, styles: { textStyle: tok('text.h1'), maxWidth: '15em' } })
            ]),
            // The actions a step further from the paragraph than the paragraph is from the heading on a phone; the gap
            // applies only when both are there.
            b.el('copy-group', 'div', { name: 'Copy', collapseEmpty: true, styles: { base: { layout: 'stack', align: 'start', gap: tok('space.lg') } } }, [
              b.text('lead', 'p', { $prop: 'lead' }, { name: 'Supporting text', when: { $prop: 'lead' }, styles: { textStyle: tok('text.lead'), ...mutedStyles, maxWidth: '34em' } }),
              actions(b)
            ])
          ]
        ),
        b.el('media-wrap', 'figure', { name: 'Picture', styles: { layout: 'stack', gap: tok('space.sm') } }, [
          // The window: the section's one elevation, a hairline in the frame's own ink so a pale picture keeps its edge,
          // and clipped corners so the bar and the picture share the frame's radius.
          b.el(
            'frame',
            'div',
            {
              name: 'Frame',
              styles: {
                layout: 'stack',
                radius: tok('radius.lg'),
                overflow: 'clip',
                background: tok('color.surface'),
                color: tok('color.text'),
                border: HAIRLINE,
                shadow: tok('shadow.md')
              }
            },
            [
              // The title bar: three quiet dots and the optional title, centred between two equal side columns so it
              // stays centred whatever the dots take.
              b.el(
                'chrome',
                'div',
                {
                  name: 'Window bar',
                  styles: {
                    base: {
                      layout: 'grid',
                      gridTemplate: '3.5rem minmax(0, 1fr) 3.5rem',
                      align: 'center',
                      gap: tok('space.md'),
                      minHeight: '40px',
                      paddingInline: tok('space.md'),
                      background: 'color-mix(in srgb, currentColor 3%, transparent)',
                      borderBlockEnd: HAIRLINE
                    },
                    // Column sizes apply from tablet up unless a phone value is set.
                    // and on a phone the bar tightens so a title keeps most of its width.
                    phone: { gridTemplate: '2.25rem minmax(0, 1fr) 2.25rem', gap: tok('space.xs'), paddingInline: tok('space.sm') }
                  }
                },
                [
                  b.el('dots', 'span', { name: 'Dots', styles: { base: { layout: 'row', gap: tok('space.xs'), align: 'center' }, phone: { gap: tok('space.2xs') } } }, [dot(b, 1), dot(b, 2), dot(b, 3)]),
                  b.text('frame-title', 'span', { $prop: 'frameTitle' }, { name: 'Window title', when: { $prop: 'frameTitle' }, styles: { textStyle: tok('text.small'), ...mutedStyles, textAlign: 'center', customCss: 'white-space: nowrap; text-overflow: ellipsis; overflow: hidden' } })
                ]
              ),
              // Wide on a laptop; taller on a phone, where cover shows a larger part of the picture around its focus.
              b.image('media', { $prop: 'image' }, {
                name: 'Picture',
                styles: {
                  base: { width: 'fill', aspectRatio: '4/3', objectFit: 'cover', background: 'color-mix(in srgb, currentColor 4%, transparent)' },
                  tablet: { aspectRatio: '16/10' },
                  desktop: { aspectRatio: '16/10' }
                }
              })
            ]
          ),
          b.text('caption', 'figcaption', { $prop: 'caption' }, { name: 'Caption', when: { $prop: 'caption' }, styles: { textStyle: tok('text.small'), ...mutedStyles } })
        ])
      ],
      {
        inner: { base: { gap: tok('space.2xl') }, desktop: { gap: tok('space.3xl') } },
        root: { base: { paddingBlock: 'clamp(4.5rem, 3rem + 5vw, 8rem)' } }
      }
    ),
  examples: [
    {
      description: 'Opening section for a garden centre’s online plant finder, with its screen in the frame',
      props: {
        eyebrow: 'Plant finder',
        heading: 'Tell us about your garden. We’ll tell you what will thrive there.',
        lead: 'Answer five questions about light, soil and space, and get a planting list you can reserve in store for collection the same day.',
        primaryLabel: 'Start the plant finder',
        secondaryLabel: 'Opening hours',
        frameTitle: 'Plant finder · Results',
        caption: 'A sample result for a shaded, north-facing border.'
      }
    }
  ]
});
