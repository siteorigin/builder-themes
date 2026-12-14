/**
 * A Tenure site starts with nothing required left empty (#228): Studio reports a required field whose own default is
 * empty as soon as the component is in a project, before anyone has added a row. The names stay required, so a row
 * a person empties is still refused.
 */
import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import type { InstanceNode, ProjectState } from '@shared/types';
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

    // The operations the Inspector's Add, field edits and Remove send.
    const list = { owner, nodeId: 'n-fees', prop: 'items' } as const;
    const added = applyOperations(placed.state, [{ type: 'instance.listInsert', ...list }]);
    const itemId = added.results[0].itemId as string;
    const row = (state: ProjectState) => rowsOf(state, 'n-fees', owner.id).find((r) => r.id === itemId);
    expect(row(added.state)).toMatchObject({ name: 'Service name', price: '' });
    expect(emptyRequired(added.state)).toEqual([]);

    const edit = (value: string) => applyOperations(added.state, [{ type: 'instance.setProp', ...list, itemId, field: 'name', value }]).state;
    const edited = edit('Will review');
    expect(row(edited)).toMatchObject({ name: 'Will review' });
    expect(emptyRequired(edited)).toEqual([]);
    expect(() => edit('')).toThrow(/Name is required/);

    const removed = applyOperations(edited, [{ type: 'instance.listRemove', ...list, itemId }]).state;
    expect(row(removed)).toBeUndefined();
    expect(emptyRequired(removed)).toEqual([]);
  });
});

function rowsOf(state: ProjectState, nodeId: string, pageId: string): Array<Record<string, unknown>> {
  return (state.pages[pageId].nodes[nodeId] as InstanceNode).props.items as Array<Record<string, unknown>>;
}
