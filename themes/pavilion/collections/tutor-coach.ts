/**
 * Collection layouts for the Clear Path Learning kit: one programme's page, and the programmes index.
 *
 * The programme page puts what a parent or learner needs first: the title and one-line summary, a ruled panel of the
 * facts (subject, learner level, format), then what the programme works on, how a session runs, and a plain next step
 * to the enquiry page. The index is a grid of programme cards (picture, subject, title, summary, format) that still
 * reads as a typographic card when an entry has no picture. Both read the entry through `{ $entry: field }` and
 * `{ $item: field }` bindings and use only core tokens.
 */
import { tok } from '@catalogue/dsl';
import { collectionLayout, pageLink } from '@catalogue/content-dsl';
import type { CollectionLayout } from '@catalogue/content';

const TAP_TARGET = 'display: inline-flex; align-items: center; min-height: 44px';

/** A ruled panel: a white surface on one hairline. */
const PANEL = { layout: 'stack', background: tok('color.surface'), border: tok('border.default'), radius: tok('radius.md'), overflow: 'hidden' };

export const PROGRAMME_LAYOUT = collectionLayout(
  {
    id: 'tutor-coach-programme',
    name: 'Programme',
    description: 'One programme: its summary, a ruled panel of subject, level and format, what it works on, how a session runs, and a link to ask about lessons.',
    tags: ['programme', 'lesson', 'tutor', 'course', 'education'],
    target: 'entry',
    kind: 'structured'
  },
  (b) => {
    const column = (extra: Record<string, unknown> = {}) => ({ layout: 'stack', width: 'fill', maxWidth: tok('container.content'), marginInline: 'auto', ...extra });

    const fact = (id: string, label: string, value: { $entry: string }) =>
      b.el(
        `${id}-row`,
        'div',
        { name: label, when: value, styles: { base: { layout: 'row', wrap: true, columnGap: tok('space.lg'), rowGap: tok('space.2xs'), paddingBlock: tok('space.sm'), paddingInline: tok('space.md'), borderBlockStart: tok('border.default') } } },
        [
          b.text(`${id}-label`, 'dt', label, { styles: { textStyle: tok('text.small'), color: tok('color.muted'), minWidth: '8rem' } }),
          b.text(`${id}-value`, 'dd', value, { styles: { textStyle: tok('text.body'), color: tok('color.text'), fontWeight: 600 } })
        ]
      );

    // The facts a parent decides on, in the header band beside the summary: on a phone they come before the text,
    // not after it. A heading, then the list itself, so the description list holds only its rows.
    const factsPanel = b.el('facts', 'div', { name: 'Programme facts', styles: { base: PANEL } }, [
      b.text('facts-heading', 'h2', 'At a glance', { styles: { textStyle: tok('text.h4'), paddingBlock: tok('space.sm'), paddingInline: tok('space.md') } }),
      b.el('facts-list', 'dl', { name: 'Facts', styles: { base: { layout: 'stack', gap: 0 } } }, [
        fact('level', 'Learner level', { $entry: 'terms.levels' }),
        fact('format', 'Format', { $entry: 'field.format' }),
        fact('subject', 'Subject', { $entry: 'categories' })
      ])
    ]);

    const band = b.el(
      'header',
      'header',
      { name: 'Header band', styles: { base: { paddingBlock: tok('space.section'), paddingInline: tok('container.gutter'), background: tok('color.surface-alt'), color: tok('color.text') } } },
      [
        b.el('header-grid', 'div', { name: 'Header grid', styles: { base: column({ layout: 'grid', gridTemplate: '3fr 2fr', gap: tok('space.2xl'), align: 'end' }) } }, [
        b.el('header-column', 'div', { name: 'Header column', styles: { base: { layout: 'stack', gap: tok('space.md'), minWidth: 0 } } }, [
          b.text('category', 'p', { $entry: 'categories' }, { name: 'Subject', when: { $entry: 'categories' }, styles: { textStyle: tok('text.eyebrow'), color: tok('color.brand') } }),
          b.text('title', 'h1', { $entry: 'title' }, { name: 'Title', styles: { textStyle: tok('text.h1') } }),
          b.text('excerpt', 'p', { $entry: 'excerpt' }, { name: 'Summary', when: { $entry: 'excerpt' }, styles: { textStyle: tok('text.lead'), color: tok('color.muted') } }),
          b.link('ask-top', { $entry: 'field.enquiry' }, 'Ask about this programme', 'primary', { name: 'Ask about lessons', when: { $entry: 'field.enquiry' } })
        ]),
        factsPanel
        ])
      ]
    );

    const section = (id: string, heading: string, field: string) =>
      b.el(`${id}`, 'section', { name: heading, when: { $entry: field }, styles: { base: { layout: 'stack', gap: tok('space.sm') } } }, [
        b.text(`${id}-heading`, 'h2', heading, { styles: { textStyle: tok('text.h3') } }),
        b.rich(`${id}-body`, { $entry: field }, {})
      ]);

    const content = b.el('content', 'div', { name: 'Content', styles: { base: { paddingBlock: tok('space.section'), paddingInline: tok('container.gutter') } } }, [
      b.el('main', 'div', { name: 'Programme text', styles: { base: column({ gap: tok('space.xl'), maxWidth: tok('container.reading') }) } }, [
        b.image('image', { $entry: 'featuredImage' }, { name: 'Programme picture', when: { $entry: 'featuredImage' }, styles: { width: 'fill', aspectRatio: '3/2', objectFit: 'cover', radius: tok('radius.md') } }),
        b.rich('body', { $entry: 'body' }, { name: 'Overview', when: { $entry: 'body' } }),
        section('objectives', 'What we work on', 'field.objectives'),
        section('sessions', 'How a session runs', 'field.sessionStructure'),
        b.text('aside-note', 'p', 'Fees and times are agreed in the introductory conversation. Nothing is booked from this page.', { styles: { textStyle: tok('text.small'), color: tok('color.muted') } })
      ])
    ]);

    const next = b.place(
      'cta.banner',
      {
        eyebrow: 'Next step',
        heading: 'Is this the right fit?',
        lead: 'Tell us about the learner and what you hope lessons will help with. We reply to say whether this programme suits, or what might suit better.',
        primaryLabel: 'Ask about lessons',
        primaryLink: pageLink('contact'),
        secondaryLabel: 'See all programmes',
        secondaryLink: { type: 'collection', target: '@collection:programmes' }
      },
      { variant: { layout: 'band' } }
    );

    const nav = b.el('more', 'nav', { name: 'Previous and next', ariaLabel: { $entry: 'entryNavLabel' }, collapseEmpty: true, styles: { base: { paddingBlock: tok('space.lg'), paddingInline: tok('container.gutter') } } }, [
      b.el(
        'more-row',
        'div',
        { name: 'Links', collapseEmpty: true, styles: { base: column({ layout: 'row', wrap: true, justify: 'space-between', gap: tok('space.lg') }) } },
        [
          b.link('prev', { $entry: 'prevEntry' }, { $entry: 'prevEntry.label' }, 'link', { name: 'Previous programme', when: { $entry: 'prevEntry' }, styles: { customCss: TAP_TARGET } }),
          b.link('next', { $entry: 'nextEntry' }, { $entry: 'nextEntry.label' }, 'link', { name: 'Next programme', when: { $entry: 'nextEntry' }, styles: { customCss: TAP_TARGET } })
        ]
      )
    ]);

    // The neighbours come before the closing band, so the band is the last thing above the footer.
    return [b.el('article', 'article', { name: 'Programme' }, [band, content]), nav, next];
  }
);

