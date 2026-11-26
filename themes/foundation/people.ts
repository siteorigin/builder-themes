import { tokenVar } from '@shared/styles';
import { P, tok } from '@catalogue/dsl';
import { FOUNDATION } from './pack';
import { headingBlock, headingLevel, mutedStyles, sectionShell, toneAxis } from './common';

const { managed } = FOUNDATION;

const img = { assetId: null, alt: '' };

/** The shared tone axis, with every logo image drawn as a light silhouette on the dark ground. */
function logoTone() {
  const axis = toneAxis(['heading', 'wordmark']);
  const inverse = axis.options.inverse;
  // PageSugar's dark retone: the image's own colours dropped for a light silhouette. A mark with a knocked-out detail
  // loses it; an author can upload a light version instead.
  inverse.styles = { ...(inverse.styles ?? {}), 'logo-image': { base: { customCss: 'filter: brightness(0) invert(1) opacity(0.72)' } } };
  return axis;
}

/**
 * The logo strip (PageSugar's customer-logo-strip-01, static wrap only: the marquee is a Builder gap, see
 * docs/builder-gaps.md §1). Its one move is an even row of quiet marks at one optical size under a short label.
 * Every mark sits in a box of one height with a width cap of three heights, so a square or 3:1 mark takes the full
 * height and a longer wordmark is held to its width and sits lower, close to PageSugar's ratio-based sizing; marks are
 * drawn in one grey (white on the dark tone) so no logo's own colour outshouts the rest. On a phone and tablet each
 * mark takes an equal cell, two or three to a row, and the last row centres.
 */
export const logoStrip = managed({
  componentId: 'logos.strip',
  name: 'Logo strip',
  description: 'A row of client, partner or stockist logos under a short label, in one grey at one optical size. Logos without an image show the name as a wordmark.',
  category: 'social-proof',
  tags: ['logos', 'clients', 'partners', 'brands', 'trusted by', 'press', 'stockists'],
  icon: 'gallery-horizontal',
  properties: {
    heading: P.str('Heading', 'Cafés, clinics and homes we have designed for'),
    logos: P.list(
      'Logos',
      'Logo',
      { name: P.str('Name', 'Company'), logo: P.image('Logo image') },
      [
        { name: 'Fernhill Yoga', logo: img },
        { name: 'Copperline', logo: img },
        { name: 'Marlow & Co', logo: img },
        { name: 'Old Mill Physio', logo: img },
        { name: 'Oakhurst', logo: img }
      ],
      { titleField: 'name', max: 12 }
    )
  },
  parts: {
    root: { nodeId: 'root', label: 'Section', styleControls: ['paddingBlock', 'background'] },
    heading: { nodeId: 'heading', label: 'Heading', styleControls: ['textStyle', 'color', 'textAlign'] },
    row: { nodeId: 'row', label: 'Logo row', styleControls: ['gap', 'justify'] },
    wordmark: { nodeId: 'wordmark', label: 'Wordmark', styleControls: ['textStyle', 'color', 'fontFamily'] }
  },
  variantAxes: { tone: logoTone() },
  build: (b) =>
    sectionShell(
      b,
      [
        b.text('heading', 'p', { $prop: 'heading' }, { name: 'Heading', when: { $prop: 'heading' }, styles: { textStyle: tok('text.small'), ...mutedStyles, textAlign: 'center', maxWidth: '36em', marginInline: 'auto' } }),
        b.el(
          'row',
          'ul',
          {
            name: 'Logo row',
            styles: {
              // Equal cells (below) and no column gap, so two or three marks share each row evenly and the last row centres.
              base: { layout: 'row', wrap: true, justify: 'center', align: 'center', rowGap: tok('space.lg'), columnGap: '0' },
              // Held narrower than the container and centred, so three cells stay together on a tablet and a long list
              // wraps into two even rows on a desktop instead of one row from gutter to gutter.
              tablet: { maxWidth: '640px', marginInline: 'auto' },
              // From desktop the marks sit at their own widths, clustered with a generous gap rather than spread edge to edge.
              desktop: { maxWidth: '1000px', marginInline: 'auto', rowGap: tok('space.xl'), columnGap: tok('space.2xl') }
            }
          },
          [
            b.repeat('logo-items', 'logos', [
              b.el(
                'logo-item',
                'li',
                {
                  name: 'Logo',
                  styles: {
                    base: { layout: 'row', align: 'center', justify: 'center', width: '50%', minWidth: '0', paddingInline: tok('space.2xs'), minHeight: '44px' },
                    tablet: { width: '33.333%' },
                    desktop: { width: 'auto', paddingInline: '0' }
                  }
                },
                [
                  // A logo without alternative text is named by the company name its wordmark would show.
                  b.image('logo-image', { $item: 'logo' }, {
                    name: 'Logo image',
                    when: { $item: 'logo' },
                    fallbackAlt: { $item: 'name' },
                    styles: {
                      base: { width: 'auto', height: '32px', maxWidth: '96px', minHeight: '0', objectFit: 'contain', customCss: 'filter: grayscale(1) contrast(1.15) opacity(0.7)' },
                      tablet: { height: '36px', maxWidth: '108px' },
                      desktop: { height: '40px', maxWidth: '120px' }
                    }
                  }),
                  // A name without an image, set as a wordmark in the display face at its book weight and a little
                  // above the card-title size (scaled from that token, so it follows every theme), so it reads as a
                  // mark of about a logo's height rather than as a heading.
                  b.text('wordmark', 'span', { $item: 'name' }, {
                    name: 'Wordmark',
                    unless: { $item: 'logo' },
                    styles: {
                      base: { textStyle: tok('text.h3'), fontFamily: tok('font.display'), fontWeight: '500', fontSize: `calc(var(${tokenVar('text.h3')}-size) * 1.1)`, lineHeight: '1.2', ...mutedStyles, textAlign: 'center' },
                      desktop: { fontSize: `calc(var(${tokenVar('text.h3')}-size) * 1.25)` }
                    }
                  })
                ]
              )
            ])
          ]
        )
      ],
      {
        // A deliberately compact band: it usually sits straight under a hero.
        root: { base: { paddingBlock: tok('space.2xl') }, desktop: { paddingBlock: tok('space.3xl') } },
        inner: { base: { gap: tok('space.lg') }, desktop: { gap: tok('space.xl') } }
      }
    )
});

