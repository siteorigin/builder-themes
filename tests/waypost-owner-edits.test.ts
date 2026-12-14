/**
 * Waypost's plans after the owner edits #299 names: a drawing changed, its area given, plans moved and removed, the
 * sheet switched between tabs, comparison and stack, and its heading column narrowed on desktop. Through all of it each
 * drawing keeps its own name, area, enlarged details, full-size view and download, on Waypost's site and on another
 * theme's.
 *
 * Every edit goes through Studio's operations and the project is reloaded from its saved JSON before it is drawn.
 */
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { listThemes, registerPacks } from '@catalogue/index';
import { renderSitePages } from '@builder-scripts/packs/previews';
import { generateProject } from '@generator/index';
import { applyOperations } from '@pipeline/apply';
import { validateState } from '@pipeline/validate';
import type { EditOperation, ProjectState } from '@shared/types';
import { THEMES } from '@themes/index';
import { packOf } from '../shared/release';
import { componentProject, renderCases, starterProject, type Case } from '../scripts/capture-project';

const root = process.cwd();
const previous = listThemes();
const pack = (id: string) => packOf(THEMES.find((t) => t.id === id)!, root).pack;
const waypost = pack('waypost');

beforeAll(() => registerPacks([waypost, pack('broadsheet')]));
afterAll(() => registerPacks(previous));

type Row = Record<string, unknown> & { id: string };

/** The project as Studio saves it and opens it again. */
const reopened = (state: ProjectState): ProjectState => JSON.parse(JSON.stringify(state));
const errors = (state: ProjectState) => validateState(state).filter((d) => d.severity === 'error').map((d) => `${d.code} ${d.message}`);

function edit(state: ProjectState, ops: EditOperation[]): ProjectState {
  const r = applyOperations(state, ops);
  expect(r.rejected ?? [], JSON.stringify(r.rejected)).toEqual([]);
  return reopened(r.state);
}

/** Each case's whole page, drawn once. */
async function drawn(state: ProjectState, cases: Case[]): Promise<string[]> {
  const rendered = await renderCases({ state, cases });
  try {
    return cases.map((_, i) => rendered.html(i));
  } finally {
    rendered.dispose();
  }
}

