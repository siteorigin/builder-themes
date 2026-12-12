/** A site study. The ground line of the drawing is the rule above the title block. */
import { tok } from '@catalogue/dsl';
import { collectionLayout, type ContentBuilder } from '@catalogue/content-dsl';

const PAGE = { width: 'fill', maxWidth: tok('container.content'), marginInline: 'auto' };
const LABEL = { textStyle: tok('text.small'), color: tok('color.muted') };

/**
 * The seven elevations share a 2:1 sheet. The ground falls between 77% and 82% of its height.
 * On wide screens leave the top 9% and the blank foot outside the frame. On phones enlarge the
 * drawing, keeping the span from the first terrace to the last eave, and trim just the blank foot.
 */
function drawing(b: ContentBuilder): string {
  const image = b.image('drawing', { $entry: 'field.drawing' }, {
    name: 'Weather drawing',
    styles: {
      base: { width: 'fill', aspectRatio: '8/3', objectFit: 'cover', objectPosition: '50% 35%' },
      phone: { aspectRatio: '7/5', objectPosition: '35% 50%' }
    }
  });
  return b.el('sheet', 'div', {
    name: 'Elevation',
    when: { $entry: 'field.drawing' },
    styles: { phone: { aspectRatio: '8/5', overflow: 'hidden' } }
  }, [image]);
}

/** The small line belongs to the whole sheet. The two large lines below it can wrap independently. */
function title(b: ContentBuilder): string {
  const register = b.el('register', 'div', {
    name: 'Study and site',
    collapseEmpty: true,
    styles: {
      base: { ...LABEL, layout: 'grid', gridTemplate: 'repeat(12, minmax(0, 1fr))', columnGap: tok('grid.gutter'), customCss: 'font-variant-numeric: tabular-nums' },
      phone: { gridTemplate: 'minmax(0, 1fr) auto' }
    }
  }, [
    b.text('plate', 'p', { $entry: 'field.plate' }, {
      name: 'Study',
      when: { $entry: 'field.plate' },
      styles: { base: { textStyle: tok('text.eyebrow'), color: tok('color.text'), customCss: 'grid-column: 1 / 8' }, phone: { customCss: 'grid-column: 1' } }
    }),
    b.text('place', 'p', { $entry: 'field.place' }, {
      name: 'Site',
      when: { $entry: 'field.place' },
      styles: { base: { customCss: 'grid-column: 8 / 12' }, phone: { hidden: true } }
    }),
    b.text('year', 'p', { $entry: 'field.year' }, {
      name: 'Year',
      when: { $entry: 'field.year' },
      styles: { base: { customCss: 'grid-column: -2 / -1; text-align: end' }, phone: { maxWidth: '8em' } }
    })
  ]);
  const heading = b.text('title', 'h1', { $entry: 'title' }, {
    name: 'Project',
    styles: {
      base: { textStyle: tok('text.display'), customCss: 'grid-column: 1 / 8; font-size: calc(var(--so-text-display-size) * 1.25)' },
      phone: { customCss: 'grid-column: 1 / -1' }
    }
  });
  const note = (id: string, field: string) => b.text(id, 'p', { $entry: field }, {
    name: 'Site observation',
    when: { $entry: field },
    styles: {
      base: { textStyle: tok('text.h3'), maxWidth: '24em', customCss: 'grid-column: 8 / -1; text-wrap: pretty' },
      phone: { customCss: 'grid-column: 1 / -1' }
    }
  });
  const words = b.el('words', 'div', {
    name: 'Title and observation',
    styles: {
      base: { layout: 'grid', gridTemplate: 'repeat(12, minmax(0, 1fr))', columnGap: tok('grid.gutter'), rowGap: tok('space.md') },
      phone: { gridTemplate: 'minmax(0, 1fr)' }
    }
  }, [
    heading,
    note('weather', 'field.weather'),
    b.el('summary', 'div', {
      name: 'Summary without a weather note',
      unless: { $entry: 'field.weather' },
      collapseEmpty: true,
      styles: { base: { customCss: 'grid-column: 8 / -1' }, phone: { customCss: 'grid-column: 1 / -1' } }
    }, [note('excerpt', 'excerpt')])
  ]);
  return b.el('title-block', 'div', {
    name: 'Title block',
    styles: {
      base: { ...PAGE, layout: 'stack', gap: tok('space.sm'), paddingBlockStart: tok('space.md'), paddingBlockEnd: tok('space.3xl') },
      phone: { paddingBlockStart: tok('space.xs'), paddingBlockEnd: tok('space.xl') }
    }
  }, [register, words]);
}

