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
 * Without Chromium the tests are skipped, unless `OWNER_EDITS_REQUIRE_BROWSER=1` (pull request CI) makes that a failure.
 */
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import type { Browser, Page } from 'playwright';
import type { ThemePack } from '@catalogue/pack';
import { listThemes, registerPacks } from '@catalogue/index';
import { PUBLISHED_THEMES, THEMES } from '@themes/index';
import { loadFixtures } from '../shared/fixtures';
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
    // `npm test` in PR CI runs without `npx playwright install chromium`: the browser tests are skipped there, and a
    // later step installs it and runs this file with OWNER_EDITS_REQUIRE_BROWSER.
    if (!String(err).includes("Executable doesn't exist") || process.env.OWNER_EDITS_REQUIRE_BROWSER) throw err;
  }
});

afterAll(async () => {
  await browser?.close();
  registerPacks(previous);
});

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
/** `b` follows `a` along the line, sharing some of its height (left to right). */
const besideEachOther = (a: Box, b: Box) => a.width > 0 && b.width > 0 && a.top < b.bottom && b.top < a.bottom && a.right <= b.left + 1;
/** `b` starts below `a`, neither on top of the other. */
const below = (a: Box, b: Box) => a.height > 0 && b.height > 0 && b.top >= a.bottom - 1;

/**
 * Helpers every page measure starts with. `legible` reads after the boxes are taken, since it scrolls: it finds each
 * line of an element's words (the screen-reader-only ones aside), requires the line inside `within` from side to side
 * and its middle inside it from top to bottom (glyphs may rise above or hang below a tight line height), scrolls it
 * into view and requires the element itself under the line's middle, so words that are clipped, covered, hidden, cut
 * off by a box around them or set to let the pointer through fail. It returns what is wrong, or ''. `reachable` asks
 * the same of a control's middle and of points just inside each of its edges, so its whole box takes a press.
 */
const HELPERS = `
  const box = (el) => { const r = el.getBoundingClientRect(); return { left: r.left, right: r.right, top: r.top, bottom: r.bottom, width: r.width, height: r.height }; };
  const shown = (el) => { if (!el || el.closest('[hidden], .so-state-off')) return false; const r = el.getBoundingClientRect(); return r.width > 0 && r.height > 0 && getComputedStyle(el).visibility !== 'hidden'; };
  const centre = (r) => [Math.min(Math.max(r.left + r.width / 2, 0), innerWidth - 1), r.top + r.height / 2];
  const into = (r) => window.scrollBy({ top: r.top + r.height / 2 - innerHeight / 2, behavior: 'instant' });
  const legible = (el, within) => {
    if (!el) return 'missing';
    const texts = [];
    const walk = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
    for (let n = walk.nextNode(); n; n = walk.nextNode()) if (n.textContent.trim() && !n.parentElement.closest('.so-visually-hidden')) texts.push(n);
    if (!texts.length) return 'no words';
    for (const text of texts) {
      const range = document.createRange();
      range.selectNodeContents(text);
      const lines = range.getClientRects().length;
      if (!lines) return 'not laid out';
      for (let i = 0; i < lines; i++) {
        into(range.getClientRects()[i]);
        const r = range.getClientRects()[i];
        const w = (within || el).getBoundingClientRect();
        if (r.left < w.left - 1 || r.right > w.right + 1 || r.top + r.height / 2 < w.top || r.top + r.height / 2 > w.bottom) return 'spills out of its box';
        const hit = document.elementFromPoint(...centre(r));
        if (!hit || !el.contains(hit) || !opaque(hit)) return 'hidden, cut off or covered';
      }
    }
    return '';
  };
  const reachable = (el) => {
    if (!el) return false;
    into(el.getBoundingClientRect());
    const r = el.getBoundingClientRect();
    const [x, y] = centre(r);
    const inset = Math.min(1, r.width / 4, r.height / 4);
    return [[x, y], [x, r.top + inset], [x, r.bottom - inset], [r.left + inset, y], [r.right - inset, y]].every(([px, py]) => { const hit = document.elementFromPoint(px, py); return !!hit && el.contains(hit); });
  };
  // Whether nothing from the element up to the page makes it fully transparent.
  const opaque = (el) => { for (let e = el; e; e = e.parentElement) if (getComputedStyle(e).opacity === '0') return false; return true; };
  const overflow = Math.max(0, document.documentElement.scrollWidth - document.documentElement.clientWidth);
`;
const measure = <M>(body: string) => (page: Page) => page.evaluate(`(() => {${HELPERS}${body}})()`) as Promise<M>;
const tooWide = (m: { overflow: number }) => m.overflow > 1 && `the page scrolls sideways by ${m.overflow}px`;
const smallTarget = (link: { width: number; height: number } | null | undefined, width: number) =>
  link && width < TOUCH_UNDER && (link.width < TARGET - 0.5 || link.height < TARGET - 0.5) && `a ${Math.round(link.width)}×${Math.round(link.height)}px target`;

