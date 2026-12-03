/**
 * Development-only compatibility fixture: an alternate implementation of the Foundation contracts.
 * Same componentIds, properties, parts, slots and variants; different tokens. It exists to exercise theme switching and is never offered in packaged builds.
 */
import type { TokenDef } from '@shared/types';
import { createPack } from '@catalogue/dsl';
import type { AuthoredPack } from '@catalogue/pack';
import { FOUNDATION_PACK } from '../foundation';

const TOKEN_CHANGES: Record<string, TokenDef['value']> = {
  'color.background': '#f6f7fb',
  'color.surface-alt': '#eceef6',
  'color.brand': '#3442b8',
  'color.brand-strong': '#27329a',
  'color.accent': '#e2725b',
  'color.inverse': '#161a33',
  'font.display': "'Inter Variable', 'Inter', system-ui, sans-serif",
  'radius.lg': '8px',
  'radius.md': '6px'
};

export function makeAltPack(base: AuthoredPack): AuthoredPack {
  const { components: baseComponents, ...meta } = base;
  const alt = createPack({
    ...meta,
    id: 'foundation-alt',
    name: 'Foundation Alt (development fixture)',
    description: 'Alternate implementation of the Foundation contracts used to test theme switching.',
    tokens: meta.tokens.map((t) => (t.id in TOKEN_CHANGES ? { ...t, value: TOKEN_CHANGES[t.id] } : t)),
    devOnly: true
  });
  // Same Svelte components, different tokens: a switch to it keeps every placement and changes how it looks.
  const components = baseComponents.map((d) => alt.adopt(d));
  return alt.define(components);
}

/** Development-only: Foundation's components with other tokens, for exercising theme switches. */
export const FOUNDATION_ALT_PACK: AuthoredPack = makeAltPack(FOUNDATION_PACK);
