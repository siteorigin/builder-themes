/**
 * Another theme's component, placed and edited by a site's owner, still does what they asked on every published site
 * (#281). Each host places the component through Studio's own Insert, applies the edits through its edit pipeline,
 * saves and reopens the project, and renders it with the host's tokens, base styles and fonts (scripts/capture-owner-edits.ts).
 * The pages are opened in Chromium and measured: words, pictures, links, layout and fit, never pixels against a
 * baseline, since every host draws the component its own way.
 *
 * Waypost's floorplan sheet is the starting case: a new heading, the side-by-side layout, a second plan's own file and a
 * narrower heading column on desktop, then a plan without its picture and a plan with a long name. Cruet's counter
 * cards are the contrast: content added into two of its three slots. A floorplan sheet whose stylesheet ignores the
 * heading width shows that a broken hook fails, naming where.
 *
 * `OWNER_EDIT_HOSTS=waypost,broadsheet` narrows the hosts while working on one; every published theme by default.
 */
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import type { Browser, Page } from 'playwright';
import type { ThemePack } from '@catalogue/pack';
import { listThemes, registerPacks } from '@catalogue/index';
import { PUBLISHED_THEMES, THEMES } from '@themes/index';
import { packOf } from '../shared/release';
import { checkOwnerEdits, TOUCH_UNDER, type Edit, type Host, type OwnerEditSubject } from '../scripts/capture-owner-edits';

const root = process.cwd();
const previous = listThemes();
const released = new Map(THEMES.map((t) => [t.id, packOf(t, root)]));
const authored = (id: string) => THEMES.find((t) => t.id === id)!;
const HOSTS = (process.env.OWNER_EDIT_HOSTS?.split(',').map((h) => h.trim()) ?? PUBLISHED_THEMES.map((t) => t.id)).filter(Boolean);
for (const id of HOSTS) if (!PUBLISHED_THEMES.some((t) => t.id === id)) throw new Error(`OWNER_EDIT_HOSTS names ${id}, which is not a published theme.`);
const host = (id: string): Host => released.get(id)!;

let browser: Browser | undefined;
beforeAll(async () => {
  registerPacks(THEMES.map((t) => released.get(t.id)!.pack));
  const { chromium } = await import('playwright');
  try {
    browser = await chromium.launch();
  } catch (err) {
    // PR CI runs without `npx playwright install chromium`: the browser tests are skipped there.
    if (!String(err).includes("Executable doesn't exist")) throw err;
  }
});

afterAll(async () => {
  await browser?.close();
  registerPacks(previous);
});

/** Whether `a` and `b` sit side by side: one after the other along the line, sharing some of their height. */
const besideEachOther = (a: Box, b: Box) => a.top < b.bottom && b.top < a.bottom && (a.right <= b.left + 1 || b.right <= a.left + 1);
const MOBILE = 360;
const TABLET = 768;
const DESKTOP = 1280;
const ALL = [MOBILE, TABLET, DESKTOP];
/** The smallest touch target DESIGN.md allows (§3.8). */
const TARGET = 44;

