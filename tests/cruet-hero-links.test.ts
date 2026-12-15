/**
 * Cruet's Split hero takes practical links or none: neither of its site kits opens with a required value missing,
 * and a fresh hero stays that way as its links are added and removed. A row is shown once it has a label and a
 * destination, so the label is not required of a row, or of the empty list's own field default (#223).
 */
import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import type { InstanceNode, ProjectState } from '@shared/types';
import { listThemes, registerPacks } from '@catalogue/index';
import { createStarterState } from '@catalogue/starters';
import { applyOperations } from '@pipeline/apply';
import { validateState } from '@pipeline/validate';
import { CRUET_PACK } from '../themes/cruet';
import { renderCases } from '../scripts/capture-project';
import { loadedRelease } from './helpers/release';
import { siteWithPages } from './helpers/theme-checks';

// Releases encode their sample pictures with sharp; the stand-in makes the same files without the native library.
vi.mock('sharp', () => import('./helpers/sharp-stand-in'));

const missing = (s: ProjectState) => validateState(s).filter((d) => d.code === 'PROP_REQUIRED_EMPTY').map((d) => d.message);

describe('the Split hero’s practical links on Cruet', () => {
  const previous = listThemes();
  const root = mkdtempSync(join(tmpdir(), 'so-cruet-'));
  beforeAll(async () => registerPacks([await loadedRelease(CRUET_PACK, root)]));
  afterAll(() => {
    registerPacks(previous);
    rmSync(root, { recursive: true, force: true });
  });

  it('starts every site kit with no required value missing', () => {
    const kits = CRUET_PACK.siteKits!;
    expect(kits.map((k) => k.id)).toEqual(expect.arrayContaining(['juniper-table', 'gather-catering']));
    for (const kit of kits)
      for (const samples of [true, false]) expect(missing(createStarterState(kit.id, 'Harbor Studio', samples, 'cruet')), `${kit.id} ${samples}`).toEqual([]);
  });

  it('takes a fresh hero with no links, and shows only a link with a label and a destination', async () => {
    const blank = siteWithPages('cruet', []);
    const owner = { kind: 'page' as const, id: blank.site.homePageId };
    let r = applyOperations(blank, [{ type: 'node.insert', owner, componentId: 'hero.split' }]);
    const nodeId = r.state.pages[owner.id].rootIds.at(-1)!;
    const links = () => (r.state.pages[owner.id].nodes[nodeId] as InstanceNode).props.links as { id: string }[];
    expect(links()).toEqual([]);
    expect(missing(r.state)).toEqual([]);

    // A row as Insert adds it, before it has a label or a destination.
    const add = () => (r = applyOperations(r.state, [{ type: 'instance.listInsert', owner, nodeId, prop: 'links' }]));
    add();
    add();
    expect(links()).toHaveLength(2);
    expect(missing(r.state)).toEqual([]);

    const [full, unlabelled] = links().map((l) => l.id);
    const set = (itemId: string, field: string, value: unknown) =>
      ({ type: 'instance.setProp', owner, nodeId, prop: 'links', itemId, field, value }) as const;
    r = applyOperations(r.state, [
      set(full, 'linkLabel', 'Hours and directions'),
      set(full, 'link', { type: 'url', target: 'https://example.com/visit' }),
      set(unlabelled, 'link', { type: 'url', target: 'https://example.com/unlabelled' })
    ]);
    expect(missing(r.state)).toEqual([]);
    const rendered = await renderCases({ state: r.state, cases: [{ name: 'home', pageId: owner.id }] });
    const html = rendered.html(0);
    rendered.dispose();
    expect(html).toMatch(/<a [^>]*href="https:\/\/example\.com\/visit"[^>]*>(?:(?!<\/a>)[\s\S])*Hours and directions/);
    expect(html).not.toContain('href="https://example.com/unlabelled"');

    r = applyOperations(r.state, [{ type: 'instance.listRemove', owner, nodeId, prop: 'links', itemId: unlabelled }]);
    expect(links().map((l) => l.id)).toEqual([full]);
    expect(missing(r.state)).toEqual([]);
    r = applyOperations(r.state, [{ type: 'instance.listRemove', owner, nodeId, prop: 'links', itemId: full }]);
    expect(links()).toEqual([]);
    expect(missing(r.state)).toEqual([]);
  });
});