// Waypost's floorplan sheet ---------------------------------------------------------------------------------------

interface Plan {
  shown: boolean;
  box: Box;
  pictures: Array<{ alt: string; src: string; loaded: boolean; shown: boolean }>;
  plates: number;
  plaqueShown: boolean;
  name: string;
  /** What keeps the plan's name from being read whole, or ''. */
  nameLegible: string;
  download: { href: string; shown: boolean; width: number; height: number; reachable: boolean; words: string } | null;
}
interface Sheet {
  overflow: number;
  found: boolean;
  heading: string | null;
  headingLegible: string;
  tabs: number;
  /** --floorplan-split as the introduction's layout computes it. */
  split: string;
  headingColumn: Box | null;
  leadColumn: Box | null;
  panels: Plan[];
}
const measureSheet = measure<Sheet>(`
  const root = document.querySelector('.floorplan');
  if (!root) return { overflow, found: false, heading: null, headingLegible: 'missing', tabs: 0, split: '', headingColumn: null, leadColumn: null, panels: [] };
  const intro = root.querySelector('.floorplan__intro-layout');
  const heading = root.querySelector('.floorplan__heading');
  const headingColumn = root.querySelector('.floorplan__heading-column');
  const leadColumn = root.querySelector('.floorplan__lead-column');
  const panels = [...root.querySelectorAll('.floorplan__panel')];
  const measured = {
    overflow,
    found: true,
    heading: heading ? heading.textContent.trim() : null,
    headingLegible: '',
    tabs: [...root.querySelectorAll('[role=tab]')].filter(shown).length,
    split: intro ? getComputedStyle(intro).getPropertyValue('--floorplan-split').trim() : '',
    headingColumn: headingColumn && box(headingColumn),
    leadColumn: leadColumn && box(leadColumn),
    panels: panels.map((panel) => {
      const link = panel.querySelector('a.floorplan__download');
      return {
        shown: shown(panel),
        box: box(panel),
        pictures: [...panel.querySelectorAll('img')].map((img) => ({ alt: img.alt, src: img.currentSrc && new URL(img.currentSrc).pathname, loaded: img.complete && img.naturalWidth > 0, shown: shown(img) && opaque(img) })),
        plates: panel.querySelectorAll('.floorplan__plate').length,
        plaqueShown: shown(panel.querySelector('.floorplan__plaque')),
        name: (panel.querySelector('.floorplan__name') || { textContent: '' }).textContent.trim(),
        nameLegible: '',
        download: link && { href: link.getAttribute('href'), shown: shown(link), width: box(link).width, height: box(link).height, reachable: false, words: '' }
      };
    })
  };
  // Read last: these scroll the page.
  measured.headingLegible = legible(heading);
  panels.forEach((panel, i) => {
    const plan = measured.panels[i];
    if (!plan.shown) return;
    plan.nameLegible = legible(panel.querySelector('.floorplan__name'), panel.querySelector('.floorplan__details'));
    const link = panel.querySelector('a.floorplan__download');
    if (link) {
      plan.download.words = legible(link, link.closest('.floorplan__cell--download'));
      plan.download.reachable = reachable(link);
    }
  });
  return measured;
`);

