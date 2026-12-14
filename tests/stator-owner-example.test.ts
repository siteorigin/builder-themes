/**
 * Stator's worked example keeps the words to check in view when the owner changes the example
 * (siteorigin/studio-themes#294). An output taller than its height limit is cut with a fade, with a link to the full
 * example under it; with a check beside the draft, the marked words in the draft are the point of the example, so the
 * cut never hides them. The component is compiled for the browser and run in Chromium, with Studio's runtime stood in
 * for, at a phone's width and a desktop's.
 */
import { resolve } from 'node:path';
import { compile } from 'svelte/compiler';
import { build } from 'vite';
import { afterAll, afterEach, beforeAll, describe, expect, it } from 'vitest';
import type { Browser, Page } from 'playwright';

const root = process.cwd();
const ORIGIN = 'http://stator-example.local';
const SOURCE = resolve(root, 'themes/stator/components/demo.example/DemoExample.svelte');

/** What a generated site gives the component, as little of each as it needs. */
const STUBS: Record<string, string> = {
  // Studio's own `has` (src/generator/runtime-files.ts).
  '../runtime/util.js': `export function has(value) {
    if (typeof value === 'string') return value.trim().length > 0;
    if (Array.isArray(value)) return value.length > 0;
    if (value && typeof value === 'object') {
      if ('href' in value) return !!value.href;
      if ('src' in value) return !!value.src;
      return true;
    }
    return !!value;
  }`
};

const STUB_COMPONENTS: Record<string, string> = {
  '../runtime/Link.svelte': `<script>let { children, link = null, appearance = '', ...rest } = $props();</script><a href={link?.href ?? '#'} {...rest}>{@render children?.()}</a>`,
  // Rich text as paragraphs of spans, bold where a span is strong.
  '../runtime/RichText.svelte': `<script>let { value = [], ...rest } = $props();</script>
    <div {...rest}>{#each value as block}<p>{#each block.spans as span}{#if span.strong}<strong>{span.text}</strong>{:else}{span.text}{/if}{/each}</p>{/each}</div>`,
  // The example's output as state of its own, every other prop fixed, so a test can change the draft of the mounted
  // example and nothing else, as a page passing each prop on its own does.
  harness: `<script>import Example from ${JSON.stringify(SOURCE)}; const fixed = window.initialProps; let output = $state(fixed.output); window.setExampleOutput = (next) => { output = next; };</script><Example {...fixed} {output} />`
};

async function bundle(): Promise<string> {
  const entry = [
    `import { mount } from 'svelte';`,
    `import Harness from 'harness';`,
    `window.mountExample = (props) => { window.initialProps = props; mount(Harness, { target: document.getElementById('app') }); };`
  ].join('\n');
  const out = await build({
    configFile: false,
    logLevel: 'silent',
    define: { 'process.env.NODE_ENV': '"production"' },
    resolve: { conditions: ['browser'] },
    plugins: [
      {
        name: 'stator-example-harness',
        enforce: 'pre',
        resolveId(id) {
          if (id === 'virtual:example') return '\0entry';
          if (id in STUBS) return `\0stub:${id}`;
          if (id in STUB_COMPONENTS) return `\0component:${id}`;
          return null;
        },
        load(id) {
          if (id === '\0entry') return entry;
          if (id.startsWith('\0stub:')) return STUBS[id.slice('\0stub:'.length)];
          if (id.startsWith('\0component:')) return compile(STUB_COMPONENTS[id.slice('\0component:'.length)], { generate: 'client', css: 'injected' }).js.code;
          return null;
        },
        transform(code, id) {
          if (!id.endsWith('.svelte') || id.startsWith('\0')) return null;
          return compile(code, { generate: 'client', css: 'injected', filename: id }).js.code;
        }
      }
    ],
    build: { write: false, minify: false, rollupOptions: { input: 'virtual:example', output: { format: 'iife' } } }
  });
  const [{ output }] = Array.isArray(out) ? out : [out as Extract<typeof out, { output: unknown }>];
  return output[0].code;
}

