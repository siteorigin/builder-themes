/**
 * Line length and face width (shared/text-measurement.ts): the arithmetic in Node, then the same code in Chromium,
 * reading lines a test counted by hand, each paragraph's role, the paragraphs of real captures, and two faces' widths.
 * The browser tests are skipped where Chromium is not installed (PR CI); a local checkout with Playwright's Chromium runs them.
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
  top: number;
  bottom: number;
  ch: string;
  initial?: boolean;
  box?: boolean;
}
const measurement = runInNewContext(TEXT_MEASUREMENT) as {
  groupLines: (glyphs: Glyph[], lineHeight: number) => string[];
  lineStats: (counts: number[]) => { medianFullLine: number; longestLine: number } | null;
};
/**
 * Glyphs of 16 px text on a 24 px line: each box 19 px tall, its baseline 15 px down it, as a face's ascent and descent
 * set them. A size or a raise moves the box around the same baseline, as the browser does.
 */
const box = (ch: string, baseline: number, size = 16): Glyph => ({ top: baseline - size * 0.95, bottom: baseline + size * 0.25, ch });
const glyphs = (lines: string[], { lineHeight = 24, first = 0 } = {}): Glyph[] => lines.flatMap((line, i) => [...line].map((ch) => box(ch, first + i * lineHeight + 17)));
const group = (g: Glyph[], lineHeight = 24) => measurement.groupLines(g, lineHeight);

