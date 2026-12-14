/**
 * Pavilion's Conference kit after an owner moves a session (#297). A session's day, time and room are its entry's
 * Starts and Room fields, and every page that shows them reads them from there: the Home schedule, the programme and
 * its tracks, the session's own page, its track's other sessions and its speaker's badge. The hand-written copy around
 * them (the painted dates on Home, the Venue page, the passes on Register, a session's own description) never restates
 * a session's clock time, so moving the keynote, or the session that closes the forum, leaves no old time behind.
 */
import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import type { ProjectState } from '@shared/types';
import { listThemes, registerPacks } from '@catalogue/index';
import { createStarterState } from '@catalogue/starters';
import { applyOperations } from '@pipeline/apply';
import { validateState } from '@pipeline/validate';
import { generateProject } from '@generator/index';
import { entryFile } from '@generator/routes';
import { entryRoute } from '@shared/collections';
import { PAVILION_PACK } from '../themes/pavilion';
import { loadedRelease } from './helpers/release';

// Releases encode their sample pictures with sharp; the stand-in makes the same files without the native library.
vi.mock('sharp', () => import('./helpers/sharp-stand-in'));

const previous = listThemes();
const root = mkdtempSync(join(tmpdir(), 'so-pavilion-conference-'));
beforeAll(async () => {
  registerPacks([await loadedRelease(PAVILION_PACK, root)]);
});
afterAll(() => {
  registerPacks(previous);
  rmSync(root, { recursive: true, force: true });
});

const sessionsOf = (s: ProjectState) => Object.values(s.collections).find((c) => c.settings.name === 'Programme')!;
const titled = (s: ProjectState, start: string) => Object.values(sessionsOf(s).entries).find((e) => e.title.startsWith(start))!;
const errors = (s: ProjectState) => validateState(s).filter((d) => d.severity === 'error').map((d) => `${d.code} ${d.message}`);

/** The pages of the generated site whose text shows `clock` as a time of day (not inside a stored date-time). */
function showing(files: Map<string, unknown>, clock: string): string[] {
  const [h, m] = clock.split(':');
  const time = new RegExp(`(?<![\\dT:])0?${Number(h)}:${m}(?![\\d])`);
  return [...files].filter(([path, text]) => path.startsWith('src/routes/') && time.test(String(text))).map(([path]) => path);
}

describe("Pavilion's Conference kit", () => {
  const site = () => createStarterState('conference', 'Common Ground Forum', false, 'pavilion');

  it('opens as a new site with no problems in Project health', () => {
    expect(errors(site())).toEqual([]);
  });

  it('dates each session by its announcement, so its entry date never has to follow its start', () => {
    const entries = Object.values(sessionsOf(site()).entries);
    const announced = new Set(entries.map((e) => e.publishedAt));
    expect(announced.size).toBe(1);
    const firstDay = entries.map((e) => String(e.values?.start).slice(0, 10)).sort()[0];
    expect([...announced][0]! < firstDay).toBe(true);
  });

  it('shows a moved session’s new time and room wherever it appears, and its old times nowhere', () => {
    const s = site();
    const keynote = titled(s, 'Opening keynote');
    const closing = titled(s, 'Local partnerships');
    const collectionId = sessionsOf(s).settings.id;
    const day1 = String(keynote.values!.start).slice(0, 10);
    const day2 = String(closing.values!.start).slice(0, 10);

    // The Home schedule reads the session: its time as the page formats it.
    expect(String(generateProject(s).get('src/routes/+page.svelte'))).toContain(' at 9:30 AM');

    const r = applyOperations(s, [
      { type: 'entry.update', collectionId, entryId: keynote.id, values: { start: `${day1}T10:30`, room: 'Lecture room' } },
      { type: 'entry.update', collectionId, entryId: closing.id, values: { start: `${day2}T13:45`, room: 'Main hall' } }
    ]);
    expect(errors(r.state)).toEqual([]);
    const after = generateProject(r.state);

    expect(String(after.get('src/routes/+page.svelte'))).toContain(' at 10:30 AM');
    const page = String(after.get(entryFile(entryRoute(sessionsOf(r.state), titled(r.state, 'Opening keynote'))!)));
    expect(page).toMatch(new RegExp(`${day1}T10:30| at 10:30 AM`));
    expect(page).toContain('Lecture room');

    // The keynote's 9:30 and the forum's close at 15:30 (the moved session's old end) were written by hand nowhere.
    expect(showing(after, '9:30')).toEqual([]);
    expect(showing(after, '15:30')).toEqual([]);
  });
});
