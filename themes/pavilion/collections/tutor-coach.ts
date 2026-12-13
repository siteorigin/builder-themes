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
    description: 'One programme, opened on squared paper with a marked line of its own: its summary and a link to ask about lessons, what it works on beside its picture, who it is for, a session worked through step by step, and the other programmes.',
    tags: ['programme', 'lesson', 'tutor', 'course', 'education'],
    target: 'entry',
    kind: 'structured'
  },
  (b) => {
    // The programme's own marked line opens its page, on the same paper as Home and Approach.
    const opening = b.place('hero.marked', {
      backLabel: 'All programmes',
      backLink: { type: 'collection', target: '@collection:programmes' },
      eyebrow: { $entry: 'categories' },
      heading: { $entry: 'title' },
      addition: '',
      lead: { $entry: 'excerpt' },
      question: { $entry: 'field.question' },
      attempt: { $entry: 'field.attempt' },
      answer: { $entry: 'field.answer' },
      remark: { $entry: 'field.remark' },
      primaryLabel: 'Ask about this programme',
      primaryLink: { $entry: 'field.enquiry' }
    });

    const WIDTH = { width: 'fill', maxWidth: tok('container.content'), marginInline: 'auto' } as const;
    const ROOM = { paddingBlock: tok('space.section'), paddingInline: tok('container.gutter') } as const;
    // What the programme works on, large, beside its picture; under them who it is for and how it runs, in words.
    const aims = b.el('aims', 'div', { name: 'What the programme works on', collapseEmpty: true, styles: { base: { ...ROOM, background: tok('color.surface-alt') } } }, [
      b.el('aims-width', 'div', { name: 'Width', collapseEmpty: true, styles: { base: { ...WIDTH, ...ENTRY_COLUMNS }, phone: ENTRY_COLUMNS_PHONE } }, [
        b.image('image', { $entry: 'featuredImage' }, { name: 'Programme picture', when: { $entry: 'featuredImage' }, styles: ENTRY_PICTURE }),
        b.el('aims-words', 'div', { name: 'Words', collapseEmpty: true, styles: { base: { layout: 'stack', gap: tok('space.lg'), customCss: 'grid-column: 1; grid-row: 1; min-width: 0' }, phone: { customCss: 'grid-row: auto' } } }, [
          b.el('objectives', 'section', { name: 'What we work on', when: { $entry: 'field.objectives' } as never, styles: { base: { layout: 'stack', gap: tok('space.lg') } } }, [
            b.text('objectives-heading', 'h2', 'What we work on', { styles: { textStyle: tok('text.h2') } }),
            b.rich('objectives-body', { $entry: 'field.objectives' }, { name: 'Objectives', styles: { textStyle: tok('text.h3') } })
          ]),
          b.rich('body', { $entry: 'body' }, { name: 'Overview', when: { $entry: 'body' } }),
          b.el('who', 'p', { name: 'Who it is for', styles: { base: { layout: 'row', wrap: true, gap: tok('space.sm'), fontWeight: 650, color: tok('color.brand') } } }, [
            b.text('level', 'span', { $entry: 'terms.levels' }, { name: 'Learner level', when: { $entry: 'terms.levels' } }),
            b.text('between', 'span', '·', { name: 'Dot between', when: { $entry: 'terms.levels' } }),
            b.text('format', 'span', { $entry: 'field.format' }, { name: 'Format', when: { $entry: 'field.format' } })
          ])
        ])
      ])
    ]);

    // The session on squared paper while the entry has its steps; else as the entry describes it.
    const worked = b.el('worked', 'div', { name: 'A session, worked through', when: { $entry: 'field.lesson' } as never }, [
      b.place('content.worked', {
        eyebrow: '',
        heading: 'How a session goes',
        lead: 'Fees and times are agreed in the introductory conversation. Nothing is booked from this page.',
        steps: { $entry: 'field.lesson' },
        numbered: true
      })
    ]);
    const described = b.el('described', 'section', { name: 'How a session runs', when: { $entry: 'field.sessionStructure' } as never, unless: { $entry: 'field.lesson' } as never, styles: { base: ROOM } }, [
      b.el('described-width', 'div', { name: 'Width', styles: { base: { ...WIDTH, layout: 'stack', gap: tok('space.md') } } }, [
        b.text('sessions-heading', 'h2', 'How a session runs', { styles: { textStyle: tok('text.h2') } }),
        b.rich('sessions-body', { $entry: 'field.sessionStructure' }, { name: 'How a session runs', styles: { textStyle: tok('text.lead') } }),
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

    // The other programmes as two ruled cards, as on every detail page of the theme, at the content width.
    const nav = entryNeighbours(b, { newer: 'Another programme', older: 'Another programme' }, false, 'content', true);

    // The neighbours come before the closing band, so the band is the last thing above the footer.
    return [b.el('article', 'article', { name: 'Programme' }, [opening, aims, worked, described]), nav, next];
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
