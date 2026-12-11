/**
 * Mullion's layout for a journal or an essay, set as a monograph spread. The title block is the project page's: the
 * title and standfirst in the first half of the row and the essay's particulars (who wrote it, when, how long
 * it takes, where it is filed) as compact ruled rows in the second. Under it the picture takes the first half and the
 * text the second, on the particulars' edge, so the first lines are read in the first screen however tall the
 * picture is; the picture holds its place while the text runs past it. The essay ends with the way on, ruled off and
 * hung on the same edge: the essays before and after it, each named by its title. Phones and tablets stack it all in
 * reading order. Every element reads the entry through `{ $entry: field }`.
 */
import { tok } from '@catalogue/dsl';
import { collectionLayout } from '@catalogue/content-dsl';
import type { ContentBuilder } from '@catalogue/content-dsl';

/** A link that fills a 44px tap target (WCAG 2.5.5), its words on the line's start. */
const TAP_TARGET = 'display: inline-flex; align-items: center; min-height: 44px; min-width: 44px';

/** The share of twelve columns the title takes beside the particulars, and the picture beside the text. */
const SHARE = 6;

/** The page's twelve columns at its content width, as layout.split and the site grid draw them. */
const GRID = 'display: grid; grid-template-columns: repeat(12, minmax(0, 1fr)); column-gap: var(--so-grid-gutter)';

/** The text's widest line: under 70 characters of the body text. */
const MEASURE = '33rem';

/** One of the particulars: a small label beside its value on a hairline, shown only while the essay has a value. */
function particular(b: ContentBuilder, id: string, label: string, value: string, opts: { date?: boolean; links?: boolean } = {}): string {
  const binding = { $entry: value };
  const dt = b.text(`${id}-label`, 'dt', label, { name: 'Label', styles: { base: { textStyle: tok('text.small'), color: tok('color.muted') } } });
  const dd = opts.links
    ? b.el(`${id}-value`, 'dd', { name: 'Value', styles: { base: { textStyle: tok('text.small'), minWidth: '0px' } } }, [b.rich(`${id}-links`, binding, { name: 'Links' })])
    : b.text(`${id}-value`, 'dd', binding, {
        name: 'Value',
        ...(opts.date ? { datetime: binding } : {}),
        styles: { base: { textStyle: tok('text.small'), minWidth: '0px' } }
      });
  return b.el(
    id,
    'div',
    {
      name: label,
      when: binding,
      styles: {
        base: {
          paddingBlock: tok('space.xs'),
          borderBlockEnd: tok('border.default'),
          customCss: 'display: grid; grid-template-columns: minmax(0, 6.5rem) minmax(0, 1fr); column-gap: var(--so-space-md); align-items: baseline'
        },
        phone: { paddingBlock: tok('space.2xs') }
      }
    },
    [dt, dd]
  );
}

/**
 * The title block: intro.page as the project page sets it (title, standfirst), with the trail back to the journal
 * above the title as small muted text, and the particulars beside it
 * as compact ruled rows under one firm rule, as a project's facts are. Phones stack them, title first, with less room
 * above, so the picture or the text starts in the first screen.
 */
function header(b: ContentBuilder): string {
  const intro = b.place(
    'intro.page',
    { eyebrow: '', heading: { $entry: 'title' }, headingLevel: 'h1', lead: { $entry: 'excerpt' }, showBreadcrumbs: true },
    { overrides: { content: { base: { borderBlockEnd: 'none', paddingBlockEnd: '0px' } } } }
  );
  const particulars = b.el(
    'particulars',
    'dl',
    { name: 'Particulars', styles: { base: { layout: 'stack', gap: '0px', borderBlockStart: tok('border.strong') } } },
    [
      particular(b, 'author', 'Written by', 'author'),
      particular(b, 'published', 'Published', 'publishedAt', { date: true }),
      particular(b, 'reading', 'Reading time', 'readingTime'),
      particular(b, 'filed', 'Filed under', 'terms.categories.links', { links: true })
    ]
  );
  return b.place('layout.split', {}, {
    name: 'Title and particulars',
    slots: { primary: [intro], secondary: [particulars] },
    variant: { side: 'start', divider: 'none' },
    overrides: {
      root: {
        base: { paddingBlockStart: tok('space.2xl'), paddingBlockEnd: tok('space.xl') },
        phone: { paddingBlockStart: tok('space.md'), paddingBlockEnd: tok('space.lg') }
      },
      container: { base: { 'var:primaryShare': SHARE }, phone: { rowGap: tok('space.md') } }
    }
  });
}

/** The essay's text at a reading measure. */
function text(b: ContentBuilder, id: string, column: string): string {
  return b.el(
    `${id}-column`,
    'div',
    {
      name: 'Reading column',
      styles: {
        base: { width: 'fill', maxWidth: MEASURE, customCss: `grid-column: ${column}` },
        tablet: { customCss: 'grid-column: 1 / -1' },
        phone: { customCss: 'grid-column: 1 / -1' }
      }
    },
    [b.rich(`${id}-body`, { $entry: 'body' }, { name: 'Text', when: { $entry: 'body' } })]
  );
}

/**
 * The spread: the picture on the first half and the text on the second. On a wide screen the picture stays in view,
 * no taller than the screen, while the text runs past it; narrower screens set it as a landscape plate over the text.
 * An essay with no picture has its text on the title's edge instead of beside an empty half.
 */
