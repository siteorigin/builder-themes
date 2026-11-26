/**
 * Meadow's components: Foundation's definitions, adopted whole (the same component IDs, properties, parts, slots,
 * variant options, UI state and examples, so a site switches between the themes without losing anything), with a
 * short list of changes written over their trees. Everything else is Foundation's design in Meadow's tokens and
 * stylesheet. Every change names the node and the variant option it styles, and a change to a node or option the
 * definition no longer has stops the build, so a change to Foundation cannot silently drop Meadow's look.
 *
 * What Meadow changes, and why:
 * - hero.split: the picture stands in an arch, portrait, beside wider copy. The theme's signature: a shop window or
 *   a doorway, the frame a café, a florist or a clinic would put its own photograph in.
 * - team.grid: each portrait stands in the same arch, so the people page echoes the home page's picture.
 */
import type { ComponentDefinition } from '@shared/types';
import { restyle, type Restyle } from '../signal/components';

/** Custom CSS for an arch whose curve is `rise` of the picture's height; Corner radius takes one length, not four. */
const arch = (rise: string) => `border-radius: 50% 50% var(--so-radius-lg) var(--so-radius-lg) / ${rise} ${rise} var(--so-radius-lg) var(--so-radius-lg)`;
/**
 * An arch: a semicircle across the top of a 4:5 picture (half its width, which is 40% of its height, so the curve is
 * round), and the site's large radius at its feet.
 */
const ARCH = arch('40%');
/** The same arch over a square picture, whose curve is half its height. */
const SQUARE_ARCH = arch('50%');

/** Meadow's changes, by component ID. Components it does not list are Foundation's design in Meadow's tokens. */
export const MEADOW_RESTYLES: Record<string, Restyle> = {
  'hero.split': {
    nodes: {
      // The copy takes the wider column; the arch is narrower and taller than Foundation's landscape picture.
      grid: { desktop: { gridTemplate: 'minmax(0, 7fr) minmax(0, 5fr)' } },
      // On a tablet the picture sits under the copy: square, and no wider than the copy's measure, from the same start
      // edge, so it does not run taller than the screen.
      media: { base: { aspectRatio: '4/5', radius: null, customCss: ARCH }, tablet: { aspectRatio: '1/1', customCss: SQUARE_ARCH } },
      'media-wrap': { tablet: { width: 'fill', maxWidth: '32rem' } }
    },
    variants: { layout: { 'media-start': { grid: { desktop: { gridTemplate: 'minmax(0, 5fr) minmax(0, 7fr)' } } } } }
  },
  // Foundation's portraits are already 4:5.
  'team.grid': { nodes: { portrait: { base: { radius: null, customCss: ARCH } } } }
};

/** Restyle an adopted definition with Meadow's changes, if it has any. */
export function meadowRestyle(def: ComponentDefinition): ComponentDefinition {
  if (def.kind !== 'managed') return def;
  const own = MEADOW_RESTYLES[def.componentId ?? ''];
  return own ? restyle(def, own) : def;
}