/** A hairline in the text colour, so an entry's top edge reads on every tone. */
const HAIRLINE = '1px solid color-mix(in srgb, currentColor 14%, transparent)';

/**
 * One testimonial entry, hung from a hairline rather than boxed in a card (PageSugar's testimonial-grid-01). From
 * tablet up each entry spans two rows of the grid and shares them (a subgrid), so the quotes take the first row and the
 * attributions start together on the second, whatever the quotes' lengths. `featured` builds the large version: the
 * same entry across two columns with the quote at heading size. Builder cannot style one list item differently from
 * the others, so the two versions are separate nodes, each shown on the item's own "Set large" switch.
 */
function testimonialEntry(b: import('@catalogue/dsl').TreeBuilder, featured: boolean): string {
  const id = (base: string) => (featured ? `${base}-featured` : base);
  const span: Record<string, string> = featured ? { columnSpan: '2' } : {};
  return b.el(
    id('card'),
    'li',
    {
      name: featured ? 'Large testimonial' : 'Testimonial',
      ...(featured ? { when: { $item: 'featured' } } : { unless: { $item: 'featured' } }),
      styles: {
        base: { layout: 'stack', gap: tok('space.lg'), paddingBlockStart: tok('space.lg'), borderBlockStart: HAIRLINE, minWidth: '0' },
        // Exclusive scopes: the shared rows are set for tablet and desktop alike. A phone has one column, so nothing to align.
        tablet: { layout: 'grid', rowSpan: '2', customCss: 'grid-template-rows: subgrid', ...span },
        desktop: { layout: 'grid', rowSpan: '2', customCss: 'grid-template-rows: subgrid', ...span }
      }
    },
    [
      b.el(id('quote-block'), 'blockquote', { name: 'Quote block', styles: { layout: 'stack', gap: tok('space.sm'), align: 'start', minWidth: '0' } }, [
        b.icon(id('quote-mark'), 'quote', { name: 'Quote mark', styles: { color: tok('color.accent'), fontSize: featured ? '1.75rem' : '1.375rem' } }),
        // The large quote in the heading face a clear step below the section heading (three quarters of it, so it never
        // competes with the title in any theme), on looser lines, held to a measure that keeps it a few long lines.
        b.text(id('quote'), 'p', { $item: 'quote' }, {
          name: 'Quote',
          styles: featured
            ? { textStyle: tok('text.h2'), fontSize: `calc(var(${tokenVar('text.h2')}-size) * 0.75)`, lineHeight: '1.3', maxWidth: '24em' }
            : { textStyle: tok('text.lead'), maxWidth: '34em' }
        })
      ]),
      // The attribution starts at the top of its shared row, so names line up across the row.
      b.el(id('person'), 'div', { name: 'Attribution', styles: { layout: 'row', wrap: false, align: 'start', gap: tok('space.sm'), alignSelf: 'start', minWidth: '0' } }, [
        b.image(id('portrait'), { $item: 'portrait' }, { name: 'Portrait', when: { $item: 'portrait' }, styles: { width: '44px', minWidth: '44px', minHeight: '0', aspectRatio: '1/1', radius: tok('radius.pill'), objectFit: 'cover', border: HAIRLINE } }),
        b.el(id('person-text'), 'div', { name: 'Name and role', styles: { layout: 'stack', minWidth: '0' } }, [
          b.text(id('name'), 'cite', { $item: 'name' }, { name: 'Name', styles: { textStyle: tok('text.small'), fontWeight: '600', fontStyle: 'normal' } }),
          b.text(id('role'), 'span', { $item: 'role' }, { name: 'Role', when: { $item: 'role' }, styles: { textStyle: tok('text.small'), ...mutedStyles } }),
          b.text(id('source'), 'span', { $item: 'source' }, { name: 'Source', when: { $item: 'source' }, styles: { textStyle: tok('text.small'), ...mutedStyles } })
        ])
      ])
    ]
  );
}