interface Box {
  left: number;
  right: number;
  top: number;
  bottom: number;
  width: number;
  height: number;
}
/** Helpers every page measure starts with: an element's box, whether it is shown, whether its text fits a box. */
const HELPERS = `
  const box = (el) => { const r = el.getBoundingClientRect(); return { left: r.left, right: r.right, top: r.top, bottom: r.bottom, width: r.width, height: r.height }; };
  const shown = (el) => { if (!el || el.closest('[hidden], .so-state-off')) return false; const r = el.getBoundingClientRect(); return r.width > 0 && r.height > 0 && getComputedStyle(el).visibility !== 'hidden'; };
  // Every line of the element's text inside the box of \`within\`: nothing cut off, clamped or spilling out. A line's
  // glyphs may rise above or hang below a tight line height, so a line counts as inside while its middle is.
  const fits = (el, within) => {
    if (!el || !within) return false;
    const range = document.createRange();
    range.selectNodeContents(el);
    const c = within.getBoundingClientRect();
    return [...range.getClientRects()].every((r) => r.left >= c.left - 1 && r.right <= c.right + 1 && (r.top + r.bottom) / 2 >= c.top && (r.top + r.bottom) / 2 <= c.bottom);
  };
  const overflow = Math.max(0, document.documentElement.scrollWidth - document.documentElement.clientWidth);
`;
const measure = <M>(body: string) => (page: Page) => page.evaluate(`(() => {${HELPERS}${body}})()`) as Promise<M>;
const tooWide = (m: { overflow: number }) => m.overflow > 1 && `the page scrolls sideways by ${m.overflow}px`;
const smallTarget = (link: { width: number; height: number } | null | undefined, width: number) =>
  link && width < TOUCH_UNDER && (link.width < TARGET - 0.5 || link.height < TARGET - 0.5) && `a ${Math.round(link.width)}×${Math.round(link.height)}px target`;

// Waypost's floorplan sheet ---------------------------------------------------------------------------------------

interface Sheet {
  overflow: number;
  heading: string | null;
  headingShown: boolean;
  /** --floorplan-split as the introduction's layout computes it. */
  split: string;
  headingColumn: Box | null;
  leadColumn: Box | null;
  panels: Array<{
    shown: boolean;
    box: Box;
    pictures: Array<{ loaded: boolean; width: number; height: number }>;
    plaqueShown: boolean;
    name: string;
    nameFits: boolean;
    download: { href: string; shown: boolean; width: number; height: number; wordsFit: boolean } | null;
  }>;
}
const measureSheet = measure<Sheet>(`
  const root = document.querySelector('.floorplan');
  const intro = root.querySelector('.floorplan__intro-layout');
  const heading = root.querySelector('.floorplan__heading');
  const headingColumn = root.querySelector('.floorplan__heading-column');
  const leadColumn = root.querySelector('.floorplan__lead-column');
  return {
    overflow,
    heading: heading ? heading.textContent.trim() : null,
    headingShown: shown(heading),
    split: intro ? getComputedStyle(intro).getPropertyValue('--floorplan-split').trim() : '',
    headingColumn: headingColumn && box(headingColumn),
    leadColumn: leadColumn && box(leadColumn),
    panels: [...root.querySelectorAll('.floorplan__panel')].map((panel) => {
      const plaque = panel.querySelector('.floorplan__plaque');
      const name = panel.querySelector('.floorplan__name');
      const link = panel.querySelector('a.floorplan__download');
      const words = link && link.querySelector('span:not(.so-visually-hidden)');
      return {
        shown: shown(panel),
        box: box(panel),
        pictures: [...panel.querySelectorAll('img')].map((img) => ({ loaded: img.complete && img.naturalWidth > 0, width: img.getBoundingClientRect().width, height: img.getBoundingClientRect().height })),
        plaqueShown: shown(plaque),
        name: name ? name.textContent.trim() : '',
        nameFits: fits(name, panel.querySelector('.floorplan__details')),
        download: link && { href: link.getAttribute('href'), shown: shown(link), width: box(link).width, height: box(link).height, wordsFit: fits(words, link.closest('.floorplan__cell--download')) }
      };
    })
  };
`);

const HEADING = 'Explore the Quay floorplans';
const PLAN_FILES = ['https://example.com/plans/quay-one.pdf', 'https://example.com/plans/quay-two.pdf'];
/** A plan's name at the length the Name field allows, in words a builder would use. */
const LONG_NAME = 'Quay Two, the corner apartment on the third floor, with two bedrooms, a study and a long balcony over the harbour wall';

