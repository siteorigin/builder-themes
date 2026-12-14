/**
 * Octavo's front pages when an owner changes what leads them (#288). Field Notes Quarterly's Home is a lead group (a
 * lead story, two supporting stories and a rail) over the newest articles, then a Streets and a Rooms section of the
 * stories the lead group leaves out. An owner promotes another lead by moving it to the top of Articles in Content
 * (the collection's own order), and may take its picture away. Every story still shows on Home once, never twice.
 * Each site is made as the app makes it, edited through the operations the editor sends and published.
 */
import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import type { Collection, ProjectState } from '@shared/types';
import { listThemes, registerPacks } from '@catalogue/index';
import { createStarterState } from '@catalogue/starters';
import { entryRoute } from '@shared/collections';
import { applyOperations } from '@pipeline/apply';
import { generateProject } from '@generator/index';
import { renderSitePages } from '@builder-scripts/packs/previews';
import { OCTAVO_PACK } from '@themes/octavo';
import { PUBLICATION_COLLECTIONS } from '@themes/octavo/kits/publication-data';
import { loadedRelease } from './helpers/release';

// Releases encode their sample pictures with sharp; the stand-in makes the same files without the native library.
vi.mock('sharp', () => import('./helpers/sharp-stand-in'));

const previous = listThemes();
const root = mkdtempSync(join(tmpdir(), 'so-octavo-owner-edits-'));
beforeAll(async () => {
  registerPacks([await loadedRelease(OCTAVO_PACK, root)]);
});
afterAll(() => {
  registerPacks(previous);
  rmSync(root, { recursive: true, force: true });
});

const site = (kit: string, pictures = false) => createStarterState(kit, 'Field Notes Quarterly', pictures, 'octavo');

const homeId = (s: ProjectState) => s.site.pageOrder.find((id) => s.pages[id].route === '/')!;

/**
 * A page as HTML: as published, or with every story list drawn as the editor's preview draws it in Edit, where its
 * placement passes it `so_editing` true (a published page passes none).
 */
async function render(s: ProjectState, pageId: string, editing = false): Promise<string> {
  const files = generateProject(s);
  if (editing) {
    const own = [...files].filter(([, source]) => source.includes("'posts',") && /^\t\tso_editing,$/m.test(source));
    if (own.length !== 1) throw new Error(`found ${own.length} sources of blog.posts to draw in Edit`);
    files.set(own[0][0], own[0][1].replace(/^\t\tso_editing,$/m, '\t\tso_editing = true,'));
  }
  const [html] = await renderSitePages(files, s, [pageId]);
  return html;
}
const home = (s: ProjectState, editing = false) => render(s, homeId(s), editing);

/**
 * Each story list on a page, in order: its HTML up to the next one (the last, up to the next section of the page). A
 * list nests a section of its own (the rail), so it is cut at the next list's opening rather than at a closing tag.
 */