const HEADING = 'Explore the Quay floorplans';
const PLAN_FILES = ['https://example.com/plans/quay-one.pdf', 'https://example.com/plans/quay-two.pdf'];
/** Each plan's picture, known by the words the fixture gives it. */
const PLAN_ALTS = loadFixtures<{ props: { items: Array<{ image: { alt: string } }> } }>(root, 'waypost', 'floorplan.sheet')['two-plans'].props.items.map((item) => item.image.alt);
/** A plan's name near the length the Name field allows (120), in words a builder would use. */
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
const headingWidth = (expected: number) => (m: Sheet) => {
  if (!m.headingColumn || !m.leadColumn || !besideEachOther(m.headingColumn, m.leadColumn))
    return [`the heading and the lead are not side by side (heading ${JSON.stringify(m.headingColumn)}, lead ${JSON.stringify(m.leadColumn)})`];
  const got = m.headingColumn.width / (m.headingColumn.width + m.leadColumn.width);
  return [Math.abs(got - expected / 12) > 0.03 && `expected the heading to take ${(expected / 12).toFixed(3)} of the row, got ${got.toFixed(3)} (--floorplan-split ${m.split || 'unset'})`];
};
const split = (expected: string) => (m: Sheet) => [m.split !== expected && `--floorplan-split is ${m.split || 'unset'}, not ${expected}`];
/** Both plans shown at once, each with its own drawing: in order down a phone or tablet, side by side on desktop. */
const bothDrawings = (m: Sheet, width: number) => [
  !m.found && 'the sheet is not drawn',
  m.tabs > 0 && `${m.tabs} tabs are still shown`,
  m.panels.length !== 2 && `expected 2 plans, got ${m.panels.length}`,
  ...m.panels.flatMap((p, i) => [
    !p.shown && `plan ${i + 1} is hidden`,
    (p.pictures.length !== 1 || !p.pictures[0].loaded || !p.pictures[0].shown) && `plan ${i + 1}'s drawing is not shown (${JSON.stringify(p.pictures)})`,
    p.pictures[0] && p.pictures[0].alt !== PLAN_ALTS[i] && `plan ${i + 1} shows the picture ${JSON.stringify(p.pictures[0].alt)}`
  ]),
  m.panels.length === 2 && m.panels[0].pictures[0]?.src === m.panels[1].pictures[0]?.src && 'both plans draw the same picture',
  m.panels.length === 2 &&
    (width === DESKTOP ? !besideEachOther(m.panels[0].box, m.panels[1].box) && 'the two plans are not side by side' : !below(m.panels[0].box, m.panels[1].box) && 'the two plans are not one after the other')
];
const downloadOf = (p: Plan | undefined, i: number, width: number) => {
  if (!p?.download) return [`plan ${i + 1} has no download`];
  const d = p.download;
  return [
    d.href !== PLAN_FILES[i] && `plan ${i + 1} downloads ${d.href}, not ${PLAN_FILES[i]}`,
    !d.shown && `plan ${i + 1}'s download is hidden`,
    d.words && `plan ${i + 1}'s download words: ${d.words}`,
    d.shown && !d.reachable && `plan ${i + 1}'s download cannot be pressed`,
    smallTarget(d, width) && `plan ${i + 1}'s download is ${smallTarget(d, width)}`
  ];
};
const downloads = (m: Sheet, width: number) => [0, 1].flatMap((i) => downloadOf(m.panels[i], i, width));

const FLOORPLAN: OwnerEditSubject<Sheet> = {
  source: { pack: released.get('waypost')!.pack, media: authored('waypost').media },
  componentId: 'floorplan.sheet',
  start: { fixture: 'two-plans' },
  measure: measureSheet,
  cases: [
    {
      // As placed: the fixture's heading, and its plans behind tabs, one open.
      name: 'as-placed',
      edits: [],
      expect: [
        {
          edit: 'none: placed as the fixture',
          widths: [MOBILE, DESKTOP],
          problems: (m) => [
            m.heading !== 'Choose a plan' && `the heading reads ${JSON.stringify(m.heading)}`,
            m.tabs !== 2 && `expected 2 tabs, got ${m.tabs}`,
            m.panels.filter((p) => p.shown).length !== 1 && `expected 1 plan open, got ${m.panels.filter((p) => p.shown).length}`
          ]
        }
      ]
    },
    {
      // The edited sheet before its heading width is changed: the width the edit is measured against.
      name: 'unedited-width',
      edits: [newHeading, compare, secondFile],
      expect: [{ edit: 'none: the theme’s heading width', widths: [DESKTOP], problems: headingWidth(7) }]
    },
    {
      name: 'edited',
      edits: [newHeading, compare, secondFile, narrowHeading],
      expect: [
        { edit: newHeading.edit, widths: ALL, problems: (m) => [m.heading !== HEADING && `the heading reads ${JSON.stringify(m.heading)}`, m.headingLegible && `the heading: ${m.headingLegible}`] },
        { edit: compare.edit, widths: ALL, problems: (m, width) => [...bothDrawings(m, width), tooWide(m)] },
        { edit: secondFile.edit, widths: ALL, problems: downloads },
        // Desktop starts at 1024px: narrower screens keep the theme's width.
        { edit: narrowHeading.edit, widths: [TABLET, 1023], problems: split('7') },
        { edit: narrowHeading.edit, widths: [1024], problems: split('5') },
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
          problems: (m, width) => {
            if (m.panels.length !== 2) return [`expected 2 plans, got ${m.panels.length}`];
            const [first, second] = m.panels;
            return [
              (!first.shown || !first.plaqueShown) && "plan 1's title block is hidden",
              first.name !== 'Quay One' && `plan 1 is named ${JSON.stringify(first.name)}`,
              (first.pictures.length > 0 || first.plates > 0) && `plan 1 still draws a picture frame (${first.plates}) or picture (${first.pictures.length})`,
              (!second.pictures[0]?.loaded || !second.pictures[0].shown || second.pictures[0].alt !== PLAN_ALTS[1]) && "plan 2's drawing is not shown",
              ...downloads(m, width),
              tooWide(m)
            ];
          }
        },
        {
          edit: longName.edit,
          widths: [MOBILE, DESKTOP],
          problems: (m) => {
            const second = m.panels[1];
            if (!second) return ['plan 2 is missing'];
            return [second.name !== LONG_NAME && `plan 2 is named ${JSON.stringify(second.name)}`, second.nameLegible && `plan 2's name: ${second.nameLegible}`, tooWide(m)];
          }
        }
      ]
    }
  ]
};

