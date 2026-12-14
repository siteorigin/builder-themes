/**
 * Bramwell's Engineering kit: each capability's page shows the four capabilities in the order a part meets them, and
 * marks its own as the current step rather than offering it as a link back to the page already open (#239). The
 * site is made from the loaded release as the app makes it, and each capability's page is generated as Studio writes
 * it, so the check reads what a visitor's first response holds.
 */
import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { listThemes, registerPacks } from '@catalogue/index';
import { createStarterState } from '@catalogue/starters';
import { generateEntry } from '@generator/entries';
import { BRAMWELL_PACK } from '@themes/bramwell';
import { loadedRelease } from './helpers/release';

vi.mock('sharp', () => import('./helpers/sharp-stand-in'));

const previous = listThemes();
const root = mkdtempSync(join(tmpdir(), 'so-bramwell-capabilities-'));
beforeAll(async () => {
  registerPacks([await loadedRelease(BRAMWELL_PACK, root)]);
});
afterAll(() => {
  registerPacks(previous);
  rmSync(root, { recursive: true, force: true });
});

/** The props the generated page hands the Process cards: the generator writes each as a JSON value in braces. */
function processCards(page: string): { current: unknown; items: { slug: string; link: unknown }[] } {
  const tag = /<C_bramwell_block_process__cards_\w+\s[\s\S]*?\/>/.exec(page)?.[0];
  if (!tag) throw new Error('the page has no Process cards');
  const read = (name: string): unknown => {
    const at = tag.indexOf(`${name}={`);
    if (at < 0) return undefined;
    // The value runs from its opening brace to the brace that closes it.
    let depth = 0;
    for (let i = at + name.length + 1; i < tag.length; i++) {
      if (tag[i] === '{') depth++;
      else if (tag[i] === '}' && --depth === 0) return JSON.parse(tag.slice(at + name.length + 2, i));
    }
    throw new Error(`${name} is not closed`);
  };
  return { current: read('current'), items: read('items') as { slug: string; link: unknown }[] };
}

describe("Bramwell's Engineering capabilities", () => {
  it('lists all four capabilities in order on each one, the page’s own marked as current', () => {
    for (const samples of [true, false]) {
      const state = createStarterState('engineering', 'Harbor Works', samples, 'bramwell');
      const collection = state.collections.capabilities;
      const entries = Object.values(collection.entries).sort((a, b) => String(a.publishedAt).localeCompare(String(b.publishedAt)));
      const slugs = entries.map((e) => e.slug);
      expect(slugs).toEqual(['cnc-machining', 'sheet-metal-fabrication', 'assembly', 'inspection-and-finishing']);
      for (const entry of entries) {
        const cards = processCards(generateEntry(state, 'capabilities', entry.id));
        expect(cards.current, entry.slug).toBe(entry.slug);
        expect(cards.items.map((i) => i.slug), entry.slug).toEqual(slugs);
        // Exactly one card is the page's own; the other three still lead to their own pages.
        expect(cards.items.filter((i) => i.slug === cards.current)).toHaveLength(1);
        for (const item of cards.items) expect(item.link, `${entry.slug} → ${item.slug}`).toMatchObject({ href: expect.stringMatching(/^\//) });
      }
    }
  });
});
