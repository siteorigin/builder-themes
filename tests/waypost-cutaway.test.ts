/**
 * Waypost's cutaway on a phone goes through the house sideways (#306). The way on to the next room is drawn by the
 * server, before anything is measured, so a page drawn without hydration (Studio's kit pictures) shows the house going
 * on, and a running export has the same control from its first paint. The whole picture, a list of rooms and a single
 * room have nothing to walk through, so they have no such control.
 */
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { listThemes, registerPacks } from '@catalogue/index';
import { THEMES } from '@themes/index';
import { packOf } from '../shared/release';
import { componentProject, renderCases } from '../scripts/capture-project';

const root = process.cwd();
const previous = listThemes();
const waypost = packOf(THEMES.find((t) => t.id === 'waypost')!, root).pack;

beforeAll(() => registerPacks([waypost]));
afterAll(() => registerPacks(previous));

/** Each fixture's server-rendered cutaway. */
async function drawn(fixtures: string[]) {
  const project = componentProject(root, waypost, 'waypost', 'stay.cutaway', { only: fixtures });
  const rendered = await renderCases(project);
  try {
    return project.cases.map((_, i) => rendered.html(i));
  } finally {
    rendered.dispose();
  }
}

/** A class attribute that holds this class itself, not only a modifier of it. */
const classed = (name: string) => `class="(?:[^"]*\\s)?${name}(?:\\s[^"]*)?"`;
const control = (html: string) => new RegExp(`<button\\b[^>]*${classed('cutaway__next')}[^>]*>([\\s\\S]*?)<\\/button>`).exec(html);

describe('the cutaway’s way through the house', () => {
  it('is drawn before measuring, towards the second room, and only for a walk through the drawing', async () => {
    const [cottage, whole, single] = await drawn(['cottage', 'whole', 'one-room']);
    const next = control(cottage);
    expect(next, 'the cottage offers the next room from its first paint').not.toBeNull();
    expect(next![0]).toMatch(/\bcutaway__next--early\b/);
    expect(next![0]).not.toMatch(/\bcutaway__next--back\b/);
    expect(next![1]).toMatch(/cutaway__target[^>]*>\s*Kitchen\s*</);
    const walk = new RegExp(`<div\\b[^>]*${classed('cutaway__walk')}`).exec(cottage)?.[0];
    expect(walk).toMatch(/\bcutaway__walk--drawn\b/);
    expect(walk, 'the far end is not reached before anything moves').not.toMatch(/\bcutaway__walk--end\b/);
    expect(control(whole), 'the whole picture has nothing to walk through').toBeNull();
    expect(control(single), 'a single room has nothing to walk through').toBeNull();
  });
});