export const testimonials = managed({
  componentId: 'testimonials.grid',
  name: 'Testimonials',
  description: 'Quotes from clients with attribution, where the quote came from, and an optional portrait. One quote can be set large across two columns.',
  category: 'social-proof',
  tags: ['testimonials', 'reviews', 'quotes', 'clients', 'feedback', 'social proof'],
  icon: 'quote',
  properties: {
    eyebrow: P.str('Eyebrow', 'Client notes'),
    heading: P.str('Heading', 'What clients say once the builders have gone'),
    headingLevel: headingLevel('h2'),
    // The defaults are illustrative and say so: an author replaces them with quotes they have permission to publish.
    lead: P.text('Supporting text', 'Illustrative quotes for a sample studio. Replace them with your clients’ own words, and say where each one came from.'),
    items: P.list(
      'Testimonials',
      'Testimonial',
      {
        quote: P.required(P.text('Quote', 'A short quote from a client, in their own words.')),
        name: P.str('Name', 'Client name'),
        role: P.str('Role', ''),
        source: { ...P.str('Source', ''), description: 'Where and when the quote was given, such as "Client survey, May 2026", so readers can tell a real quote from marketing copy.' },
        portrait: P.image('Portrait'),
        featured: { ...P.bool('Set large', false), description: 'Set this quote large across two columns. Use it on the first quote, and on one quote only; it fills its rows best when the number of quotes plus one is a multiple of three.' }
      },
      [
        {
          quote: 'We had three builders price the drawings, and their figures came back within two per cent of each other. That is what the design fee paid for.',
          name: 'Amelia Hart',
          role: 'Homeowner, Ashford',
          source: '',
          portrait: img,
          featured: true
        },
        { quote: 'The fee we agreed at the first meeting was the fee on the final invoice.', name: 'Daniel Okafor', role: 'Owner, Copperline Café', source: '', portrait: img, featured: false },
        { quote: 'Eight weeks from the first site visit to final drawings, which is what they told us at the start.', name: 'Priya Raman', role: 'Founder, Fernhill Yoga', source: '', portrait: img, featured: false },
        { quote: 'They asked how we actually cook before drawing a single cupboard. The kitchen works because of it.', name: 'Ruth Avery', role: 'Homeowner, Millbrook', source: '', portrait: img, featured: false },
        { quote: 'Calm, organised and honest about what our budget could and could not do.', name: 'Sofia Brennan', role: 'Practice manager, Old Mill Physio', source: '', portrait: img, featured: false }
      ],
      { titleField: 'name', max: 12 }
    )
  },
  parts: {
    root: { nodeId: 'root', label: 'Section', styleControls: ['paddingBlock', 'background'] },
    heading: { nodeId: 'heading', label: 'Heading', styleControls: ['textStyle', 'color'] },
    grid: { nodeId: 'grid', label: 'Grid', styleControls: ['gridTemplate', 'gridAutoFlow', 'gap'] },
    card: { nodeId: 'card', label: 'Card', styleControls: ['background', 'border', 'radius', 'shadow'] },
    quote: { nodeId: 'quote', label: 'Quote', styleControls: ['textStyle', 'color'] },
    featuredCard: { nodeId: 'card-featured', label: 'Large testimonial', styleControls: ['background', 'border', 'radius', 'shadow'] },
    featuredQuote: { nodeId: 'quote-featured', label: 'Large quote', styleControls: ['textStyle', 'color', 'maxWidth'] }
  },
  variantAxes: { tone: toneAxis(['lead', 'role', 'source', 'role-featured', 'source-featured'], {}, 'muted') },
  build: (b) =>
    sectionShell(b, [
      headingBlock(b),
      b.el(
        'grid',
        'ul',
        {
          name: 'Grid',
          styles: {
            base: { layout: 'grid', columns: 1, rowGap: tok('space.2xl'), columnGap: tok('space.xl') },
            // As many columns of at least 20rem as fit (three at desktop, two at tablet), so two quotes share the row
            // between them instead of leaving a third column empty. Exclusive scopes: set for both.
            tablet: { gridTemplate: 'auto-fit-md' },
            desktop: { gridTemplate: 'auto-fit-md' }
          }
        },
        [b.repeat('quotes', 'items', [testimonialEntry(b, true), testimonialEntry(b, false)])]
      )
    ])
});