/** The theme's type scale and spacing, enough for the example to take its real height. */
const TOKENS = `:root { font-size: 16px; --so-text-body-size: 1rem; --so-text-body-line-height: 1.6; --so-text-small-size: 0.875rem;
  --so-text-small-line-height: 1.5; --so-space-xs: 0.25rem; --so-space-sm: 0.5rem; --so-space-md: 1rem; --so-space-lg: 1.5rem;
  --so-space-xl: 2rem; --so-space-2xl: 3rem; --so-space-3xl: 4rem; --so-space-section: 4rem; --so-container-gutter: 1rem;
  --so-container-content: 72rem; --so-container-reading: 40rem; --so-color-surface: #fff; }
  body { margin: 0; font-family: sans-serif; } p { margin: 0; }`;

let browser: Browser | undefined;
let script = '';
const pages: Page[] = [];

beforeAll(async () => {
  const { chromium } = await import('playwright');
  try {
    browser = await chromium.launch();
  } catch (err) {
    // PR CI runs without `npx playwright install chromium`: the browser tests are skipped there.
    if (!String(err).includes("Executable doesn't exist")) throw err;
    return;
  }
  script = await bundle();
});

afterEach(async () => {
  await Promise.all(pages.splice(0).map((page) => page.close()));
});

afterAll(async () => {
  await browser?.close();
});

const para = (text: string) => ({ type: 'p', spans: [{ text }] });
const marked = (before: string, words: string, after: string) => ({ type: 'p', spans: [{ text: before }, { text: words, strong: true }, { text: after }] });
const FILLER = 'Homepage copy approved after two rounds of changes. Navigation labels agreed with support. The new footer links are in place on the staging site.';
const MARK = 'the team will hold a launch rehearsal on 12 March';

/** The AI kit's Home example, with a longer draft written over it by the owner. */
const example = (output: unknown[]) => ({
  heading: 'What went in, what came back',
  exampleLabel: 'Static example',
  provenance: 'Written by hand to show the format.',
  inputLabel: 'Brief',
  input: 'Reader: The product team\nGoal: Say where the relaunch stands',
  outputLabel: 'First draft',
  output,
  moreLabel: 'See more examples',
  moreLink: { href: '/examples/' },
  checkLabel: 'Not in the brief',
  checkQuote: MARK,
  check: 'Nobody planned a rehearsal. Book it first, or take the line out.'
});

async function open(width: number, props: Record<string, unknown>) {
  const page = await browser!.newPage({ viewport: { width, height: 900 } });
  pages.push(page);
  const errors: string[] = [];
  page.on('pageerror', (error) => errors.push(error.message));
  await page.route('**/*', (route) => route.fulfill({ contentType: 'text/html; charset=utf-8', body: `<!doctype html><html class="so-js"><meta charset="utf-8"><style>${TOKENS}</style><div id="app"></div></html>` }));
  await page.goto(ORIGIN + '/');
  await page.addScriptTag({ content: script });
  await page.evaluate((given) => (window as unknown as { mountExample: (p: unknown) => void }).mountExample(given), props);
  // The cap is decided after the first frame, once the output has been measured.
  await page.evaluate(() => new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(done))));
  return { page, errors };
}

/** Whether the draft is cut, and how far below the cut's top edge each marked phrase ends (px; negative is above). */
async function state(page: Page) {
  return page.evaluate(() => {
    const clip = document.querySelector('.example__clip')!;
    const box = clip.getBoundingClientRect();
    const fade = clip.classList.contains('example__clip--capped') ? parseFloat(getComputedStyle(clip, '::after').height) || 0 : 0;
    return {
      capped: clip.classList.contains('example__clip--capped'),
      // The visible part ends at the clip's bottom, less the fade drawn over it.
      marks: [...clip.querySelectorAll('strong')].map((m) => m.getBoundingClientRect().bottom - (box.bottom - fade))
    };
  });
}

