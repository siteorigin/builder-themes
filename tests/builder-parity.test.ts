/**
 * Transitional: until SiteOrigin Builder stops authoring its own copy of the free themes (siteorigin/builder#163),
 * the copy here must stay identical to the one in the pinned Builder, or the two would ship different themes under
 * the same IDs. Delete this test in the same change that first makes a theme here differ on purpose, and say so in
 * the Builder issue that retires its copy.
 */
import { describe, expect, it } from 'vitest';
import { BUILTIN_PACKS } from '@catalogue/builtin';
import { THEMES } from '@themes/index';

describe('parity with the pinned Builder', () => {
  it('authors the same themes, component for component', () => {
    expect(THEMES.map((t) => t.id)).toEqual(BUILTIN_PACKS.map((p) => p.id));
    for (const [i, t] of THEMES.entries()) expect(JSON.parse(JSON.stringify(t)), t.id).toEqual(JSON.parse(JSON.stringify(BUILTIN_PACKS[i])));
  });
});