const newHeading: Edit = { edit: 'new heading', ops: ({ owner, nodeId }) => [{ type: 'instance.setProp', owner, nodeId, prop: 'heading', value: HEADING }] };
const compare: Edit = { edit: 'layout side by side', ops: ({ owner, nodeId }) => [{ type: 'instance.setVariant', owner, nodeId, axis: 'layout', variant: 'compare' }] };
// The fixture's two plans share one file: the second is given its own, so a link drawn on the wrong plan shows.
const secondFile: Edit = {
  edit: "plan 2's own file",
  ops: ({ owner, nodeId, itemIds }) => [{ type: 'instance.setProp', owner, nodeId, prop: 'items', itemId: itemIds('items')[1], field: 'downloadLink', value: { type: 'url', target: PLAN_FILES[1] } }]
};
const narrowHeading: Edit = {
  edit: 'introLayout heading width 5 at desktop',
  ops: ({ owner, nodeId }) => [{ type: 'node.setStyle', owner, nodeId, partId: 'introLayout', scope: 'desktop', property: 'var:headingShare', value: 5 }]
};
const noPicture: Edit = {
  edit: "plan 1's picture removed",
  ops: ({ owner, nodeId, itemIds }) => [{ type: 'instance.setProp', owner, nodeId, prop: 'items', itemId: itemIds('items')[0], field: 'image', value: { assetId: null, alt: '' } }]
};
const longName: Edit = {
  edit: 'plan 2 named at length',
  ops: ({ owner, nodeId, itemIds }) => [{ type: 'instance.setProp', owner, nodeId, prop: 'items', itemId: itemIds('items')[1], field: 'label', value: LONG_NAME }]
};

/** The heading column's share of the two columns, when they sit side by side. */
const share = (m: Sheet) => (m.headingColumn && m.leadColumn ? m.headingColumn.width / (m.headingColumn.width + m.leadColumn.width) : NaN);
const headingWidth = (expected: number) => (m: Sheet) => {
  if (!m.headingColumn || !m.leadColumn || !besideEachOther(m.headingColumn, m.leadColumn))
    return [`the heading and the lead are not side by side (heading ${JSON.stringify(m.headingColumn)}, lead ${JSON.stringify(m.leadColumn)})`];
  const got = share(m);
  return [Math.abs(got - expected / 12) > 0.03 && `expected the heading to take ${(expected / 12).toFixed(3)} of the row, got ${got.toFixed(3)} (--floorplan-split ${m.split || 'unset'})`];
};
const bothDrawings = (m: Sheet, width: number) => [
  m.panels.length !== 2 && `expected 2 plans, got ${m.panels.length}`,
  ...m.panels.flatMap((p, i) => [
    !p.shown && `plan ${i + 1} is hidden`,
    (p.pictures.length !== 1 || !p.pictures[0].loaded || !p.pictures[0].width || !p.pictures[0].height) && `plan ${i + 1}'s drawing is not shown (${JSON.stringify(p.pictures)})`
  ]),
  width === DESKTOP && m.panels.length === 2 && !besideEachOther(m.panels[0].box, m.panels[1].box) && 'the two plans are not side by side'
];
const downloads = (m: Sheet, width: number) =>
  m.panels.flatMap((p, i) => [
    p.download?.href !== PLAN_FILES[i] && `plan ${i + 1} downloads ${p.download?.href ?? 'nothing'}, not ${PLAN_FILES[i]}`,
    p.download && !p.download.shown && `plan ${i + 1}'s download is hidden`,
    p.download && !p.download.wordsFit && `plan ${i + 1}'s download words are cut off`,
    smallTarget(p.download, width) && `plan ${i + 1}'s download is ${smallTarget(p.download, width)}`
  ]);

