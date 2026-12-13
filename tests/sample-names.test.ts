import { describe, expect, it } from 'vitest';
import { THEMES } from '../themes/index';
import { sampleSiteName } from '../shared/sample-name';

// The fixture adopts Foundation's kits, names included.
const themes = THEMES.filter((t) => t.id !== 'foundation-alt');
const kits = themes.flatMap((t) => (t.siteKits ?? []).map((k) => ({ theme: t.id, kit: k })));

describe('the sample business a site kit is drawn as', () => {
  it.each(kits.map(({ theme, kit }) => [`${theme}/${kit.id}`, kit] as const))('%s names its own', (_id, kit) => {
    expect(kit.sampleSiteName?.trim()).toBeTruthy();
    expect(kit.sampleSiteName).not.toBe('Studio');
  });

  it('is never the same for two kits', () => {
    const seen = new Map<string, string>();
    const repeated: string[] = [];
    for (const { theme, kit } of kits) {
      const name = kit.sampleSiteName?.trim().toLowerCase() ?? '';
      const at = `${theme}/${kit.id}`;
      if (seen.has(name)) repeated.push(`${at} and ${seen.get(name)}: ${kit.sampleSiteName}`);
      seen.set(name, at);
    }
    expect(repeated).toEqual([]);
  });

  it('is the name captures are made with, and "Studio" for a starting point that names none', () => {
    expect(sampleSiteName('foundation', 'studio')).toBe('Hollis & Wren');
    expect(sampleSiteName('foundation', 'blank')).toBe('Studio');
  });
});
