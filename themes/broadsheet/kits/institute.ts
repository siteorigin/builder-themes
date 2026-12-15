/**
 * The Institute kit: a five-person research group publishing reports on housing, transport and work in one port city
 * (Harbour Policy Lab in the theme's brief). Home is a front page: a statement hero with no kicker over the
 * rent figures it speaks of, then the recent reports as an index (each entry no larger than the section's heading, its
 * subject in its meta line), how the work is done on the soft ground, and a sign-up (REVIEW.md D11, D12). Reports is a
 * collection whose entries carry their tables in the text; People shows the staff, who pays for their work and their seminars. Data sets the tables behind the
 * reports with their sources in the margin; Contact sets its addresses as large as headlines over a form,
 * and Search starts from a word or from a figure.
 */
import type { SiteKit } from '@catalogue/content';
import type { GraphNode, LinkValue } from '@shared/types';
import { tok } from '@catalogue/dsl';
import { collectionLink, kitPage, pageLink, sampleRef, siteKit } from '@catalogue/content-dsl';
import type { ContentBuilder } from '@catalogue/content-dsl';
import { defaultItems } from '../defaults';
import { seminarNote, signupSection } from '../layouts';

const REPORTS = '@collection:reports';
/** The questions the reports tagged with a word answer, beside the word: one word, and the different things it leads to. */
function wordRow(b: ContentBuilder, word: string, tag: string): string {
  (b.nodes as Record<string, GraphNode>)[`${tag}-loop`] = {
    id: `${tag}-loop`,
    kind: 'repeat',
    name: `Questions about “${word}”`,
    list: { $query: { collectionId: REPORTS, where: [{ field: 'terms.tags', op: 'contains', value: tag }, { field: 'field.question', op: 'exists' }], sort: [{ field: 'publishedAt', direction: 'desc' }], limit: 3 }, empty: 'No report on this yet.' },
    children: [
      b.el(`${tag}-question`, 'div', { name: 'Question', styles: { base: { textStyle: tok('text.h2'), customCss: 'font-weight: 400; text-wrap: balance' }, phone: { textStyle: tok('text.h3') } } }, [
        b.link(`${tag}-link`, { $item: 'entryLink' }, { $item: 'field.question' }, 'plain', { name: 'Link', styles: { customCss: 'display: inline-block; padding-block: 0.25rem' } })
      ])
    ]
  } as GraphNode;
  return b.el(`${tag}-row`, 'div', { name: word, styles: { base: { layout: 'grid', gridTemplate: 'minmax(0, 5fr) minmax(0, 7fr)', columnGap: tok('space.lg'), align: 'center' }, phone: { layout: 'stack', align: 'start', gap: tok('space.sm') } } }, [
    b.text(`${tag}-word`, 'h3', word, { name: 'Word', styles: { base: { textStyle: tok('text.display'), color: tok('color.brand'), customCss: 'font-size: calc(var(--so-text-display-size) * 1.4); line-height: 1' } } }),
    b.el(`${tag}-questions`, 'div', { name: 'Questions', styles: { base: { layout: 'stack', gap: tok('space.sm') }, phone: { paddingInlineStart: tok('space.lg') } } }, [`${tag}-loop`])
  ]);
}
const NO_LINK = { type: 'none', target: '' };
/** The email sign-up on Home, where the masthead's action leads. */
const SIGNUP: LinkValue = { ...pageLink('home'), anchor: 'signup' };

/** A table property's value from plain rows: the first row names the columns, and the columns after the first are figures. */
function table(head: string[], rows: string[][]) {
  const ids = head.map((_, i) => `col_${i + 1}`);
  return {
    columns: head.map((label, i) => ({ id: ids[i], label, ...(i > 0 ? { align: 'end' } : {}) })),
    rows: rows.map((cells, r) => ({ id: `row_${r + 1}`, cells: Object.fromEntries(cells.flatMap((text, i) => (text ? [[ids[i], [{ text }]]] : []))) }))
  };
}

/** A table in a report's text, as Markdown: a head row, its rule, then the rows. */
const markdownTable = (head: string[], rows: string[][]) => [head, head.map(() => '---'), ...rows].map((r) => `| ${r.join(' | ')} |`).join('\n');

const RENTS_HEAD = ['Distance from the terminal', '2016', '2021', '2026'];
const RENTS = [
  ['Under half a mile', '$1,050', '$1,390', '$1,860'],
  ['Half a mile to a mile', '$1,120', '$1,410', '$1,720'],
  ['One to two miles', '$1,180', '$1,400', '$1,610'],
  ['The rest of the city', '$1,240', '$1,430', '$1,580']
];

const RIDERS_HEAD = ['Reason for the trip', 'N1', 'N4', 'N7', 'N9'];
const RIDERS = [
  ['Going to or from work', '71%', '64%', '58%', '69%'],
  ['Visiting family or friends', '14%', '19%', '22%', '12%'],
  ['A hospital or pharmacy', '6%', '5%', '8%', '9%'],
  ['Something else', '9%', '12%', '12%', '10%']
];

/** The People page's opening: one researcher's name as large as the page, with the question they last answered and what
 *  they found, all read from their newest report on the buses. */