const FLOORPLAN: OwnerEditSubject<Sheet> = {
  source: { pack: released.get('waypost')!.pack, media: authored('waypost').media },
  componentId: 'floorplan.sheet',
  start: { fixture: 'two-plans' },
  measure: measureSheet,
  cases: [
    {
      // The same sheet before its heading width is changed: the width the edit is measured against.
      name: 'unedited-width',
      edits: [newHeading, compare, secondFile],
      expect: [{ edit: 'none: the theme’s heading width', widths: [DESKTOP], problems: headingWidth(7) }]
    },
    {
      name: 'edited',
      edits: [newHeading, compare, secondFile, narrowHeading],
      expect: [
        { edit: newHeading.edit, widths: ALL, problems: (m) => [(m.heading !== HEADING || !m.headingShown) && `the heading reads ${JSON.stringify(m.heading)}${m.headingShown ? '' : ', hidden'}`] },
        { edit: compare.edit, widths: ALL, problems: (m, width) => [...bothDrawings(m, width), tooWide(m)] },
        { edit: secondFile.edit, widths: ALL, problems: downloads },
        // Desktop starts at 1024px: a tablet keeps the theme's width.
        { edit: narrowHeading.edit, widths: [TABLET], problems: (m) => [m.split !== '7' && `--floorplan-split is ${m.split || 'unset'} below desktop, not the theme's 7`] },
        { edit: narrowHeading.edit, widths: [DESKTOP], problems: headingWidth(5) }
      ]
    },
    {
      name: 'missing-picture-long-name',
      edits: [compare, secondFile, noPicture, longName],
      expect: [
        {
          edit: noPicture.edit,
          widths: [MOBILE, DESKTOP],
          problems: (m) => {
            const [first, second] = m.panels;
            if (!first || !second) return [`expected 2 plans, got ${m.panels.length}`];
            return [
              (!first.shown || !first.plaqueShown) && "plan 1's title block is hidden",
              first.pictures.length > 0 && `plan 1 still draws ${first.pictures.length} picture(s)`,
              (first.download?.href !== PLAN_FILES[0] || !first.download?.shown) && `plan 1 downloads ${first.download?.href ?? 'nothing'}${first.download?.shown === false ? ', hidden' : ''}`,
              !second.pictures[0]?.loaded && "plan 2's drawing is not shown",
              tooWide(m)
            ];
          }
        },
        {
          edit: longName.edit,
          widths: [MOBILE, DESKTOP],
          problems: (m, width) => {
            const second = m.panels[1];
            if (!second) return ['plan 2 is missing'];
            return [
              second.name !== LONG_NAME && `plan 2 is named ${JSON.stringify(second.name)}`,
              !second.nameFits && "plan 2's name is cut off or spills out of its title block",
              (second.download?.href !== PLAN_FILES[1] || !second.download?.wordsFit) && `plan 2's download is ${second.download?.href ?? 'missing'}${second.download?.wordsFit === false ? ', its words cut off' : ''}`,
              smallTarget(second.download, width) && `plan 2's download is ${smallTarget(second.download, width)}`,
              tooWide(m)
            ];
          }
        }
      ]
    }
  ]
};

// Cruet's counter cards -------------------------------------------------------------------------------------------

interface Counter {
  overflow: number;
  cards: Record<'first' | 'second' | 'third', { shown: boolean; box: Box; label: string; text: string; fits: boolean } | null>;
}
const measureCounter = measure<Counter>(`
  const card = (slot) => {
    const el = document.querySelector('.counter__' + slot);
    if (!el) return null;
    const items = el.querySelector('.counter__items');
    const label = el.querySelector('.counter__' + slot + '-label');
    return { shown: shown(el), box: box(el), label: label ? label.textContent.trim() : '', text: items ? items.innerText.replace(/\\s+/g, ' ').trim() : '', fits: [...el.querySelectorAll('.counter__items *')].every((child) => !child.childElementCount ? fits(child, el) : true) };
  };
  return { overflow, cards: { first: card('first'), second: card('second'), third: card('third') } };
`);
const FIRST_TEXT = ['From seven', 'Warm buns, filter coffee and the first loaves from the oven.'];
const THIRD_TEXT = 'We set the long table at ten on Saturdays.';
const intoSlot = (slot: string, n: number, primitive: 'heading' | 'paragraph', text: string): Edit['ops'] => ({ owner, nodeId }) => [
  { type: 'node.insert', newNodeId: `n_ownerslot${n}`, owner, parentId: nodeId, slot, primitive, text }
];
const firstCard: Edit = {
  edit: 'a heading and a paragraph in the first card',
  ops: (at) => [...intoSlot('first', 1, 'heading', FIRST_TEXT[0])(at), ...intoSlot('first', 2, 'paragraph', FIRST_TEXT[1])(at)]
};
const thirdCard: Edit = { edit: 'a paragraph in the third card', ops: intoSlot('third', 3, 'paragraph', THIRD_TEXT) };
const cardShows = (c: Counter['cards']['first'], label: string, text: string) => [
  !c?.shown && 'the card is not shown',
  c && c.label !== label && `its label reads ${JSON.stringify(c.label)}`,
  c && c.text !== text && `its blocks read ${JSON.stringify(c.text)}`,
  c && !c.fits && 'its text is cut off or spills out of the card'
];

