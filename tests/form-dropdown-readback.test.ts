/**
 * A closed dropdown shows one line of its answer. Every theme's contact form writes out in full, under the dropdown, an
 * answer it cuts short (#242), and only then: an answer the dropdown shows whole is not repeated. Each theme's own
 * measuring and reading code (`cutShort`, `readBack`), taken from its source, runs in Chromium against real dropdowns:
 * a choice, a choice given back with no event (as the draft keeper does on Back), a new width, letter spacing, a
 * dropdown the system draws, and the attachment's end. The source checks hold where Chromium is not installed (PR CI);
 * the browser checks are skipped there.
 */
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import type { Browser, Page } from 'playwright';
import { THEMES } from '@themes/index';

const ORIGIN = 'http://readback.local';
const LONG = 'Business formation, contracts and shareholder agreements';
const PAGE = `<!doctype html><html lang="en"><body>
<form><span class="field"><select style="appearance: none; box-sizing: border-box; width: 240px; padding: 8px 40px 8px 16px; border: 1px solid; font: 16px/1.5 sans-serif">
<option value="">Choose one</option><option value="short">Not sure</option><option value="long">${LONG}</option>
</select></span></form></body></html>`;

/** A theme's contact form source, and the code that measures and reads its dropdowns' answers, from `const TYPE` to the end of `readBack`. */
const sourceOf = (theme: (typeof THEMES)[number]) => theme.components.find((c) => c.componentId === 'contact.form')?.source ?? '';
const readingCode = (source: string) => {
  const start = source.indexOf('\tconst TYPE = [');
  const at = source.indexOf('\tconst readBack = (i) => (select) => {');
  const end = source.indexOf('\n\t};\n', at);
  return start < 0 || at < 0 || end < 0 ? '' : source.slice(start, end + 4);
};

const withSelects = THEMES.filter((t) => sourceOf(t).includes('<select'));

describe.each(withSelects.map((t) => [t.id, t] as const))("%s contact form's dropdowns", (_id, theme) => {
  const source = sourceOf(theme);
  it('read every dropdown back, and write out a cut-short answer for the eye alone, wrapping', () => {
    // A tag runs to the line that closes it: its attributes hold arrow functions.
    const selects = source.match(/<select\b[\s\S]*?\n\s*>/g) ?? [];
    expect(selects.length).toBeGreaterThan(0);
    for (const tag of selects) expect(tag).toContain('{@attach readBack(i)}');
    // After its dropdown: the answer under the control, never above it.
    const readback = source.match(/\{#if chosen\[i\](?: && !problems\[i\])?\}<span class="so-form__chosen" aria-hidden="true">\{chosen\[i\]\}<\/span>\{\/if\}/);
    expect(readback).not.toBeNull();
    expect(readback!.index!).toBeGreaterThan(source.indexOf('</select>'));
    // Rondo's paired fields share one row between the readback and an error: the error takes it.
    if (theme.id === 'rondo') expect(readback![0]).toContain('&& !problems[i]');
    expect(readingCode(source)).not.toBe('');
    const rule = source.match(/\n\t\.so-form__chosen \{[^}]*\}/)?.[0] ?? '';
    expect(rule).toContain('display: block');
    expect(rule).toContain('overflow-wrap: anywhere');
    expect(rule).not.toMatch(/visibility|display: none|opacity|clip|overflow: hidden|white-space: nowrap|text-overflow/);
  });
});

let browser: Browser | undefined;
let page: Page | undefined;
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
  await page.route('**/*', (route) => (new URL(route.request().url()).origin === ORIGIN ? route.fulfill({ contentType: 'text/html; charset=utf-8', body: PAGE }) : route.abort()));
});
afterAll(async () => {
  await browser?.close();
});

