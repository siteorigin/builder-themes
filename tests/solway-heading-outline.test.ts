/**
 * The heading outline of every page a Solway starter makes (its pages, entries and collection archives), rendered as
 * the exported site prerenders them. A reader moving by heading level must meet every section: no page skips a level,
 * and the sections of an entry's explanation are level-two headings of their own, never level-three headings under
 * the title or under a panel that happens to come before them (issue #237).
 */
import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import type { ProjectState } from '@shared/types';
import { siteEntries } from '@shared/collections';
import { archivePages } from '@shared/archives';
import { listThemes, registerPacks } from '@catalogue/index';
import { createStarterState } from '@catalogue/starters';
import { generateProject } from '@generator/index';
import { renderSitePages } from '@builder-scripts/packs/previews';
import { SOLWAY_PACK } from '../themes/solway';
import { loadedRelease } from './helpers/release';

// Releases encode their sample pictures with sharp; the stand-in makes the same files without the native library.
vi.mock('sharp', () => import('./helpers/sharp-stand-in'));

type Heading = [level: number, text: string];

const previous = listThemes();
const root = mkdtempSync(join(tmpdir(), 'so-solway-outline-'));
beforeAll(async () => {
  registerPacks([await loadedRelease(SOLWAY_PACK, root)]);
});
afterAll(() => {
  registerPacks(previous);
  rmSync(root, { recursive: true, force: true });
});

/** The headings of a rendered page's main content, in reading order. */
function outline(html: string): Heading[] {
  const main = /<main\b[^>]*>([\s\S]*)<\/main>/.exec(html)?.[1] ?? '';
  return [...main.replace(/<(dialog|template)\b[\s\S]*?<\/\1>/g, '').matchAll(/<h([1-6])\b[^>]*>([\s\S]*?)<\/h\1>/g)].map((m) => [
    Number(m[1]),
    m[2].replace(/<!--[\s\S]*?-->|<[^>]*>/g, '').replace(/&amp;/g, '&').replace(/\s+/g, ' ').trim()
  ]);
}

/**
 * Every address the starter publishes, rendered. Studio renders a page by its ID, so each entry and archive is given
 * a page record at its own address once the site has been generated.
 */
async function rendered(state: ProjectState) {
  const generated = generateProject(state, { shopSamples: true });
  const copy = structuredClone(state);
  const template = copy.pages[copy.site.pageOrder[0]];
  const ids = [...copy.site.pageOrder];
  const bodies = new Map<string, Heading[]>();
  const add = (route: string) => {
    const id = `outline-${ids.length}`;
    copy.pages[id] = { ...template, id, route };
    ids.push(id);
  };
  for (const { entry, route } of siteEntries(state)) {
    add(route);
    const headings = (entry.body ?? []).flatMap((block): Heading[] =>
      'spans' in block && /^h[2-6]$/.test(block.type) ? [[Number(block.type[1]), block.spans.map((s) => s.text).join('')]] : []
    );
    if (headings.length) bodies.set(route, headings);
  }
  for (const { route } of archivePages(state)) add(route);
  const html = await renderSitePages(generated, copy, ids);
  return { pages: ids.map((id, i) => ({ route: copy.pages[id].route, headings: outline(html[i]) })), bodies };
}

describe("Solway's heading outline", () => {
  it.each(SOLWAY_PACK.siteKits!.map((kit) => kit.id))('%s skips no level and puts entry sections at level two', async (kitId) => {
    const { pages, bodies } = await rendered(createStarterState(kitId, 'Outline', true, SOLWAY_PACK.id));
    const problems = pages.flatMap(({ route, headings }) => {
      const found: string[] = [];
      if (headings[0]?.[0] !== 1 || headings.filter(([level]) => level === 1).length !== 1) found.push(`${route}: not one leading h1`);
      headings.forEach(([level, text], i) => {
        if (i && level > headings[i - 1][0] + 1) found.push(`${route}: h${level} "${text}" after h${headings[i - 1][0]}`);
      });
      // An explanation's headings are drawn together, in order, its first at level two.
      const body = bodies.get(route);
      if (body) {
        const start = headings.findIndex(([, text]) => text === body[0][1]);
        if (body[0][0] !== 2) found.push(`${route}: explanation opens at h${body[0][0]}`);
        if (JSON.stringify(headings.slice(start, start + body.length)) !== JSON.stringify(body)) found.push(`${route}: explanation headings are not as written`);
      }
      return found;
    });
    expect(bodies.size).toBeGreaterThan(0);
    expect(problems).toEqual([]);
  }, 120_000);
});
