/**
 * A release that fails says which theme, and which component, is at fault, and the other themes still build: the
 * loader reports a malformed component by its place in the pack's list, and the build turns that into its ID.
 */
import { existsSync, mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterEach, describe, expect, it } from 'vitest';
import { FOUNDATION_ALT_PACK, FOUNDATION_PACK } from '@themes/index';
import { annotation, buildThemes } from '../shared/build';
import { releaseFailure } from '../shared/release';

let out: string | undefined;
afterEach(() => {
  if (out) rmSync(out, { recursive: true, force: true });
  out = undefined;
});

/** Foundation with one component's properties replaced by something the loader refuses. */
function broken(componentId: string) {
  const index = FOUNDATION_PACK.components.findIndex((c) => c.componentId === componentId);
  const components = FOUNDATION_PACK.components.map((c, i) => (i === index ? { ...c, properties: 'not a property list' as never } : c));
  return { index, pack: { ...FOUNDATION_PACK, components } };
}

describe('building themes', () => {
  it('reports the theme and component the loader refused, and still builds the others', async () => {
    const { index, pack } = broken('logos.strip');
    out = mkdtempSync(join(tmpdir(), 'themes-build-'));
    const lines: string[] = [];
    const errors: string[] = [];
    const failures = await buildThemes([pack, FOUNDATION_ALT_PACK], { root: process.cwd(), out, log: (l) => lines.push(l), error: (l) => errors.push(l) });
    expect(failures).toHaveLength(1);
    expect(failures[0].theme).toBe('foundation');
    expect(failures[0].failure).toMatch(new RegExp(`^foundation: the release does not load: pack\\.json is malformed at components\\.${index} \\(logos\\.strip\\)\\.properties: `));
    // Nothing of the failed theme is put in place; the fixture after it is.
    expect(existsSync(join(out, 'packs', 'foundation'))).toBe(false);
    expect(existsSync(join(out, 'packs-dev', 'foundation-alt', 'pack.json'))).toBe(true);
    expect(lines).toEqual([expect.stringMatching(/^foundation-alt /)]);
    expect(errors).toEqual([`✗ ${failures[0].failure}`]);
  });

  it('names the theme alone when no component is at fault, and maps only the refused path', () => {
    expect(releaseFailure(FOUNDATION_ALT_PACK, new Error('The sample picture hero is missing: x.jpg'))).toBe('foundation-alt: The sample picture hero is missing: x.jpg');
    // An index elsewhere in the message (a preview's, a quoted value) is not taken for a component.
    expect(releaseFailure(FOUNDATION_PACK, new Error('pack.json is malformed at previews.components.3.default: bad'))).toBe('foundation: pack.json is malformed at previews.components.3.default: bad');
  });

  it('turns a failure into a GitHub annotation that keeps every line', () => {
    expect(annotation({ theme: 'foundation', failure: 'foundation: 50% done\nthen: stopped' })).toBe('::error title=foundation release::foundation: 50%25 done%0Athen: stopped');
  });
});