function spread(b: ContentBuilder): string[] {
  const picture = b.image('picture', { $entry: 'featuredImage' }, {
    name: 'Featured picture',
    styles: {
      base: {
        objectFit: 'cover',
        objectPosition: '50% 50%',
        radius: tok('radius.md'),
        // Held in view below the site's header while the text runs past. At its own proportions, no taller than the
        // text it sits beside usually runs or the screen, so an upright picture stands narrower in its half rather
        // than pushing the way on far below the last line.
        position: 'sticky',
        top: 'calc(var(--so-header-offset, 4.5rem) + 1.5rem)',
        alignSelf: 'start',
        customCss: `grid-column: 1 / span ${SHARE}; justify-self: start; width: auto; max-width: 100%; max-height: min(34rem, calc(100vh - var(--so-space-3xl) * 2))`
      },
      // A landscape plate over the text, low enough that the first lines follow it into the screen.
      tablet: { position: 'static', width: 'fill', aspectRatio: '3/2', customCss: 'grid-column: 1 / -1; max-height: min(22rem, 40vh)' },
      phone: { position: 'static', width: 'fill', aspectRatio: '3/2', customCss: 'grid-column: 1 / -1; max-height: min(15rem, 26vh)' }
    }
  });
  const room = { paddingInline: tok('container.gutter'), paddingBlockEnd: tok('space.2xl') };
  const grid = (id: string, children: string[]) =>
    b.el(id, 'div', {
      name: 'Columns',
      styles: {
        base: { width: 'fill', maxWidth: tok('container.content'), marginInline: 'auto', rowGap: tok('space.xl'), customCss: GRID },
        phone: { rowGap: tok('space.md') }
      }
    }, children);
  const pictured = b.el('spread', 'div', { name: 'Picture and text', when: { $entry: 'featuredImage' }, styles: { base: room } }, [
    grid('spread-columns', [picture, text(b, 'spread', `${SHARE + 1} / -1`)])
  ]);
  const alone = b.el('text', 'div', { name: 'Text', unless: { $entry: 'featuredImage' }, styles: { base: room } }, [grid('text-columns', [text(b, 'text', '1 / span 8')])]);
  return [pictured, alone];
}

/**
 * The way on, ruled off and hung on the text's edge: the essays before and after this one, each a row named by its
 * title. An essay alone in its collection shows neither.
 */
function more(b: ContentBuilder): string {
  // The way on by subject, after the neighbours: the essay's categories, each a link to its archive.
  const topic = b.el('topic-row', 'li', { name: 'Category', when: { $entry: 'terms.categories.links' }, styles: { base: { layout: 'row', wrap: true, align: 'center', columnGap: tok('space.xs'), borderBlockEnd: tok('border.default') } } }, [
    b.text('topic-label', 'span', 'Browse', { name: 'Label', styles: { base: { textStyle: tok('text.body'), color: tok('color.muted') } } }),
    b.rich('topic-links', { $entry: 'terms.categories.links' }, { name: 'Links', styles: { base: { textStyle: tok('text.body') } } })
  ]);
  const step = (id: 'prev' | 'next', name: string) =>
    b.el(`${id}-row`, 'li', { name, when: { $entry: `${id}Entry` }, styles: { base: { borderBlockEnd: tok('border.default') } } }, [
      b.link(id, { $entry: `${id}Entry` }, { $entry: `${id}Entry.label` }, 'link', {
        name,
        styles: { base: { textStyle: tok('text.body'), paddingBlock: tok('space.2xs'), customCss: TAP_TARGET } }
      })
    ]);
  const list = b.el(
    'more-list',
    'ul',
    {
      name: 'Links',
      styles: {
        base: { layout: 'stack', gap: '0px', width: 'fill', maxWidth: MEASURE, customCss: `grid-column: ${SHARE + 1} / -1; list-style-type: none; margin: 0px; padding: 0px` },
        tablet: { customCss: 'grid-column: 1 / -1; list-style-type: none; margin: 0px; padding: 0px' },
        phone: { customCss: 'grid-column: 1 / -1; list-style-type: none; margin: 0px; padding: 0px' }
      }
    },
    [step('prev', 'Previous entry'), step('next', 'Next entry'), topic]
  );
  const heading = b.text('more-heading', 'h2', 'More from the journal', {
    name: 'Heading',
    styles: {
      base: { textStyle: tok('text.small'), color: tok('color.muted'), paddingBlockStart: tok('space.xs'), customCss: `grid-column: 1 / span ${SHARE}` },
      tablet: { customCss: 'grid-column: 1 / -1' },
      phone: { customCss: 'grid-column: 1 / -1' }
    }
  });
  return b.el(
    'more',
    'nav',
    { name: 'Previous and next', ariaLabel: { $entry: 'entryNavLabel' }, when: { $entry: 'entryNavLabel' }, styles: { base: { paddingInline: tok('container.gutter'), paddingBlockEnd: tok('space.xl') } } },
    [
      b.el(
        'more-columns',
        'div',
        {
          name: 'Columns',
          styles: {
            base: { width: 'fill', maxWidth: tok('container.content'), marginInline: 'auto', rowGap: tok('space.xs'), borderBlockStart: tok('border.default'), customCss: GRID }
          }
        },
        [heading, list]
      )
    ]
  );
}

export const ARTICLE_LAYOUT = collectionLayout(
  {
    id: 'article',
    name: 'Article',
    description: 'The title and standfirst beside the essay’s particulars across a hairline, then the picture beside the text at a reading measure, and the essays before and after it.',
    tags: ['journal', 'article', 'post', 'news', 'essay', 'insight'],
    target: 'entry',
    kind: 'editorial'
  },
  (b) => [b.el('article', 'article', { name: 'Article' }, [header(b), ...spread(b), more(b)])]
);
