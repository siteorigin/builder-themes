/**
 * The version a release gives a changed theme (/release step 1b, .agents/skills/release/scripts/versions.ts): the next
 * minor version, written into the theme's `pack.ts`, which must say its version exactly once for that to be safe.
 */
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { nextVersion, raiseVersion } from '../.agents/skills/release/scripts/versions';
import { PUBLISHED_THEMES } from '../themes/index';

describe('a changed theme’s next version', () => {
  it('is the next minor version, its patch and any pre-release dropped', () => {
    expect(nextVersion('0.4.0')).toBe('0.5.0');
    expect(nextVersion('0.2.7')).toBe('0.3.0');
    expect(nextVersion('1.9.3')).toBe('1.10.0');
    expect(nextVersion('2.0.0-beta.1')).toBe('2.1.0');
    expect(() => nextVersion('0.4')).toThrow(/MAJOR\.MINOR\.PATCH/);
  });

  it('is written over the one version a pack.ts gives, in its own quotes', () => {
    const source = "export const PACK = {\n  id: 'x',\n  version: '0.4.0',\n  builderVersion: '0.4.0x'\n};\n";
    expect(raiseVersion(source, '0.4.0', '0.5.0')).toBe(source.replace("version: '0.4.0'", "version: '0.5.0'"));
    expect(raiseVersion('{ version: "1.2.3" }', '1.2.3', '1.3.0')).toBe('{ version: "1.3.0" }');
  });

  it('refuses a pack.ts that gives that version other than once', () => {
    expect(() => raiseVersion("{ version: '0.3.0' }", '0.4.0', '0.5.0', 'themes/x/pack.ts')).toThrow("themes/x/pack.ts says version '0.4.0' 0 times");
    expect(() => raiseVersion("{ version: '0.4.0', alt: { version: '0.4.0' } }", '0.4.0', '0.5.0')).toThrow(/2 times/);
    expect(() => raiseVersion("{ version: '0x4y0' }", '0.4.0', '0.5.0')).toThrow(/0 times/);
  });

  it('can be written into every published theme’s pack.ts', () => {
    for (const theme of PUBLISHED_THEMES) {
      const file = `themes/${theme.id}/pack.ts`;
      const next = nextVersion(theme.version);
      expect(raiseVersion(readFileSync(file, 'utf8'), theme.version, next, file), file).toContain(`'${next}'`);
    }
  });
});
