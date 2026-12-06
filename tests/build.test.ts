/**
 * A release that fails says which theme, and which component, is at fault: the loader reports a malformed component
 * by its place in the pack's list, and the build's report turns that into the component's ID.
 */
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterEach, describe, expect, it } from 'vitest';
import { FOUNDATION_PACK } from '@themes/foundation';
import { releaseFailure } from '../shared/release';
import { loadedRelease } from './helpers/release';

let root: string | undefined;
afterEach(() => {
  if (root) rmSync(root, { recursive: true, force: true });
  root = undefined;
});

describe('a failed release', () => {
  it('names the theme and the component the loader refused', async () => {
    const index = FOUNDATION_PACK.components.findIndex((c) => c.componentId === 'hero.split');
    const components = FOUNDATION_PACK.components.map((c, i) => (i === index ? { ...c, properties: 'not a property list' as never } : c));
    root = mkdtempSync(join(tmpdir(), 'themes-build-'));
    const error = await loadedRelease({ ...FOUNDATION_PACK, components }, root).then(() => undefined, (e: unknown) => e);
    expect(error).toBeInstanceOf(Error);
    const failure = releaseFailure({ ...FOUNDATION_PACK, components }, error);
    expect(failure).toMatch(/^foundation: /);
    expect(failure).toContain(`components.${index} (hero.split)`);
  });

  it('names the theme alone when no component is at fault', () => {
    expect(releaseFailure(FOUNDATION_PACK, new Error('The sample picture hero is missing: x.jpg'))).toBe('foundation: The sample picture hero is missing: x.jpg');
  });
});
