/**
 * Bramwell's Engineering kit: each capability's page shows the four capabilities in the order a part meets them, and
 * marks its own as the current step rather than offering it as a link back to the page already open (#239). The site is
 * made from the loaded release as the app makes it, and each capability's page is generated and rendered on the server
 * as a visitor's first response holds it, before any script runs.
 */
import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { listThemes, registerPacks } from '@catalogue/index';
import { createStarterState } from '@catalogue/starters';
import { BRAMWELL_PACK } from '@themes/bramwell';
import { renderCases } from '../scripts/capture-project';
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

const SLUGS = ['cnc-machining', 'sheet-metal-fabrication', 'assembly', 'inspection-and-finishing'];

/** The Process cards' list in a rendered page, one string per card, in order. */
function cards(html: string): string[] {
  const list = /<ol role="list" class="process[ "][\s\S]*?<\/ol>/.exec(html)?.[0];
  if (!list) throw new Error('the page has no Process cards');
  return list.split(/(?=<li\b)/).slice(1);
}

describe("Bramwell's Engineering capabilities", () => {
  it.each([true, false])('mark the page’s own capability as the current step, unlinked, among all four in order (sample pictures: %s)', async (samples) => {
    const state = createStarterState('engineering', 'Harbor Works', samples, 'bramwell');
    const entries = Object.values(state.collections.capabilities.entries).sort((a, b) => String(a.publishedAt).localeCompare(String(b.publishedAt)));
    expect(entries.map((e) => e.slug)).toEqual(SLUGS);
    const home = state.site.homePageId;
    const project = { state, cases: entries.map((e) => ({ name: e.slug, pageId: home, entry: { collectionId: 'capabilities', entryId: e.id } })) };
    const rendered = await renderCases(project);
    try {
      entries.forEach((entry, i) => {
        const steps = cards(rendered.html(i));
        expect(steps, entry.slug).toHaveLength(4);
        steps.forEach((step, n) => {
          if (SLUGS[n] === entry.slug) {
            // The page's own step: current, named, and no way back to the top of the page.
            expect(step, `${entry.slug}: its own card`).toMatch(/^<li class="process__step process__step--current[^"]*" aria-current="step">/);
            expect(step, `${entry.slug}: its own card`).not.toMatch(/<a\b/);
            expect(step, `${entry.slug}: its own card`).toContain('You are here');
            expect(step, `${entry.slug}: its own card`).toContain(entry.title);
          } else {
            // Every other step is one link, to its own page.
            expect(step, `${entry.slug} → ${SLUGS[n]}`).not.toContain('aria-current');
            expect(step.match(/<a\b[^>]*>/g), `${entry.slug} → ${SLUGS[n]}`).toEqual([expect.stringContaining(`href="/capabilities/${SLUGS[n]}/"`)]);
          }
        });
      });
    } finally {
      rendered.dispose();
    }
  });
});
