/**
 * Editorial's components: Foundation's contracts (component IDs, properties and their defaults, parts, slots, variant
 * options and UI state) adopted unchanged, so a site moves between the two themes with every placement, item and
 * style it set still applying, and then laid out the Editorial way. Only internal node styles and the styles of
 * variant options change; every node keeps its ID and its place in the tree.
 */
import type { ComponentDefinition, ResponsiveStyles, StyleScopeKey, StyleValue } from '@shared/types';
import type { PackAuthor } from '@catalogue/dsl';
import { tok } from '@catalogue/dsl';

/** A style patch: a value sets the property, null removes it. */
type StylePatch = Partial<Record<StyleScopeKey, Record<string, StyleValue | null>>>;

/** A hairline rule that follows the text colour, so it reads on every tone. */
const RULE = '1px solid currentColor';

function merge(styles: ResponsiveStyles | undefined, patch: StylePatch): ResponsiveStyles {
  const out: ResponsiveStyles = structuredClone(styles ?? {});
  for (const [scope, props] of Object.entries(patch) as Array<[StyleScopeKey, Record<string, StyleValue | null>]>) {
    const next = { ...(out[scope] ?? {}) };
    for (const [prop, value] of Object.entries(props)) {
      if (value === null) delete next[prop];
      else next[prop] = value;
    }
    if (Object.keys(next).length) out[scope] = next;
    else delete out[scope];
  }
  return out;
}

function restyle(def: ComponentDefinition, nodeId: string, patch: StylePatch): void {
  const node = def.tree?.nodes[nodeId];
  if (!node) throw new Error(`Editorial: ${def.componentId} has no node "${nodeId}".`);
  node.styles = merge(node.styles, patch);
}

/** Add to (or change) the styles one option of a variant axis gives one node. */
function restyleOption(def: ComponentDefinition, axis: string, option: string, nodeId: string, patch: StylePatch): void {
  const opt = def.variantAxes?.[axis]?.options[option];
  if (!opt) throw new Error(`Editorial: ${def.componentId} has no ${axis} option "${option}".`);
  if (!def.tree?.nodes[nodeId]) throw new Error(`Editorial: ${def.componentId} has no node "${nodeId}".`);
  opt.styles = { ...(opt.styles ?? {}), [nodeId]: merge(opt.styles?.[nodeId], patch) };
}

/**
 * An editorial index: the section's container becomes a narrow column for its heading beside a wide one for what
 * follows (`1fr 2fr`), from desktop up, at the full content width. A column left on its own spans both (base CSS).
 */
function indexLayout(def: ComponentDefinition): void {
  restyle(def, 'inner', {
    base: { layout: 'grid', columns: 1, maxWidth: tok('container.content'), gap: tok('space.xl'), paddingBlockStart: tok('space.lg'), borderBlockStart: RULE },
    desktop: { gridTemplate: '1fr 2fr', gap: tok('space.3xl') }
  });
}