describe('lines and their numbers', () => {
  it('groups glyphs into lines by their baselines, trimming the spaces a line ends on and keeping those it holds', () => {
    expect(group(glyphs(['One two ', 'three four', ' five']))).toEqual(['One two', 'three four', 'five']);
    // Spaces kept by white-space: pre count, one each.
    expect(group(glyphs(['a    b', 'c']))).toEqual(['a    b', 'c']);
    // Tight leading: 19 px boxes on a 14 px line overlap the line above, and are lines all the same.
    expect(group(glyphs(['first', 'second', 'third'], { lineHeight: 14 }), 14)).toEqual(['first', 'second', 'third']);
    // Lines that start further along than the last ended (centred, after a <br>), and a run in the other direction that
    // wraps: where a glyph sits across the line plays no part.
    expect(group(glyphs(['W', 'i', 'WW']))).toEqual(['W', 'i', 'WW']);
    // A second column starts higher than the first ends: it is a new line all the same.
    expect(group([...glyphs(['left one', 'left two']), ...glyphs(['right one'])])).toEqual(['left one', 'left two', 'right one']);
  });

  it('keeps a superscript, a word set large and a drop initial on their own line', () => {
    // A superscript (12 px, raised 5 px) opens the paragraph, and another sits mid-line.
    const opening = [box('1', 12, 12), ...glyphs(['Area']), box('2', 12, 12), ...glyphs([' of land']), ...glyphs(['next line'], { first: 24 })];
    expect(group(opening)).toEqual(['1Area2 of land', 'next line']);
    // A word twice the size ends a line, its box reaching down past the next line's top.
    const tall = [...glyphs(['ends on a ']), ...[...'WORD'].map((ch) => box(ch, 17, 32)), ...glyphs(['next line', 'last'], { first: 24 })];
    expect(group(tall)).toEqual(['ends on a WORD', 'next line', 'last']);
    // A drop initial three lines tall beside the first line, then the first line's rest.
    const drop = [{ top: 2, bottom: 66, ch: 'O' }, ...glyphs(['nce upon', 'a time', 'there'])];
    expect(group(drop)).toEqual(['Once upon', 'a time', 'there']);
    // An opening set large on lines of its own (48 px type on a 56 px line), then the body below it.
    const large = [...[...'First words'].map((ch) => box(ch, 46, 48)), ...[...'set large'].map((ch) => box(ch, 102, 48)), ...glyphs(['then body', 'text', 'ends'], { first: 112 })];
    expect(group(large)).toEqual(['First words', 'set large', 'then body', 'text', 'ends']);
    // An opening of one letter set as a block of its own is a line, not a drop initial.
    const letter = [{ ...box('I', 46, 48), initial: false }, ...glyphs(['then body', 'text'], { first: 56 })];
    expect(group(letter)).toEqual(['I', 'then body', 'text']);
    expect(group([box('I', 46, 48), ...glyphs(['then body', 'text'], { first: 56 })])).toEqual(['Ithen body', 'text']);
  });

  it('seats a flex box’s glyphs on the line the box sits on', () => {
    /** Glyphs in a flex box set inline, each carrying the box's top and bottom. */
    const inBox = (text: string, top: number, bottom: number): Glyph[] => [...text].map((ch) => ({ top, bottom, ch, box: true }));
    // A name written in over the line, in a box from well above the line down to its text's bottom.
    const proof = [...glyphs(['editor reads ']), ...inBox('Joan', -26, 21.25), ...glyphs([' every pitch']), ...glyphs(['next line', 'last'], { first: 24 })];
    expect(group(proof)).toEqual(['editor reads Joan every pitch', 'next line', 'last']);
    // A link padded to a 44 px target, centred on the line and reaching below it, ends the line.
    const target = [...glyphs(['the last words ']), ...inBox('Read more', -8.5, 35.5), ...glyphs(['next line', 'last'], { first: 24 })];
    expect(group(target)).toEqual(['the last words Read more', 'next line', 'last']);
    // The same link wrapped to the start of the next line begins it.
    const wrapped = [...glyphs(['the last words ']), ...inBox('Read more', 19.5, 63.5), ...glyphs([' then', 'last'], { first: 24 })];
    expect(group(wrapped)).toEqual(['the last words', 'Read more then', 'last']);
  });

  it('judges three lines or more on the median of every line but the last, and the longest of all', () => {
    expect(measurement.lineStats([60, 70])).toBeNull();
    expect(measurement.lineStats([60, 70, 12])).toEqual({ medianFullLine: 65, longestLine: 70 });
    expect(measurement.lineStats([58, 64, 61, 20])).toEqual({ medianFullLine: 61, longestLine: 64 });
    expect(measurement.lineStats([40, 42, 104])).toEqual({ medianFullLine: 41, longestLine: 104 });
  });

  it('gives #102’s measures from a face’s width', () => {
    // Newsreader, about 0.40 em a character: 76 characters is 32 em, 60 is 25.3 em.
    expect(measureEm(PROSE_TARGET_CHARS, 0.4)).toBe(32);
    expect(measureEm(LEAD_TARGET_CHARS, 0.4)).toBe(25.3);
    expect(measureEm(PROSE_TARGET_CHARS, 0.47)).toBe(37.6);
    expect(measureEm(LEAD_TARGET_CHARS, 0.47)).toBe(29.7);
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
async function countedByWords(selector = 'p[data-counted]'): Promise<number[][]> {
  return (await page!.evaluate(`[...document.querySelectorAll(${JSON.stringify(selector)})].filter((p) => {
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

/** The numbers a paragraph is judged on, worked out here from a count of its lines. */
const judged = (lines: number[]) => {
  const full = lines.slice(0, -1).sort((a, b) => a - b);
  const m = Math.floor(full.length / 2);
  return { medianFullLine: full.length % 2 ? full[m] : (full[m - 1] + full[m]) / 2, longestLine: Math.max(...lines) };
};

describe('in the browser', () => {
  it('counts the characters on each line as laid out, through inline markup, collapsed spaces, soft hyphens and right-to-left text', async (ctx) => {
    if (!page) return ctx.skip();
    const rows = await paragraphsOf(`<!doctype html><html><head><style>${FACES} body { margin: 0; font: 16px/24px 'T Inter'; } p { margin: 0 0 1em; inline-size: 40em; }</style></head><body>
      <p>First line with <a href="#">a link</a>   and <em>emphasis</em>,<br>a second   line\n   of text,<br>last.</p>
      <p>Soft hy­phens count nothing,<br>and cáfé is four letters,<br>an emoji 👩‍👩‍👧 is one.</p>
      <p>A name <span style="display: inline-flex; flex-direction: column-reverse; vertical-align: text-bottom; margin-block-start: -2rem; line-height: normal"><span>written</span><span style="font-size: 20px">Over it</span></span> sits above,<br>a second line,<br>last.</p>
      <p>Ends with a link padded to a target <a href="#" style="display: inline-flex; align-items: center; min-block-size: 44px; padding-inline: 8px">Read more</a><br>then a second line,<br>last.</p>
      <p dir="rtl" lang="ar">مرحبا بالعالم <span dir="ltr">Builder 2</span> هنا<br>سطر ثان<br>ثالث</p>
      <p>Two lines<br>only.</p>
    </body></html>`);
    expect(rows.map((r) => r.lineChars)).toEqual([
      ['First line with a link and emphasis,'.length, 'a second line of text,'.length, 'last.'.length],
      ['Soft hyphens count nothing,'.length, 'and café is four letters,'.length, 'an emoji x is one.'.length],
      // A box set on the line counts with it, whatever it holds above the line.
      ['A name writtenOver it sits above,'.length, 'a second line,'.length, 'last.'.length],
      ['Ends with a link padded to a target Read more'.length, 'then a second line,'.length, 'last.'.length],
      ['مرحبا بالعالم Builder 2 هنا'.length, 'سطر ثان'.length, 'ثالث'.length]
    ]);
    expect(rows[0]).toMatchObject({ index: 0, medianFullLine: 29, longestLine: 36, width: 640 });
    expect(rows.map((r) => r.index)).toEqual([0, 1, 2, 3, 4]);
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
    expect(rows.map((r) => ({ medianFullLine: r.medianFullLine, longestLine: r.longestLine }))).toEqual(counted.map(judged));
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
        <ul class="x__rows svelte-a" data-measure-role="section-copy"><li class="x__row svelte-a"><p class="x__lead svelte-a">${long}</p></li><li class="x__row svelte-a"><p class="x__text svelte-a" data-measure-role="prose">${long}</p></li><li class="x__row svelte-a"></li></ul>
        <div class="x__turns svelte-a"><div class="x__turn svelte-a"><div class="so-rich"><p>${long}</p></div></div><div class="x__turn svelte-a"></div></div>
        <table><tbody><tr class="x__tr svelte-a"><td><p class="svelte-a">${long}</p></td></tr><tr class="x__tr svelte-a"></tr></tbody></table>
        <div class="x__single svelte-a"><p class="svelte-a">${long}</p></div>
        <div class="x--quiet"><p class="x__note svelte-a">${long}</p></div>
        <div class="x__faq svelte-a"><div class="x__answer svelte-a" data-measure-role="section-copy"><div class="so-rich"><p>${long}</p></div></div><div class="x__faq svelte-a"></div></div>
        <ul class="x__grid svelte-a"><li class="x__card svelte-a"><p class="x__lead svelte-a">${long}</p></li><li class="x__card svelte-a"></li></ul>
        <div class="so-rich svelte-r"><p class="x__lead svelte-a">${long}</p></div>
      </section>
      <section class="spread so-section svelte-s"><div class="spread__column svelte-s"><p class="so-n-n_1">${long}</p></div><div class="spread__column svelte-s"></div></section>
      <section class="split so-section svelte-l"><div class="split__column svelte-l"><div class="y svelte-b"><p class="y__copy svelte-b">${long}</p></div></div><div class="split__column svelte-l"></div></section>
    </main></body></html>`);
    expect(rows.map((r) => [r.role, r.roleFrom])).toEqual([
      ['lead', 'lead style'],
      ['prose', 'rich text'],
      ['card-text', 'repeated item'],
      ['card-text', 'repeated item'],
      ['section-copy', 'attribute'],
      ['prose', 'attribute'],
      // Rich text in a run of items (a transcript's turns) is still prose.
      ['prose', 'rich text'],
      // A table's rows, a single item and a paragraph set back at body size are not.
      ['section-copy', 'default'],
      ['section-copy', 'default'],
      ['section-copy', 'default'],
      // The author's word wins over rich text; a card's text and rich text win over the lead style.
      ['section-copy', 'attribute'],
      ['card-text', 'repeated item'],
      ['prose', 'rich text'],
      // The columns of a layout holding another component, or holding what the Builder placed, are not items.
      ['section-copy', 'default'],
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
        const rows = await paragraphsOf(rendered.html(0), width);
        // The site's own faces drew the text, not a fallback.
        expect(await page!.evaluate(`[...document.fonts].filter((f) => f.status === 'loaded').map((f) => f.family).join()`)).toMatch(/Inter/);
        return rows;
      } finally {
        rendered.dispose();
      }
    }

    /** Each measured paragraph's content width, read here from its client box and padding. */
    const contentWidths = async (rows: ParagraphMeasure[]) =>
      (await page!.evaluate(`[${rows.map((r) => r.index).join(',')}].map((i) => {
        const p = document.querySelectorAll('p')[i];
        const s = getComputedStyle(p);
        return Math.round(p.clientWidth - parseFloat(s.paddingLeft) - parseFloat(s.paddingRight));
      })`)) as number[];

    async function expectCounted(rows: ParagraphMeasure[]) {
      const widths = await contentWidths(rows);
      // Counted after the measurement, which reads the page as it is: the counter wraps its words in spans.
      const counted = (await countedByWords('p')).filter((lines) => lines.length >= 3);
      expect(rows.map((r) => r.lineChars)).toEqual(counted);
      expect(rows.map((r) => ({ medianFullLine: r.medianFullLine, longestLine: r.longestLine }))).toEqual(counted.map(judged));
      expect(rows.map((r) => r.width)).toEqual(widths);
    }

    for (const width of [1280, 390])
      it(`reports prose in rich text and card text in a grid, with the lines a word count finds (${width} px)`, async (ctx) => {
        if (!page) return ctx.skip();
        const prose = await captured('content.text', width);
        expect(prose.length).toBeGreaterThan(0);
        expect(new Set(prose.map((r) => `${r.role}/${r.roleFrom}`))).toEqual(new Set(['prose/rich text']));
        await expectCounted(prose);

        const cards = await captured('features.grid', width);
        expect(cards.filter((r) => r.role === 'card-text' && r.roleFrom === 'repeated item').length).toBeGreaterThan(1);
        expect(cards.find((r) => r.role === 'lead' && r.roleFrom === 'lead style')?.text).toMatch(/^Take one service/);
        await expectCounted(cards);
      });
  });

  it('measures a narrow face narrower than a wide one, set the same way', async (ctx) => {
    if (!page) return ctx.skip();
    current = `<!doctype html><html><head><style>${FACES}</style></head><body></body></html>`;
    await page.setViewportSize({ width: 1280, height: 900 });
    await page.goto(`${ORIGIN}/page.html`, { waitUntil: 'load' });
    const read = async (family: string, size: number) =>
      (await page!.evaluate(`(${TEXT_MEASUREMENT}).faceWidth(${JSON.stringify(`font-family:'${family}';font-size:${size}px;font-weight:400;letter-spacing:0`)}, ${JSON.stringify(FACE_SAMPLE)})`)) as { emPerChar: number; fontSize: number; family: string; loaded: boolean };
    const inter = (await read('T Inter', 18)).emPerChar;
    const garamond = (await read('T Garamond', 18)).emPerChar;
    // A width in em is the same at any size: the advance is divided by the size it was set at.
    const larger = await read('T Inter', 27);
    expect(larger).toMatchObject({ fontSize: 27, family: '"T Inter"' });
    expect(larger.emPerChar).toBeCloseTo(inter, 2);
    expect(larger.loaded).toBe(true);
    // A face the page has no file for is drawn by a fallback, and says so.
    expect(await read('T Missing', 18)).toMatchObject({ loaded: false, family: '"T Missing"' });
    // About #102's range: a Garamond near 0.36 to 0.39 em, the widest sans near 0.49.
    expect(garamond).toBeGreaterThan(0.33);
    expect(garamond).toBeLessThan(0.43);
    expect(inter).toBeGreaterThan(0.44);
    expect(inter).toBeLessThan(0.52);
    expect(measureEm(PROSE_TARGET_CHARS, garamond)).toBeLessThan(measureEm(PROSE_TARGET_CHARS, inter));
  });
});