/** What a dropdown's reading writes after each step, run in the page with the theme's own code. */
type Steps = Record<string, string | undefined>;
const run = (code: string) =>
  page!.evaluate(async ({ code, LONG }) => {
    const frames = () => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
    const navigated: Array<() => void> = [];
    // The component's state and SvelteKit's hook, as the compiled component gives them.
    const make = new Function('chosen', 'afterNavigate', `${code}\nreturn readBack;`);
    const chosen: Record<number, string> = {};
    const readBack = make(chosen, (f: () => void) => navigated.push(f));
    const select = document.querySelector('select')!;
    const pick = (value: string) => {
      select.value = value;
      select.dispatchEvent(new Event('change'));
    };
    const out: Record<string, string | undefined> = {};
    const end = readBack(0)(select);
    await frames();
    out.placeholder = chosen[0];
    pick('short');
    out.short = chosen[0];
    pick('long');
    out.long = chosen[0];
    pick('');
    out.cleared = chosen[0];
    await frames();
    // Given back by the draft keeper on Back: SvelteKit calls afterNavigate, then restores the drafts in the same turn,
    // picking with no event.
    navigated.forEach((f) => f());
    select.options[2].selected = true;
    await frames();
    out.restored = chosen[0];
    // The form cleared once its message has gone.
    select.form!.reset();
    await frames();
    out.reset = chosen[0];
    // The chosen answer's words edited in place, as the editor does.
    pick('short');
    select.options[1].textContent = LONG;
    await frames();
    out.edited = chosen[0];
    select.options[1].textContent = 'Not sure';
    pick('long');
    // Room for the whole answer, then less again.
    select.style.width = '900px';
    await frames();
    await frames();
    out.widened = chosen[0];
    select.style.width = '240px';
    await frames();
    await frames();
    out.narrowed = chosen[0];
    // An answer that fits until its letters are spaced out.
    select.style.letterSpacing = '20px';
    pick('short');
    out.spaced = chosen[0];
    select.style.letterSpacing = '';
    // A dropdown the system draws keeps more room for its arrow: an answer 33 px short of the padding fits a dropdown
    // the theme draws, and not one the system draws, which keeps up to 33 px for it in Safari.
    const line = document.createElement('span');
    line.style.cssText = 'position: absolute; white-space: pre; font: 16px/1.5 sans-serif';
    line.textContent = 'Not sure';
    document.body.append(line);
    const short = line.offsetWidth;
    line.remove();
    select.style.width = `${short + 33 + 56 + 2}px`;
    pick('short');
    out.drawn = chosen[0];
    select.style.appearance = 'auto';
    pick('short');
    out.native = chosen[0];
    // With room for the system's arrow too, its answer is not repeated.
    select.style.width = `${short + 45 + 56 + 2}px`;
    pick('short');
    out.nativeRoomy = chosen[0];
    select.style.appearance = 'none';
    // Inside a form drawn at half size, the answer is measured at the size the dropdown is laid out at: one that needs
    // three quarters again of the room is cut short, however small or large it is drawn.
    line.textContent = LONG;
    document.body.append(line);
    const long = line.offsetWidth;
    line.remove();
    select.style.width = `${Math.round(long * 0.75) + 56 + 2}px`;
    document.body.style.transform = 'scale(0.5)';
    pick('long');
    out.scaled = chosen[0];
    document.body.style.transform = 'scale(2)';
    pick('');
    pick('long');
    out.enlarged = chosen[0];
    document.body.style.transform = '';
    select.style.width = '240px';
    // A dropdown that grows with its answer is cut short only where it cannot grow.
    select.style.setProperty('field-sizing', 'content');
    select.style.width = 'auto';
    pick('long');
    await frames();
    out.grown = chosen[0];
    select.style.maxWidth = '240px';
    await frames();
    await frames();
    out.capped = chosen[0];
    // Held to a width of its own, it cannot grow at all.
    select.style.maxWidth = '';
    select.style.width = '240px';
    pick('');
    pick('long');
    out.held = chosen[0];
    select.style.removeProperty('field-sizing');
    // Given back on Back or Forward within the page, where SvelteKit calls no afterNavigate.
    pick('');
    select.options[2].selected = true;
    window.dispatchEvent(new PopStateEvent('popstate'));
    await frames();
    out.popped = chosen[0];
    // Once the dropdown is gone, nothing reads it and its answer is forgotten.
    pick('long');
    end();
    out.ended = String(0 in chosen);
    pick('long');
    await frames();
    out.afterEnd = String(0 in chosen);
    return out;
  }, { code, LONG }) as Promise<Steps>;

describe.each(withSelects.map((t) => [t.id, t] as const))("%s contact form's dropdowns in Chromium", (_id, theme) => {
  it('write out an answer the closed dropdown cuts short, and only that', async (ctx) => {
    if (!page) return ctx.skip();
    await page.goto(`${ORIGIN}/page.html`);
    const steps = await run(readingCode(sourceOf(theme)));
    expect(steps).toEqual({
      placeholder: '',
      short: '',
      long: LONG,
      cleared: '',
      restored: LONG,
      reset: '',
      edited: LONG,
      widened: '',
      narrowed: LONG,
      spaced: 'Not sure',
      drawn: '',
      native: 'Not sure',
      nativeRoomy: '',
      scaled: LONG,
      enlarged: LONG,
      grown: '',
      capped: LONG,
      held: LONG,
      popped: LONG,
      ended: 'false',
      afterEnd: 'false'
    });
  });
});