function lists(html: string): string[] {
  const starts = [...html.matchAll(/<section\b[^>]*\bclass="posts\s[^"]*"/g)].map((m) => m.index);
  return starts.map((at, i) => {
    const end = starts[i + 1] ?? html.slice(at + 1).search(/<section\b(?![^>]*\bclass="posts)/);
    return html.slice(at, i + 1 < starts.length ? end : end < 0 ? undefined : at + 1 + end);
  });
}

/** The entry pages a piece of HTML links to, each once per link. */
const entryLinks = (html: string, routes: ReadonlySet<string>) =>
  [...html.matchAll(/<a\b[^>]*\bhref="([^"]*)"/g)].map(([, href]) => href).filter((href) => routes.has(href));

/** An entry's page, which every entry of these kits has. */
function route(c: Collection, e: Collection['entries'][string]): string {
  const at = entryRoute(c, e);
  if (!at) throw new Error(`${e.title} has no page of its own`);
  return at;
}

const articles = (s: ProjectState): Collection => Object.values(s.collections).find((c) => c.settings.route === '/articles/')!;

/** The published articles, newest first, as the kit dates them (no two on one day). */
const byDate = (c: Collection) =>
  Object.values(c.entries).sort((a, b) => String(b.publishedAt).localeCompare(String(a.publishedAt)));

/** The kit's articles, by title, newest first. */
const TITLES = [...(PUBLICATION_COLLECTIONS.find((c) => c.key === 'articles')?.entries ?? [])]
  .sort((a, b) => String(b.publishedAt).localeCompare(String(a.publishedAt)))
  .map((e) => e.title);

/** The lead story's card in a lead group: its whole article, found by the headline linked to `to`. */
function leadCard(group: string, to: string): string {
  const card = /<article\b[^>]*posts__card--lead[\s\S]*?<\/article>/.exec(group)?.[0];
  if (!card) throw new Error('the lead group has no lead card');
  expect(card).toMatch(new RegExp(`<h1\\b[\\s\\S]*?href="${to}"[\\s\\S]*?</h1>`));
  return card;
}

describe('Field Notes Quarterly’s Home after a change of lead', () => {
  let start: ProjectState;
  let collection: Collection;
  let ordered: Collection['entries'][string][];
  let routes: Set<string>;
  const topicOf = (at: string) => ordered.find((e) => route(collection, e) === at)?.terms?.categories?.[0];
  beforeAll(() => {
    start = site('niche-publication', true);
    collection = articles(start);
    ordered = byDate(collection);
    routes = new Set(ordered.map((e) => route(collection, e)));
  });

  it('shows every story once as the kit makes it', async () => {
    expect(ordered.map((e) => e.title)).toEqual(TITLES);
    const shown = lists(await home(start)).flatMap((l) => entryLinks(l, routes));
    expect(new Set(shown).size).toBe(shown.length);
    expect(new Set(shown)).toEqual(routes);
  });

  it.each(TITLES)('promotes “%s” to lead, without its picture, and still shows every story once', async (title) => {
    const id = ordered.find((e) => e.title === title)!.id;
    const lead = route(collection, collection.entries[id]);
    const promoted = applyOperations(start, [
      { type: 'entry.reorder', collectionId: collection.settings.id, entryIds: [id, ...ordered.map((e) => e.id).filter((x) => x !== id)] }
    ]).state;
    // Promoted, it leads with its picture; with the picture taken away, the same card leads without one.
    expect(leadCard(lists(await home(promoted))[0], lead)).toMatch(/<img\b/);
    const s = applyOperations(promoted, [{ type: 'entry.update', collectionId: collection.settings.id, entryId: id, featuredImage: null }]).state;
    const html = await home(s);
    const [leadGroup, ...topics] = lists(html);
    expect(topics).toHaveLength(2);

    // The promoted story leads, as the page's one Heading 1, with no picture of its own.
    expect(entryLinks(leadGroup, routes)[0]).toBe(lead);
    expect(html.match(/<h1\b/g)).toHaveLength(1);
    expect(leadCard(leadGroup, lead)).not.toMatch(/<img\b/);

    // Every story shows once, and a topic section lists only stories of its own topic.
    const shown = [leadGroup, ...topics].flatMap((l) => entryLinks(l, routes));
    expect(shown.filter((r, i) => shown.indexOf(r) !== i)).toEqual([]);
    expect(new Set(shown)).toEqual(routes);
    for (const [index, topic] of ['streets', 'rooms'].entries())
      for (const r of entryLinks(topics[index], routes)) expect(topicOf(r)).toBe(topic);
  });

  it('shows no story twice after two promotions, and a story pushed below the front page stays a topic away', async () => {
    const promote = (s: ProjectState, title: string) => {
      const ids = s.collections[collection.settings.id].settings.entryOrder ?? ordered.map((e) => e.id);
      const id = ordered.find((e) => e.title === title)!.id;
      return applyOperations(s, [{ type: 'entry.reorder', collectionId: collection.settings.id, entryIds: [id, ...ids.filter((x) => x !== id)] }]).state;
    };
    const s = promote(promote(start, 'Why every kitchen has a drawer nobody planned'), 'Notes on a market before it opens');
    const html = await home(s);
    const shown = lists(html).flatMap((l) => entryLinks(l, routes));
    expect(shown.filter((r, i) => shown.indexOf(r) !== i)).toEqual([]);
    // The pencil, filed under Objects, which has no section on Home, is now eighth: off the front page, and on the
    // topics bar's Objects link and All stories.
    const pencil = route(collection, ordered.find((e) => e.title === 'The pencil on the desk')!);
    expect(new Set(shown)).toEqual(new Set([...routes].filter((r) => r !== pencil)));
    const bar = /<nav\b[^>]*\bclass="topics__inner[\s\S]*?<\/nav>/.exec(html)?.[0] ?? '';
    const objects = collection.settings.route + 'category/objects/';
    expect(bar).toContain(`href="${objects}"`);
    expect(bar).toContain(`href="${collection.settings.route}"`);
  });

  it('shows a story filed under two topics once, in the section of the first', async () => {
    // The market story sits below the front page; filed under Rooms and then Streets, it moves to Rooms alone.
    const market = ordered.find((e) => e.title === 'Notes on a market before it opens')!;
    const s = applyOperations(start, [
      { type: 'entry.update', collectionId: collection.settings.id, entryId: market.id, terms: { categories: ['rooms', 'streets'] } }
    ]).state;
    expect(s.collections[collection.settings.id].entries[market.id].terms?.categories).toEqual(['rooms', 'streets']);
    const sections = lists(await home(s));
    const [leadGroup, streets, rooms] = sections;
    const at = route(collection, market);
    expect(entryLinks(leadGroup, routes)).not.toContain(at);
    expect(entryLinks(streets, routes)).not.toContain(at);
    expect(entryLinks(rooms, routes)).toContain(at);
    const shown = sections.flatMap((l) => entryLinks(l, routes));
    expect(shown.filter((r, i) => shown.indexOf(r) !== i)).toEqual([]);
    expect(new Set(shown)).toEqual(routes);
  });

  it('matches a topic whose name holds a comma of its own as the whole name', async () => {
    const page = start.pages[homeId(start)];
    const streets = Object.values(page.nodes).find((n) => n.kind === 'instance' && n.props.topic === 'Streets')!;
    const taxonomies = structuredClone(collection.settings.taxonomies)!;
    taxonomies.categories.terms.streets.label = 'Streets, Culture';
    const s = applyOperations(start, [
      { type: 'collection.update', collectionId: collection.settings.id, taxonomies },
      { type: 'instance.setProp', owner: { kind: 'page', id: page.id }, nodeId: streets.id, prop: 'topic', value: 'Streets, Culture' }
    ] as never).state;
    expect(s.collections[collection.settings.id].settings.taxonomies?.categories.terms.streets.label).toBe('Streets, Culture');
    const [, inStreets] = lists(await home(s));
    expect(inStreets).toContain('Streets');
    expect(entryLinks(inStreets, routes).map(topicOf)).toEqual(['streets', 'streets']);
  });

  it('reads a topic up to its first comma, and never takes a name that only starts like it', async () => {
    // Rooms renamed "Rooms, Culture", with its section given the full name; the Streets section set to "Roomsets", a
    // name that only starts like it. Rooms keeps its own stories; Roomsets matches none, and says so in Edit.
    const page = start.pages[homeId(start)];
    const at = (topic: string) => Object.values(page.nodes).find((n) => n.kind === 'instance' && n.props.topic === topic)!;
    const taxonomies = structuredClone(collection.settings.taxonomies)!;
    taxonomies.categories.terms.rooms.label = 'Rooms, Culture';
    const s = applyOperations(start, [
      { type: 'collection.update', collectionId: collection.settings.id, taxonomies },
      { type: 'instance.setProp', owner: { kind: 'page', id: page.id }, nodeId: at('Rooms').id, prop: 'topic', value: 'Rooms, Culture' },
      { type: 'instance.setProp', owner: { kind: 'page', id: page.id }, nodeId: at('Streets').id, prop: 'topic', value: 'Roomsets' }
    ] as never).state;
    const [, roomsets, rooms] = lists(await home(s, true));
    expect(roomsets).toContain('No story after the first 7 is filed first under “Roomsets”, so this section is left off the page.');
    expect(entryLinks(roomsets, routes)).toEqual([]);
    expect(entryLinks(rooms, routes).map(topicOf)).toEqual(['rooms', 'rooms']);
  });

  it('says in Edit, and only there, when no story is filed first under a section’s topic', async () => {
    const page = start.pages[homeId(start)];
    const rooms = Object.values(page.nodes).find((n) => n.kind === 'instance' && n.props.topic === 'Rooms')!;
    const s = applyOperations(start, [
      { type: 'instance.setProp', owner: { kind: 'page', id: page.id }, nodeId: rooms.id, prop: 'topic', value: 'Spaces' }
    ]).state;
    const hint = 'No story after the first 7 is filed first under “Spaces”';
    expect(lists(await home(s))).toHaveLength(2);
    expect(await home(s)).not.toContain(hint);
    expect(await home(s, true)).toContain(hint);
  });
});

describe('Mara Linden’s Home after the books change order', () => {
  it('leaves the featured novel out of Also by, whichever book comes first', async () => {
    const start = createStarterState('author', 'Mara Linden', false, 'octavo');
    const books = Object.values(start.collections).find((c) => c.settings.route === '/books/')!;
    const ids = Object.keys(books.entries);
    expect(ids).toHaveLength(3);
    const ledger = 'en_octavoledger';
    expect(ids).toContain(ledger);
    const routes = new Set(ids.map((id) => route(books, books.entries[id])));
    for (const first of ids) {
      const order = [first, ...ids.filter((x) => x !== first)];
      const s = applyOperations(start, [{ type: 'entry.reorder', collectionId: books.settings.id, entryIds: order }]).state;
      expect(s.collections[books.settings.id].settings.entryOrder).toEqual(order);
      const also = lists(await home(s)).find((l) => l.includes('Also by Mara Linden'))!;
      expect(entryLinks(also, routes)).toEqual(order.filter((id) => id !== ledger).map((id) => route(books, books.entries[id])));
    }
  });
});

describe('the Home: publication page layout', () => {
  const front = (s: ProjectState) =>
    // The layout's lists read the blog, which on this site is Articles (the first collection by ID).
    applyOperations(s, [{ type: 'page.create', pageId: 'pg_frontlayout', title: 'Front', route: '/front/', layoutId: 'home-publication' }]).state;

  it('continues after the lead group with the stories it leaves out', async () => {
    const s = front(site('niche-publication'));
    const collection = articles(s);
    const ordered = byDate(collection);
    const routes = new Set(ordered.map((e) => route(collection, e)));
    const [leadGroup, more] = lists(await render(s, 'pg_frontlayout'));
    expect(entryLinks(leadGroup, routes)).toEqual(ordered.slice(0, 6).map((e) => route(collection, e)));
    expect(more).toContain('More to read');
    expect(entryLinks(more, routes)).toEqual(ordered.slice(6, 12).map((e) => route(collection, e)));
  });

  it('leaves More to read off the page while the lead group shows every story', async () => {
    const start = site('niche-publication');
    const collection = articles(start);
    const later = byDate(collection).slice(6);
    const s = front(applyOperations(start, later.map((e) => ({ type: 'entry.update' as const, collectionId: collection.settings.id, entryId: e.id, draft: true }))).state);
    const html = await render(s, 'pg_frontlayout');
    expect(lists(html)).toHaveLength(1);
    expect(html).not.toContain('More to read');
  });
});
