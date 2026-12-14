/**
 * A Tenure site starts with nothing required left empty (#228): Studio reports a required field whose own default is
 * empty as soon as the component is in a project, before anyone has added a row. The names stay required, so a row
 * a person empties is still refused.
 */
import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import type { ListProp, ProjectState } from '@shared/types';
import type { ThemePack } from '@catalogue/pack';
import { listThemes, registerPacks } from '@catalogue/index';
import { createStarterState } from '@catalogue/starters';
import { installComponent } from '@engine/install';
import { applyOperations } from '@pipeline/apply';
import { validateState } from '@pipeline/validate';
import { TENURE_PACK } from '../themes/tenure';
import { loadedRelease } from './helpers/release';

// Releases encode their sample pictures with sharp; the stand-in makes the same files without the native library.
vi.mock('sharp', () => import('./helpers/sharp-stand-in'));

const previous = listThemes();
const root = mkdtempSync(join(tmpdir(), 'so-tenure-required-'));
let tenure: ThemePack;
beforeAll(async () => {
  tenure = await loadedRelease(TENURE_PACK, root);
  registerPacks([tenure]);
});
afterAll(() => {
  registerPacks(previous);
  rmSync(root, { recursive: true, force: true });
});

const emptyRequired = (state: ProjectState) => validateState(state).filter((d) => d.code === 'PROP_REQUIRED_EMPTY').map((d) => d.message);
const blank = () => createStarterState('blank', 'Harbor Studio', false, 'tenure');

describe("Tenure's required values", () => {
  it.each([false, true])('starts each kit with none empty (sample pictures: %s)', (withPictures) => {
    for (const kit of tenure.siteKits!) {
      expect(emptyRequired(createStarterState(kit.id, 'Harbor Studio', withPictures, 'tenure')), kit.id).toEqual([]);
    }
  });

  it('gives no component an empty required default', () => {
    const state = blank();
    for (const c of tenure.components) installComponent(state, c.componentId);
    expect(emptyRequired(state)).toEqual([]);
  });

  it('keeps a new Service fees list clean as rows are added, edited and deleted', () => {
    const start = blank();
    const owner = { kind: 'page', id: start.site.homePageId! } as const;
    const placed = applyOperations(start, [{ type: 'node.insert', newNodeId: 'n-fees', owner, parentId: null, index: 0, componentId: 'pricing.menu' }]);
    expect(emptyRequired(placed.state)).toEqual([]);

    const items = installedItems(placed.state);
    // A new row takes each field's own default, as the editor's Add does.
    const added = { id: 'item-new', ...Object.fromEntries(Object.entries(items.fields!).map(([key, field]) => [key, field.default])) };
    const set = (state: ProjectState, value: unknown[]) =>
      applyOperations(state, [{ type: 'instance.setProp', owner, nodeId: 'n-fees', prop: 'items', value }]).state;

    const rows = items.default as Array<Record<string, unknown>>;
    const withRow = set(placed.state, [...rows, added]);
    expect(emptyRequired(withRow)).toEqual([]);
    const edited = set(withRow, [...rows, { ...added, name: 'Will review' }]);
    expect(emptyRequired(edited)).toEqual([]);
    expect(emptyRequired(set(edited, rows))).toEqual([]);
    expect(() => set(edited, [...rows, { ...added, name: '' }])).toThrow(/Name is required/);
  });
});

function installedItems(state: ProjectState): ListProp {
  const def = Object.values(state.components).find((d) => d.componentId === 'pricing.menu')!;
  return def.properties.items as ListProp;
}