export const PROGRAMMES_LAYOUT = collectionLayout(
  {
    id: 'tutor-coach-programmes',
    name: 'Programmes',
    description: 'The programmes index: a short introduction, then a grid of programme cards with picture, subject, title, summary and format, and a closing step to ask about lessons.',
    tags: ['programmes', 'index', 'lessons', 'tutor', 'education'],
    target: 'archive',
    kind: 'structured'
  },
  (b) => {
    // The index page already heads itself with the collection's name (the generator's own title), so this layout adds
    // the lead beneath it rather than a second heading.
    const lead = b.text('lead', 'p', 'Each programme says who it is for, how it is taught and what a session looks like. If you are not sure which one fits, ask.', {
      name: 'Introduction',
      styles: { base: { textStyle: tok('text.lead'), color: tok('color.muted'), width: 'fill', maxWidth: tok('container.content'), marginInline: 'auto', marginBlockEnd: tok('space.xl') } }
    });

    const card = b.el(
      'card',
      'article',
      {
        name: 'Programme card',
        link: { $item: 'entryLink' },
        styles: { base: { layout: 'stack', background: tok('color.surface'), border: tok('border.default'), radius: tok('radius.md'), overflow: 'hidden', height: '100%' } }
      },
      [
        b.image('card-image', { $item: 'cardImage' }, { name: 'Programme picture', when: { $item: 'cardImage' }, styles: { width: 'fill', aspectRatio: '4/3', objectFit: 'cover' } }),
        b.el('card-body', 'div', { name: 'Card text', styles: { base: { layout: 'stack', gap: tok('space.xs'), paddingBlock: tok('space.lg'), paddingInline: tok('space.lg'), flexGrow: 1 } } }, [
          b.text('card-category', 'p', { $item: 'categories' }, { name: 'Subject', when: { $item: 'categories' }, styles: { textStyle: tok('text.eyebrow'), color: tok('color.brand') } }),
          b.text('card-title', 'h2', { $item: 'title' }, { name: 'Title', styles: { textStyle: tok('text.h3') } }),
          b.text('card-excerpt', 'p', { $item: 'excerpt' }, { name: 'Summary', when: { $item: 'excerpt' }, styles: { textStyle: tok('text.body'), color: tok('color.muted') } }),
          b.text('card-format', 'p', { $item: 'field.format' }, { name: 'Format', when: { $item: 'field.format' }, styles: { textStyle: tok('text.small'), color: tok('color.text'), fontWeight: 650, marginBlockStart: 'auto', paddingBlockStart: tok('space.sm') } }),
          b.text('card-more', 'p', 'View the programme', { styles: { textStyle: tok('text.small'), color: tok('color.brand'), fontWeight: 650 } })
        ])
      ]
    );
    const loop = b.repeat('cards', 'unused', [card]);
    // A collection loop over the entries this page lists (docs: `{ $archive: true }`), not over a component's list.
    b.nodes[loop] = { ...b.nodes[loop], list: { $archive: true } } as never;
    const grid = b.el(
      'grid',
      'div',
      { name: 'Programme cards', styles: { base: { layout: 'grid', gridTemplate: 'repeat(auto-fit, minmax(16rem, 1fr))', gap: tok('space.lg'), width: 'fill', maxWidth: tok('container.content'), marginInline: 'auto' } } },
      [loop]
    );
    const list = b.el('list', 'section', { name: 'Programmes', styles: { base: { paddingBlock: tok('space.2xl'), paddingInline: tok('container.gutter') } } }, [lead, grid]);

    const close = b.place(
      'cta.banner',
      {
        eyebrow: 'Not sure which fits?',
        heading: 'Ask before you choose',
        lead: 'Describe the learner and what is difficult at the moment. We will say honestly whether lessons are likely to help.',
        primaryLabel: 'Ask about lessons',
        primaryLink: pageLink('contact')
      },
      { variant: { layout: 'band' } }
    );

    return [list, close];
  }
);

export const TUTOR_COACH_COLLECTION_LAYOUTS: CollectionLayout[] = [PROGRAMME_LAYOUT, PROGRAMMES_LAYOUT];