function researcherSection(b: ContentBuilder): string {
  const card = b.el('researcher', 'div', { name: 'Researcher', styles: { base: { layout: 'stack', gap: tok('space.xl') } } }, [
    b.text('researcher-name', 'p', { $item: 'author' }, { name: 'Name', when: { $item: 'author' }, styles: { base: { textStyle: tok('text.display'), color: tok('color.brand'), customCss: 'font-size: calc(var(--so-text-display-size) * 2.4); line-height: 0.9; margin-inline-start: -0.04em; text-wrap: balance' }, tablet: { customCss: 'font-size: calc(var(--so-text-display-size) * 2); line-height: 0.9; text-wrap: balance' }, phone: { customCss: 'font-size: calc(var(--so-text-display-size) * 1.7); line-height: 0.9; text-wrap: balance' } } }),
    b.el('researcher-work', 'div', { name: 'Question and finding', styles: { base: { layout: 'grid', gridTemplate: 'minmax(0, 7fr) minmax(0, 5fr)', columnGap: tok('space.2xl'), align: 'end' }, phone: { layout: 'stack', align: 'start', gap: tok('space.lg') } } }, [
      b.el('researcher-question', 'div', { name: 'Question', styles: { base: { textStyle: tok('text.h1'), customCss: 'font-style: italic; font-weight: 400; text-wrap: balance' } } }, [
        b.link('researcher-link', { $item: 'entryLink' }, { $item: 'field.question' }, 'plain', { name: 'Link', styles: { customCss: 'display: inline-block' } })
      ]),
      b.el('researcher-finding', 'div', { name: 'Finding', when: { $item: 'field.figure' }, styles: { base: { layout: 'stack', gap: tok('space.2xs') } } }, [
        b.el('researcher-sum', 'p', { name: 'Figure', styles: { base: { layout: 'row', align: 'baseline', columnGap: tok('space.xs'), textStyle: tok('text.h3') } } }, [
          b.text('researcher-figure', 'span', { $item: 'field.figure' }, { name: 'Figure' }),
          b.text('researcher-unit', 'span', { $item: 'field.figureUnit' }, { name: 'Unit', when: { $item: 'field.figureUnit' } })
        ]),
        b.text('researcher-meaning', 'p', { $item: 'field.figureMeaning' }, { name: 'What the figure is', when: { $item: 'field.figureMeaning' }, styles: { base: { textStyle: tok('text.lead'), maxWidth: '24rem', customCss: 'text-wrap: pretty' } } })
      ])
    ])
  ]);
  (b.nodes as Record<string, GraphNode>)['researcher-loop'] = {
    id: 'researcher-loop',
    kind: 'repeat',
    name: 'Newest report on the buses',
    list: { $query: { collectionId: REPORTS, where: [{ field: 'terms.tags', op: 'contains', value: 'buses' }, { field: 'field.question', op: 'exists' }], sort: [{ field: 'publishedAt', direction: 'desc' }], limit: 1 }, empty: 'No report has been published yet.' },
    children: [card]
  } as GraphNode;
  return b.el('researcher-section', 'section', { name: 'A researcher', styles: { base: { paddingInline: tok('container.gutter'), paddingBlockStart: tok('space.xl'), paddingBlockEnd: tok('space.section') } } }, [
    b.el('researcher-column', 'div', { name: 'Column', styles: { base: { layout: 'stack', gap: tok('space.2xl'), width: 'fill', maxWidth: tok('container.content'), marginInline: 'auto' }, phone: { gap: tok('space.xl') } } }, [
      b.text('people-title', 'h2', 'On the buses just now', { name: 'Heading', styles: { textStyle: tok('text.h3') } }),
      'researcher-loop'
    ])
  ]);
}

/** The newest reports as the questions they answer, run on as one paragraph with a pilcrow before each. */
function questionsSection(b: ContentBuilder): string {
  const question = b.el('asked', 'span', { name: 'Question', styles: { base: { customCss: 'display: inline; white-space: nowrap' } } }, [
    // The mark never ends a line: only the question's own words, and the space after it, may break.
    b.text('asked-mark', 'span', '\u00b6', { name: 'Paragraph mark', styles: { color: tok('color.brand'), customCss: 'font-weight: 400' } }),
    b.link('asked-link', { $item: 'entryLink' }, { $item: 'field.question' }, 'plain', { name: 'Question', styles: { customCss: 'display: inline; white-space: normal' } }),
    b.text('asked-space', 'span', ' ', { name: 'Space', styles: { customCss: 'white-space: normal' } })
  ]);
  (b.nodes as Record<string, GraphNode>)['asked-loop'] = {
    id: 'asked-loop',
    kind: 'repeat',
    name: 'The newest questions',
    list: { $query: { collectionId: REPORTS, where: [{ field: 'field.question', op: 'exists' }], sort: [{ field: 'publishedAt', direction: 'desc' }], limit: 4 }, empty: 'No report has been published yet.' },
    children: [question]
  } as GraphNode;
  return b.el('questions', 'section', { name: 'What the staff has asked', styles: { base: { paddingInline: tok('container.gutter'), paddingBlock: tok('space.section') } } }, [
    b.el('questions-column', 'div', { name: 'Column', styles: { base: { layout: 'stack', gap: tok('space.xl'), width: 'fill', maxWidth: tok('container.content'), marginInline: 'auto' } } }, [
      b.text('questions-heading', 'h2', 'What we have asked so far', { name: 'Heading', styles: { textStyle: tok('text.h3') } }),
      b.el('questions-run', 'div', { name: 'Questions', styles: { base: { textStyle: tok('text.display'), customCss: 'font-weight: 400; line-height: 1.12; text-wrap: pretty' } } }, ['asked-loop']),
      b.link('questions-all', collectionLink('reports'), 'Every report and its findings', 'text', { name: 'Link', icon: 'arrow-right', iconPosition: 'end' })
    ])
  ]);
}

/** Where Home's figure comes from: one passage that follows it back to the people who counted and checked it. */
function traceSection(b: ContentBuilder): string {
  return b.el('trace', 'section', { name: 'Where the figure comes from', styles: { base: { paddingInline: tok('container.gutter'), paddingBlock: tok('space.section'), background: tok('color.surface-alt') } } }, [
    b.el('trace-column', 'div', { name: 'Column', styles: { base: { layout: 'stack', gap: tok('space.xl'), width: 'fill', maxWidth: tok('container.content'), marginInline: 'auto' } } }, [
      b.text('trace-heading', 'h2', 'Where $1,860 comes from', { name: 'Heading', styles: { base: { textStyle: tok('text.h1'), color: tok('color.brand'), customCss: 'text-wrap: balance' } } }),
      b.el('trace-story', 'div', { name: 'Passage', styles: { base: { layout: 'stack', gap: tok('space.lg'), maxWidth: '56rem' } } }, [
        ['counted', 'It is the middle price of every one-bedroom we found within half a mile of the terminal, on three rental sites, in the first week of January.'],
        ['checked', 'Lena Ortiz and Sam Adeyemi counted it. Ruth Kimani checked it before anyone else read it.'],
        ['paid', 'Nobody who builds, lets or runs anything near the port paid for it.']
      ].map(([id, words]) => b.text(`trace-${id}`, 'p', words, { name: 'Sentence', styles: { base: { textStyle: tok('text.h2'), customCss: 'font-weight: 400; line-height: 1.25; text-wrap: pretty' }, phone: { textStyle: tok('text.h3'), customCss: 'font-weight: 400; line-height: 1.35; text-wrap: pretty' } } }))),
      b.link('trace-link', pageLink('data'), 'Check it against the table', 'text', { name: 'Link', icon: 'arrow-right', iconPosition: 'end' })
    ])
  ]);
}