/** First the whole building. The featured picture is the same view the visitor chose in Projects. */
function exterior(b: ContentBuilder): string {
  return b.el('view', 'figure', {
    name: 'Whole building',
    when: { $entry: 'featuredImage' },
    styles: { ...PAGE, layout: 'stack', gap: tok('space.sm') }
  }, [
    b.image('exterior', { $entry: 'featuredImage' }, {
      name: 'Exterior',
      styles: { base: { width: 'fill', objectFit: 'cover' }, phone: { aspectRatio: '3/2', objectPosition: '36% 50%' } }
    }),
    b.text('caption', 'figcaption', { $entry: 'field.view' }, {
      name: 'Exterior caption',
      when: { $entry: 'field.view' },
      styles: LABEL
    })
  ]);
}

/** The decision and the particulars share a margin beside the closer views. */
function detail(b: ContentBuilder): string {
  const decision = b.rich('decision', { $entry: 'body' }, {
    name: 'Design decision',
    when: { $entry: 'body' },
    styles: { base: { textStyle: tok('text.h3'), maxWidth: '23em' }, phone: { textStyle: tok('text.lead') } }
  });
  const facts = b.place('block.facts', { heading: '', items: { $entry: 'field.facts' } }, {
    name: 'Particulars',
    variant: { layout: 'compact' }
  });
  const pictures = b.place('media.gallery', { images: { $entry: 'field.pictures' } }, {
    name: 'Closer views',
    variant: { layout: 'sequence' }
  });
  return b.place('layout.split', {}, {
    name: 'Design and detail',
    slots: { primary: [decision, facts], secondary: [pictures] },
    overrides: {
      root: { base: { paddingBlock: tok('space.3xl') }, phone: { paddingBlock: tok('space.2xl') } },
      container: { base: { 'var:primaryShare': 5 } },
      primary: { base: { gap: tok('space.2xl') }, phone: { gap: tok('space.xl') } }
    }
  });
}

/** A page turn. The next title has the same scale as the one at the head of the sheet. */
function onward(b: ContentBuilder): string {
  const step = (side: 'prev' | 'next', label: string) => {
    const next = side === 'next';
    return b.el(side, 'div', {
      name: label,
      when: { $entry: `${side}Entry` },
      styles: { layout: 'stack', align: 'start', minWidth: '0px' }
    }, [
      b.text(`${side}-label`, 'p', label, { styles: LABEL }),
      b.link(`${side}-link`, { $entry: `${side}Entry` }, { $entry: `${side}Entry.title` }, next ? 'text' : 'plain', {
        name: label,
        ariaLabel: { $entry: `${side}Entry.label` },
        styles: { textStyle: tok(next ? 'text.display' : 'text.h3'), minHeight: '44px', maxWidth: '100%', customCss: 'align-content: center; text-wrap: balance' }
      })
    ]);
  };
  const row = b.el('links', 'div', {
    name: 'Neighbouring studies',
    styles: {
      base: { ...PAGE, layout: 'grid', gridTemplate: 'minmax(0, 7fr) minmax(0, 5fr)', columnGap: tok('grid.gutter'), borderBlockStart: tok('border.strong'), paddingBlockStart: tok('space.lg') },
      phone: { gridTemplate: 'minmax(0, 1fr)', rowGap: tok('space.lg') }
    }
  }, [step('next', 'Next study'), step('prev', 'Previous study')]);
  return b.el('onward', 'nav', {
    name: 'Previous and next',
    when: { $entry: 'entryNavLabel' },
    ariaLabel: { $entry: 'entryNavLabel' },
    styles: { paddingInline: tok('container.gutter'), paddingBlockEnd: tok('space.2xl') }
  }, [row]);
}

export const STUDY_LAYOUT = collectionLayout(
  {
    id: 'study',
    name: 'Site study',
    description: 'An ink elevation above the project name and a note on the weather, then the building, its details and the decisions behind them.',
    tags: ['architecture', 'project', 'site', 'drawing', 'weather', 'portfolio'],
    target: 'entry',
    kind: 'structured'
  },
  (b) => [
    drawing(b),
    b.el('opening', 'div', { name: 'Project and exterior', styles: { paddingInline: tok('container.gutter') } }, [title(b), exterior(b)]),
    detail(b),
    onward(b)
  ]
);
