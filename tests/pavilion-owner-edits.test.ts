/**
 * Pavilion's kits after the owner edits #297 names. Conference: an owner moves a session. A session's day, time and room are its entry's
 * Starts and Room fields, and every page that shows them reads them from there: the Home schedule, the programme and
 * its tracks, the session's own page, its track's other sessions and its speaker's badge. The hand-written copy around
 * them (the painted dates on Home, the Venue page, the passes on Register, a session's own description) never restates
 * a session's clock time, so moving the keynote, or the session that closes the forum, leaves no old time behind.
 *
 * Charity: a route on Home is the placement's own copy, so its audience label and its destination change there alone,
 * and the routes beside it keep theirs. A programme's own "Who it is for" is one field, read by the programmes page and
 * by the programme's page, so it is never typed twice.
 */
import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import type { InstanceNode, ProjectState } from '@shared/types';
import { listThemes, registerPacks } from '@catalogue/index';
import { createStarterState } from '@catalogue/starters';
import { applyOperations } from '@pipeline/apply';
import { validateState } from '@pipeline/validate';
import { generateProject } from '@generator/index';
import { documentMarkdown } from '@generator/llms';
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

describe("Pavilion's Charity kit", () => {
  const site = () => createStarterState('charity', 'Open Hands Initiative', false, 'pavilion');
  const programmesOf = (s: ProjectState) => Object.values(s.collections).find((c) => c.settings.name === 'Programmes')!;

  it('changes one route’s audience label and destination on Home, and leaves the others as they were', () => {
    const s = site();
    const owner = { kind: 'page' as const, id: s.site.homePageId };
    const nodes = s.pages[owner.id].nodes;
    const [nodeId, week] = Object.entries(nodes).find(
      ([, n]) => (n as InstanceNode).definitionId?.endsWith('routes.audience') && (n as InstanceNode).variants?.layout === 'week'
    )! as [string, InstanceNode];
    const routes = week.props.items as Array<{ id: string; title: string; audience: string }>;
    const meal = routes.find((r) => r.title === 'Shared table')!;
    const visit = Object.values(s.pages).find((p) => p.route === '/visit/')!;
    const home = (state: ProjectState) => String(generateProject(state).get('src/routes/+page.svelte'));
    const before = home(s);
    expect(before).toContain(meal.audience);
    expect(before).toContain('"link":{"href":"/programmes/shared-table/"}');
    // The page's Markdown copy, read through the routes' outline, gives each route its destination too.
    const markdown = (state: ProjectState) => documentMarkdown(state, { kind: 'page', pageId: state.site.homePageId }, '/');
    expect(markdown(s)).toContain(`- [${meal.audience}](./programmes/shared-table/)\n  **Shared table**`);

    const set = (field: string, value: unknown) => ({ type: 'instance.setProp' as const, owner, nodeId, prop: 'items', itemId: meal.id, field, value });
    const r = applyOperations(s, [set('audience', 'For anyone who needs a hot lunch'), set('link', { type: 'page', target: visit.id })]);
    expect(errors(r.state)).toEqual([]);
    const after = home(r.state);
    expect(after).toContain('For anyone who needs a hot lunch');
    expect(after).not.toContain(meal.audience);
    expect(after).toContain('"link":{"href":"/visit/"}');
    // The repair workshop and the garden days still go to their programmes.
    for (const slug of ['repair-workshop', 'garden-days']) expect(after).toContain(`"link":{"href":"/programmes/${slug}/"}`);
    expect(markdown(r.state)).toContain('- [For anyone who needs a hot lunch](./visit/)\n  **Shared table**');
    expect(markdown(r.state)).toContain('](./programmes/repair-workshop/)\n  **Repair workshop**');
    expect((r.state.pages[owner.id].nodes[nodeId] as InstanceNode).props.items).toEqual(
      routes.map((route) => (route.id === meal.id ? { ...route, audience: 'For anyone who needs a hot lunch', link: { type: 'page', target: visit.id } } : route))
    );
  });

  it('shows a programme’s “Who it is for” from its one field, on the programmes page and its own', () => {
    const s = site();
    const programmes = programmesOf(s);
    const garden = Object.values(programmes.entries).find((e) => e.title === 'Community garden days')!;
    const old = String(garden.values!.audience);
    const page = (state: ProjectState, files: Map<string, unknown>) =>
      String(files.get(entryFile(entryRoute(programmesOf(state), Object.values(programmesOf(state).entries).find((e) => e.id === garden.id)!)!)));
    // The visit details' first row: its label, then the field's words.
    const fact = (words: string) => new RegExp(`\\{"Who it is for"\\}</dt>\\s*<dd[^>]*>\\{"${words}"\\}</dd>`);
    const before = page(s, generateProject(s));
    expect(before).toMatch(fact(old));
    expect(before.match(/"Who it is for"/g)).toHaveLength(1);

    const r = applyOperations(s, [{ type: 'entry.update', collectionId: programmes.settings.id, entryId: garden.id, values: { audience: 'Families with children under ten' } }]);
    expect(errors(r.state)).toEqual([]);
    const after = generateProject(r.state);
    expect(page(r.state, after)).toMatch(fact('Families with children under ten'));
    expect(page(r.state, after)).not.toMatch(fact(old));
    expect(String(after.get('src/routes/programmes/+page.svelte'))).toContain('Families with children under ten');
  });
});
