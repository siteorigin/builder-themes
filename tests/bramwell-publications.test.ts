/**
 * Bramwell's reading lists (Posts and Featured post): a hand-picked publication starts without a destination, so a
 * fresh site asks for nothing before anyone edits a list (#222), and a publication shows on the published page only
 * once it has one. Each of the five kits that place one is made as the app makes it, and the lists are edited through
 * the operations the editor sends.
 */
import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import type { InstanceNode, OwnerRef, ProjectState } from '@shared/types';
import { listThemes, registerPacks } from '@catalogue/index';
import { createStarterState } from '@catalogue/starters';
import { entryRoute } from '@shared/collections';
import { applyOperations } from '@pipeline/apply';
import { coreValidation } from '@pipeline/validate';
import { generateProject } from '@generator/index';
import { renderSitePages } from '@builder-scripts/packs/previews';
import { BRAMWELL_PACK } from '@themes/bramwell';
import { loadedRelease } from './helpers/release';

// Releases encode their sample pictures with sharp; the stand-in makes the same files without the native library.
vi.mock('sharp', () => import('./helpers/sharp-stand-in'));

const previous = listThemes();
const root = mkdtempSync(join(tmpdir(), 'so-bramwell-publications-'));
beforeAll(async () => {
  registerPacks([await loadedRelease(BRAMWELL_PACK, root)]);
});
afterAll(() => {
  registerPacks(previous);
  rmSync(root, { recursive: true, force: true });
});

/** Each kit with a reading list, and the component that holds it. */
const KITS = [
  ['consultant', 'blog.posts'],
  ['recruitment', 'blog.posts'],
  ['financial-adviser', 'blog.posts'],
  ['it-services', 'blog.posts'],
  ['law-firm', 'blog.featured']
] as const;

const site = (kit: string, samples = false) => createStarterState(kit, 'Harbor Studio', samples, 'bramwell');

/** The kit's placement of `component`, and the page it is on. */
function placed(s: ProjectState, component: string): { owner: OwnerRef; pageId: string; node: InstanceNode } {
  for (const pageId of s.site.pageOrder)
    for (const n of Object.values(s.pages[pageId].nodes))
      if (n.kind === 'instance' && s.components[n.definitionId]?.componentId === component) return { owner: { kind: 'page', id: pageId }, pageId, node: n };
  throw new Error(`no ${component} placed`);
}

/** What Project health asks to be filled in: a required value left empty, anywhere in the site. */
const asksFor = (s: ProjectState) =>
  coreValidation(s).core.filter((d) => d.code === 'PROP_REQUIRED_EMPTY' || d.code === 'PROP_REQUIRED_MAYBE_EMPTY').map((d) => d.message);

/** The published page the placement is on, as HTML. */
async function published(s: ProjectState, pageId: string): Promise<string> {
  const [html] = await renderSitePages(generateProject(s), s, [pageId]);
  return html;
}

describe("Bramwell's reading lists", () => {
  describe.each(KITS)('the %s kit', (kit, component) => {
    it.each([true, false])('asks for nothing to be filled in on a fresh site (sample pictures: %s)', (samples) => {
      const s = site(kit, samples);
      placed(s, component);
      expect(asksFor(s)).toEqual([]);
    });

    it('still asks for nothing once the site has a description and is generated', () => {
      const s = applyOperations(site(kit), [{ type: 'site.update', description: 'Advice for owner-led businesses.' }]).state;
      expect(generateProject(s).size).toBeGreaterThan(0);
      expect(asksFor(s)).toEqual([]);
    });
  });

  describe.each([
    ['consultant', 'blog.posts'],
    ['law-firm', 'blog.featured']
  ] as const)('on the %s kit, %s', (kit, component) => {
    it('lists the collection’s entries, each linked to its own page', async () => {
      const s = site(kit);
      const { node, pageId } = placed(s, component);
      expect(node.props.manual ?? false).toBe(false);
      const html = await published(s, pageId);
      const collection = s.collections[node.props.collection as string];
      const linked = Object.values(collection.entries).filter((e) => html.includes(`href="${entryRoute(collection, e)}"`) && html.includes(e.title));
      expect(linked.length).toBeGreaterThan(0);
    });

    it('takes a hand-picked list from empty, to a new publication, to one with a page, without asking for anything', async () => {
      const start = site(kit);
      const { owner, node, pageId } = placed(start, component);
      const at = { owner, nodeId: node.id };

      // An empty selection: nothing to fill in, and nothing of it published.
      const empty = applyOperations(start, [{ type: 'instance.setProp', ...at, prop: 'manual', value: true }]).state;
      expect(asksFor(empty)).toEqual([]);
      expect(await published(empty, pageId)).not.toContain('A note from the practice');

      // A new publication starts with the sample title and no destination: it is accepted, asks for nothing, and is
      // left off the published page until it has one.
      const added = applyOperations(empty, [{ type: 'instance.listInsert', ...at, prop: 'selection' }]);
      const itemId = (added.results[0] as { itemId: string }).itemId;
      const item = (added.state.pages[pageId].nodes[node.id] as InstanceNode).props.selection as Array<Record<string, unknown>>;
      expect(item).toEqual([expect.objectContaining({ id: itemId, title: 'A note from the practice', pageLink: { type: 'none', target: '' } })]);
      expect(asksFor(added.state)).toEqual([]);
      expect(await published(added.state, pageId)).not.toContain('A note from the practice');

      // Given a page, it links there.
      const contact = Object.values(added.state.pages).find((p) => p.route === '/contact/')!;
      const linked = applyOperations(added.state, [
        { type: 'instance.setProp', ...at, prop: 'selection', itemId, field: 'pageLink', value: { type: 'page', target: contact.id } }
      ]).state;
      expect(asksFor(linked)).toEqual([]);
      expect(await published(linked, pageId)).toMatch(new RegExp(`href="${contact.route}"[^>]*>(?:(?!</a>)[\\s\\S])*A note from the practice`));

      // Clearing the destination again is allowed, and takes it off the published page.
      const cleared = applyOperations(linked, [
        { type: 'instance.setProp', ...at, prop: 'selection', itemId, field: 'pageLink', value: { type: 'none', target: '' } }
      ]).state;
      expect(await published(cleared, pageId)).not.toContain('A note from the practice');
    });
  });
});
