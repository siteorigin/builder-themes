/**
 * Line length and face width (shared/text-measurement.ts): the arithmetic in Node, then the same code in Chromium,
 * reading lines a test counted by hand, each paragraph's role, the paragraphs of real captures, and two faces' widths.
 * The browser tests are skipped where Chromium is not installed (PR CI); spotexec runs them.
 */
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { runInNewContext } from 'node:vm';
import type { Browser, Page } from 'playwright';
import { registerPacks, listThemes } from '@catalogue/index';
import { THEMES } from '@themes/index';
import { packOf } from '../shared/release';
import { FACE_SAMPLE, LEAD_TARGET_CHARS, PROSE_TARGET_CHARS, TEXT_MEASUREMENT, measureEm, type ParagraphMeasure } from '../shared/text-measurement';
import { componentProject, renderCases } from '../scripts/capture-project';

interface Glyph {
  mid: number;
  height: number;
  ch: string;
}
const measurement = runInNewContext(TEXT_MEASUREMENT) as {
  groupLines: (glyphs: Glyph[], lineHeight: number) => string[];
  lineStats: (counts: number[]) => { medianFullLine: number; longestLine: number } | null;
};
/** Glyphs for lines of text on a 24 px line, each character its own glyph. */
const glyphs = (...lines: string[]): Glyph[] => lines.flatMap((line, i) => [...line].map((ch) => ({ mid: 12 + i * 24, height: 18, ch })));

describe('lines and their numbers', () => {
  it('groups glyphs into lines by where they sit, trimming the spaces a line ends on', () => {
    expect(measurement.groupLines(glyphs('One two ', 'three four', ' five'), 24)).toEqual(['One two', 'three four', 'five']);
    // A superscript sits higher than its line, and a drop initial spans three: both stay on their line.
    const sup = glyphs('Area m', 'next line');
    sup.splice(6, 0, { mid: 6, height: 10, ch: '2' });
    expect(measurement.groupLines(sup, 24)).toEqual(['Area m2', 'next line']);
    const drop = [{ mid: 36, height: 72, ch: 'O' }, ...glyphs('nce upon', 'a time', 'there')];
    expect(measurement.groupLines(drop, 24)).toEqual(['Once upon', 'a time', 'there']);
  });

  it('judges three lines or more on the median of every line but the last, and the longest of all', () => {
    expect(measurement.lineStats([60, 70])).toBeNull();
    expect(measurement.lineStats([60, 70, 12])).toEqual({ medianFullLine: 65, longestLine: 70 });
    expect(measurement.lineStats([58, 64, 61, 20])).toEqual({ medianFullLine: 61, longestLine: 64 });
    expect(measurement.lineStats([40, 42, 80])).toEqual({ medianFullLine: 41, longestLine: 80 });
  });

  it('gives #102’s measures from a face’s width', () => {
    // Newsreader, about 0.40 em a character: 76 characters is 32 em, 60 is 25.3 em.
    expect(measureEm(PROSE_TARGET_CHARS, 0.4)).toBe(32);
    expect(measureEm(LEAD_TARGET_CHARS, 0.4)).toBe(25.3);
  });
});

const ORIGIN = 'http://measure.local';
const font = (pkg: string, file: string) => readFileSync(join(process.cwd(), 'node_modules/@fontsource-variable', pkg, 'files', file));
const FONTS: Record<string, Buffer> = {
  '/inter.woff2': font('inter', 'inter-latin-wght-normal.woff2'),
  '/garamond.woff2': font('eb-garamond', 'eb-garamond-latin-wght-normal.woff2')
};
const FACES = `@font-face { font-family: 'T Inter'; src: url(/inter.woff2) format('woff2'); font-weight: 100 900; }
@font-face { font-family: 'T Garamond'; src: url(/garamond.woff2) format('woff2'); font-weight: 400 800; }`;