const PATCHES: Record<string, (def: ComponentDefinition) => void> = {
  'hero.split': (def) => {
    // Copy in the narrow column, the picture in the wide one, both standing on the same baseline.
    // Wide enough that the display face's first words keep together on one line.
    restyle(def, 'grid', { base: { align: 'end' }, desktop: { columns: null, gridTemplate: 'minmax(0, 47fr) minmax(0, 53fr)' } });
    restyleOption(def, 'layout', 'media-start', 'grid', { desktop: { gridTemplate: 'minmax(0, 53fr) minmax(0, 47fr)' } });
    restyle(def, 'content', { base: { paddingBlockStart: tok('space.lg'), borderBlockStart: RULE } });
  },
  'intro.page': (def) => {
    restyle(def, 'content', { base: { maxWidth: '920px' } });
  },
  'content.media': (def) => {
    // The picture leads in the wide column; moved to the end, it keeps the wide column.
    restyle(def, 'grid', { base: { align: 'start' }, desktop: { columns: null, gridTemplate: '3fr 2fr' } });
    restyleOption(def, 'layout', 'media-end', 'grid', { desktop: { gridTemplate: '2fr 3fr' } });
    restyle(def, 'content', { base: { paddingBlockStart: tok('space.lg'), borderBlockStart: RULE } });
  },
  'content.text': (def) => {
    indexLayout(def);
    restyle(def, 'body', { base: { maxWidth: tok('container.reading') } });
  },
  'faq.list': (def) => {
    // Foundation already sets the heading in a rail beside the questions; Editorial hangs both from its rule, which
    // takes the place of the list's own top hairline.
    restyle(def, 'inner', { base: { paddingBlockStart: tok('space.lg'), borderBlockStart: RULE } });
    restyle(def, 'list', { base: { borderBlockStart: null } });
  },
  'features.grid': (def) => {
    // A numbered index (the numbers are base CSS counters): open entries under a hairline rule instead of boxed cards.
    // Open entries, not Foundation's ruled panel: the grid drops the panel's fill and edge and spaces its entries.
    restyle(def, 'grid', { base: { gap: tok('space.2xl'), columnGap: tok('space.xl'), background: null, border: null, radius: null, overflow: null } });
    // Each entry a stack (its number, drawn before it, would be a fifth row in Foundation's subgrid of four).
    restyle(def, 'card', {
      base: {
        layout: 'stack',
        columns: null,
        align: null,
        customCss: null,
        gap: tok('space.md'),
        background: null,
        color: null,
        border: null,
        borderInlineEnd: null,
        borderBlockEnd: null,
        marginInlineEnd: null,
        marginBlockEnd: null,
        radius: null,
        paddingBlock: null,
        paddingInline: '0',
        paddingBlockStart: tok('space.md'),
        paddingBlockEnd: '0',
        borderBlockStart: RULE
      },
      tablet: { paddingBlock: null, paddingInline: null },
      desktop: { paddingBlock: null, paddingInline: null }
    });
    restyle(def, 'card-icon-wrap', { base: { justify: 'center', width: '40px', minHeight: '40px', marginBlockEnd: tok('space.xs'), background: null, border: RULE } });
    restyle(def, 'card-text', { base: { marginBlockStart: null } });
    restyle(def, 'card-link', { base: { marginBlockStart: 'auto' } });
    restyleOption(def, 'layout', 'four-columns', 'card', { desktop: { paddingInline: null } });
    // Open entries sit straight on the section, so on the dark tone they take its colours.
    restyleOption(def, 'tone', 'inverse', 'card-text', { base: { color: tok('color.on-inverse'), opacity: 0.78 } });
    restyleOption(def, 'tone', 'inverse', 'card-icon-wrap', { base: { color: tok('color.accent') } });
    restyleOption(def, 'tone', 'inverse', 'card-link', { base: { color: tok('color.on-inverse') } });
  },
  'stats.row': (def) => {
    // Each figure hangs from a full rule in the text colour rather than Foundation's faint hairline.
    restyle(def, 'figure', { base: { borderBlockStart: RULE } });
  },
  'testimonials.grid': (def) => {
    restyle(def, 'card', { base: { shadow: null, border: tok('border.default') } });
    restyle(def, 'quote', { base: { fontFamily: tok('font.display'), fontSize: '1.3rem', lineHeight: '1.45' } });
  },
  'team.grid': (def) => {
    restyle(def, 'portrait', { base: { aspectRatio: '3/4' } });
  },
  'pricing.plans': (def) => {
    restyle(def, 'plan', { base: { borderBlockStart: tok('border.strong') } });
  },
  'contact.details': (def) => {
    // Each address or number is a link a thumb can hit: 44px tall at least.
    restyle(def, 'method-value', { base: { layout: 'row', align: 'center', minHeight: '44px' } });
  },
  'blog.grid': (def) => {
    // Each post sits in its own ruled box (Foundation's bordered card, squared), so a post without a picture is not read as the caption of the picture beside it.
    restyle(def, 'card', { base: { radius: null, border: RULE }, 'base:hover': { border: '1px solid var(--so-color-brand)' } });
  },
  'content.pages': (def) => {
    restyle(def, 'card', { base: { paddingBlockStart: tok('space.md'), borderBlockStart: RULE }, 'base:hover': { borderBlockStart: '1px solid var(--so-color-brand)' } });
  },
  'blog.list': (def) => {
    restyle(def, 'list', { base: { borderBlockStart: RULE } });
  }
};

/** Editorial's implementation of each of Foundation's components, in Foundation's catalogue order. */
export function editorialComponents(author: PackAuthor, foundation: ComponentDefinition[]): ComponentDefinition[] {
  const unknown = Object.keys(PATCHES).filter((id) => !foundation.some((c) => c.componentId === id));
  if (unknown.length) throw new Error(`Editorial restyles components Foundation does not have: ${unknown.join(', ')}.`);
  return foundation.map((d) => {
    const c = author.adopt(d);
    PATCHES[c.componentId ?? '']?.(c);
    return c;
  });
}
