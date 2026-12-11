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
import { agendaIntro, entryNeighbours } from './dated';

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
        // A fixed label column, so a long value wraps inside its own column instead of dropping under its label.
        { name: label, when: value, styles: { base: { layout: 'grid', gridTemplate: '8rem minmax(0, 1fr)', columnGap: tok('space.lg'), paddingBlock: tok('space.sm'), paddingInline: tok('space.md'), borderBlockStart: tok('border.default') } } },
        [
          b.text(`${id}-label`, 'dt', label, { styles: { textStyle: tok('text.small'), color: tok('color.muted') } }),
          b.text(`${id}-value`, 'dd', value, { styles: { textStyle: tok('text.body'), color: tok('color.text'), fontWeight: 600 } })
        ]
      );

    // The facts a parent decides on, in the header band beside the summary: on a phone they come before the text,
    // not after it. A heading, then the list itself, so the description list holds only its rows.
    const factsPanel = b.el('facts', 'div', { name: 'Programme facts', styles: { base: PANEL, phone: { customCss: 'order: 4' } } }, [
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
        // On a phone the column gives its parts to the grid, so the facts can sit between the summary and the action:
        // a parent reads who it is for and how it runs before being asked to enquire.
        b.el('header-grid', 'div', { name: 'Header grid', styles: { base: column({ layout: 'grid', gridTemplate: '3fr 2fr', gap: tok('space.2xl'), align: 'end' }), phone: { customCss: 'display: flex; flex-direction: column; align-items: stretch; gap: var(--so-space-md)' } } }, [
        b.el('header-column', 'div', { name: 'Header column', styles: { base: { layout: 'stack', gap: tok('space.md'), minWidth: 0 }, phone: { customCss: 'display: contents' } } }, [
          b.link('back', { type: 'collection', target: '@collection:programmes' }, 'All programmes', 'plain', {
            name: 'Back to the programmes',
            icon: 'arrow-left',
            iconPosition: 'start',
            styles: { textStyle: tok('text.small'), color: tok('color.brand'), fontWeight: 650, alignSelf: 'start', customCss: TAP_TARGET }
          }),
          b.text('category', 'p', { $entry: 'categories' }, { name: 'Subject', when: { $entry: 'categories' }, styles: { textStyle: tok('text.eyebrow'), color: tok('color.brand') } }),
          b.text('title', 'h1', { $entry: 'title' }, { name: 'Title', styles: { textStyle: tok('text.h1') } }),
          b.text('excerpt', 'p', { $entry: 'excerpt' }, { name: 'Summary', when: { $entry: 'excerpt' }, styles: { textStyle: tok('text.lead'), color: tok('color.muted') } }),
          // The page's step: across the column on a phone, as every entry opening's and every hero's primary is.
          b.link('ask-top', { $entry: 'field.enquiry' }, 'Ask about this programme', 'primary', { name: 'Ask about lessons', when: { $entry: 'field.enquiry' }, styles: { base: { customCss: 'justify-content: center' }, phone: { customCss: 'order: 5; width: 100%' } } })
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
      // The reading column starts on the page's start edge, under the header's title, as every other detail page's does.
      b.el('main-width', 'div', { name: 'Content width', styles: { base: column() } }, [
      b.el('main', 'div', { name: 'Programme text', styles: { base: { layout: 'stack', gap: tok('space.xl'), width: 'fill', maxWidth: tok('container.reading') } } }, [
        b.image('image', { $entry: 'featuredImage' }, { name: 'Programme picture', when: { $entry: 'featuredImage' }, styles: { width: 'fill', aspectRatio: '3/2', objectFit: 'cover', radius: tok('radius.md') } }),
        b.rich('body', { $entry: 'body' }, { name: 'Overview', when: { $entry: 'body' } }),
        section('objectives', 'What we work on', 'field.objectives'),
        section('sessions', 'How a session runs', 'field.sessionStructure'),
        b.text('aside-note', 'p', 'Fees and times are agreed in the introductory conversation. Nothing is booked from this page.', { styles: { textStyle: tok('text.small'), color: tok('color.muted') } })
      ])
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

    // The other programmes as two ruled cards, as on every detail page of the theme, at the reading column's width.
    const nav = entryNeighbours(b, { newer: 'Another programme', older: 'Another programme' }, false, 'reading');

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
    const lead = agendaIntro(b, 'Each programme says who it is for, how it is taught and what a session looks like. If you are not sure which one fits, ask.');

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
    // Two across, one on a phone: a tutor's handful of programmes reads as pairs, and a level or subject with one or two
    // keeps its cards at a card's width instead of one picture across the page.
    const grid = b.el(
      'grid',
      'div',
      { name: 'Programme cards', styles: { base: { layout: 'grid', columns: 2, gap: tok('space.lg'), width: 'fill', maxWidth: tok('container.content'), marginInline: 'auto' }, phone: { columns: 1 } } },
      [loop]
    );
    const list = b.el('list', 'section', { name: 'Programmes', styles: { base: { paddingBlockEnd: tok('space.2xl'), paddingInline: tok('container.gutter') } } }, [grid]);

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

    return [lead, list, close];
  }
);

export const TUTOR_COACH_COLLECTION_LAYOUTS: CollectionLayout[] = [PROGRAMME_LAYOUT, PROGRAMMES_LAYOUT];
