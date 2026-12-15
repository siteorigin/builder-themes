/**
 * The name Waypost suggests for a saved floor plan (#245): the home and the plan, so a visitor comparing downloads can
 * tell them apart, in the picture's own format and distinct within its section. The link keeps the picture's address,
 * and a file the author names (a PDF) is left as it is.
 */
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { listThemes, registerPacks } from '@catalogue/index';
import { generateProject } from '@generator/index';
import type { ProjectState } from '@shared/types';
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
async function links(componentId: string, fixture: string, changes: Array<(props: Props) => Props>, prepare?: (state: ProjectState, props: Props) => void) {
  const { state, cases } = componentProject(root, waypost, 'waypost', componentId, { only: [fixture] });
  const base = state.pages[cases[0].pageId];
  const id = base.rootIds[0];
  prepare?.(state, (base.nodes[id] as unknown as { props: Props }).props);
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
    let picture = '';
    const [[link]] = await links('listing.unit', 'quay-two', [() => ({})], (state, props) => {
      // A PNG, where the sample pictures are all WebP: the name takes the picture's format, not a fixed one.
      const asset = state.assets.assets[(props.plans as Array<{ image: { assetId: string } }>)[0].image.assetId];
      asset.file = asset.file.replace(/\.webp$/, '.png');
      picture = asset.file.replace(/^static/, '');
    });
    expect(picture).toMatch(/\.png$/);
    expect(link).toMatchObject({ href: picture, download: 'quay-two-one-floor.png' });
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
      (props) => ({ homeName: 'Hillside Villa', items: rows(props.items, ['Ground floor', 'First floor', 'First floor', 'First floor 2']) }),
      () => ({}),
      (props) => ({ items: rows(props.items, ['', '']) })
    ]);
    expect(names(house)).toEqual(['hillside-villa-ground-floor.webp', 'hillside-villa-first-floor.webp', 'hillside-villa-first-floor-3.webp', 'hillside-villa-first-floor-2.webp']);
    expect(names(mixed)).toEqual(['quay-one.webp', 'quay-two.webp']);
    expect(names(blank)).toEqual(['plan-1.webp', 'plan-2.webp']);
  });

  it('leave a file the author named as it is, and draw none without download words', async () => {
    const url = { type: 'url', target: 'https://example.com/plans/ground.pdf' };
    const file = { type: 'document', target: 'a_drawing' };
    const [own, none] = await links(
      'floorplan.sheet',
      'picture-download',
      [
        (props) => ({
          homeName: 'Hillside Villa',
          items: [url, file, null].map((downloadLink, i) => ({ ...rows(props.items, ['Ground floor'], { downloadLink, downloadLabel: downloadLink ? 'PDF' : '' })[0], id: `row-${i}` }))
        }),
        () => ({ downloadLabel: '' })
      ],
      (state) => {
        state.assets.assets.a_drawing = { id: 'a_drawing', kind: 'document', name: 'Drawing', originalName: 'Surveyor drawing.pdf', file: 'static/files/drawing.pdf' } as unknown as ProjectState['assets']['assets'][string];
      }
    );
    expect(own[0]).toMatchObject({ href: url.target, download: undefined });
    expect(own[1]).toMatchObject({ href: '/files/drawing.pdf', download: 'Surveyor drawing.pdf' });
    // The files the author named take no name from the pictures: the one picture row is not numbered.
    expect(own[2].download).toBe('hillside-villa-ground-floor.webp');
    expect(none).toEqual([]);
  });

  it('take the home’s name from the entry on a house’s own page', () => {
    const { state } = starterProject('waypost', 'harbour-hill');
    const sheet = () => generateProject(state).get('src/routes/properties/hillside-villa/+page.svelte')!;
    expect(sheet()).toContain('homeName={"Hillside Villa"}');
    const entry = Object.values(state.collections).flatMap((c) => Object.values(c.entries)).find((e) => e.title === 'Hillside Villa')!;
    entry.title = 'Orchard House';
    expect(sheet()).toContain('homeName={"Orchard House"}');
  });
});