const decode = (s: string | undefined) => (s ?? '').replace(/&amp;/g, '&').replace(/&#39;|&#x27;/g, "'").replace(/&quot;/g, '"').trim();
const attr = (tag: string, name: string) => {
  const m = new RegExp(`\\s${name}="([^"]*)"`).exec(tag);
  return m ? decode(m[1]) : undefined;
};
const tags = (html: string, name: string) => [...html.matchAll(new RegExp(`<${name}\\b[^>]*>`, 'g'))].map(([t]) => t);
const classed = (tag: string, cls: string) => (attr(tag, 'class') ?? '').split(/\s+/).includes(cls);
/** The text of the first element with this class, its inner tags left out. */
const textOf = (html: string, cls: string) => {
  const m = new RegExp(`class="(?:[^"]*\\s)?${cls}(?:\\s[^"]*)?"[^>]*>([\\s\\S]*?)</`).exec(html);
  return m ? decode(m[1].replace(/<[^>]*>/g, '')) : undefined;
};
/** The pieces of `html` that start at each element whose class list starts with `cls`. */
const pieces = (html: string, cls: string) => html.split(new RegExp(`(?=<[a-z]+\\b[^>]*\\sclass="${cls}(?:\\s|"))`)).slice(1);
const pictures = (html: string, cls: string) => tags(html, 'img').filter((t) => classed(t, cls)).map((t) => attr(t, 'src'));

/** One drawing of a home's own page: its name, its area, what its enlarged details are called and which picture they enlarge. */
function papers(html: string) {
  return pieces(html, 'unit__paper').map((piece) => {
    // A paper runs to the next paper or to the decision line that follows the last one.
    const paper = piece.split(/class="unit__(?:decision|account)\b/)[0];
    return {
      name: textOf(paper, 'unit__name')?.replace(textOf(paper, 'unit__plan-area') ?? '\u0000', '').trim(),
      area: textOf(paper, 'unit__plan-area'),
      viewer: tags(paper, 'a').map((t) => attr(t, 'data-alt')).find((a) => a !== undefined),
      drawing: pictures(paper, 'unit__plan')[0],
      enlarged: pictures(paper, 'unit__enlargement'),
      details: [...paper.matchAll(/class="unit__subject[^"]*"[^>]*>([^<]*)</g)].map((m) => decode(m[1]))
    };
  });
}

/** One plan of a floorplan sheet: its name, area, picture, full-size name and download. */
function sheets(html: string) {
  return pieces(html, 'floorplan__panel').map((panel) => {
    const link = tags(panel, 'a').find((t) => classed(t, 'floorplan__download'));
    return {
      name: textOf(panel, 'floorplan__name'),
      area: textOf(panel, 'floorplan__area'),
      drawing: pictures(panel, 'floorplan__image')[0],
      viewer: tags(panel, 'a').map((t) => attr(t, 'data-alt')).find((a) => a !== undefined),
      href: link && attr(link, 'href'),
      download: link && attr(link, 'download')
    };
  });
}
const tabNames = (html: string) => [...html.matchAll(/class="floorplan__tab-label[^"]*"[^>]*>([^<]*)</g)].map((m) => decode(m[1]));

describe('a home’s enlarged details', () => {
  const page = () => {
    const { state, cases } = componentProject(root, waypost, 'waypost', 'listing.unit', { only: ['moved-plans'] });
    const pageId = cases[0].pageId;
    const nodeId = state.pages[pageId].rootIds[0];
    // Placing a component gives its rows IDs of their own: find each plan by its reference.
    const rows = (state.pages[pageId].nodes[nodeId] as unknown as { props: { plans: Row[] } }).props.plans;
    const plan = (reference: string) => rows.find((p) => p.reference === reference)!.id;
    return { state, cases, owner: { kind: 'page' as const, id: pageId }, nodeId, quay: plan('Q'), terrace: plan('T') };
  };

  it('stay on the drawing whose reference they give, wherever its plan moves', async () => {
    const { state, cases, owner, nodeId, quay } = page();
    const moved = edit(state, [{ type: 'instance.listMove', owner, nodeId, prop: 'plans', itemId: quay, index: 0 }]);
    const [before, after] = await drawn(state, cases).then(async (b) => [b[0], (await drawn(moved, cases))[0]]);
    const expected = {
      'Terrace Three, both floors': { area: '104 m²', details: ['Kitchen and garden terrace'] },
      'Quay Two, one floor': { area: '76 m²', details: ['Two doors off the main bedroom'] }
    };
    for (const [html, order] of [
      [before, ['Terrace Three, both floors', 'Quay Two, one floor']],
      [after, ['Quay Two, one floor', 'Terrace Three, both floors']]
    ] as const) {
      const drawings = papers(html);
      expect(drawings.map((p) => p.name)).toEqual(order);
      for (const p of drawings) {
        const want = expected[p.name as keyof typeof expected];
        expect(p.area).toBe(want.area);
        expect(p.details).toEqual(want.details);
        // The window enlarges this paper's own drawing, and the viewer opens it under this plan's name and area.
        expect(p.enlarged).toEqual([p.drawing]);
        expect(p.viewer).toBe(`${p.name}, ${want.area}`);
      }
    }
    expect(papers(before).map((p) => p.drawing)).toEqual(papers(after).map((p) => p.drawing).reverse());
  });

  it('go with their drawing when another plan is removed, and show nowhere when their reference is lost or shared', async () => {
    const { state, cases, owner, nodeId, quay, terrace } = page();
    const removed = edit(state, [{ type: 'instance.listRemove', owner, nodeId, prop: 'plans', itemId: terrace }]);
    const plans = state.pages[owner.id].nodes[nodeId] as unknown as { props: { plans: Row[] } };
    const set = (itemId: string, field: string, value: unknown): EditOperation => ({ type: 'instance.setProp', owner, nodeId, prop: 'plans', itemId, field, value });
    const shared = edit(state, [set(terrace, 'reference', 'Q')]);
    const renamed = edit(state, [set(quay, 'reference', 'Quay')]);
    expect(plans.props.plans.map((p) => p.reference)).toEqual(['T', 'Q']);
    const [one, both, lost] = await Promise.all([removed, shared, renamed].map(async (s) => (await drawn(s, cases))[0]));
    expect(papers(one)).toMatchObject([{ name: 'Quay Two, one floor', details: ['Two doors off the main bedroom'] }]);
    // Both plans now give Q: the Quay Two detail can't tell which it enlarges, so neither shows it, and no plan gives
    // the terrace's T any more.
    expect(papers(both).map((p) => p.details)).toEqual([[], []]);
    expect(papers(lost).map((p) => p.details)).toEqual([['Kitchen and garden terrace'], []]);
    for (const html of [both, lost]) expect(html).not.toContain('Two doors off the main bedroom');
  });

  it('tell the owner in Edit which details reach no drawing', async () => {
    const { state, owner, nodeId, quay } = page();
    const lost = edit(state, [{ type: 'instance.setProp', owner, nodeId, prop: 'plans', itemId: quay, field: 'reference', value: '' }]);
    const files = generateProject(lost);
    // The editor's preview passes the placement `so_editing`; a published page passes none.
    const [path, source] = [...files].find(([, code]) => code.includes("'unit',") && /^\t\tso_editing,$/m.test(code))!;
    const [visitor] = await renderSitePages(files, lost, [owner.id]);
    files.set(path, source.replace(/^\t\tso_editing,$/m, '\t\tso_editing = true,'));
    const [owned] = await renderSitePages(files, lost, [owner.id]);
    expect(visitor).not.toMatch(/class="unit__stray/);
    expect(textOf(owned, 'unit__stray')).toContain('Not shown on any drawing: Two doors off the main bedroom.');
  });
});

describe('Stonewater’s home pages', () => {
  it('keep each plan’s details, area and download with it as the owner adds, moves and removes plans', async () => {
    const { state } = starterProject('waypost', 'stonewater');
    const homes = Object.values(state.collections).find((c) => c.settings.name === 'Homes')!;
    const entry = (title: string) => Object.values(homes.entries).find((e) => e.title === title)!;
    const terrace = entry('Terrace Three');
    const values = terrace.values as { plans: Row[]; planDetails: Row[] };
    const [first] = values.plans;
    const otherDrawing = (entry('Quay Two').values as { plans: Row[] }).plans[0].image;
    const upper = { id: 'p2', image: otherDrawing, caption: 'First floor', area: '48 m²', reference: 'F', description: 'Three bedrooms off the landing.' };
    const landing = { id: 'd2', plan: 'F', x: 10, y: 10, width: 30, height: 30, title: 'The landing', text: '' };
    const update = (v: Record<string, unknown>): EditOperation => ({ type: 'entry.update', collectionId: homes.settings.id, entryId: terrace.id, values: v });

    const added = edit(state, [update({ plans: [first, upper], planDetails: [...values.planDetails, landing] })]);
    const moved = edit(added, [update({ plans: [upper, first] })]);
    const removed = edit(moved, [update({ plans: [upper] })]);
    for (const s of [added, moved, removed]) expect(errors(s)).toEqual([]);

    const cases: Case[] = [{ name: 'terrace-three', pageId: state.site.homePageId, entry: { collectionId: homes.settings.id, entryId: terrace.id } }];
    const [a, m, r] = await Promise.all([added, moved, removed].map(async (s) => papers((await drawn(s, cases))[0])));
    const kitchen = { name: 'Terrace Three, both floors', details: ['Kitchen and garden terrace'] };
    const upstairs = { name: 'First floor', area: '48 m²', details: ['The landing'], viewer: 'First floor, 48 m²' };
    expect(a).toMatchObject([kitchen, upstairs]);
    expect(m).toMatchObject([upstairs, kitchen]);
    expect(r).toMatchObject([upstairs]);
    // Moving a plan moves its own drawing: the picture under each name is the one it had before.
    const drawingOf = (list: typeof a, name: string) => list.find((p) => p.name === name)!.drawing;
    for (const name of [kitchen.name, upstairs.name]) expect(drawingOf(m, name)).toBe(drawingOf(a, name));
    for (const p of [...a, ...m, ...r]) expect(p.enlarged.every((src) => src === p.drawing)).toBe(true);
  });
});

describe('Harbour & Hill’s property pages', () => {
  it('show the area the owner gives a plan beside that plan, its download with it, after the plans are reordered', async () => {
    const { state } = starterProject('waypost', 'harbour-hill');
    const properties = Object.values(state.collections).find((c) => Object.values(c.entries).some((e) => e.title === 'Hillside Villa'))!;
    const villa = Object.values(properties.entries).find((e) => e.title === 'Hillside Villa')!;
    const [ground, upper] = (villa.values as { plans: Row[] }).plans;
    const changed = edit(state, [
      { type: 'entry.update', collectionId: properties.settings.id, entryId: villa.id, values: { plans: [{ ...upper, area: '84 m²' }, ground] } }
    ]);
    expect(errors(changed)).toEqual([]);
    const cases: Case[] = [{ name: 'villa', pageId: state.site.homePageId, entry: { collectionId: properties.settings.id, entryId: villa.id } }];
    const [before, after] = await Promise.all([state, changed].map(async (s) => sheets((await drawn(s, cases))[0])));
    expect(before.map((p) => [p.name, p.area])).toEqual([['Ground floor', undefined], ['First floor', undefined]]);
    expect(after.map((p) => [p.name, p.area])).toEqual([['First floor', '84 m²'], ['Ground floor', undefined]]);
    expect(after[0]).toMatchObject({ viewer: 'First floor, 84 m²', download: 'hillside-villa-first-floor.webp', href: before[1].drawing, drawing: before[1].drawing });
    expect(after[1]).toMatchObject({ viewer: 'Ground floor', download: 'hillside-villa-ground-floor.webp', href: before[0].drawing });
  });
});

describe('a floorplan sheet edited by its owner', () => {
  for (const site of ['waypost', 'broadsheet']) {
    it(`keeps every plan with its title, area, full-size view and file on ${site === 'waypost' ? 'Waypost' : 'Broadsheet'}’s site`, async () => {
      const { state, cases } = componentProject(root, waypost, site, 'floorplan.sheet', { only: ['two-plans'] });
      const owner = { kind: 'page' as const, id: cases[0].pageId };
      const nodeId = state.pages[owner.id].rootIds[0];
      const set = (prop: string, value: unknown, item?: { itemId: string; field: string }): EditOperation => ({ type: 'instance.setProp', owner, nodeId, prop, value, ...item });
      const rows = (s: ProjectState) => (s.pages[owner.id].nodes[nodeId] as unknown as { props: { items: Row[] } }).props.items;
      const id = (label: string) => rows(state).find((p) => p.label === label)!.id;
      const layout = (variant: string): EditOperation => ({ type: 'instance.setVariant', owner, nodeId, axis: 'layout', variant });

      // The owner renames the section, narrows the heading column on desktop and moves the second plan first, then
      // gives the first plan's picture the other plan's description by mistake.
      const base = edit(state, [
        set('heading', 'Two homes, side by side'),
        { type: 'node.setStyle', owner, nodeId, partId: 'introLayout', scope: 'desktop', property: 'var:headingShare', value: 5 },
        { type: 'instance.listMove', owner, nodeId, prop: 'items', itemId: id('Quay Two'), index: 0 }
      ]);
      const stale = rows(base).find((p) => p.label === 'Quay One')!;
      const misnamed = edit(base, [set('items', { ...(stale.image as Record<string, unknown>), alt: 'Floorplan of Quay Two' }, { itemId: stale.id, field: 'image' })]);
      const looks = ['tabs', 'compare', 'stack'].map((v) => edit(misnamed, [layout(v)]));
      const fewer = edit(looks[1], [{ type: 'instance.listRemove', owner, nodeId, prop: 'items', itemId: id('Quay One') }]);
      const pages = await Promise.all([...looks, fewer].map(async (s) => (await drawn(s, cases))[0]));

      const quayTwo = { name: 'Quay Two', area: '76 m²', viewer: 'Quay Two, 76 m²', href: 'https://example.com/plans/quay-two.pdf' };
      const quayOne = { name: 'Quay One', area: '54 m²', viewer: 'Quay One, 54 m²', href: 'https://example.com/plans/quay-one.pdf' };
      for (const html of pages.slice(0, 3)) {
        expect(textOf(html, 'floorplan__heading')).toBe('Two homes, side by side');
        expect(sheets(html)).toMatchObject([quayTwo, quayOne]);
        const [two, one] = sheets(html);
        expect(two.drawing).not.toBe(one.drawing);
        // The heading column's desktop share survived the reload, in every layout.
        expect(html).toMatch(/--floorplan-split:\s*5\b/);
      }
      expect(tabNames(pages[0])).toEqual(['Quay Two', 'Quay One']);
      expect(pages[1]).toContain('floorplan--layout-compare');
      expect(pages[2]).toContain('floorplan--layout-stack');
      expect(sheets(pages[3])).toMatchObject([quayTwo]);
      expect(pages[3]).not.toContain('quay-one.pdf');
      // The picture keeps the description it was given; the full-size view is named for its plan.
      for (const html of pages) expect(html).not.toContain('data-alt="Floorplan of Quay Two"');
    });
  }
});

describe('the plans that open full size', () => {
  it('are named for their home on the opening, even when the drawing has no description', async () => {
    const { state, cases } = componentProject(root, waypost, 'waypost', 'hero.plans', { only: ['development'] });
    const owner = { kind: 'page' as const, id: cases[0].pageId };
    const nodeId = state.pages[owner.id].rootIds[0];
    const homes = (state.pages[owner.id].nodes[nodeId] as unknown as { props: { homes: Row[] } }).props.homes;
    const blank = edit(state, homes.map((h) => ({ type: 'instance.setProp', owner, nodeId, prop: 'homes', itemId: h.id, field: 'plan', value: { ...(h.plan as Record<string, unknown>), alt: '' } }) as EditOperation));
    const [html] = await drawn(blank, cases);
    const named = tags(html, 'a').map((t) => attr(t, 'data-alt')).filter((a) => a !== undefined);
    expect(named).toEqual(homes.filter((h) => (h.plan as { assetId?: unknown })?.assetId).map((h) => (h.size ? `${h.name}, ${h.size}` : h.name)));
  });
});

describe('a new download row', () => {
  it('claims no format until the owner names one', async () => {
    const { state, cases } = componentProject(root, waypost, 'waypost', 'block.download');
    const owner = { kind: 'page' as const, id: cases[0].pageId };
    const nodeId = state.pages[owner.id].rootIds[0];
    const added = edit(state, [{ type: 'instance.listInsert', owner, nodeId, prop: 'files', item: { title: 'Site plan' } }]);
    const files = (added.pages[owner.id].nodes[nodeId] as unknown as { props: { files: Row[] } }).props.files;
    expect(files.find((f) => f.title === 'Site plan')).toMatchObject({ format: '' });
    const [html] = await drawn(added, [cases[0]]);
    const row = html.split('Site plan')[1].split(/<li\b/)[0];
    expect(row).not.toMatch(/download__tile[^>]*>PDF</);
  });
});