/** What each of the Institute's subjects pays it: a bill on which every line comes to nothing. */
function billSection(b: ContentBuilder): string {
  const payers = [['developers', 'Developers'], ['landlords', 'Landlords'], ['port', 'The port authority'], ['transport', 'The transport companies']];
  const line = { base: { textStyle: tok('text.h1'), customCss: 'font-weight: 400' }, phone: { textStyle: tok('text.h3'), customCss: 'font-weight: 400' } };
  return b.el('bill', 'section', { name: 'Who pays for the work', styles: { base: { paddingInline: tok('container.gutter'), paddingBlock: tok('space.section'), background: tok('color.surface-alt') } } }, [
    b.el('bill-column', 'div', { name: 'Column', styles: { base: { layout: 'stack', gap: tok('space.2xl'), width: 'fill', maxWidth: tok('container.content'), marginInline: 'auto' } } }, [
      b.text('bill-heading', 'h2', 'What the people we study pay us', { name: 'Heading', styles: { base: { textStyle: tok('text.h3') } } }),
      b.el('bill-lines', 'ul', { name: 'Bill', styles: { base: { layout: 'stack', gap: tok('space.md'), padding: '0', customCss: 'list-style-type: none; margin: 0' } } },
        payers.map(([id, name]) => b.el(`bill-${id}`, 'li', { name, styles: { base: { layout: 'row', justify: 'space-between', align: 'baseline', gap: tok('space.lg') } } }, [
          b.text(`bill-${id}-name`, 'span', name, { name: 'Who', styles: line }),
          b.text(`bill-${id}-sum`, 'span', '$0', { name: 'Amount', styles: { base: { textStyle: tok('text.display'), color: tok('color.brand'), customCss: 'font-variant-numeric: lining-nums; line-height: 1' }, phone: { textStyle: tok('text.h1'), customCss: 'font-variant-numeric: lining-nums; line-height: 1' } } })
        ]))
      ),
      b.el('bill-terms', 'div', { name: 'Who decides', styles: { base: { layout: 'stack', gap: tok('space.md'), maxWidth: tok('container.reading') } } }, [
        b.text('bill-staff', 'p', 'So the staff choose what we study, at one meeting each January. Five volunteers on the board check the money and the plan four times a year, and do not see a report before it is published.', { name: 'Text', styles: { textStyle: tok('text.lead'), customCss: 'text-wrap: pretty' } }),
        b.text('bill-ask', 'p', 'Ask who paid for any report, and the director will tell you.', { name: 'Text', styles: { textStyle: tok('text.lead'), customCss: 'font-style: italic' } })
      ])
    ])
  ]);
}

/**
 * The rents as a map: the city in rings round the terminal, drawn to scale (half a mile, a mile and two miles across the
 * same centre), and the rest of it the ground outside them. The shapes hold no words; the rents lie over them as one
 * list, nearest first, stacked from the terminal up, so a screen reader hears them in the table's order. Each line is as
 * tall as its ring is wide. On a phone the rings keep their size and run off both edges. On desktop the title and the
 * introduction share the map's cell, raised above it, so their words and the button take the pointer where they are drawn;
 * the introduction takes at most a third of the width, so enlarged text leaves the rents in the middle clear.
 */