// Cruet's counter cards -------------------------------------------------------------------------------------------

interface Card {
  shown: boolean;
  box: Box;
  label: string;
  labelLegible: string;
  blocks: string;
  blocksLegible: string;
}
interface Counter {
  overflow: number;
  cards: Record<'first' | 'second' | 'third', Card | null>;
}
const measureCounter = measure<Counter>(`
  const els = { first: document.querySelector('.counter__first'), second: document.querySelector('.counter__second'), third: document.querySelector('.counter__third') };
  const cards = {};
  for (const [slot, el] of Object.entries(els)) {
    const items = el && el.querySelector('.counter__items');
    const label = el && el.querySelector('.counter__' + slot + '-label');
    cards[slot] = el && { shown: shown(el), box: box(el), label: label ? label.textContent.trim() : '', labelLegible: '', blocks: items ? items.innerText.replace(/\\s+/g, ' ').trim() : '', blocksLegible: '' };
  }
  // Read last: these scroll the page.
  for (const [slot, el] of Object.entries(els)) {
    if (!el) continue;
    cards[slot].labelLegible = legible(el.querySelector('.counter__' + slot + '-label'), el);
    cards[slot].blocksLegible = legible(el.querySelector('.counter__items'), el);
  }
  return { overflow, cards };
`);
const FIRST_TEXT = ['From seven', 'Warm buns, filter coffee and the first loaves from the oven.'];
const THIRD_TEXT = 'We set the long table at ten on Saturdays.';
const intoSlot =
  (slot: string, n: number, primitive: 'heading' | 'paragraph', text: string): Edit['ops'] =>
  ({ owner, nodeId }) => [{ type: 'node.insert', newNodeId: `n_ownerslot${n}`, owner, parentId: nodeId, slot, primitive, text }];
const firstCard: Edit = {
  edit: 'a heading and a paragraph in the first card',
  ops: (at) => [...intoSlot('first', 1, 'heading', FIRST_TEXT[0])(at), ...intoSlot('first', 2, 'paragraph', FIRST_TEXT[1])(at)]
};
const thirdCard: Edit = { edit: 'a paragraph in the third card', ops: intoSlot('third', 3, 'paragraph', THIRD_TEXT) };
const cardShows = (c: Card | null, label: string, text: string) => {
  if (!c?.shown) return ['the card is not shown'];
  return [
    c.label !== label && `its label reads ${JSON.stringify(c.label)}`,
    c.labelLegible && `its label: ${c.labelLegible}`,
    c.blocks !== text && `its blocks read ${JSON.stringify(c.blocks)}`,
    c.blocksLegible && `its blocks: ${c.blocksLegible}`
  ];
};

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
            m.cards.first &&
              m.cards.third &&
              (width === DESKTOP
                ? !besideEachOther(m.cards.first.box, m.cards.third.box) && 'the two cards are not side by side'
                : !below(m.cards.first.box, m.cards.third.box) && 'the two cards are not one after the other')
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
    // Waypost as released, but with a sheet whose stylesheet still reads the heading width it declares (as Studio's
    // code check requires) and then pins it at the theme's 7.
    const waypost = released.get('waypost')!.pack;
    const source = waypost.components.find((c) => c.componentId === 'floorplan.sheet')!.source!;
    expect(source.split('var(--floorplan-split)').length - 1, 'the reads of the hook the broken sheet pins').toBe(2);
    const broken = source.replaceAll('var(--floorplan-split)', 'clamp(7, var(--floorplan-split), 7)');
    const pack: ThemePack = { ...waypost, components: waypost.components.map((c) => (c.componentId === 'floorplan.sheet' ? { ...c, source: broken } : c)) };
    registerPacks(THEMES.map((t) => (t.id === 'waypost' ? pack : released.get(t.id)!.pack)));
    try {
      const subject = { ...FLOORPLAN, source: { ...FLOORPLAN.source, pack }, cases: FLOORPLAN.cases.filter((c) => c.name === 'edited') };
      const problems = await checkOwnerEdits(root, browser, subject, host('broadsheet'));
      // The edit still reaches the page (--floorplan-split 5 from 1024px): only the drawn width says it was ignored.
      expect(problems).toEqual([
        expect.stringMatching(
          /^waypost\/floorplan\.sheet on broadsheet, case edited, 1280px, after "introLayout heading width 5 at desktop": expected the heading to take 0\.417 of the row, got 0\.58\d \(--floorplan-split 5\)$/
        )
      ]);
    } finally {
      registerPacks(THEMES.map((t) => released.get(t.id)!.pack));
    }
  });
});