let browser: Browser | undefined;
let page: Page | undefined;
let current = '';
/** The site's fonts while a capture is read, by their path under /fonts/, as `npm run capture` serves them. */
const siteFonts = new Map<string, Buffer>();
const previous = listThemes();
beforeAll(async () => {
  const { chromium } = await import('playwright');
  try {
    browser = await chromium.launch();
  } catch (err) {
    // PR CI runs without `npx playwright install chromium`: the browser tests are skipped there.
    if (!String(err).includes("Executable doesn't exist")) throw err;
    return;
  }
  page = await browser.newPage({ deviceScaleFactor: 1, locale: 'en-US' });
  await page.route('**/*', (route) => {
    const url = new URL(route.request().url());
    if (url.origin !== ORIGIN) return route.abort();
    if (url.pathname === '/page.html') return route.fulfill({ contentType: 'text/html; charset=utf-8', body: current });
    const file = FONTS[url.pathname] ?? (url.pathname.startsWith('/fonts/') ? siteFonts.get(url.pathname.slice('/fonts/'.length)) : undefined);
    return file ? route.fulfill({ contentType: 'font/woff2', body: file }) : route.abort();
  });
});
afterAll(async () => {
  registerPacks(previous);
  await browser?.close();
});

/** Loads a page and reads its paragraphs once its fonts have loaded. */
async function paragraphsOf(html: string, width = 1280): Promise<ParagraphMeasure[]> {
  current = html;
  await page!.setViewportSize({ width, height: 900 });
  await page!.goto(`${ORIGIN}/page.html`, { waitUntil: 'load' });
  await page!.evaluate('document.fonts.ready.then(() => undefined)');
  return (await page!.evaluate(`(${TEXT_MEASUREMENT}).paragraphs()`)) as ParagraphMeasure[];
}

/**
 * Each paragraph's lines counted another way: every word of its text wrapped in a span of its own, in place, so its
 * inline markup stays as it was, and the spans grouped by their tops, with a space wherever words were apart on a line.
 * A word never breaks across lines in the text this is used on.
 */
async function countedByWords(): Promise<number[][]> {
  return (await page!.evaluate(`[...document.querySelectorAll('p[data-counted]')].filter((p) => {
    const box = p.getBoundingClientRect();
    return box.width > 1 && box.height > 1 && !p.closest('.so-visually-hidden, [hidden]');
  }).map((p) => {
    const items = [];
    const nodes = [];
    const walker = document.createTreeWalker(p, NodeFilter.SHOW_TEXT);
    for (let n = walker.nextNode(); n; n = walker.nextNode()) nodes.push(n);
    for (const node of nodes) {
      const parts = node.data.split(/(\\s+)/).filter((part) => part.length);
      const fragment = document.createDocumentFragment();
      for (const part of parts) {
        if (/^\\s+$/.test(part)) {
          fragment.append(part);
          items.push({ space: true });
        } else {
          const span = document.createElement('span');
          span.textContent = part;
          fragment.append(span);
          items.push({ span });
        }
      }
      node.replaceWith(fragment);
    }
    const lines = [];
    let gap = false;
    for (const item of items) {
      if (item.space) { gap = true; continue; }
      const box = item.span.getBoundingClientRect();
      const mid = (box.top + box.bottom) / 2;
      const line = lines[lines.length - 1];
      if (line && Math.abs(line.mid - mid) < 6) line.text += (gap ? ' ' : '') + item.span.textContent;
      else lines.push({ mid, text: item.span.textContent });
      gap = false;
    }
    return lines.map((l) => [...new Intl.Segmenter(undefined, { granularity: 'grapheme' }).segment(l.text)].length);
  })`)) as number[][];
}

