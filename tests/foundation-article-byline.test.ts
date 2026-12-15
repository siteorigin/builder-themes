/**
 * Foundation's article byline (#328): each author of the site's directory is a link to their archive, at the address
 * they have now, and a name written out stays text. The site is made with the operations the editor sends.
 */
import { rmSync } from 'node:fs';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import type { ProjectState } from '@shared/types';
import { listThemes, registerPacks } from '@catalogue/index';
import { createStarterState } from '@catalogue/starters';
import { applyOperations } from '@pipeline/apply';
import { generateProject } from '@generator/index';
import { bundlePages } from '@builder-scripts/packs/previews';
import { THEMES } from '@themes/index';
import { packOf } from '../shared/release';

const previous = listThemes();
beforeAll(() => registerPacks([packOf(THEMES.find((t) => t.id === 'foundation')!, process.cwd()).pack]));
afterAll(() => registerPacks(previous));

const apply = (state: ProjectState, ops: unknown[]) => applyOperations(state, ops as Parameters<typeof applyOperations>[1]).state;

/** The published page of the entry at `/blog/first/`, as HTML, without Svelte's comment anchors. */
async function article(state: ProjectState): Promise<string> {
  const { module, dir } = await bundlePages(new Map(generateProject(state)), ['src/routes/blog/first/+page.svelte']);
  try {
    return module.render(module.pages[0], { props: {} }).body.replace(/<!--.*?-->/g, '');
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
}

/** The line of date and author: what follows the date inside the element that holds both. */
const byline = (html: string) => /<div class="[^"]*"><span class="[^"]*"><time [^>]*>[^<]*<\/time><\/span>\s*(<div class="so-rich [^"]*">[\s\S]*?<\/div>)\s*<\/div>/.exec(html)?.[1];

const links = (html: string) => [...html.matchAll(/<a\b[^>]*?\bhref="([^"]*)"[^>]*>([\s\S]*?)<\/a>/g)].map(([, href, text]) => [href, text.replace(/<[^>]*>/g, '').trim()]);

describe("Foundation's article byline", () => {
  it('links each of the site’s authors to their current archive and leaves a written-out name as text', async () => {
    const start = apply(createStarterState('studio', 'Harbor Studio', false, 'foundation'), [
      { type: 'collection.create', collectionId: 'posts' },
      { type: 'author.create', authorId: 'au_nandi0001', name: 'Nandi Jacobs', slug: 'nandi' },
      { type: 'author.create', authorId: 'au_sofia0001', name: 'Sofia Alvarez', slug: 'sofia' },
      { type: 'entry.create', collectionId: 'posts', entryId: 'en_first0001', title: 'First', draft: false, authors: [{ authorId: 'au_nandi0001' }, { credit: 'Guest Writer' }, { authorId: 'au_sofia0001' }] }
    ]);
    const before = byline(await article(start));
    expect(links(before ?? '')).toEqual([['/blog/author/nandi/', 'Nandi Jacobs'], ['/blog/author/sofia/', 'Sofia Alvarez']]);
    expect(before).toContain('Guest Writer');

    const renamed = apply(start, [{ type: 'author.update', authorId: 'au_nandi0001', name: 'Nandi Petersen', slug: 'nandi-petersen' }]);
    expect(links(byline(await article(renamed)) ?? '')[0]).toEqual(['/blog/author/nandi-petersen/', 'Nandi Petersen']);
  });

  it('stays off a record’s page, which Studio makes from the article layout without its byline', () => {
    const s = apply(createStarterState('studio', 'Harbor Studio', false, 'foundation'), [
      { type: 'collection.create', collectionId: 'studies', name: 'Studies', route: '/studies/', kind: 'structured' }
    ]);
    const template = JSON.stringify(s.collections.studies.settings.template);
    expect(template).toContain('"$entry":"title"');
    expect(template).not.toMatch(/"\$entry":"author/);
  });
});
