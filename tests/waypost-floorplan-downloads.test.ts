/**
 * The name Waypost suggests for a saved floor plan (#245): the home and the plan, so a visitor comparing downloads can
 * tell them apart, in the picture's own format and distinct within its section. The link keeps the picture's address,
 * and a file the author names (a PDF) is left as it is.
 */
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { listThemes, registerPacks } from '@catalogue/index';
import { generateProject } from '@generator/index';
import { THEMES } from '@themes/index';
import { packOf } from '../shared/release';
import { componentProject, renderCases, starterProject } from '../scripts/capture-project';

const root = process.cwd();
const previous = listThemes();
const waypost = packOf(THEMES.find((t) => t.id === 'waypost')!, root).pack;

beforeAll(() => registerPacks([waypost]));
afterAll(() => registerPacks(previous));

type Props = Record<string, unknown>;
type Row = Props & { id: string; label: string; image: unknown };

/** The download links of one component, drawn once for each change to its fixture's props. */
async function links(componentId: string, fixture: string, changes: Array<(props: Props) => Props>) {
  const { state, cases } = componentProject(root, waypost, 'waypost', componentId, { only: [fixture] });
  const base = state.pages[cases[0].pageId];
  const id = base.rootIds[0];
  const drawn = changes.map((change, i) => {
    const page = structuredClone(base);
    page.id = `pg_download${i}`;
    page.route = `/download-${i}/`;
    const node = page.nodes[id] as unknown as { props: Props };
    node.props = { ...node.props, ...change(node.props) };
    state.pages[page.id] = page;
    state.site.pageOrder.push(page.id);
    return { name: `download-${i}`, pageId: page.id };
  });
  const rendered = await renderCases({ state, cases: drawn });
  try {
    return drawn.map((_, i) =>
      [...rendered.html(i).matchAll(/<a\b[^>]*>/g)]
        .map(([tag]) => ({ href: /\shref="([^"]*)"/.exec(tag)?.[1] ?? '', download: /\sdownload="([^"]*)"/.exec(tag)?.[1], classes: /\sclass="([^"]*)"/.exec(tag)?.[1] ?? '' }))
        .filter((a) => /(unit|floorplan)__download/.test(a.classes))
    );
  } finally {
    rendered.dispose();
  }
}

/** Rows that all draw the fixture's first picture, under these plan names. */
const rows = (from: unknown, labels: string[], extra: Props = {}) => {
  const [first] = from as Row[];
  return labels.map((label, i) => ({ ...first, downloadLink: null, downloadLabel: '', ...extra, id: `row-${i}`, label }));
};
const names = (drawn: Array<{ download?: string }>) => drawn.map((a) => a.download);

describe('a home’s floor plan downloads', () => {
  it('are named for the home and the plan, in the picture’s format, at the picture’s own address', async () => {
    const [[link]] = await links('listing.unit', 'quay-two', [() => ({})]);
    expect(link.href).toMatch(/^\/.+\.webp$/);
    expect(link.download).toBe('quay-two-one-floor.webp');
  });

  it('stay distinct, keep every script’s letters and do without a missing home name', async () => {
    const home = (heading: string, labels: string[]) => (props: Props) => ({ heading, plans: rows(props.plans, labels) });
    const [several, accented, cyrillic, hindi, unnamed, marks] = await links('listing.unit', 'quay-two', [
      home('Terrace Three', ['Ground floor', 'Ground floor', 'Ground floor 2', '']),
      home('St Anne’s Café', ['St Anne\'s Café, loft']),
      home('Дом у реки', ['Этаж 1']),
      home('नदी घर', ['पहली मंज़िल']),
      home('', ['Ground floor']),
      home('Quay', ['Quayside', '—'])
    ]);
    expect(names(several)).toEqual(['terrace-three-ground-floor.webp', 'terrace-three-ground-floor-3.webp', 'terrace-three-ground-floor-2.webp', 'terrace-three-plan-4.webp']);
    expect(names(accented)).toEqual(['st-annes-café-loft.webp']);
    expect(names(cyrillic)).toEqual(['дом-у-реки-этаж-1.webp']);
    expect(names(hindi)).toEqual(['नदी-घर-पहली-मंज़िल.webp'.normalize('NFC')]);
    expect(names(unnamed)).toEqual(['ground-floor.webp']);
    expect(names(marks)).toEqual(['quay-quayside.webp', 'quay-plan-2.webp']);
  });
});

describe('a floorplan sheet’s downloads', () => {
  it('are named for the home it shows, or for each plan alone where it names none', async () => {
    const [house, mixed, blank] = await links('floorplan.sheet', 'picture-download', [
      (props) => ({ homeName: 'Hillside Villa', items: rows(props.items, ['Ground floor', 'First floor', 'First floor']) }),
      () => ({}),
      (props) => ({ items: rows(props.items, ['', '']) })
    ]);
    expect(names(house)).toEqual(['hillside-villa-ground-floor.webp', 'hillside-villa-first-floor.webp', 'hillside-villa-first-floor-2.webp']);
    expect(names(mixed)).toEqual(['quay-one.webp', 'quay-two.webp']);
    expect(names(blank)).toEqual(['plan-1.webp', 'plan-2.webp']);
  });

  it('leave a file the author named as it is, and draw none without download words', async () => {
    const pdf = { type: 'url', target: 'https://example.com/plans/ground.pdf' };
    const [own, none] = await links('floorplan.sheet', 'picture-download', [
      (props) => ({ homeName: 'Hillside Villa', items: [...rows(props.items, ['Ground floor'], { downloadLink: pdf, downloadLabel: 'PDF' }), { ...rows(props.items, ['Ground floor'])[0], id: 'picture' }] }),
      () => ({ downloadLabel: '' })
    ]);
    expect(own[0]).toMatchObject({ href: pdf.target, download: undefined });
    expect(own[1].download).toBe('hillside-villa-ground-floor.webp');
    expect(none).toEqual([]);
  });

  it('take the home’s name from the entry on a house’s own page', () => {
    const { state } = starterProject('waypost', 'harbour-hill');
    const page = generateProject(state).get('src/routes/properties/hillside-villa/+page.svelte')!;
    expect(page).toContain('homeName={"Hillside Villa"}');
  });
});