const COUNTER: OwnerEditSubject<Counter> = {
  source: { pack: released.get('cruet')!.pack, media: authored('cruet').media },
  componentId: 'layout.counter',
  start: { props: { firstLabel: 'Before work', secondLabel: 'Lunch', thirdLabel: 'At the weekend' } },
  measure: measureCounter,
  cases: [
    {
      name: 'filled-slots',
      edits: [firstCard, thirdCard],
      expect: [
        { edit: firstCard.edit, widths: [MOBILE, DESKTOP], problems: (m) => [...cardShows(m.cards.first, 'Before work', FIRST_TEXT.join(' ')), tooWide(m)] },
        {
          edit: thirdCard.edit,
          widths: [MOBILE, DESKTOP],
          problems: (m, width) => [
            ...cardShows(m.cards.third, 'At the weekend', THIRD_TEXT),
            // The card left empty takes no room on the site.
            m.cards.second && 'the empty second card is drawn',
            width === DESKTOP && m.cards.first && m.cards.third && !besideEachOther(m.cards.first.box, m.cards.third.box) && 'the two cards are not side by side'
          ]
        }
      ]
    }
  ]
};

// -----------------------------------------------------------------------------------------------------------------

describe('another theme’s component, edited by the site’s owner', () => {
  it.for(HOSTS)('keeps every edit to Waypost’s floorplan sheet on %s', async (id, ctx) => {
    if (!browser) return ctx.skip();
    expect(await checkOwnerEdits(root, browser, FLOORPLAN, host(id))).toEqual([]);
  });

  it.for(HOSTS)('shows what is added to Cruet’s counter cards on %s', async (id, ctx) => {
    if (!browser) return ctx.skip();
    expect(await checkOwnerEdits(root, browser, COUNTER, host(id))).toEqual([]);
  });

  it('names the theme, host, case, width and edit when a component’s stylesheet ignores an edit', async (ctx) => {
    if (!browser) return ctx.skip();
    // Waypost as released, but with a sheet whose stylesheet no longer reads the heading width it declares.
    const waypost = released.get('waypost')!.pack;
    const source = waypost.components.find((c) => c.componentId === 'floorplan.sheet')!.source!;
    const broken = source.replaceAll('var(--floorplan-split)', '7');
    expect(source.split('var(--floorplan-split)').length - 1, 'the hook the broken sheet drops').toBe(2);
    const pack: ThemePack = { ...waypost, components: waypost.components.map((c) => (c.componentId === 'floorplan.sheet' ? { ...c, source: broken } : c)) };
    registerPacks(THEMES.map((t) => (t.id === 'waypost' ? pack : released.get(t.id)!.pack)));
    try {
      const subject = { ...FLOORPLAN, source: { ...FLOORPLAN.source, pack }, cases: FLOORPLAN.cases.filter((c) => c.name === 'edited') };
      const problems = await checkOwnerEdits(root, browser, subject, host('broadsheet'));
      expect(problems).toEqual([expect.stringMatching(/^waypost\/floorplan\.sheet on broadsheet, case edited, 1280px, after "introLayout heading width 5 at desktop": expected the heading to take 0\.417 of the row, got 0\.583/)]);
    } finally {
      registerPacks(THEMES.map((t) => released.get(t.id)!.pack));
    }
  });
});