function ringsSection(b: ContentBuilder): string {
  const ring = (id: string, name: string, tint: number, size: [string, string, string]) =>
    b.el(`ring-${id}`, 'div', { name, styles: {
      base: { customCss: `grid-column: 1; grid-row: 1; place-self: end center; width: ${size[0]}; aspect-ratio: 2 / 1; border-radius: 100vw 100vw 0 0; background-color: color-mix(in srgb, var(--so-color-on-brand) ${tint}%, var(--so-color-brand))` },
      tablet: { customCss: `grid-column: 1; grid-row: 1; place-self: end center; width: ${size[1]}; aspect-ratio: 2 / 1; border-radius: 100vw 100vw 0 0; background-color: color-mix(in srgb, var(--so-color-on-brand) ${tint}%, var(--so-color-brand))` },
      phone: { customCss: `grid-column: 1; grid-row: 1; place-self: end center; width: ${size[2]}; aspect-ratio: 2 / 1; border-radius: 100vw 100vw 0 0; background-color: color-mix(in srgb, var(--so-color-on-brand) ${tint}%, var(--so-color-brand))` }
    } }, []);
  const lines: [string, [string, string, string], string][] = [
    ['near', ['min(7.5rem, 10.5vw)', '6.5rem', '5rem'], 'color.brand'],
    ['mile', ['min(7.5rem, 10.5vw)', '6.5rem', '5rem'], 'color.on-brand'],
    ['two', ['min(15rem, 21vw)', '13rem', '10rem'], 'color.on-brand'],
    ['rest', ['6.75rem', '6rem', '5rem'], 'color.on-brand']
  ];
  // The nearest and the farthest are what the map compares, so their distances are lettered to be read from across a room.
  const ends = new Set(['near', 'rest']);
  // The nearest rent stands on the base line, where its small ring is widest.
  const place = (height: string, first: boolean) => `height: ${height}; display: flex; flex-direction: column; align-items: center; justify-content: ${first ? 'flex-end; padding-block-end: 0.25rem' : 'center'}`;
  return b.place('layout.section', {}, {
    variant: { tone: 'brand', spacing: 'none' },
    overrides: { root: { base: { paddingBlockStart: tok('space.md'), paddingBlockEnd: tok('space.xl'), overflow: 'hidden' }, phone: { paddingBlockStart: tok('space.lg') } }, container: { base: { gap: tok('space.md') } } },
    slots: { content: [
      b.el('rings-sheet', 'div', { name: 'Title and map', styles: { base: { layout: 'grid', gridTemplate: 'minmax(0, 1fr)' }, tablet: { layout: 'stack', gap: tok('space.md') }, phone: { layout: 'stack', gap: tok('space.md') } } }, [
        b.text('rings-title', 'h1', 'What it costs to live in Harbor City', { name: 'Title', styles: { base: { textStyle: tok('text.h1'), zIndex: 1, customCss: 'grid-column: 1; grid-row: 1; place-self: start; max-width: 6.8em; font-size: min(3.75rem, 4.4vw); text-wrap: balance' }, tablet: { customCss: 'max-width: none; font-size: var(--so-text-h1-size); text-wrap: balance' }, phone: { customCss: 'max-width: none; font-size: var(--so-text-h1-size); text-wrap: balance' } } }),
        b.el('rings-who', 'div', { name: 'Introduction', styles: { base: { layout: 'stack', align: 'start', gap: tok('space.sm'), zIndex: 1, customCss: 'grid-column: 1; grid-row: 1; place-self: start end; max-width: min(15rem, 33%)' }, tablet: { customCss: 'max-width: none' }, phone: { customCss: 'max-width: none' } } }, [
          b.text('rings-lead', 'p', 'Five of us study housing, transport and work, and publish every table.', { name: 'Text', styles: { textStyle: tok('text.lead'), customCss: 'font-style: italic; text-wrap: pretty' } }),
          b.link('rings-reports', collectionLink('reports'), 'Read the reports', 'primary', { name: 'Button' })
        ]),
        b.el('rings-map', 'div', { name: 'Map', styles: { base: { layout: 'grid', gridTemplate: 'minmax(0, 1fr)', customCss: 'grid-column: 1; grid-row: 1; align-self: end' }, tablet: { customCss: 'align-self: stretch; grid-template-columns: minmax(0, 1fr)' }, phone: { customCss: 'align-self: stretch; grid-template-columns: minmax(0, 1fr)' } } }, [
          ring('two', 'Two miles', 10, ['min(60rem, 84vw)', '52rem', '40rem']),
          ring('mile', 'A mile', 20, ['min(30rem, 42vw)', '26rem', '20rem']),
          ring('half', 'Half a mile', 100, ['min(15rem, 21vw)', '13rem', '10rem']),
          b.el('rings-rents', 'ol', { name: 'Rents, nearest the terminal first', ariaLabel: 'Asking rent for a one-bedroom apartment in January 2026, nearest the container terminal first', styles: { base: { customCss: 'grid-column: 1; grid-row: 1; place-self: end stretch; display: flex; flex-direction: column-reverse; list-style-type: none; margin: 0; padding: 0; text-align: center' } } },
            lines.map(([id, height, ink], i) => b.el(`rent-${id}`, 'li', { name: RENTS[i][0], styles: { base: { color: tok(ink), customCss: place(height[0], i === 0) }, tablet: { customCss: place(height[1], i === 0) }, phone: { customCss: place(height[2], i === 0) } } }, [
              b.text(`rent-${id}-sum`, 'span', RENTS[i].at(-1)!, { name: 'Rent', styles: { base: { textStyle: tok('text.h1'), customCss: `font-size: ${id === 'near' ? 'min(2.9375rem, 3.8vw); line-height: 0.95' : 'min(3.5rem, 4.6vw); line-height: 1.1'}; font-variant-numeric: lining-nums; white-space: nowrap` }, tablet: { textStyle: tok('text.h2'), customCss: 'line-height: 1.1; font-variant-numeric: lining-nums; white-space: nowrap' }, phone: { textStyle: tok('text.h2'), customCss: 'line-height: 1.1; font-variant-numeric: lining-nums; white-space: nowrap' } } }),
              b.text(`rent-${id}-place`, 'span', id === 'near' ? 'Under ½ mile' : RENTS[i][0], { name: 'Distance', styles: ends.has(id) ? {
                base: { textStyle: tok('text.h3'), customCss: `font-size: ${id === 'near' ? 'min(1.875rem, 2.35vw)' : 'min(2.125rem, 2.65vw)'}; line-height: 1.1; white-space: nowrap` },
                tablet: { textStyle: tok('text.h3'), customCss: 'font-size: 1.375rem; line-height: 1.15; white-space: nowrap' },
                phone: { textStyle: tok('text.h3'), customCss: 'font-size: 1.125rem; line-height: 1.2; white-space: nowrap' }
              } : { base: { textStyle: tok('text.h3'), customCss: 'font-size: min(1.5rem, 1.9vw); font-weight: 400; line-height: 1.2' }, tablet: { textStyle: tok('text.body'), customCss: 'line-height: 1.2' }, phone: { textStyle: tok('text.small'), customCss: 'line-height: 1.25' } } })
            ]))
          )
        ])
      ]),
      b.text('rings-note', 'p', 'The median monthly asking rent for a one-bedroom apartment, January 2026, by distance from the container terminal, from listings on three rental sites. The rings are drawn to scale.', { name: 'What the map shows', styles: { base: { textStyle: tok('text.small'), customCss: 'align-self: center; text-align: center; max-width: 34rem; text-wrap: balance' } } })
    ] }
  });
}

/**
 * What ten years did to the rents: the four distances in order of rent in 2016 and again in 2026, each joined to itself
 * by a line. The order turned over, so the lines all cross at one point. They are plain boxes turned to an angle fixed
 * by the drawing's proportions, which each width of screen sets; the rents beside them are two lists, dearest first.
 */
