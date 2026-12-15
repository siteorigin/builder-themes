/**
 * Tenure's directory at a table (siteorigin/studio-themes#238): half the people sit above the drawn table and half
 * below, with the section's heading laid on it. In the reading order the heading comes first and every name follows it
 * one level down, so nobody reads as belonging to the section before, with or without an introduction. Every table
 * case of the component is server-rendered; the Private office kit's People archive is held to placing this directory,
 * at a table with its heading, which the cases draw.
 */
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { listThemes, registerPacks } from '@catalogue/index';
import { THEMES } from '@themes/index';
import { packOf } from '../shared/release';
import { componentProject, renderCases, starterProject } from '../scripts/capture-project';

const root = process.cwd();
const previous = listThemes();

beforeAll(() => registerPacks(THEMES.map((t) => packOf(t, root).pack)));
afterAll(() => registerPacks(previous));

interface Heading {
  level: number;
  classes: string;
  text: string;
}

/** The headings in document order. */
function headingsOf(html: string): Heading[] {
  return [...html.matchAll(/<h([1-6])\b([^>]*)>([\s\S]*?)<\/h\1>/g)].map(([, level, attrs, inner]) => ({
    level: Number(level),
    classes: /\bclass="([^"]*)"/.exec(attrs)?.[1] ?? '',
    text: inner.replace(/<[^>]*>/g, '').trim()
  }));
}

/** The directory's people in the markup, in the order a reader or a keyboard meets them. */
const seatsOf = (html: string) => [...html.matchAll(/class="dir__seats dir__seats--(far|near)\b/g)].map(([, side]) => side);

describe('Tenure team.directory at a table', () => {
  it('puts the heading before every name, each name one level below it, in every table case', async () => {
    const tenure = packOf(THEMES.find((t) => t.id === 'tenure')!, root).pack;
    const project = componentProject(root, tenure, 'tenure', 'team.directory');
    const rendered = await renderCases(project);
    try {
      const tables = project.cases.map((c, i) => ({ name: c.name, html: rendered.html(i) })).filter(({ html }) => html.includes('class="dir__table'));
      expect(tables.map((t) => t.name)).toEqual(expect.arrayContaining(['layout-table', 'at-a-table', 'at-a-table-long', 'at-a-table-untitled', 'eight-at-a-table', 'arabic-table']));
      for (const { name, html } of tables) {
        const table = html.slice(html.indexOf('class="dir__table'));
        const headings = headingsOf(table);
        const names = headings.filter((h) => /\bdir__name\b/.test(h.classes));
        const title = headings.find((h) => /\bdir__heading\b/.test(h.classes));
        // One name heading for every seat at the table.
        expect(names.length, name).toBe(table.match(/class="dir__seat\b/g)?.length);
        expect(names.length, name).toBeGreaterThan(1);
        expect(Boolean(title), `${name} shows its heading`).toBe(name !== 'at-a-table-untitled');
        expect(seatsOf(html), name).toEqual(['far', 'near']);
        if (title) {
          expect(headings[0], name).toBe(title);
          for (const n of names) expect(n.level, `${name}: ${n.text}`).toBe(title.level + 1);
        } else {
          for (const n of names) expect(n.level, `${name}: ${n.text}`).toBe(2);
        }
        // The top, with its heading, comes before both sides of the table.
        expect(table.indexOf('class="dir__top'), name).toBeGreaterThan(-1);
        expect(table.indexOf('class="dir__top'), name).toBeLessThan(table.indexOf('dir__seats--far'));
      }
    } finally {
      rendered.dispose();
    }
  }, 120_000);

  it('is what the Private office kit’s People archive places, with its invitation as the heading', () => {
    const { state } = starterProject('tenure', 'private-office');
    const layout = state.collections.people.settings.archiveTemplate as { nodes: Record<string, { definitionId?: string; variants?: Record<string, string>; props?: Record<string, unknown> }> };
    const directory = Object.values(layout.nodes).filter((n) => n.definitionId === 'tenure.team.directory');
    expect(directory).toHaveLength(1);
    expect(directory[0].variants?.layout).toBe('table');
    expect(directory[0].props).toMatchObject({ heading: 'Come and sit down with us', headingLevel: 'h2' });
  });
});
