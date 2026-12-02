/**
 * Every theme builds into a release that SiteOrigin Builder's own loader accepts, and the development fixture
 * implements Foundation's component contracts exactly, both ways, so theme switching stays exercised.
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

  it('implements every contract of every other theme, both ways', () => {
    // Foundation ships; foundation-alt is the development fixture that exercises switching against it, so it must
    // implement every contract Foundation does, and nothing more.
    expect(THEMES.length).toBeGreaterThanOrEqual(2);
    for (const a of THEMES)
      for (const b of THEMES) {
        if (a === b) continue;
        expect(b.components.map((c) => c.componentId), `${a.id} → ${b.id}`).toEqual(a.components.map((c) => c.componentId));
        for (const c of a.components) expect(contract(componentOf(b, c.componentId!)!), `${a.id} → ${b.id}: ${c.componentId}`).toEqual(contract(c));
      }
  });

  it('lets every theme\'s Services grid card show its own picture in place of its icon, empty by default (#3284)', () => {
    for (const t of THEMES) {
      const items = componentOf(t, 'features.grid')!.properties.items;
      expect(items.type, t.id).toBe('list');
      if (items.type !== 'list') continue;
      expect(Object.keys(items.fields).slice(0, 2), t.id).toEqual(['icon', 'image']);
      expect(items.fields.image, t.id).toMatchObject({ type: 'image', default: { assetId: null, alt: '' } });
      expect((items.default as unknown[]).length, t.id).toBeGreaterThan(0);
      for (const card of items.default as Record<string, unknown>[]) expect(card.image, `${t.id}: ${card.id}`).toEqual({ assetId: null, alt: '' });
    }
  });

  it('keeps every dependency inside its own theme', () => {
    for (const t of THEMES)
      for (const c of t.components)
        for (const dep of c.dependencies ?? []) expect(t.components.some((x) => x.id === dep), `${c.id} needs ${dep}`).toBe(true);
  });
});