function reversalSection(b: ContentBuilder): string {
  const PLACES = ['Under ½ mile', '½ to 1 mile', '1 to 2 miles', 'Rest of the city'];
  // [angle, length] of a line that climbs three places, and of one that climbs one: on the desktop's 5:2 drawing, a tablet's 2:1 and a phone's 2:5.
  const THREE = [['16.699deg', '104.4%'], ['20.556deg', '106.8%'], ['61.928deg', '212.5%']], ONE = [['5.711deg', '100.5%'], ['7.125deg', '100.78%'], ['32.005deg', '117.92%']];
  const up = (climb: string[][]) => climb.map(([angle, length]) => [`-${angle}`, length]);
  const CLIMB: Record<string, string[][]> = { near: up(THREE), mile: up(ONE), two: ONE, rest: THREE };
  const line = (id: string, name: string) => {
    const css = ([angle, length]: string[], thick: string, gap: string) =>
      `grid-column: 1; grid-row: 1; place-self: center; width: ${length}; height: ${id === 'near' ? thick : '2px'}; rotate: ${angle}; background-color: ${id === 'near' ? 'var(--so-color-brand)' : 'var(--so-color-muted)'}${id === 'near' ? `; box-shadow: 0 0 0 ${gap} var(--so-color-background)` : ''}`;
    return b.el(`line-${id}`, 'div', { name, styles: { base: { customCss: css(CLIMB[id][0], '10px', '6px') }, tablet: { customCss: css(CLIMB[id][1], '10px', '6px') }, phone: { customCss: css(CLIMB[id][2], '7px', '4px') } } }, []);
  };
  const year = (id: string, label: string, column: number, rows: [string, string, boolean][]) => [
    b.text(`${id}-year`, 'p', label, { name: 'Year', styles: { base: { textStyle: tok('text.h3'), customCss: `grid-column: ${column}; grid-row: 1; text-align: ${column === 1 ? 'end' : 'start'}` } } }),
    b.el(`${id}-rents`, 'ol', { name: `Rents in ${label}`, ariaLabel: `Asking rent in January ${label}, dearest first`, styles: { base: { customCss: `grid-column: ${column}; grid-row: 2; display: grid; grid-template-rows: repeat(4, minmax(0, 1fr)); list-style-type: none; margin: 0; padding: 0; text-align: ${column === 1 ? 'end' : 'start'}` } } },
      rows.map(([rent, where, nearest], i) => b.el(`${id}-${i}`, 'li', { name: where, styles: { base: { customCss: 'display: flex; flex-direction: column; justify-content: center' } } }, [
        b.text(`${id}-${i}-rent`, 'span', rent, { name: 'Rent', styles: { base: { textStyle: tok('text.h2'), ...(nearest ? { color: tok('color.brand') } : {}), customCss: 'line-height: 1.1; font-variant-numeric: lining-nums; white-space: nowrap' }, tablet: { textStyle: tok('text.story'), customCss: 'line-height: 1.1; font-variant-numeric: lining-nums; white-space: nowrap' }, phone: { textStyle: tok('text.h3'), customCss: 'line-height: 1.1; font-variant-numeric: lining-nums; white-space: nowrap' } } }),
        b.text(`${id}-${i}-place`, 'span', where, { name: 'Distance', styles: { textStyle: tok('text.small'), customCss: 'line-height: 1.25' } })
      ]))
    )
  ];
  const then = RENTS.map((row, i): [string, string, boolean] => [row[1], PLACES[i], i === 0]).reverse();
  const now = RENTS.map((row, i): [string, string, boolean] => [row[3], PLACES[i], i === 0]);
  return b.el('reversal', 'section', { name: 'Ten years of rents', styles: { base: { paddingInline: tok('container.gutter'), paddingBlockStart: tok('space.xl'), overflow: 'hidden' } } }, [
    b.el('reversal-column', 'div', { name: 'Column', styles: { base: { layout: 'stack', gap: tok('space.lg'), width: 'fill', maxWidth: tok('container.content'), marginInline: 'auto' } } }, [
      b.text('reversal-title', 'h1', 'The cheapest streets are now the dearest', { name: 'Title', styles: { base: { textStyle: tok('text.h1'), customCss: 'text-wrap: balance' } } }),
      b.el('reversal-key', 'div', { name: 'How to read it', styles: { base: { layout: 'stack', gap: tok('space.2xs') } } }, [
        b.text('reversal-label', 'h2', 'Rent rankings, dearest at the top', { name: 'Label', styles: { textStyle: tok('text.h3') } }),
        b.text('reversal-how', 'p', 'Each line follows one area’s rank, not its rent. Up means it overtook other areas; down means it was overtaken. Every rent rose.', { name: 'What up and down mean', styles: { textStyle: tok('text.body'), customCss: 'text-wrap: pretty' } })
      ]),
      b.el('reversal-chart', 'div', { name: 'Drawing', styles: { base: { customCss: 'display: grid; grid-template-columns: auto minmax(0, 1fr) auto; column-gap: 1.5rem; row-gap: 0.5rem' }, phone: { customCss: 'display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 7.5rem) minmax(0, 1fr); column-gap: 0.75rem; row-gap: 0.5rem' } } }, [
        ...year('then', '2016', 1, then),
        b.el('reversal-lines', 'div', { name: 'Lines', styles: { base: { customCss: 'grid-column: 2; grid-row: 2; display: grid; grid-template-columns: minmax(0, 1fr); aspect-ratio: 5 / 2' }, tablet: { customCss: 'grid-column: 2; grid-row: 2; display: grid; grid-template-columns: minmax(0, 1fr); aspect-ratio: 2 / 1' }, phone: { customCss: 'grid-column: 2; grid-row: 2; display: grid; grid-template-columns: minmax(0, 1fr); aspect-ratio: 2 / 5' } } }, [
          line('rest', 'The rest of the city'), line('two', 'One to two miles'), line('mile', 'Half a mile to a mile'), line('near', 'Under half a mile')
        ]),
        ...year('now', '2026', 3, now)
      ]),
      b.text('reversal-note', 'p', 'The median monthly asking rent for a one-bedroom apartment in January, by distance from the container terminal. The tables from two reports follow, each with its source. Reuse them freely, with credit.', { name: 'What the drawing shows', styles: { base: { textStyle: tok('text.lead'), maxWidth: '44rem', customCss: 'font-style: italic; text-wrap: pretty' } } })
    ])
  ]);
}