export const team = managed({
  componentId: 'team.grid',
  name: 'Team',
  description: 'People with portraits, names, roles and a short bio.',
  category: 'social-proof',
  tags: ['team', 'people', 'staff', 'about', 'founders', 'employees'],
  icon: 'users',
  properties: {
    eyebrow: P.str('Eyebrow', 'The team'),
    heading: P.str('Heading', 'The people you will work with'),
    headingLevel: headingLevel('h2'),
    lead: P.text('Supporting text', 'A small, experienced team who care about getting the details right.'),
    people: P.list(
      'People',
      'Person',
      { portrait: P.image('Portrait'), name: P.required(P.str('Name', 'Name')), role: P.str('Role', ''), bio: P.text('Bio', '') },
      [
        { portrait: img, name: 'Hannah Wells', role: 'Founder & lead designer', bio: 'Fifteen years designing homes and small workplaces.' },
        { portrait: img, name: 'Marcus Lee', role: 'Project manager', bio: 'Keeps every schedule, budget and contractor on track.' },
        { portrait: img, name: 'Sofia Alvarez', role: 'Interior designer', bio: 'Specializes in materials, color and lighting.' }
      ],
      { titleField: 'name', max: 16 }
    )
  },
  parts: {
    root: { nodeId: 'root', label: 'Section', styleControls: ['paddingBlock', 'background'] },
    heading: { nodeId: 'heading', label: 'Heading', styleControls: ['textStyle', 'color'] },
    grid: { nodeId: 'grid', label: 'Grid', styleControls: ['columns', 'gridAutoFlow', 'gridAutoRows', 'gap'] },
    portrait: { nodeId: 'portrait', label: 'Portrait', styleControls: ['aspectRatio', 'radius'] },
    name: { nodeId: 'name', label: 'Name', styleControls: ['textStyle', 'color'] }
  },
  variantAxes: { tone: toneAxis(['lead', 'role', 'bio']) },
  build: (b) =>
    sectionShell(b, [
      headingBlock(b),
      b.el('grid', 'ul', { name: 'Grid', styles: { base: { layout: 'grid', columns: 1, gap: tok('space.xl') }, tablet: { columns: 2 }, desktop: { columns: 3 } } }, [
        b.repeat('members', 'people', [
          b.el('member', 'li', { name: 'Person', styles: { layout: 'stack', gap: tok('space.xs') } }, [
            // People without a portrait show no empty image box.
            b.image('portrait', { $item: 'portrait' }, { name: 'Portrait', when: { $item: 'portrait' }, styles: { aspectRatio: '4/5', radius: tok('radius.lg'), objectFit: 'cover', marginBlockEnd: tok('space.sm') } }),
            b.text('name', 'h3', { $item: 'name' }, { name: 'Name', styles: { textStyle: tok('text.h3') } }),
            b.text('role', 'p', { $item: 'role' }, { name: 'Role', when: { $item: 'role' }, styles: { color: tok('color.brand'), fontWeight: '500', fontSize: '0.95rem' } }),
            b.text('bio', 'p', { $item: 'bio' }, { name: 'Bio', when: { $item: 'bio' }, styles: { ...mutedStyles, textStyle: tok('text.small') } })
          ])
        ])
      ])
    ])
});
