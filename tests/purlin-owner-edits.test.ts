/**
 * The owner's edits on Purlin's Harbour Plumbing Home (#298), made through Studio's own edit pipeline: a service renamed,
 * moved and removed under the pipe, a call-out exception written beside the service it affects, one area taken off the
 * coverage strip and the call to action pointed at a new number. The exported page and its Markdown copy (each page's
 * `.md` and `llms-full.txt`) must say the same: every service the page shows, in its order, linked where the page links
 * it and named where the page names it.
 *
 * In Chromium: the pipe on a phone ends at its last turn whatever that row holds, and a tap on the pipe's fittings reaches
 * the row's link; and Purlin's routes, placed in a narrow column on Barrow, read each row top to bottom.
 */
import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import type { Browser, Page } from 'playwright';
import type { EditOperation } from '@shared/ops';
import type { InstanceNode, ProjectState } from '@shared/types';
import type { ThemePack } from '@catalogue/pack';
import { listThemes, registerPacks } from '@catalogue/index';
import { createStarterState } from '@catalogue/starters';
import { applyOperations } from '@pipeline/apply';
import { validateState } from '@pipeline/validate';
import { publishedState } from '@engine/published-state';
import { documentMarkdown } from '@generator/llms';
import { THEMES } from '@themes/index';
import { componentProject, renderCases } from '../scripts/capture-project';
import { loadedRelease } from './helpers/release';

// Releases encode their sample pictures with sharp; the stand-in makes the same files without the native library.
vi.mock('sharp', () => import('./helpers/sharp-stand-in'));

const previous = listThemes();
const tmp = mkdtempSync(join(tmpdir(), 'so-purlin-edits-'));
const packs: ThemePack[] = [];
let browser: Browser | undefined;

beforeAll(async () => {
  for (const id of ['foundation', 'purlin', 'barrow']) packs.push(await loadedRelease(THEMES.find((t) => t.id === id)!, tmp));
  registerPacks(packs);
  const { chromium } = await import('playwright');
  try {
    browser = await chromium.launch();
  } catch (err) {
    // A machine without `npx playwright install chromium` skips the browser cases, as tests/audit.test.ts does.
    if (!String(err).includes("Executable doesn't exist")) throw err;
  }
}, 240_000);

afterAll(async () => {
  registerPacks(previous);
  await browser?.close();
  rmSync(tmp, { recursive: true, force: true });
});

const NEW_TEL = { type: 'tel', target: '+15550100199' } as const;
const EXCEPTION = 'Repaired or replaced. A call-out charge applies after 17:00.';

/** Harbour Plumbing made with Home's hero and coverage strip edited, as an owner edits them in the Inspector. */
function edited(more: (hero: InstanceNode, owner: { kind: 'page'; id: string }, service: (label: string) => string) => EditOperation[] = () => []): {
  state: ProjectState;
  pageId: string;
} {
  let s = createStarterState('harbour-plumbing', 'Harbour Plumbing', false, 'purlin');
  const pageId = s.site.homePageId;
  const owner = { kind: 'page' as const, id: pageId };
  const placed = (componentId: string) =>
    Object.values(s.pages[pageId].nodes).find(
      (n): n is InstanceNode => n.kind === 'instance' && s.components[n.definitionId]?.componentId === componentId
    )!;
  const hero = placed('hero.split');
  const areas = placed('contact.areas');
  const services = hero.props.services as Array<{ id: string; label: string }>;
  const service = (label: string) => services.find((x) => x.label === label)!.id;
  const place = (name: string) => (areas.props.areas as Array<{ id: string; name: string }>).find((a) => a.name === name)!.id;
  const set = (node: InstanceNode, prop: string, value: unknown, itemId?: string, field?: string) =>
    ({ type: 'instance.setProp', owner, nodeId: node.id, prop, value, ...(itemId ? { itemId, field } : {}) }) as EditOperation;
  const ops: EditOperation[] = [
    set(hero, 'services', 'Leaking taps and burst pipes', service('Leaks and taps'), 'label'),
    { type: 'instance.listMove', owner, nodeId: hero.id, prop: 'services', itemId: service('Hot water'), index: 0 },
    { type: 'instance.listRemove', owner, nodeId: hero.id, prop: 'services', itemId: service('Bathrooms') },
    set(hero, 'services', EXCEPTION, service('Hot water'), 'note'),
    // Blocked drains has no page of its own yet; Hot water is named only by its detail for now.
    set(hero, 'services', { type: 'none', target: '' }, service('Blocked drains'), 'link'),
    set(hero, 'services', '', service('Hot water'), 'label'),
    set(hero, 'primaryLabel', 'Call (555) 010-0199'),
    set(hero, 'primaryLink', NEW_TEL),
    { type: 'instance.listRemove', owner, nodeId: areas.id, prop: 'areas', itemId: place('Eastside') },
    ...more(hero, owner, service)
  ];
  const r = applyOperations(s, ops);
  expect(r.results).toHaveLength(ops.length);
  s = r.state;
  return { state: s, pageId };
}