describe("Stator's worked example", () => {
  for (const width of [360, 1280]) {
    it(`keeps a late mark in the draft in view at ${width}px`, async (ctx) => {
      if (!browser) return ctx.skip();
      const { page, errors } = await open(width, example([para('Website relaunch: where it stands'), para(FILLER), para(FILLER), para(FILLER), marked('Next: Lena will send the checklist on Thursday, and ', MARK, '. Anything else moves.')]));
      const { marks } = await state(page);
      expect(marks.length).toBe(1);
      expect(marks[0], 'the marked words end above the cut and its fade').toBeLessThanOrEqual(0);
      expect(errors).toEqual([]);
    });

    it(`still cuts a long draft whose mark is near its start at ${width}px`, async (ctx) => {
      if (!browser) return ctx.skip();
      const { page, errors } = await open(width, example([marked('Summary: ', MARK, '.'), para(FILLER), para(FILLER), para(FILLER), para(FILLER), para(FILLER), para(FILLER)]));
      const { capped, marks } = await state(page);
      expect(capped, 'the tail is cut, with the link to the full example').toBe(true);
      expect(marks[0]).toBeLessThanOrEqual(0);
      expect(errors).toEqual([]);
    });
  }

  it('shows the whole draft when any one of its marks would be cut', async (ctx) => {
    if (!browser) return ctx.skip();
    const { page } = await open(1280, example([marked('Summary: ', 'one early phrase', '.'), para(FILLER), para(FILLER), para(FILLER), para(FILLER), marked('Next: ', MARK, '.')]));
    const { capped, marks } = await state(page);
    expect(capped).toBe(false);
    expect(marks.every((end) => end <= 0)).toBe(true);
  });

  // The mark walks down the draft a sentence at a time, through the cut and the fade over it: wherever it lands, it is
  // in view, and the draft is still cut while the mark is well above the fade.
  for (const width of [360, 1280]) {
    it(`never hides the mark, wherever it lands, at ${width}px`, async (ctx) => {
      if (!browser) return ctx.skip();
      const results: { capped: boolean; end: number }[] = [];
      for (let before = 0; before <= 14; before++) {
        const lead = Array.from({ length: before }, (_, i) => para(`Line ${i + 1} of the draft, a sentence long.`));
        const tail = Array.from({ length: 12 }, () => para(FILLER));
        const { page } = await open(width, example([...lead, marked('And ', MARK, '.'), ...tail]));
        const { capped, marks } = await state(page);
        results.push({ capped, end: marks[0] });
        await page.close();
      }
      expect(results.filter((r) => r.end > 0), 'a mark under the cut or its fade').toEqual([]);
      expect(results[0].capped, 'a mark at the start leaves the draft cut').toBe(true);
      expect(results.at(-1)!.capped, 'a mark far down shows the whole draft').toBe(false);
    });
  }

  it('follows the mark when the owner moves it in a draft of the same height', async (ctx) => {
    if (!browser) return ctx.skip();
    const body = [para(FILLER), para(FILLER), para(FILLER), para(FILLER), para(FILLER)];
    const { page, errors } = await open(1280, example([marked('Summary: ', MARK, '.'), ...body, para(`Next: ${MARK}.`)]));
    expect((await state(page)).capped, 'cut while the mark is at the start').toBe(true);
    const height = () => page.evaluate(() => (document.querySelector('.example__inner') as HTMLElement).offsetHeight);
    const before = await height();
    // The same words, so the draft keeps its height: only the bold moves to the last line.
    await page.evaluate((next) => (window as unknown as { setExampleOutput: (o: unknown) => void }).setExampleOutput(next), [para(`Summary: ${MARK}.`), ...body, marked('Next: ', MARK, '.')]);
    await page.evaluate(() => new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(done))));
    expect(await height(), 'the edit keeps the draft its height, so nothing is resized').toBe(before);
    const { capped, marks } = await state(page);
    expect(capped, 'the whole draft, once the mark is at its end').toBe(false);
    expect(marks[0]).toBeLessThanOrEqual(0);
    expect(errors).toEqual([]);
  });

  it('cuts a long draft with no check as before, bold words and all', async (ctx) => {
    if (!browser) return ctx.skip();
    const { page } = await open(1280, { ...example([para(FILLER), para(FILLER), para(FILLER), para(FILLER), para(FILLER), para(FILLER), para(FILLER), marked('And ', 'a bold phrase near the end', '.')]), checkQuote: '', check: '' });
    expect((await state(page)).capped).toBe(true);
  });
});