describe('in the browser', () => {
  it('counts the characters on each line as laid out, through inline markup, collapsed spaces, soft hyphens and right-to-left text', async (ctx) => {
    if (!page) return ctx.skip();
    const rows = await paragraphsOf(`<!doctype html><html><head><style>${FACES} body { margin: 0; font: 16px/24px 'T Inter'; } p { margin: 0 0 1em; inline-size: 40em; }</style></head><body>
      <p>First line with <a href="#">a link</a>   and <em>emphasis</em>,<br>a second   line\n   of text,<br>last.</p>
      <p>Soft hy­phens count nothing,<br>and cáfé is four letters,<br>an emoji 👩‍👩‍👧 is one.</p>
      <p dir="rtl" lang="ar">مرحبا بالعالم <span dir="ltr">Builder 2</span> هنا<br>سطر ثان<br>ثالث</p>
      <p>Two lines<br>only.</p>
    </body></html>`);
    expect(rows.map((r) => r.lineChars)).toEqual([
      ['First line with a link and emphasis,'.length, 'a second line of text,'.length, 'last.'.length],
      ['Soft hyphens count nothing,'.length, 'and café is four letters,'.length, 'an emoji x is one.'.length],
      ['مرحبا بالعالم Builder 2 هنا'.length, 'سطر ثان'.length, 'ثالث'.length]
    ]);
    expect(rows[0]).toMatchObject({ index: 0, medianFullLine: 29, longestLine: 36, width: 640 });
    expect(rows.map((r) => r.index)).toEqual([0, 1, 2]);
  });

  it('reads the breaks the browser chose, matching a count word by word', async (ctx) => {
    if (!page) return ctx.skip();
    const text = 'Every project follows the same rhythm: listen, plan, design, deliver. Along the way you will always know what happens next, what it costs and why, and who to ask when a question comes up between visits to the site.';
    const rows = await paragraphsOf(`<!doctype html><html><head><style>${FACES} body { margin: 0; font: 17px/1.6 'T Inter'; } p { text-wrap: pretty; }</style></head><body>
      <p data-counted style="inline-size: 30em">${text}</p>
      <p data-counted style="inline-size: 18em; font-family: 'T Garamond'">${text}</p>
    </body></html>`);
    const counted = await countedByWords();
    expect(rows.map((r) => r.lineChars)).toEqual(counted);
    expect(counted[0].length).toBeGreaterThanOrEqual(3);
  });

  it('knows each paragraph’s role, from the author’s word, rich text, a repeated item or the lead style', async (ctx) => {
    if (!page) return ctx.skip();
    const long = 'A sentence long enough to wrap onto three lines or more in a narrow column, which is all a paragraph has to do to be measured here at all.';
    const rows = await paragraphsOf(`<!doctype html><html><head><style>
      :root { --so-text-lead-size: 22px; --so-text-body-size: 16px; }
      body { margin: 0; font: 16px/1.5 sans-serif; } p { inline-size: 14em; }
      .x__lead.svelte-a { font-size: var(--so-text-lead-size); }
      .x__note.svelte-a { font-size: var(--so-text-lead-size); }
      .x--quiet .x__note.svelte-a { font-size: var(--so-text-body-size); }
    </style></head><body><main id="main">
      <section class="x so-section svelte-a">
        <p class="x__lead svelte-a">${long}</p>
        <div class="so-rich svelte-r"><p>${long}</p></div>
        <ul class="x__grid svelte-a"><li class="x__card svelte-a"><h3>One</h3><p class="x__text svelte-a">${long}</p></li><li class="x__card svelte-a"><p class="x__text svelte-a">${long}</p></li></ul>
        <ul class="x__rows svelte-a" data-measure-role="section-copy"><li class="x__row svelte-a"><p class="svelte-a">${long}</p></li><li class="x__row svelte-a"></li></ul>
        <div class="x__turns svelte-a"><div class="x__turn svelte-a"><div class="so-rich"><p>${long}</p></div></div><div class="x__turn svelte-a"></div></div>
        <table><tbody><tr class="x__tr svelte-a"><td><p class="svelte-a">${long}</p></td></tr><tr class="x__tr svelte-a"></tr></tbody></table>
        <div class="x__single svelte-a"><p class="svelte-a">${long}</p></div>
        <div class="x--quiet"><p class="x__note svelte-a">${long}</p></div>
      </section>
      <section class="split so-section svelte-l"><div class="split__column svelte-l"><div class="y svelte-b"><p class="y__copy svelte-b">${long}</p></div></div><div class="split__column svelte-l"></div></section>
    </main></body></html>`);
    expect(rows.map((r) => [r.role, r.roleFrom])).toEqual([
      ['lead', 'lead style'],
      ['prose', 'rich text'],
      ['card-text', 'repeated item'],
      ['card-text', 'repeated item'],
      ['section-copy', 'attribute'],
      // Rich text in a run of items (a transcript's turns) is still prose.
      ['prose', 'rich text'],
      // A table's rows, a single item and a paragraph set back at body size are not.
      ['section-copy', 'default'],
      ['section-copy', 'default'],
      ['section-copy', 'default'],
      // The columns of a layout holding another component are not that component's items.
      ['section-copy', 'default']
    ]);
  });

  describe('a capture', () => {
    const root = process.cwd();
    beforeAll(() => registerPacks(THEMES.map((t) => packOf(t, root).pack)));

    async function captured(componentId: string, width: number): Promise<ParagraphMeasure[]> {
      const { pack, files } = packOf(THEMES.find((t) => t.id === 'foundation')!, root);
      siteFonts.clear();
      for (const [rel, abs] of files) if (rel.startsWith('fonts/')) siteFonts.set(rel.slice('fonts/'.length), readFileSync(abs));
      const project = componentProject(root, pack, 'foundation', componentId);
      const rendered = await renderCases(project);
      try {
        return await paragraphsOf(rendered.html(0).replace(/(<p\b)/g, '$1 data-counted'), width);
      } finally {
        rendered.dispose();
      }
    }

    for (const width of [1280, 390])
      it(`reports prose in rich text and card text in a grid, with the lines a word count finds (${width} px)`, async (ctx) => {
        if (!page) return ctx.skip();
        const prose = await captured('content.text', width);
        expect(prose.length).toBeGreaterThan(0);
        expect(new Set(prose.map((r) => r.role))).toEqual(new Set(['prose']));
        const counted = (await countedByWords()).filter((lines) => lines.length >= 3);
        expect(prose.map((r) => r.lineChars)).toEqual(counted);

        const cards = await captured('features.grid', width);
        expect(cards.filter((r) => r.role === 'card-text').length).toBeGreaterThan(1);
        expect(cards.find((r) => r.role === 'lead')?.text).toMatch(/^Take one service/);
        const cardCounts = (await countedByWords()).filter((lines) => lines.length >= 3);
        expect(cards.map((r) => r.lineChars)).toEqual(cardCounts);
      });
  });

  it('measures a narrow face narrower than a wide one, set the same way', async (ctx) => {
    if (!page) return ctx.skip();
    current = `<!doctype html><html><head><style>${FACES}</style></head><body></body></html>`;
    await page.setViewportSize({ width: 1280, height: 900 });
    await page.goto(`${ORIGIN}/page.html`, { waitUntil: 'load' });
    const width = async (family: string) =>
      ((await page!.evaluate(`(${TEXT_MEASUREMENT}).faceWidth(${JSON.stringify(`font-family:'${family}';font-size:18px;font-weight:400;letter-spacing:0`)}, ${JSON.stringify(FACE_SAMPLE)})`)) as { emPerChar: number; fontSize: number }).emPerChar;
    const inter = await width('T Inter');
    const garamond = await width('T Garamond');
    // About #102's range: a Garamond near 0.36 to 0.39 em, the widest sans near 0.49.
    expect(garamond).toBeGreaterThan(0.33);
    expect(garamond).toBeLessThan(0.43);
    expect(inter).toBeGreaterThan(0.44);
    expect(inter).toBeLessThan(0.52);
    expect(measureEm(PROSE_TARGET_CHARS, garamond)).toBeLessThan(measureEm(PROSE_TARGET_CHARS, inter));
  });
});
