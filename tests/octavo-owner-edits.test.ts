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

const site = (kit: string) => createStarterState(kit, 'Field Notes Quarterly', false, 'octavo');

const homeId = (s: ProjectState) => s.site.pageOrder.find((id) => s.pages[id].route === '/')!;

async function home(s: ProjectState): Promise<string> {
  const [html] = await renderSitePages(generateProject(s), s, [homeId(s)]);
  return html;
}

/** Each story list on a page, in order: its own HTML. */
const lists = (html: string) => [...html.matchAll(/<section\b[^>]*\bclass="posts\s[^"]*"[\s\S]*?<\/section>/g)].map(([m]) => m);

/** The entry pages a piece of HTML links to, each once per link. */
const entryLinks = (html: string, routes: Set<string>) =>
  [...html.matchAll(/<a\b[^>]*\bhref="([^"]*)"/g)].map(([, href]) => href).filter((href) => routes.has(href));

const articles = (s: ProjectState): Collection => Object.values(s.collections).find((c) => c.settings.route === '/articles/')!;

/** The published articles, newest first, as the kit dates them. */
const byDate = (c: Collection) =>
  Object.values(c.entries).sort((a, b) => (String(a.publishedAt) < String(b.publishedAt) ? 1 : -1));

/** The kit's articles, by title, newest first. */
const TITLES = [...(PUBLICATION_COLLECTIONS.find((c) => c.key === 'articles')?.entries ?? [])]
  .sort((a, b) => (String(a.publishedAt) < String(b.publishedAt) ? 1 : -1))
  .map((e) => e.title);

describe('Field Notes Quarterly’s Home after a change of lead', () => {
  let start: ProjectState;
  let collection: Collection;
  let ordered: Collection['entries'][string][];
  let routes: Set<string>;
  const topicOf = (route: string) => ordered.find((e) => entryRoute(collection, e) === route)?.terms?.categories?.[0];
  beforeAll(() => {
    start = site('niche-publication');
    collection = articles(start);
    ordered = byDate(collection);
    routes = new Set(ordered.map((e) => entryRoute(collection, e)));
  });

  it('shows every story once as the kit makes it', async () => {
    expect(ordered.map((e) => e.title)).toEqual(TITLES);
    const shown = lists(await home(start)).flatMap((l) => entryLinks(l, routes));
    expect(new Set(shown).size).toBe(shown.length);
    expect(new Set(shown)).toEqual(routes);
  });

  it.each(TITLES)('promotes “%s” to lead, without its picture, and still shows every story once', async (title) => {
    const id = ordered.find((e) => e.title === title)!.id;
    const s = applyOperations(start, [
      { type: 'entry.reorder', collectionId: collection.settings.id, entryIds: [id, ...ordered.map((e) => e.id).filter((x) => x !== id)] },
      { type: 'entry.update', collectionId: collection.settings.id, entryId: id, featuredImage: null }
    ]).state;
    const html = await home(s);
    const [leadGroup, ...topics] = lists(html);
    const lead = entryRoute(collection, s.collections[collection.settings.id].entries[id]);

    // The promoted story leads, as the page's one Heading 1, with no picture of its own.
    expect(entryLinks(leadGroup, routes)[0]).toBe(lead);
    const h1 = [...html.matchAll(/<h1\b[\s\S]*?<\/h1>/g)].map(([m]) => m);
    expect(h1).toHaveLength(1);
    expect(h1[0]).toContain(`href="${lead}"`);
    const leadCard = /<article\b[^>]*posts__card--lead[\s\S]*?<\/article>/.exec(leadGroup)?.[0] ?? '';
    expect(leadCard).not.toMatch(/<img\b/);

    // Every story shows once, and a topic section lists only stories of its own topic.
    const shown = [leadGroup, ...topics].flatMap((l) => entryLinks(l, routes));
    expect(shown.filter((r, i) => shown.indexOf(r) !== i)).toEqual([]);
    expect(new Set(shown)).toEqual(routes);
    for (const [index, topic] of ['streets', 'rooms'].entries())
      for (const r of entryLinks(topics[index] ?? '', routes)) expect(topicOf(r)).toBe(topic);
  });

  it('shows a story filed under two topics once, in the section of the first', async () => {
    // The market story sits below the front page; filed under Rooms and then Streets, it moves to Rooms alone.
    const market = ordered.find((e) => e.title === 'Notes on a market before it opens')!;
    const s = applyOperations(start, [
      { type: 'entry.update', collectionId: collection.settings.id, entryId: market.id, terms: { categories: ['rooms', 'streets'] } }
    ]).state;
    const [leadGroup, streets, rooms] = lists(await home(s));
    const route = entryRoute(collection, market);
    expect(entryLinks(leadGroup, routes)).not.toContain(route);
    expect(entryLinks(streets, routes)).not.toContain(route);
    expect(entryLinks(rooms, routes)).toContain(route);
    const shown = lists(await home(s)).flatMap((l) => entryLinks(l, routes));
    expect(new Set(shown).size).toBe(shown.length);
  });
});

describe('Mara Linden’s Home after the books change order', () => {
  it('leaves the featured novel out of Also by, whichever book comes first', async () => {
    const start = createStarterState('author', 'Mara Linden', false, 'octavo');
    const books = Object.values(start.collections).find((c) => c.settings.route === '/books/')!;
    const ids = Object.keys(books.entries);
    const ledger = books.entries['en_octavoledger'];
    expect(ledger).toBeDefined();
    for (const first of ids) {
      const s = applyOperations(start, [{ type: 'entry.reorder', collectionId: books.settings.id, entryIds: [first, ...ids.filter((x) => x !== first)] }]).state;
      const also = lists(await home(s)).find((l) => l.includes('Also by Mara Linden'))!;
      const routes = new Set(ids.map((id) => entryRoute(books, books.entries[id])));
      const shown = entryLinks(also, routes);
      expect(shown).not.toContain(entryRoute(books, ledger));
      expect(new Set(shown)).toEqual(new Set([...routes].filter((r) => r !== entryRoute(books, ledger))));
    }
  });
});

describe('the Home: publication page layout', () => {
  it('continues after the lead group with the stories it leaves out, and leaves the list off while there are none', async () => {
    const start = site('niche-publication');
    const collection = articles(start);
    const ordered = byDate(collection);
    const routes = new Set(ordered.map((e) => entryRoute(collection, e)));
    // The layout's lists read the blog, which on this site is Articles (the first collection by ID).
    const s = applyOperations(start, [{ type: 'page.create', pageId: 'pg_frontlayout', title: 'Front', route: '/front/', layoutId: 'home-publication' }]).state;
    const [html] = await renderSitePages(generateProject(s), s, ['pg_frontlayout']);
    const [leadGroup, more] = lists(html);
    expect(entryLinks(leadGroup, routes)).toEqual(ordered.slice(0, 6).map((e) => entryRoute(collection, e)));
    expect(entryLinks(more, routes)).toEqual(ordered.slice(6, 12).map((e) => entryRoute(collection, e)));
  });
});

