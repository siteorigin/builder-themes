/**
 * Every theme builds into a release that SiteOrigin Builder's own loader accepts, and every shipped theme implements
 * the same component contracts, both ways, so a site can switch between any two of them.
 */
import { afterAll, describe, expect, it } from 'vitest';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { buildPack, writeRelease } from '@builder/main/packs/build';
import { loadPackDir } from '@builder/main/packs/loader';
import { THEMES } from '@themes/index';
import { componentOf, contract } from './helpers/contract';

const dirs: string[] = [];
afterAll(() => dirs.splice(0).forEach((d) => rmSync(d, { recursive: true, force: true })));

const shipped = THEMES.filter((t) => !t.devOnly);

describe('themes', () => {
  it.each(THEMES.map((t) => [t.id, t] as const))('%s builds into a release the Builder loads', async (_id, authored) => {
    const root = mkdtempSync(join(tmpdir(), 'so-theme-'));
    dirs.push(root);
    const { pack, files } = buildPack(authored, process.cwd());
    const dir = join(root, pack.id);
    writeRelease(dir, pack, files);
    const loaded = await loadPackDir(dir, { dir: root, source: 'bundled' });
    expect(loaded.pack.id).toBe(authored.id);
    expect(loaded.pack.components.map((c) => c.componentId)).toEqual(authored.components.map((c) => c.componentId));
  });

  it('gives every theme a unique ID', () => {
    expect(new Set(THEMES.map((t) => t.id)).size).toBe(THEMES.length);
  });

  it('implements every contract of every other shipped theme, both ways', () => {
    expect(shipped.length).toBeGreaterThanOrEqual(2);
    for (const a of shipped)
      for (const b of shipped) {
        if (a === b) continue;
        expect(b.components.map((c) => c.componentId), `${a.id} → ${b.id}`).toEqual(a.components.map((c) => c.componentId));
        for (const c of a.components) expect(contract(componentOf(b, c.componentId!)!), `${a.id} → ${b.id}: ${c.componentId}`).toEqual(contract(c));
      }
  });

  it('keeps every dependency inside its own theme', () => {
    for (const t of THEMES)
      for (const c of t.components)
        for (const dep of c.dependencies ?? []) expect(t.components.some((x) => x.id === dep), `${c.id} needs ${dep}`).toBe(true);
  });
});
