/**
 * What a release run would sign, as the pinned Builder and this checkout see it: every published theme with its
 * version, and the key IDs the pinned Builder trusts. Prints JSON.
 *
 *   npx tsx --tsconfig tsconfig.json .claude/skills/release/scripts/published.ts
 */
import { TRUSTED_PACK_KEYS } from '@builder/main/packs/signing';
import { PUBLISHED_THEMES } from '../../../../themes/index';

console.log(
  JSON.stringify({
    themes: PUBLISHED_THEMES.map((t) => ({ id: t.id, version: t.version })),
    trustedKeyIds: Object.keys(TRUSTED_PACK_KEYS)
  })
);
