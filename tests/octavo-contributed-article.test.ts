/**
 * Octavo's Article with contributors, in Field Notes Quarterly (#332): the byline is the article's only credit, and
 * the footer never invites the reader to more by someone the article no longer credits. The lead story's byline is
 * changed for that article alone, as the byline editor changes it (its credits, never its tags): the footer keeps the
 * owner's tags and topic as links, labelled as tags, and says "More by" of no one. A writer of the site's directory,
 * credited on two published articles, is a link to their archive in the byline itself. The site is made from the
 * loaded release as the app makes it, and the article's page is rendered on the server as a visitor's first response
 * holds it.
 */
import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import type { EditOperation } from '@shared/ops';
import type { ProjectState } from '@shared/types';
import { listThemes, registerPacks } from '@catalogue/index';
import { createStarterState } from '@catalogue/starters';
import { applyOperations } from '@pipeline/apply';
import { OCTAVO_PACK } from '@themes/octavo';
import { SHELTER_STORY, STORIES } from '../themes/octavo/kits/publication-data';
import { renderCases } from '../scripts/capture-project';
import { loadedRelease } from './helpers/release';

vi.mock('sharp', () => import('./helpers/sharp-stand-in'));

const previous = listThemes();
const root = mkdtempSync(join(tmpdir(), 'so-octavo-contributed-article-'));
beforeAll(async () => {
  registerPacks([await loadedRelease(OCTAVO_PACK, root)]);
});
afterAll(() => {
  registerPacks(previous);
  rmSync(root, { recursive: true, force: true });
});

const words = (html: string) =>
  html
    .replace(/<[^>]*>/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/\s+/g, ' ')
    .trim();

/** The lead story's page as rendered, after `ops`: its byline band and its colophon, as HTML. */
async function story(ops: EditOperation[]): Promise<{ byline: string; colophon: string }> {
  let state: ProjectState = createStarterState('niche-publication', 'Field Notes Quarterly', true, OCTAVO_PACK.id);
  if (ops.length) state = applyOperations(state, ops).state;
  const cases = [{ name: 'shelter', pageId: state.site.homePageId, entry: { collectionId: 'articles', entryId: SHELTER_STORY } }];
  const rendered = await renderCases({ state, cases });
  try {
    const main = /<main\b[\s\S]*<\/main>/.exec(rendered.html(0).replace(/<!--[\s\S]*?-->/g, ''))?.[0] ?? '';
    // The byline: its label, then the credited names, up to the end of their rich text.
    const byline = /<span\b[^>]*>By<\/span>[\s\S]*?<\/div>/.exec(main)?.[0];
    const colophon = /<footer\b[\s\S]*?<\/footer>/.exec(main)?.[0];
    if (!byline) throw new Error('the article has no byline');
    if (!colophon) throw new Error('the article has no colophon');
    return { byline, colophon };
  } finally {
    rendered.dispose();
  }
}

/** Each link in `html`, as [its words, its address]. */
const links = (html: string) => [...html.matchAll(/<a\b[^>]*\bhref="([^"]*)"[^>]*>([\s\S]*?)<\/a>/g)].map((m) => [words(m[2]), m[1]]);

const credit = (authors: unknown[], entryId = SHELTER_STORY) => ({ type: 'entry.update', collectionId: 'articles', entryId, authors }) as EditOperation;

describe("Octavo's Article with contributors", () => {
  it('credits a new byline alone, and keeps the old contributor’s tag as a tag, not a More by', async () => {
    const { byline, colophon } = await story([credit([{ credit: 'Jo Smith' }])]);
    // A name written out has no archive: it is words, with nothing to follow.
    expect(words(byline)).toBe('By Jo Smith');
    expect(links(byline)).toEqual([]);
    expect(words(colophon)).not.toContain('More by');
    expect(words(colophon)).toContain('Tagged Nell Okafor');
    // The owner's tag and topic still lead to their archives.
    expect(links(colophon)).toEqual([
      ['Nell Okafor', '/articles/tag/nell-okafor/'],
      ['Streets', '/articles/category/streets/']
    ]);
  });

  it('links a credited writer of the directory to their archive in the byline', async () => {
    const { byline, colophon } = await story([
      { type: 'author.create', authorId: 'au_josmith', name: 'Jo Smith', slug: 'jo-smith' } as EditOperation,
      credit([{ authorId: 'au_josmith' }]),
      credit([{ authorId: 'au_josmith' }], STORIES.handles)
    ]);
    expect(words(byline)).toBe('By Jo Smith');
    expect(links(byline)).toEqual([['Jo Smith', '/articles/author/jo-smith/']]);
    expect(words(colophon)).not.toContain('More by');
  });
});
