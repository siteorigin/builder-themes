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

/** Each component's root class: its one section, which it leaves out of a published page when it has nothing to show. */
const ROOT = { 'blog.posts': 'posts', 'blog.featured': 'featured-post' } as const;
const NOTE = 'Choose a link to show this publication on the website.';
const TITLE = 'A note from the practice';

/**
 * The page the placement is on, as HTML: as published, or with the component drawn as the editor's preview draws it
 * in Edit, where its placement passes it `so_editing` true (a published page passes none).
 */
async function rendered(s: ProjectState, pageId: string, component: keyof typeof ROOT, editing = false): Promise<string> {
  const files = generateProject(s);
  if (editing) {
    const own = [...files].filter(([, source]) => source.includes(`'${ROOT[component]}',`) && /^\t\tso_editing,$/m.test(source));
    if (own.length !== 1) throw new Error(`found ${own.length} sources of ${component} to draw in Edit`);
    files.set(own[0][0], own[0][1].replace(/^\t\tso_editing,$/m, '\t\tso_editing = true,'));
  }
  const [html] = await renderSitePages(files, s, [pageId]);
  return html;
}

/** The component's section in a rendered page, or undefined when the page leaves it out. */
const section = (html: string, component: keyof typeof ROOT) =>
  new RegExp(`<section\\b[^>]*\\bclass="${ROOT[component]}\\s[^"]*"[\\s\\S]*?</section>`).exec(html)?.[0];

/** Each link in a piece of HTML: its own href, and its text. */
const links = (html: string) =>
  [...html.matchAll(/<a\b([^>]*)>([\s\S]*?)<\/a>/g)].map(([, attrs, inner]) => ({
    href: /(?:^|\s)href="([^"]*)"/.exec(attrs)?.[1],
    text: inner.replace(/<[^>]*>/g, '').replace(/\s+/g, ' ').trim()
  }));

describe("Bramwell's reading lists", () => {
  describe.each(KITS)('the %s kit', (kit, component) => {
    it.each([true, false])('asks for nothing to be filled in on a fresh site (sample pictures: %s)', (samples) => {
      const s = site(kit, samples);
      placed(s, component);
      expect(asksFor(s)).toEqual([]);
    });

    it('still asks for nothing once the site has a description and is generated', () => {
      const s = applyOperations(site(kit), [{ type: 'site.update', description: 'Advice for owner-led businesses.' }]).state;
      expect(s.site.description).toBe('Advice for owner-led businesses.');
      const { pageId } = placed(s, component);
      expect(generateProject(s).has(`src/routes${s.pages[pageId].route}+page.svelte`)).toBe(true);
      expect(asksFor(s)).toEqual([]);
    });
  });

  describe.each([
    ['consultant', 'blog.posts'],
    ['law-firm', 'blog.featured']
  ] as const)('on the %s kit, %s', (kit, component) => {
    it('lists the collection’s entries, each title linked to its own page', async () => {
      const s = site(kit);
      const { node, pageId } = placed(s, component);
      expect(node.props.manual ?? false).toBe(false);
      const collection = s.collections[node.props.collection as string];
      const routes = new Map(Object.values(collection.entries).map((e) => [entryRoute(collection, e), e.title]));
      const shown = links(section(await rendered(s, pageId, component), component) ?? '');
      expect(shown).toHaveLength(component === 'blog.posts' ? Math.min(node.props.count as number, routes.size) : 1);
      for (const { href, text } of shown) expect(routes.get(href)).toBe(text);
    });

    it('takes a hand-picked list from empty, to a new publication, to one with a page and back, without asking for anything', async () => {
      const start = site(kit);
      const { owner, node, pageId } = placed(start, component);
      const at = { owner, nodeId: node.id };
      const selection = (s: ProjectState) => (s.pages[pageId].nodes[node.id] as InstanceNode).props.selection;
      // The section is on the page as the kit makes it.
      expect(section(await rendered(start, pageId, component), component)).toBeDefined();

      // An empty selection: nothing to fill in, no collection entries in its place, and no section published.
      const empty = applyOperations(start, [{ type: 'instance.setProp', ...at, prop: 'manual', value: true }]).state;
      expect(selection(empty) ?? []).toEqual([]);
      expect(asksFor(empty)).toEqual([]);
      expect(section(await rendered(empty, pageId, component), component)).toBeUndefined();

      // A new publication starts with the sample title and no destination: it is accepted and asks for nothing. The
      // editor shows it with a note asking for a link, and the published page leaves it off until it has one.
      const added = applyOperations(empty, [{ type: 'instance.listInsert', ...at, prop: 'selection' }]);
      const itemId = (added.results[0] as { itemId: string }).itemId;
      expect(selection(added.state)).toEqual([expect.objectContaining({ id: itemId, title: TITLE, pageLink: { type: 'none', target: '' } })]);
      expect(asksFor(added.state)).toEqual([]);
      expect(section(await rendered(added.state, pageId, component), component)).toBeUndefined();
      const editing = section(await rendered(added.state, pageId, component, true), component) ?? '';
      expect(editing).toContain(TITLE);
      expect(editing).toContain(NOTE);

      // Given a page, its title links there, and the note goes.
      const about = Object.values(added.state.pages).find((p) => p.route !== '/' && p.id !== pageId)!;
      const linked = applyOperations(added.state, [
        { type: 'instance.setProp', ...at, prop: 'selection', itemId, field: 'pageLink', value: { type: 'page', target: about.id } }
      ]).state;
      expect(asksFor(linked)).toEqual([]);
      expect(links(section(await rendered(linked, pageId, component), component) ?? '')).toEqual([{ href: about.route, text: TITLE }]);
      expect(section(await rendered(linked, pageId, component, true), component)).not.toContain(NOTE);

      // Clearing the destination again is allowed: the publication keeps its title, asks for nothing, is left off the
      // published page, and has its note again in the editor.
      const cleared = applyOperations(linked, [
        { type: 'instance.setProp', ...at, prop: 'selection', itemId, field: 'pageLink', value: { type: 'none', target: '' } }
      ]).state;
      expect(selection(cleared)).toEqual([expect.objectContaining({ id: itemId, title: TITLE, pageLink: { type: 'none', target: '' } })]);
      expect(asksFor(cleared)).toEqual([]);
      expect(section(await rendered(cleared, pageId, component), component)).toBeUndefined();
      expect(section(await rendered(cleared, pageId, component, true), component)).toContain(NOTE);
    });
  });
});