export const INSTITUTE_KIT: SiteKit = siteKit(
  {
    id: 'institute',
    name: 'Institute',
    description: 'For a research group or policy institute. Open with a city’s rents mapped in rings. Publish reports, show the tables and sources behind them, introduce the staff and their seminars, and take corrections and email subscriptions.',
    tags: ['research', 'think tank', 'policy', 'institute', 'research lab', 'reports', 'data', 'seminars', 'nonprofit', 'academic'],
    variation: 'late-edition',
    siteTypes: ['publication', 'other'],
    sampleSiteName: 'Harbor Policy Lab',
    siteDescription: '{siteName} is a five-person research group studying housing, transport and work in Harbor City, and publishing its data tables with their sources.',
    pages: [
      kitPage({ key: 'home', title: 'Home', route: '/' }, (b) => [
        // The answer to the headline, drawn from the Data page's own table and whole inside the first screen.
        ringsSection(b),
        // After the one answer, everything else the staff has asked: the newest reports by their questions, in one breath.
        questionsSection(b),
        // How the work is done, told by the page's own figure: what it is, who counted it, who checked it and who did not pay.
        traceSection(b),
        // A section of its own: it opens with one line, its heading at the level of the page's other sections, centred
        // on the page's axis (REVIEW.md D11).
        // The masthead's action comes here (SIGNUP).
        signupSection(
          b,
          {
            heading: 'One email when a report is published',
            headingLevel: 'h2',
            lead: 'About six a year, each with the summary and a link to the data. Nothing else.',
            submitLabel: 'Sign up',
            privacyNotice: [{ type: 'p', spans: [{ text: 'We use your address for report alerts. Each email includes an unsubscribe link.' }] }],
            alternativeLabel: 'Or write to lab@example.com',
            alternativeLink: { type: 'email', target: 'lab@example.com' },
            align: 'spread'
          },
          { anchor: 'signup', width: 'default' }
        )
      ]),
      kitPage({ key: 'people', title: 'People', route: '/people/', description: 'The people who research and write for {siteName} and the dates of their open seminars.' }, (b) => [
        // The staff by what hangs on each one's hook: five pictures along one rail, each over a sentence.
        b.place('team.grid', {
          eyebrow: '',
          heading: 'Five people, and what each one takes to work',
          headingLevel: 'h1',
          lead: 'Nobody checks their own figures: every report has a lead author, and a second reader on the staff.',
          people: [
            { portrait: sampleRef('hook-keys'), name: 'Lena Ortiz', role: 'Director', bio: 'leads the housing work and edits every report before its second reader sees it.', link: NO_LINK },
            { portrait: sampleRef('hook-calculator'), name: 'Sam Adeyemi', role: 'Data editor', bio: 'builds the tables, keeps the Data page and answers questions about how a figure was counted.', link: NO_LINK },
            { portrait: sampleRef('hook-flask'), name: 'Ruth Kimani', role: 'Transport research', bio: 'studies the buses and ferries, and spends more nights at bus stops than anyone should.', link: NO_LINK },
            { portrait: sampleRef('hook-hard-hat'), name: 'Tom Bell', role: 'Work and wages', bio: 'researches shift work at the port and in the warehouses around it.', link: NO_LINK },
            { portrait: sampleRef('hook-pencil'), name: 'Mira Chen', role: 'Editor', bio: 'turns drafts into reports people finish reading, and looks after the email list.', link: NO_LINK }
          ]
        }, { variant: { layout: 'sentences' } }),
        // Then one of them by the question they last answered.
        researcherSection(b),
        // Who pays and who decides: the Institute's independence as a bill.
        billSection(b),
        b.place('content.schedule', {
          note: seminarNote,
          actionLabel: 'Request a seat by email',
          actionLink: { type: 'email', target: 'lab@example.com' }
        }, { anchor: 'seminars' })
      ]),
      kitPage({ key: 'data', title: 'Data', route: '/data/', description: 'The tables behind the reports of {siteName}, with their sources.' }, (b) => [
        // The first table drawn: ten years turned the order of its rows upside down.
        reversalSection(b),
        b.place('data.table', {
          eyebrow: '',
          heading: 'Asking rents near the port',
          lead: 'Source: one-bedroom listings {siteName} collected from three rental sites in the first week of January each year, with streets grouped by distance from the terminal gate. From the report Rents near the port, 2016 to 2026.',
          caption: 'Median monthly asking rent for a one-bedroom apartment, by distance from the container terminal',
          table: table(RENTS_HEAD, RENTS),
          rowHeaders: true
        }, { variant: { layout: 'margin', stress: 'last' } }),
        b.place('data.table', {
          eyebrow: '',
          heading: 'Who rides the night buses',
          lead: 'Source: {siteName}’s rider survey on four night routes, October 2026, described in the report, Who rides the night buses. Each rider gave one main reason, so every route adds up to 100 percent.',
          caption: 'The main reason riders gave for traveling after midnight, by route',
          table: table(RIDERS_HEAD, RIDERS),
          rowHeaders: true
        }, { variant: { layout: 'margin', stress: 'first' } }),
        b.place('content.sources', {
          heading: 'How the figures were counted',
          lead: 'The data editor can send you the files. When we correct a table we put the date and the change in its source line.',
          items: [
            {
              title: 'Rental listings near the terminal',
              credit: 'Lena Ortiz and Sam Adeyemi, checked by Ruth Kimani',
              note: 'We grouped the streets by distance from the gate. For each group we took the middle asking rent, so a single expensive listing makes little difference.',
              linkText: 'Request the rent figures',
              link: { type: 'email', target: 'data@example.com' }
            },
            {
              title: 'The night bus survey',
              credit: 'Ruth Kimani, checked by Sam Adeyemi',
              note: 'We counted replies on each route separately. Of every hundred people who answered on the N9, 69 were on their way to work or coming home.',
              linkText: 'Request the rider counts',
              link: { type: 'email', target: 'data@example.com' }
            }
          ]
        }, { variant: { tone: 'muted' }, anchor: 'method' })
      ]),
      kitPage({ key: 'contact', title: 'Contact', route: '/contact/', description: 'Contact {siteName}.' }, (b) => [
        // What people write to a research group about: a correction, as a sentence to finish. Not connected to any form
        // service until the author connects it.
        b.place('contact.form', {
          eyebrow: '',
          heading: 'Did we get something wrong?',
          headingLevel: 'h1',
          lead: 'We correct mistakes in the open: a corrected table says so in its source line, with the date and what changed.',
          endpoint: '',
          accessKey: '',
          fields: [
            { label: 'In', name: 'report', type: 'text', required: true, placeholder: 'a report or a table' },
            { label: 'you say', name: 'quote', type: 'text', required: true, placeholder: 'the words or the figure' },
            { label: 'My name is', name: 'name', type: 'text', required: true, placeholder: 'your name' },
            { label: 'Answer me at', name: 'email', type: 'email', required: true, placeholder: 'your email' },
            { label: 'What it should say, and how I know:', name: 'message', type: 'textarea', required: true, placeholder: 'the right figure, and where you found it' }
          ],
          submitLabel: 'Send the correction',
          privacyNotice: [
            {
              type: 'p',
              spans: [
                { text: 'We use your details to check the correction and reply. We leave your name off the public record. You can also email ' },
                { text: 'lab@example.com', link: { type: 'email', target: 'lab@example.com' } },
                { text: '.' }
              ]
            }
          ]
        }, { variant: { layout: 'sentence' }, overrides: { root: { base: { paddingBlockStart: tok('space.2xl') } }, form: { base: { 'var:sentenceScale': 120 }, phone: { 'var:sentenceScale': 100 } } } }),
        // For everything else, its desks.
        b.place('contact.details', {
          eyebrow: '',
          heading: 'For anything else, ask a desk',
          headingLevel: 'h2',
          lead: 'If you are unsure who to ask, write to General. We’ll pass your message to the right person.',
          items: [
            { icon: 'mail', label: 'General', note: 'For seminar bookings, visits and speaking invitations.', value: 'lab@example.com', link: { type: 'email', target: 'lab@example.com' } },
            { icon: 'file-text', label: 'Data', note: 'Include the table number and the year of the figures.', value: 'data@example.com', link: { type: 'email', target: 'data@example.com' } },
            { icon: 'megaphone', label: 'Press', note: 'Tell us your deadline and time zone.', value: 'press@example.com', link: { type: 'email', target: 'press@example.com' } },
            { icon: 'map', label: 'Office', note: 'Please arrange a visit before you travel.', value: 'Third floor, 40 Quay Street, Harbor City', link: NO_LINK }
          ]
        }, { variant: { layout: 'lines' } })
      ]),
      // The search page the masthead's start side links to (REVIEW.md D13); it is not in the menu.
      kitPage({ key: 'search', title: 'Search', route: '/search/', description: 'Search {siteName}.' }, (b) => [
        b.place('site.search', {
          eyebrow: '',
          heading: 'Search the reports',
          headingLevel: 'h1',
          lead: 'Every report, data note and method {siteName} has published. Search by a word, a place or a figure you remember.',
          placeholder: 'A title, a place or a figure',
          suggestions: [{ term: 'Rents' }, { term: 'Shift work' }, { term: 'Ferry fares' }]
        }),
        // What a search is for, shown before one is made: the same word, and the two reports it can mean.
        b.el('words', 'section', { name: 'One word, two reports', styles: { base: { paddingInline: tok('container.gutter'), paddingBlockEnd: tok('space.section') } } }, [
          b.el('words-column', 'div', { name: 'Column', styles: { base: { layout: 'stack', gap: tok('space.3xl'), width: 'fill', maxWidth: tok('container.content'), marginInline: 'auto' }, phone: { gap: tok('space.2xl') } } }, [
            b.text('words-heading', 'h2', 'One word can lead to two reports.', { name: 'Heading', styles: { base: { textStyle: tok('text.h3'), customCss: 'font-style: italic; font-weight: 400' } } }),
            wordRow(b, 'terminal', 'terminal'),
            wordRow(b, 'bus', 'buses')
          ])
        ])
      ])
    ],
    collections: [
      {
        key: 'reports',
        settings: {
          name: 'Reports',
          singularName: 'Report',
          route: '/reports/',
          kind: 'editorial',
          taxonomies: {
            categories: { label: 'Subjects', terms: { housing: { label: 'Housing' }, transport: { label: 'Transport' }, work: { label: 'Work' } } },
            tags: { label: 'Tags', terms: { rents: { label: 'Rents' }, buses: { label: 'Buses' }, ferries: { label: 'Ferries' }, shifts: { label: 'Shift work' }, terminal: { label: 'The terminal' } } }
          },
          // The one figure each report is remembered by, which the Reports page leads with.
          fields: {
            figure: { type: 'string', label: 'Key figure', default: '' },
            // Beside the words it is searched by, on the Search page.
            question: { type: 'string', label: 'The question it answers', default: '' },
            figureUnit: { type: 'string', label: 'Key figure’s unit', default: '' },
            figureMeaning: { type: 'string', label: 'What the figure is', default: '', multiline: true },
            // What a reader needs to check it, in the report's margin.
            checkedBy: { type: 'string', label: 'Checked by', default: '' },
            source: { type: 'string', label: 'Source', default: '', multiline: true },
            tables: { type: 'link', label: 'Where its tables are', default: NO_LINK }
          }
        },
        entryLayout: 'report',
        archiveLayout: 'findings',
        inMenu: true,
        entries: [
          {
            title: 'Rents near the port, 2016 to 2026',
            // A window for every ten dollars: 105 in 2016, 81 more by 2026.
            featuredImage: sampleRef('rent-windows'),
            terms: { categories: ['housing'], tags: ['rents', 'terminal'] },
            publishedAt: '2026-11-18',
            draft: false,
            authors: [{ credit: 'Lena Ortiz' }, { credit: 'Sam Adeyemi' }],
            excerpt: 'Asking rents within half a mile of the container terminal rose by more than three quarters, the most of any distance band we measured. Ten years of listings, matched to the streets they came from.',
            values: { question: 'What does it cost to live near the terminal?', figure: '$1,860', figureUnit: 'a month', figureMeaning: 'The asking rent for a one-bedroom apartment within half a mile of the terminal', checkedBy: 'Ruth Kimani', source: 'One-bedroom listings on three rental sites, first week of January, 2016 to 2026. Each figure is the median of its distance band.', tables: pageLink('data') },
            body: [
              'In 2016 the streets closest to the container terminal were the cheapest place to rent a one-bedroom apartment in Harbor City. Ten years later they are the most expensive.',
              '## What we did',
              'We collected every one-bedroom listing on three rental sites in the first week of January, each year from 2016 to 2026, and matched each to its street. We then grouped the streets by their distance from the terminal gate and took the median of each group.',
              'Listings are asking rents, not what tenants pay. They show the price a new tenant meets, which is where a rise shows first.',
              'The building at the top of this page has a window for every ten dollars: 105 of them in 2016, and 81 more now.',
              '## What we found',
              markdownTable(RENTS_HEAD, RENTS.map(([band, ...years]) => [band, ...years.slice(0, -1), `**${years.at(-1)}**`])),
              'Rents in the band closest to the terminal rose by more than three quarters over the decade. In the rest of the city they rose by about a quarter.',
              '## What it means',
              'The order has turned over. In 2016 the streets nearest the port were the cheapest band in the table. They are now the dearest, and every band farther out costs less than the one before it.'
            ].join('\n\n')
          },
          {
            title: 'Who rides the night buses',
            terms: { categories: ['transport'], tags: ['buses', 'shifts'] },
            publishedAt: '2026-10-28',
            draft: false,
            authors: [{ credit: 'Ruth Kimani' }],
            // The finding drawn: 69 percent of the bus's window is lit.
            featuredImage: sampleRef('night-bus'),
            excerpt: 'Most riders after midnight are going to or from work. A survey on four night routes, and what it says about where the next cuts should not fall.',
            values: { question: 'Who takes the bus after midnight?', figure: '69%', figureUnit: 'of riders', figureMeaning: 'On the N9 night bus are going to or from work', checkedBy: 'Sam Adeyemi', source: 'Our own rider survey on routes N1, N4, N7 and N9, October 2026. Each rider gave one main reason.', tables: pageLink('data') },
            body: [
              'Night buses are the first thing a transit budget looks at when it needs to save money, because so few people seem to ride them.',
              'We spent October on four night routes and asked every rider who would talk to us why they were traveling. Most were going to work or coming home from it.',
              '## What we found',
              markdownTable(RIDERS_HEAD, RIDERS),
              'Work is the first reason on all four routes, from 58 percent of riders on the N7 to 71 percent on the N1. Visiting family or friends comes second on each.',
              '## What it means',
              'A night bus looks empty from the curb, and it is carrying the people who open the city in the morning. Counting riders alone misses that, so a cut made by headcount falls on them first.',
              'The table is on the Data page too, with its source and how it was counted.'
            ].join('\n\n')
          },
          {
            title: 'Shift work at the terminal',
            // A container for every hour: 96 of notice, then the twelve of the shift.
            featuredImage: sampleRef('shift-notice'),
            terms: { categories: ['work'], tags: ['shifts', 'terminal'] },
            publishedAt: '2026-09-30',
            draft: false,
            authors: [{ credit: 'Tom Bell' }],
            excerpt: 'Twelve-hour shifts, rotas posted four days ahead, and what that does to childcare, second jobs and sleep.',
            values: { question: 'How much notice do shift workers get?', figure: '4', figureUnit: 'days', figureMeaning: 'Between the rota going up at the terminal and the first shift on it', checkedBy: 'Lena Ortiz', source: 'Interviews with forty people who work at the terminal, summer 2026.' },
            body: [
              'The terminal runs around the clock, and so do the people who work there. We interviewed forty of them over the summer about how their shifts are set.',
              'The rota is posted four days ahead. Almost everyone we spoke to said that was the hardest part of the job: harder than the hours, harder than the weather. In the drawing a container is an hour: ninety-six of notice, then the twelve of the shift.',
              '## What four days does',
              'A shift is twelve hours. With four days’ notice there is no telling a childminder which nights to keep, and no promising a second employer anything at all.',
              'Most people had an arrangement: a sister, a neighbor, a swap with someone on the other crew. The rota works because of arrangements it never mentions.',
              '## What it means',
              'Nobody we spoke to asked for shorter shifts first. They asked to know sooner.'
            ].join('\n\n')
          },
          {
            title: 'Ferry fares and the east side',
            terms: { categories: ['transport'], tags: ['ferries', 'buses'] },
            publishedAt: '2026-08-26',
            draft: false,
            authors: [{ credit: 'Ruth Kimani' }],
            featuredImage: sampleRef('ferry-minutes'),
            excerpt: 'The ferry is the fastest way across the harbor and the most expensive. Who pays the fare, who takes the long way round, and what a single fare would change.',
            values: { question: 'Who pays for the ferry, and who takes the bus?', figure: '11', figureUnit: 'minutes', figureMeaning: 'To cross the harbor by ferry. The bus takes forty', checkedBy: 'Sam Adeyemi', source: 'A hundred east side commuters, followed for one week.' },
            body: [
              'For people on the east side of the harbor the ferry takes eleven minutes to reach the city center. The bus takes forty, and costs a third as much. At a dot a minute, the bus has twenty-nine still to go when the ferry lands.',
              'We followed a hundred commuters for a week to see which they chose, and why.',
              '## What we found',
              markdownTable(['Way across', 'Time', 'Fare'], [['Ferry', '11 minutes', '$4.50'], ['Bus', '40 minutes', '$1.50']]),
              'The choice was made by the fare and not by the clock. People who could pay took the ferry both ways; many of the rest took it one way only, in the morning, when being late costs the most.',
              '## What a single fare would change',
              'One fare for either crossing would not make the ferry faster. It would let the people with the longest days choose the shorter one.'
            ].join('\n\n')
          }
        ]
      }
    ]
  },
  {
    header: (b) => [
      b.place('shell.header', {
        siteName: '{siteName}',
        links: [
          { label: 'Reports', link: collectionLink('reports') },
          { label: 'People', link: pageLink('people') },
          { label: 'Contact', link: pageLink('contact') }
        ],
        // The nameplate's sides (REVIEW.md D13), each for a task the section row does not offer: search and the data at
        // the start, the tables a reader reuses rather than a section they read, so the data leaves the row for the
        // utility side; at the end the outlined action, the email sign-up on Home. Search shows once the site has a
        // search page.
        showSearch: true,
        startLabel: 'Data and sources',
        startLink: pageLink('data'),
        // A no-break space: on a phone the label stays on one line beside Menu, and a long site name wraps instead.
        ctaLabel: 'Get\u00a0reports',
        ctaLink: SIGNUP
      })
    ],
    footer: (b) => [
      b.place('shell.footer', {
        siteName: '{siteName}',
        tagline: 'Free to reuse with credit.',
        linksHeading: 'Read',
        links: [
          { label: 'Reports', link: collectionLink('reports'), column: '1' },
          { label: 'Data', link: pageLink('data'), column: '1' },
          { label: 'People', link: pageLink('people'), column: '1' },
          { label: 'Seminars', link: { ...pageLink('people'), anchor: 'seminars' }, column: '1' },
          { label: 'Contact', link: pageLink('contact'), column: '1' }
        ],
        contact: [
          { label: 'lab@example.com', link: { type: 'email', target: 'lab@example.com' } },
          { label: 'Third floor, 40 Quay Street, Harbor City', link: NO_LINK }
        ],
        copyright: '© {year} {siteName}. Independent research on housing, transport and work in Harbor City.'
      }, { variant: { layout: 'statement' }, overrides: { tagline: { base: { color: tok('color.accent') } } } })
    ]
  }
);
