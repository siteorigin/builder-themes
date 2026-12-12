/**
 * Collection layouts for the Clear Path Learning kit: one programme's page, and the programmes index.
 *
 * The programme page puts what a parent or learner needs first: the title and one-line summary, a ruled panel of the
 * facts (subject, learner level, format), then what the programme works on, how a session runs, and a plain next step
 * to the enquiry page. The index is one ruled directory (picture, subject, title and summary, format) whose
 * rows still read when an entry has no picture. Both read the entry through `{ $entry: field }` and
 * `{ $item: field }` bindings and use only core tokens.
 */
import { tok } from '@catalogue/dsl';
import { collectionLayout, pageLink } from '@catalogue/content-dsl';
import type { CollectionLayout } from '@catalogue/content';
import { ENTRY_COLUMNS, ENTRY_COLUMNS_PHONE, ENTRY_PICTURE, OPENING, OPENING_LINK, agendaIntro, entryNeighbours, linkedTitle } from './dated';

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
        { name: label, when: value, styles: { base: { layout: 'grid', gridTemplate: '8rem minmax(0, 1fr)', columnGap: tok('space.lg'), paddingBlock: tok('space.sm'), paddingInline: tok('space.md'), borderBlockStart: tok('border.default') }, tablet: { gridTemplate: 'minmax(0, 1fr)' } } },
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
      { name: 'Header band', styles: { base: { paddingBlock: tok('space.section'), paddingInline: tok('container.gutter'), ...OPENING } } },
      [
        // On a phone the column gives its parts to the grid, so the facts can sit between the summary and the action:
        // a parent reads who it is for and how it runs before being asked to enquire.
        b.el('header-grid', 'div', { name: 'Header grid', styles: { base: column({ layout: 'grid', gridTemplate: '3fr 2fr', gap: tok('space.2xl'), align: 'end' }), phone: { customCss: 'display: flex; flex-direction: column; align-items: stretch; gap: var(--so-space-md)' } } }, [
        b.el('header-column', 'div', { name: 'Header column', styles: { base: { layout: 'stack', gap: tok('space.md'), minWidth: 0 }, phone: { customCss: 'display: contents' } } }, [
          b.link('back', { type: 'collection', target: '@collection:programmes' }, 'All programmes', 'plain', {
            name: 'Back to the programmes',
            icon: 'arrow-left',
            iconPosition: 'start',
            styles: { textStyle: tok('text.small'), color: OPENING_LINK, fontWeight: 650, alignSelf: 'start', customCss: TAP_TARGET }
          }),
          b.text('category', 'p', { $entry: 'categories' }, { name: 'Subject', when: { $entry: 'categories' }, styles: { textStyle: tok('text.eyebrow'), color: OPENING_LINK } }),
          b.text('title', 'h1', { $entry: 'title' }, { name: 'Title', styles: { textStyle: tok('text.h1') } }),
          b.text('excerpt', 'p', { $entry: 'excerpt' }, { name: 'Summary', when: { $entry: 'excerpt' }, styles: { textStyle: tok('text.lead'), color: tok('color.on-opening-muted') } }),
          // The page's step: across the column on a phone, as every entry opening's and every hero's primary is.
          b.link('ask-top', { $entry: 'field.enquiry' }, 'Ask about this programme', 'primary', { name: 'Ask about lessons', when: { $entry: 'field.enquiry' }, styles: { base: { customCss: 'justify-content: center' }, phone: { customCss: 'order: 5; width: 100%' } } })
        ]),
        factsPanel
        ])
      ]
    );

    const PICTURE = { $entry: 'featuredImage' } as never;
    const section = (id: string, heading: string, field: string) =>
      b.el(`${id}`, 'section', { name: heading, when: { $entry: field }, styles: { base: { layout: 'stack', gap: tok('space.sm') } } }, [
        b.text(`${id}-heading`, 'h2', heading, { styles: { textStyle: tok('text.h3') } }),
        b.rich(`${id}-body`, { $entry: field }, {})
      ]);

    const content = b.el('content', 'div', { name: 'Content', styles: { base: { paddingBlock: tok('space.section'), paddingInline: tok('container.gutter') } } }, [
      // The reading column starts on the page's start edge, under the header's title, as every other detail page's does.
      b.el('main-width', 'div', { name: 'Content width', styles: { base: { width: 'fill', maxWidth: tok('container.content'), marginInline: 'auto', ...ENTRY_COLUMNS }, phone: ENTRY_COLUMNS_PHONE } }, [
        b.image('image', { $entry: 'featuredImage' }, { name: 'Programme picture', when: { $entry: 'featuredImage' }, styles: ENTRY_PICTURE }),
      b.el('main', 'div', { name: 'Programme text', styles: { base: { layout: 'stack', gap: tok('space.xl'), width: 'fill', maxWidth: tok('container.reading'), customCss: 'grid-column: 1; grid-row: 1; min-width: 0' }, phone: { customCss: 'grid-row: auto' } } }, [
        b.rich('body', { $entry: 'body' }, { name: 'Overview', when: { $entry: 'body' } }),
        section('objectives', 'What we work on', 'field.objectives'),
        b.el('sessions-under', 'div', { name: 'Under the text, with a picture', collapseEmpty: true, when: PICTURE }, [section('sessions', 'How a session runs', 'field.sessionStructure')]),
        b.text('aside-note', 'p', 'Fees and times are agreed in the introductory conversation. Nothing is booked from this page.', { styles: { textStyle: tok('text.small'), color: tok('color.muted') } })
      ]),
        // With no picture, how a session runs takes its column, so the page never leaves half its width empty.
        b.el('sessions-beside', 'div', { name: 'Beside the text, with no picture', collapseEmpty: true, unless: PICTURE, styles: { base: { customCss: 'grid-column: 2; grid-row: 1; min-width: 0' }, phone: { customCss: 'grid-column: 1; grid-row: auto' } } }, [section('sessions-alone', 'How a session runs', 'field.sessionStructure')])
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

    // The other programmes as two ruled cards, as on every detail page of the theme, at the content width.
    const nav = entryNeighbours(b, { newer: 'Another programme', older: 'Another programme' });

    // The neighbours come before the closing band, so the band is the last thing above the footer.
    return [b.el('article', 'article', { name: 'Programme' }, [band, content]), nav, next];
  }
);

export const PROGRAMMES_LAYOUT = collectionLayout(
  {
    id: 'tutor-coach-programmes',
    name: 'Programmes',
    description: 'The programmes index: a short introduction, then one ruled directory of programmes, each row a picture, the subject, title and summary, who it is for and the format, and a closing step to ask about lessons.',
    tags: ['programmes', 'index', 'lessons', 'tutor', 'education'],
    target: 'archive',
    kind: 'structured'
  },
  (b) => {
    // The index page already heads itself with the collection's name (the generator's own title), so this layout adds
    // the lead beneath it rather than a second heading.
    const lead = agendaIntro(b, 'Each programme says who it is for, how it is taught and what a session looks like. If you are not sure which one fits, ask.');

    // One ruled directory, the kit's Home carried on: each row a picture, the programme, then how it is taught and the
    // way in. On a tablet the picture is a thumbnail beside the title, with what the lessons cover, the facts and the
    // way in across the row under both. On a phone each programme is a card of its own: its picture, its title and
    // summary, then who it is for and how it is taught in two joined cells, which is what tells one from another; what
    // the lessons cover waits on the programme's own page. The title and the way in are the links.
    const narrow = { paddingBlock: tok('space.lg'), paddingInline: tok('space.lg'), customCss: 'flex-wrap: wrap; align-items: flex-start; column-gap: var(--so-space-md); row-gap: var(--so-space-sm)' };
    const thumbnail = { aspectRatio: '1/1', radius: tok('radius.sm'), customCss: 'flex: none; width: 5.5rem; min-height: 0; height: auto' };
    const across = { paddingInline: '0', borderInlineStart: 'none', customCss: 'flex: 1 1 100%; flex-flow: row wrap; justify-content: space-between; align-items: center' };
    const fact = (id: string, label: string, field: string, share: number) =>
      b.el(`row-${id}`, 'div', { name: label, when: { $item: field } as never, styles: { base: { layout: 'stack', gap: 0 }, phone: { paddingBlock: tok('space.sm'), paddingInline: tok('space.md'), background: tok('color.surface-alt'), customCss: `flex: ${share} 1 0; min-width: 0` } } }, [
        b.text(`row-${id}-label`, 'dt', label, { styles: { textStyle: tok('text.small'), color: tok('color.muted') } }),
        b.text(`row-${id}-value`, 'dd', { $item: field } as never, { styles: { textStyle: tok('text.body'), color: tok('color.text'), fontWeight: 650, marginInlineStart: '0' } })
      ]);
    const wayIn = b.link('row-more', { $item: 'entryLink' } as never, 'View the programme', 'plain', { name: 'Way in', styles: { base: { textStyle: tok('text.small'), color: tok('color.brand'), fontWeight: 650, customCss: TAP_TARGET }, phone: { paddingInline: tok('space.md'), customCss: 'min-height: 3.25rem' } } });
    const row = b.el(
      'row',
      'article',
      {
        name: 'Programme',
        styles: { base: { background: tok('color.surface'), customCss: 'display: flex; align-items: stretch' }, tablet: narrow, phone: { paddingBlock: '0', paddingInline: '0', border: tok('border.default'), radius: tok('radius.md'), overflow: 'hidden', customCss: 'flex-flow: column nowrap; align-items: stretch; gap: 0' } }
      },
      [
        b.image('row-image', { $item: 'cardImage' }, { name: 'Programme picture', when: { $item: 'cardImage' }, styles: { base: { objectFit: 'cover', customCss: 'flex: 0 0 32%; width: 32%; min-height: 19rem; height: auto' }, tablet: thumbnail, phone: { aspectRatio: '2/1', radius: '0', customCss: 'flex: none; width: 100%; min-height: 0; height: auto' } } }),
        b.el('row-words', 'div', { name: 'Words', styles: { base: { layout: 'stack', gap: tok('space.sm'), justify: 'center', paddingBlock: tok('space.lg'), paddingInline: tok('space.xl'), customCss: 'flex: 1 1 0; min-width: 0' }, tablet: { customCss: 'display: contents' }, phone: { customCss: 'display: contents' } } }, [
          b.el('row-head', 'div', { name: 'Programme', styles: { base: { layout: 'stack', gap: tok('space.xs') }, tablet: { customCss: 'flex: 1 1 10rem; min-width: 0' }, phone: { paddingBlock: tok('space.lg'), paddingInline: tok('space.md'), customCss: 'flex: none; min-width: 0' } } }, [
            b.text('row-category', 'p', { $item: 'categories' }, { name: 'Subject', when: { $item: 'categories' }, styles: { textStyle: tok('text.eyebrow'), color: tok('color.brand') } }),
            linkedTitle(b, 'row-title', 0),
            b.text('row-excerpt', 'p', { $item: 'excerpt' }, { name: 'Summary', when: { $item: 'excerpt' }, styles: { textStyle: tok('text.body'), color: tok('color.muted'), maxWidth: tok('container.reading') } })
          ]),
          // What the lessons cover, from the programme itself, so programmes compare without opening each one.
          b.rich('row-objectives', { $item: 'field.objectives' } as never, { name: 'What we work on', when: { $item: 'field.objectives' }, styles: { base: { textStyle: tok('text.small'), maxWidth: tok('container.reading') }, tablet: { customCss: 'flex: 1 1 100%' }, phone: { customCss: 'display: none' } } } as never)
        ]),
        b.el('row-way', 'div', { name: 'Format and way in', styles: { base: { layout: 'stack', gap: tok('space.xs'), justify: 'center', paddingInline: tok('space.lg'), borderInlineStart: tok('border.default'), customCss: 'flex: 0 0 20%; min-width: 0' }, tablet: across, phone: { paddingInline: '0', borderInlineStart: 'none', gap: '0', customCss: 'flex: none' } } }, [
          b.el('row-facts', 'dl', { name: 'Who for and format', collapseEmpty: true, styles: { base: { layout: 'stack', gap: tok('space.md'), marginBlock: '0' }, tablet: { layout: 'row', gap: tok('space.xl') }, phone: { layout: 'row', gap: '1px', background: tok('color.border'), customCss: 'align-items: stretch; border-block: var(--so-border-default)' } } }, [
            fact('level', 'Who for', 'terms.levels', 3),
            fact('format', 'Format', 'field.format', 2)
          ]),
          wayIn
        ])
      ]
    );
    const loop = b.repeat('rows', 'unused', [row]);
    // A collection loop over the entries this page lists (docs: `{ $archive: true }`), not over a component's list.
    b.nodes[loop] = { ...b.nodes[loop], list: { $archive: true } } as never;
    const grid = b.el(
      'directory',
      'div',
      { name: 'Programme directory', collapseEmpty: true, styles: { base: { width: 'fill', maxWidth: tok('container.content'), marginInline: 'auto', layout: 'stack', gap: '1px', background: tok('color.border'), radius: tok('radius.md'), customCss: 'outline: var(--so-border-default); outline-offset: -1px; overflow: hidden' }, phone: { gap: tok('space.lg'), radius: '0', background: 'transparent', customCss: 'outline: none; overflow: visible' } } },
      [loop]
    );
    const list = b.el('list', 'section', { name: 'Programmes', styles: { base: { paddingBlock: tok('space.2xl'), paddingInline: tok('container.gutter') } } }, [grid]);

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
