/**
 * Broadsheet's front pages through an editorial change (issue #287), rendered as the exported site prerenders them and
 * written as its Markdown copies are. The Review's Home is the current issue's cover: its lead essay is the page's one
 * title, with the issue's name as plain words in the strap above it. A new lead with a long headline and another writer
 * takes the title and the byline; with the lead unpublished, the issue's name becomes the title. The Markdown copy says
 * the same at the same levels: the lead as a linked heading, the issue in the strap as words, and the forms and the
 * price list at the levels the page draws them.
 */
import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import type { ProjectState } from '@shared/types';
import { listThemes, registerPacks } from '@catalogue/index';
import { createStarterState } from '@catalogue/starters';
import { generateProject } from '@generator/index';
import { markdownMirrorRoute } from '@shared/llms';
import { renderSitePages } from '@builder-scripts/packs/previews';
import { BROADSHEET_PACK } from '../themes/broadsheet';
import { loadedRelease } from './helpers/release';

// Releases encode their sample pictures with sharp; the stand-in makes the same files without the native library.
vi.mock('sharp', () => import('./helpers/sharp-stand-in'));

const previous = listThemes();
const root = mkdtempSync(join(tmpdir(), 'so-broadsheet-editorial-'));
beforeAll(async () => {
  registerPacks([await loadedRelease(BROADSHEET_PACK, root)]);
});
afterAll(() => {
  registerPacks(previous);
  rmSync(root, { recursive: true, force: true });
});

const words = (html: string) =>
  html
    .replace(/<[^>]*>/g, '')
    .replace(/&amp;/g, '&')
    .replace(/\s+/g, ' ')
    .trim();

/** Each page's headings in reading order (`h1 Title`), and its Markdown copy. */
async function rendered(state: ProjectState) {
  state.site.markdownMirrors = true;
  const files = generateProject(state, { shopSamples: true });
  const ids = state.site.pageOrder;
  const html = await renderSitePages(files, state, ids);
  return new Map(
    ids.map((id, i) => {
      const route = state.pages[id].route;
      const main = html[i].replace(/<!--[\s\S]*?-->/g, '').match(/<main\b[\s\S]*<\/main>/)?.[0] ?? '';
      const headings = [...main.matchAll(/<h([1-6])\b[^>]*>([\s\S]*?)<\/h\1>/gi)].map((m) => `h${m[1]} ${words(m[2])}`);
      return [route, { headings, main, markdown: files.get(`static${markdownMirrorRoute(route)}`) ?? '' }];
    })
  );
}

/** The entry filed under `category`, to change as an owner does. */
function entryIn(state: ProjectState, category: string, tag: string) {
  const found = Object.values(state.collections ?? {})
    .flatMap((c) => Object.values(c.entries))
    .filter((e) => e.terms?.categories?.includes(category) && e.terms?.tags?.includes(tag));
  expect(found).toHaveLength(1);
  return found[0];
}

const LONG = 'The last ferry across the estuary, and the eleven people who still take it every night because the bridge was never built';