describe('Harbour Plumbing Home after the owner’s edits', () => {
  it('saves with no validation error', () => {
    const { state } = edited();
    expect(validateState(state).filter((d) => d.severity === 'error').map((d) => `${d.code}: ${d.message}`)).toEqual([]);
  });

  it('draws the services, the call and the areas as edited', async () => {
    const { state, pageId } = edited();
    const rendered = await renderCases({ state: publishedState(state), cases: [{ name: 'home', pageId }] });
    try {
      const html = rendered.html(0).replace(/<!--[\s\S]*?-->/g, '');
      const sheet = html.slice(html.indexOf('hero__services'), html.indexOf('</ul>', html.indexOf('hero__services')));
      const rows = [...sheet.matchAll(/<li\b[\s\S]*?<\/li>/g)].map((m) => m[0]);
      const words = (row: string) => row.replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim();
      // In the order the owner left them: the detail stands in for the cleared name, and keeps the link.
      expect(rows.map(words)).toEqual([EXCEPTION, 'Leaking taps and burst pipes Traced, repaired, tested', 'Blocked drains Cleared, and the cause explained']);
      expect(rows[0]).toMatch(/<a\b[^>]*href="[^"]*\/service\/hot-water-systems\/"/);
      expect(rows[1]).toMatch(/<a\b[^>]*href="[^"]*\/service\/leaking-taps-and-pipes\/"/);
      // A service with nowhere to go is its name alone: no link, and no arrow promising one.
      expect(rows[2]).not.toMatch(/<a\b/);
      expect(rows[2]).not.toContain('hero__service-arrow');
      expect(html).toContain('href="tel:+15550100199"');
      expect(html).toContain('Call (555) 010-0199');
      const strip = html.slice(html.indexOf('areas--layout-strip'));
      expect([...strip.matchAll(/class="areas__name[^"]*"[^>]*>([^<]+)</g)].map((m) => m[1])).toEqual(['Harbour Bay', 'Millbrook', 'North Quay']);
    } finally {
      rendered.dispose();
    }
  }, 120_000);

  it('writes the same services into the page’s Markdown copy', () => {
    const { state, pageId } = edited();
    const md = documentMarkdown(publishedState(state), { kind: 'page', pageId }, '/llms-full.txt');
    const list = md.slice(md.indexOf('- '), md.indexOf('\n\n', md.indexOf('- ')));
    expect(list).toBe(
      [
        `- [${EXCEPTION}](../service/hot-water-systems/)`,
        '- [Leaking taps and burst pipes](../service/leaking-taps-and-pipes/)',
        '  Traced, repaired, tested',
        '- Blocked drains',
        '  Cleared, and the cause explained'
      ].join('\n')
    );
    expect(md).toContain('[Call (555) 010-0199](tel:+15550100199)');
    // The coverage strip names the areas left, and Eastside nowhere after its heading.
    const coverage = md.slice(md.indexOf('Local to Harbour Bay'));
    const places = coverage.slice(0, coverage.indexOf('Just outside?'));
    expect([...places.matchAll(/^- \*\*(.+)\*\*$/gm)].map((m) => m[1])).toEqual(['Harbour Bay', 'Millbrook', 'North Quay']);
  });

  it('leaves every form of a service’s name out of the Markdown copy when the owner hides Service name', () => {
    const { state, pageId } = edited((hero, owner) => [
      { type: 'node.setStyle', owner, nodeId: hero.id, partId: 'serviceName', scope: 'base', property: 'hidden', value: true } as EditOperation
    ]);
    const md = documentMarkdown(publishedState(state), { kind: 'page', pageId }, '/llms-full.txt');
    const list = md.slice(md.indexOf('- '), md.indexOf('\n\n', md.indexOf('- ')));
    // The linked name, the plain one and the detail standing in for one all go; a detail under a name stays.
    expect(list).toBe(['- Traced, repaired, tested', '- Cleared, and the cause explained'].join('\n'));
  });

  it('writes a service named only by its detail, with nowhere to go yet, as that detail', () => {
    const { state, pageId } = edited((hero, owner, service) => [
      { type: 'instance.setProp', owner, nodeId: hero.id, prop: 'services', itemId: service('Hot water'), field: 'link', value: { type: 'none', target: '' } } as EditOperation
    ]);
    const md = documentMarkdown(publishedState(state), { kind: 'page', pageId }, '/llms-full.txt');
    expect(md).toContain(`\n- ${EXCEPTION}\n- [Leaking taps and burst pipes]`);
  });
});

/** Opens a fixture's page at `width`, with motion stopped. */
async function open(b: Browser, html: string, width: number): Promise<Page> {
  const page = await b.newPage({ viewport: { width, height: 900 } });
  await page.setContent(html, { waitUntil: 'load' });
  await page.addStyleTag({ content: '*, *::before, *::after { transition: none !important; animation: none !important; }' });
  await page.evaluate(() => document.fonts.ready);
  return page;
}

type Clip = { x: number; y: number; width: number; height: number };

/** How many pixels of `clip`, as the screen shows it, are not the colour `rgb` (an rgb() string), out of how many. */
async function unlike(page: Page, clip: Clip, rgb: string): Promise<{ off: number; all: number }> {
  const shot = (await page.screenshot({ clip })).toString('base64');
  const ground = rgb.match(/\d+/g)!.slice(0, 3).map(Number);
  // Read back through a canvas, as the screen drew it.
  return page.evaluate(
    async ([png, g]) => {
      const img = new Image();
      img.src = `data:image/png;base64,${png}`;
      await img.decode();
      const c = document.createElement('canvas');
      [c.width, c.height] = [img.width, img.height];
      const cx = c.getContext('2d')!;
      cx.drawImage(img, 0, 0);
      const d = cx.getImageData(0, 0, c.width, c.height).data;
      let off = 0;
      for (let p = 0; p < d.length; p += 4) if (Math.max(...g.map((v, k) => Math.abs(v - d[p + k]))) > 24) off++;
      return { off, all: d.length / 4 };
    },
    [shot, ground] as const
  );
}

describe('in a browser', () => {
  const purlin = () => packs.find((p) => p.id === 'purlin')!;

  it('ends the pipe at its last turn on a phone, and a tap on a fitting reaches the row’s link', async (ctx) => {
    if (!browser) return ctx.skip();
    const cases = ['pipes-tall-last', 'pipes-edited', 'pipes-one', 'pipes-rtl'];
    const project = componentProject(process.cwd(), purlin(), 'purlin', 'hero.split', { only: cases });
    const rendered = await renderCases(project);
    try {
      for (const [i, name] of project.cases.map((c) => c.name).entries()) {
        for (const width of [360, 390, 768]) {
          const page = await open(browser, rendered.html(i), width);
          try {
            const at = `${name} at ${width}`;
            const shape = await page.evaluate(() => {
              const rows = [...document.querySelectorAll<HTMLElement>('.hero__service')];
              const last = rows.at(-1)!;
              const box = last.getBoundingClientRect();
              const rtl = getComputedStyle(last).direction === 'rtl';
              const turn = getComputedStyle(last, '::before');
              const pipe = parseFloat(turn.height);
              const sign = getComputedStyle(last.closest('.hero')!).backgroundColor;
              // The collar on the first row's branch, where a tap lands on the fitting rather than the words.
              const first = rows[0].getBoundingClientRect();
              const collar = getComputedStyle(rows[0], '::after');
              const off = parseFloat(rtl ? collar.right : collar.left) + 2;
              const cx = rtl ? first.right - off : first.left + off;
              const hit = document.elementFromPoint(cx, first.top + first.height / 2);
              // The pipe's column beside the last row, on the start edge: above the turn, and under it to the row's foot.
              const column = (top: number, bottom: number) => ({ x: rtl ? box.right - pipe + 2 : box.left + 2, y: top, width: pipe - 4, height: bottom - top });
              const middle = box.top + box.height / 2;
              return {
                // Beside every other row the run goes from top to foot.
                beside: rows.slice(0, -1).map((r) => r.getBoundingClientRect()).map((r) => ({ x: rtl ? r.right - pipe + 2 : r.left + 2, y: r.top + 2, width: pipe - 4, height: r.height - 4 })),
                above: column(box.top + 2, middle - pipe / 2 - 2),
                under: column(middle + pipe / 2 + 3, box.bottom - 1),
                sign,
                tapped: !!hit?.closest('a.hero__service-name'),
                linked: !!rows[0].querySelector('a.hero__service-name')
              };
            });
            if (shape.linked) expect(shape.tapped, at).toBe(true);
            for (const clip of shape.beside) {
              const { off, all } = await unlike(page, clip, shape.sign);
              expect(off, `${at}: the pipe breaks beside a row`).toBe(all);
            }
            // The run comes down beside the last row to its turn, on the row's start edge...
            if (shape.above.height > 2) {
              const { off, all } = await unlike(page, shape.above, shape.sign);
              expect(off, `${at}: the pipe does not reach the last turn`).toBe(all);
            }
            // ...and nothing of it shows under the turn: the strip there is the sign's own ground.
            if (shape.under.height > 2) expect((await unlike(page, shape.under, shape.sign)).off, `${at}: pipe drawn under the last turn`).toBe(0);
          } finally {
            await page.close();
          }
        }
      }
    } finally {
      rendered.dispose();
    }
  }, 240_000);

  it('reads each route top to bottom in a narrow column on Barrow, in Barrow’s type', async (ctx) => {
    if (!browser) return ctx.skip();
    const project = componentProject(process.cwd(), purlin(), 'barrow', 'content.routes', { only: ['ruled-rows-lead'] });
    const rendered = await renderCases(project);
    try {
      // In a column of a wider page, as a split layout's side places it, and across a tablet's whole screen.
      for (const { screen, column, stacked } of [
        { screen: 768, column: 360, stacked: true },
        { screen: 768, column: 720, stacked: false },
        { screen: 1280, column: 960, stacked: false },
        { screen: 960, column: 0, stacked: false }
      ]) {
        const page = await open(browser, rendered.html(0), screen);
        try {
          if (column) await page.addStyleTag({ content: `.routes { inline-size: ${column}px; }` });
          const r = await page.evaluate(() => {
            const row = document.querySelector('.routes__route')!;
            const title = row.querySelector('.routes__title')!.getBoundingClientRect();
            const signs = row.querySelector('.routes__signs')!.getBoundingClientRect();
            const action = row.querySelector('.routes__action a, .routes__action [href]');
            return {
              stacked: signs.top >= title.bottom - 1,
              // In every route the signs and the first step never share any of the page.
              apart: [...document.querySelectorAll('.routes__route')].every((route) => {
                const a = route.querySelector('.routes__signs')?.getBoundingClientRect();
                const b = route.querySelector('.routes__start')?.getBoundingClientRect();
                return !a || !b || a.bottom <= b.top + 1 || b.bottom <= a.top + 1 || a.right <= b.left + 1 || b.right <= a.left + 1;
              }),
              fits: signs.right <= row.getBoundingClientRect().right + 1,
              family: getComputedStyle(document.querySelector('.routes__heading')!).fontFamily,
              order: [...row.querySelectorAll('a[href]')].map((a) => a.getAttribute('href')),
              action: action?.getAttribute('href')
            };
          });
          // Narrow, each row reads down; at a tablet's own width the signs stand beside the title, as before.
          const at = `${column || 'whole'} at ${screen}`;
          expect(r.stacked, at).toBe(stacked);
          expect(r.apart, at).toBe(true);
          expect(r.fits).toBe(true);
          expect(r.family).toMatch(/Manrope/);
          expect(r.action).toBe('tel:+15550100142');
          expect(r.order.at(-1)).toBe('tel:+15550100142');
        } finally {
          await page.close();
        }
      }
    } finally {
      rendered.dispose();
    }
  }, 240_000);
});
