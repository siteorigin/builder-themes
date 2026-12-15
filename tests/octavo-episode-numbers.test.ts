/**
 * Octavo's podcast numbers its episodes from their titles alone (siteorigin/studio-themes#333). Studio's lists of
 * entries carry an entry's title and no field of its own, so an Episode field could never reach the numbers on Home:
 * the kit offers none, and an episode's title is the one place its number is written, read the same way by Home's
 * lead, the episode's page, its archive and its feed. A number may be written as a reader says it ("Episode 7 The
 * tide table") as well as set off with punctuation ("7. The tide table"), and a title without one stays unnumbered.
 */
import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import type { ProjectState } from '@shared/types';
import { listThemes, registerPacks } from '@catalogue/index';
import { createStarterState } from '@catalogue/starters';
import { entryRoute } from '@shared/collections';
import { applyOperations } from '@pipeline/apply';
import { generateProject } from '@generator/index';
import { renderSitePages } from '@builder-scripts/packs/previews';
import { OCTAVO_PACK } from '@themes/octavo';
import { loadedRelease } from './helpers/release';

// Releases encode their sample pictures with sharp; the stand-in makes the same files without the native library.
vi.mock('sharp', () => import('./helpers/sharp-stand-in'));

const previous = listThemes();
const root = mkdtempSync(join(tmpdir(), 'so-octavo-episodes-'));
beforeAll(async () => {
  registerPacks([await loadedRelease(OCTAVO_PACK, root)]);
});
afterAll(() => {
  registerPacks(previous);
  rmSync(root, { recursive: true, force: true });
});

const site = () => createStarterState('podcast', 'The Open Notebook', false, 'octavo');
const text = (html: string) => html.replace(/<!--[\s\S]*?-->/g, '').replace(/<[^>]*>/g, '').replace(/\s+/g, ' ').trim();

/** The newest episode, published under `title`, with a length as the issue's author gave it. */
function withEpisode(s: ProjectState, title: string): { state: ProjectState; entryId: string } {
  const { state, results } = applyOperations(s, [
    { type: 'entry.create', collectionId: 'episodes', title, draft: false, publishedAt: '2026-12-10', values: { length: '40 minutes' } }
  ]);
  return { state, entryId: (results[0] as { entryId: string }).entryId };
}

/** Home's list of episodes as published: each story's number as it is set apart (or ''), and its headline. */
async function homeEpisodes(s: ProjectState): Promise<Array<{ number: string; headline: string }>> {
  const [html] = await renderSitePages(generateProject(s), s, [s.site.homePageId]);
  const list = /<section\b[^>]*\bclass="posts\s[\s\S]*?<\/section>/.exec(html)?.[0];
  if (!list) throw new Error('Home has no list of episodes');
  return [...list.matchAll(/<article\b[\s\S]*?<\/article>/g)].map(([card]) => ({
    number: text(/<p class="posts__number[^"]*"[^>]*>([\s\S]*?)<\/p>/.exec(card)?.[1] ?? ''),
    // A grid's or supporting story's number also stands inline before its words; Home's lead and rows set it apart.
    headline: text((/<a\b[^>]*class="[^"]*posts__title[\s\S]*?<\/a>/.exec(card)?.[0] ?? '').replace(/<bdi class="posts__index[\s\S]*?<\/bdi>/, ''))
  }));
}

describe("Octavo's episode numbers", () => {
  it('asks for the number in one place: the kit’s episodes have no Episode field', () => {
    const episodes = site().collections.episodes;
    expect(Object.keys(episodes.settings.fields ?? {})).not.toContain('number');
    for (const entry of Object.values(episodes.entries)) expect(Object.keys(entry.values ?? {})).not.toContain('number');
  });

  it.each([
    ['Episode 7 The tide table at dawn', '7', 'The tide table at dawn'],
    ['Ep. 7 The tide table at dawn', '7', 'The tide table at dawn'],
    ['7. The tide table at dawn', '7', 'The tide table at dawn'],
    ['Episode 7: The tide table at dawn', '7', 'The tide table at dawn'],
    ['#7 – The tide table at dawn', '7', 'The tide table at dawn'],
    ['The tide table at dawn', '', 'The tide table at dawn'],
    // A number the title's words begin with, or one a hyphen or a mark alone follows, is part of the title.
    ['3 rules for a tide table', '', '3 rules for a tide table'],
    ['10 - 12 minutes of tide tables', '', '10 - 12 minutes of tide tables'],
    ['#1 mistake with tide tables', '', '#1 mistake with tide tables'],
    ['Episode 7 / The tide table at dawn', '', 'Episode 7 / The tide table at dawn']
  ])('leads Home with “%s” numbered %j, its headline “%s”', async (title, number, headline) => {
    const { state } = withEpisode(site(), title);
    const [lead, ...earlier] = await homeEpisodes(state);
    expect(lead).toEqual({ number, headline });
    // The earlier episodes keep their numbers.
    expect(earlier.map((e) => e.number)).toEqual(['6', '5', '4']);
  });

  it('follows the title when it changes, and the episode’s page shows the same title', async () => {
    const created = withEpisode(site(), 'Episode 7 The tide table at dawn');
    const renamed = applyOperations(created.state, [
      { type: 'entry.update', collectionId: 'episodes', entryId: created.entryId, title: 'Episode 8 The tide table at dawn' }
    ]).state;
    expect((await homeEpisodes(renamed))[0]).toEqual({ number: '8', headline: 'The tide table at dawn' });
    const episodes = renamed.collections.episodes;
    const page = generateProject(renamed).get(`src/routes${entryRoute(episodes, episodes.entries[created.entryId])}+page.svelte`);
    // The page's own heading and its Length fact, not only its metadata.
    expect(page).toMatch(/<h1\b[^>]*>\{"Episode 8 The tide table at dawn"\}<\/h1>/);
    expect(page).toMatch(/>\{"Length"\}<\/p>\s*<p\b[^>]*>\{"40 minutes"\}<\/p>/);
  });
});