/** The Markdown copy's headings, as the page's levels (its own title, "# Home", is the document's and left out). */
const markdownHeadings = (md: string) =>
  md
    .split('\n')
    .filter((l) => /^#{2,6} /.test(l))
    .map((l) => `h${l.match(/^#+/)![0].length - 1} ${l.replace(/^#+ /, '').replace(/\[([^\]]*)\]\([^)]*\)/g, '$1')}`);

describe('Broadsheet through an editorial change', () => {
  it('keeps the Review’s lead as the one title on its cover, the issue’s name in the strap as words', async () => {
    const home = (await rendered(createStarterState('review', 'Lantern', true, BROADSHEET_PACK.id))).get('/')!;
    expect(home.headings.slice(0, 2)).toEqual(['h1 What the river keeps, and the people who take it back by hand', 'h2 Essays']);
    expect(home.main).toMatch(/<p class="featured__heading[^"]*">Crossings<\/p>/);
    // The lead's headline is a heading that leads to the essay, and the strap's words are no heading at all.
    expect(home.markdown).toContain('## [What the river keeps, and the people who take it back by hand](./essays/what-the-river-keeps-and-the-people-who-take-it-back-by-hand/)');
    expect(markdownHeadings(home.markdown).slice(0, 2)).toEqual(home.headings.slice(0, 2));
    expect(home.markdown).toContain('\n\nRuth Ainsley December 6, 2026\n\nCrossings\n\n### Essays\n');
    // The issue below, titled and linked to its pieces; the newsletter's heading at the level the page draws it.
    expect(home.markdown).toContain('**[Crossings](./essays/tag/issue-14/)**');
    expect(home.headings).toContain('h2 The newsletter');
    expect(home.markdown).toContain('### The newsletter');
  });

  it('gives a new lead’s headline and writer the cover, and the issue’s name the title once the lead is unpublished', async () => {
    const state = createStarterState('review', 'Lantern', true, BROADSHEET_PACK.id);
    const lead = entryIn(state, 'lead', 'issue-14');
    lead.title = LONG;
    lead.authors = [{ credit: 'Mara Quinn' }];
    const replaced = (await rendered(state)).get('/')!;
    expect(replaced.headings.slice(0, 2)).toEqual([`h1 ${LONG}`, 'h2 Essays']);
    // Still the essay's own link, at the same address: renaming an entry keeps its page.
    expect(replaced.main).toMatch(new RegExp(`<h1 class="featured__title[^"]*"><a [^>]*href="[^"]*/essays/what-the-river-keeps-and-the-people-who-take-it-back-by-hand/"[^>]*>${LONG}</a></h1>`));
    expect(replaced.main).toMatch(/<span class="featured__byline[^"]*">Mara Quinn<\/span>/);
    expect(replaced.markdown).toMatch(new RegExp(`## \\[${LONG}\\]\\([^)]+\\)\\n\\n[^\\n]+\\n\\nMara Quinn `));

    lead.draft = true;
    const drafted = (await rendered(state)).get('/')!;
    expect(drafted.headings.slice(0, 2)).toEqual(['h1 Crossings', 'h2 Essays']);
    expect(markdownHeadings(drafted.markdown).slice(0, 2)).toEqual(['h1 Crossings', 'h2 Essays']);
    expect(drafted.markdown).not.toContain(LONG);
  });

  it('gives the Weekly’s desk note the title when the front-page story is unpublished, in the page and its Markdown', async () => {
    const state = createStarterState('weekly', 'Bulletin', true, BROADSHEET_PACK.id);
    const published = (await rendered(state)).get('/')!;
    expect(published.headings.slice(0, 2)).toEqual(['h1 The library will open on Sundays from January', 'h2 Also this week']);
    expect(markdownHeadings(published.markdown).slice(0, 2)).toEqual(published.headings.slice(0, 2));
    entryIn(state, 'front', 'no-412').draft = true;
    const home = (await rendered(state)).get('/')!;
    expect(home.headings[0]).toBe('h1 Also this week');
    expect(markdownHeadings(home.markdown)[0]).toBe('h1 Also this week');
  });

  it('writes the forms and the price series at the levels the pages draw them', async () => {
    const review = await rendered(createStarterState('review', 'Lantern', true, BROADSHEET_PACK.id));
    expect(review.get('/letters/')!.headings[0]).toBe('h1 Write back to any essay');
    expect(markdownHeadings(review.get('/letters/')!.markdown)[0]).toBe('h1 Write back to any essay');
    const sponsor = (await rendered(createStarterState('newsletter', 'Letter', true, BROADSHEET_PACK.id))).get('/sponsor/')!;
    expect(sponsor.headings.slice(2, 6)).toEqual(['h2 What a Friday costs', 'h3 One letter', 'h3 A month of letters', 'h3 The archive page']);
    // Each offer with how many it buys and its price: four Fridays for the month.
    expect(sponsor.markdown).toContain('### What a Friday costs\n\n- **One letter**\n  Friday × 1\n  $250');
    expect(sponsor.markdown).toContain('- **A month of letters**\n  Friday × 4 and a fifth, if there is one\n  $900');
  });
});
