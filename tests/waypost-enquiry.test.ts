/**
 * A Waypost listing's enquiry carries the choice the visitor made (#244). The room, tour, property and home layouts' actions
 * carry the entry's title and their own words to the kit's enquiry page, and that page's form starts with the entry
 * chosen: the home, the room, the tour, or the property and what the visitor asked for (a viewing, or similar homes for
 * one that has sold). Each kit's form offers every entry it can be opened from. The form's own code, taken from its
 * source, runs in Chromium against real controls: it fills only what is unanswered (an answer a draft gave back stays),
 * leaves a choice it cannot tell apart, and drops the carried words from the address so Back never chooses again. The
 * source and content checks hold where Chromium is not installed (PR CI); the browser checks are skipped there.
 */
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import type { Browser, Page } from 'playwright';
import { listThemes, registerPacks } from '@catalogue/index';
import { THEMES } from '@themes/index';
import { WAYPOST_PACK } from '@themes/waypost/index';
import { packOf } from '../shared/release';
import { componentProject, renderCases } from '../scripts/capture-project';

type Node = { componentId?: string; props?: Record<string, unknown> };
type Field = { name?: string; type?: string; prefillFrom?: string; options?: Array<{ label: string; value?: string }> };

const root = process.cwd();
const sourceOf = (id: string) => WAYPOST_PACK.components.find((c) => c.componentId === id)?.source ?? '';
const nodesOf = (tree: unknown) => Object.values((tree as { nodes?: Record<string, Node> })?.nodes ?? {});
const layoutOf = (id: string) => WAYPOST_PACK.collectionLayouts?.find((l) => l.id === id);

/** What each listing kit's form should start with, from which collection, through which action. */
const JOURNEYS = [
  { kit: 'stonewater', collection: 'homes', layout: 'unit', action: 'listing.unit', fields: { home: 'about' } },
  { kit: 'harbour-hill', collection: 'properties', layout: 'property', action: 'listing.house', fields: { property: 'about', purpose: 'ask' } },
  { kit: 'open-trail', collection: 'tours', layout: 'tour', action: 'trip.route', fields: { tour: 'about' } },
  { kit: 'alder-house', collection: 'rooms', layout: 'stay', action: 'listing.room', fields: { room: 'about' } }
] as const;

describe('a Waypost listing’s enquiry', () => {
  it.each(JOURNEYS)('$kit: every action on an entry’s page carries the entry, and the form offers each entry', ({ kit, collection, layout, action, fields }) => {
    const starter = WAYPOST_PACK.siteKits?.find((k) => k.id === kit);
    const entries = starter?.collections?.find((c) => c.key === collection);
    expect(entries?.entryLayout).toBe(layout);
    // The entry's own action and the closing panel's both carry its title; the button's words go with it.
    const placed = nodesOf(layoutOf(layout)?.tree);
    expect(placed.find((n) => n.componentId === action)?.props).toMatchObject({ actionLink: { type: 'page', target: '@page:book' }, actionAbout: { $entry: 'title' } });
    const panels = placed.filter((n) => n.componentId === 'booking.panel');
    expect(panels.length).toBeGreaterThan(0);
    for (const panel of panels) expect(panel.props).toMatchObject({ primaryLink: { type: 'page', target: '@page:book' }, primaryAbout: { $entry: 'title' } });
    // The enquiry page's form: each field the action fills starts with it, and a choice of every entry is there by its title.
    const book = starter?.pages.find((p) => p.key === 'book');
    const form = nodesOf(book?.tree).find((n) => n.componentId === 'contact.form');
    const formFields = (form?.props?.fields ?? []) as Field[];
    const started = Object.fromEntries(formFields.filter((f) => f.prefillFrom && f.prefillFrom !== 'none').map((f) => [f.name, f.prefillFrom]));
    expect(started).toEqual(fields);
    for (const field of formFields.filter((f) => f.prefillFrom === 'about' && f.type === 'select')) {
      const labels = (field.options ?? []).map((o) => o.label.trim().toLowerCase());
      for (const entry of entries?.entries ?? []) expect(labels.filter((l) => l === entry.title.trim().toLowerCase())).toHaveLength(1);
    }
  });

  it('Harbour & Hill: each property’s button words are one of the purposes, so a sold home asks about similar ones', () => {
    const starter = WAYPOST_PACK.siteKits?.find((k) => k.id === 'harbour-hill');
    const purpose = nodesOf(starter?.pages.find((p) => p.key === 'book')?.tree)
      .flatMap((n) => (n.props?.fields ?? []) as Field[])
      .find((f) => f.name === 'purpose');
    const purposes = (purpose?.options ?? []).map((o) => o.label);
    const actions = (starter?.collections?.find((c) => c.key === 'properties')?.entries ?? []).map((e) => [e.title, (e.values as Record<string, unknown>)?.action]);
    expect(actions).toContainEqual(['Chapel Row', 'Ask about similar homes']);
    for (const [, words] of actions) expect(purposes).toContain(words);
  });

  it('only an entry’s actions carry it: every page a kit makes itself opens the form as it is', () => {
    for (const starter of WAYPOST_PACK.siteKits ?? [])
      for (const page of starter.pages)
        for (const node of nodesOf(page.tree)) {
          expect(node.props?.actionAbout ?? '').toBe('');
          expect(node.props?.primaryAbout ?? '').toBe('');
        }
  });
});

describe('a Waypost action’s link', () => {
  const previous = listThemes();
  const waypost = packOf(THEMES.find((t) => t.id === 'waypost')!, root).pack;
  beforeAll(() => registerPacks([waypost]));
  afterAll(() => registerPacks(previous));

  /** The primary button's address in each drawing of the component, with these props. */
  async function hrefs(componentId: string, fixture: string, linkProp: string, aboutProp: string, labelProp: string, changes: Array<Record<string, unknown>>) {
    const { state, cases } = componentProject(root, waypost, 'waypost', componentId, { only: [fixture] });
    const base = state.pages[cases[0].pageId];
    const id = base.rootIds[0];
    const drawn = changes.map((change, i) => {
      const page = structuredClone(base);
      page.id = `pg_enquiry${i}`;
      page.route = `/enquiry-${i}/`;
      const node = page.nodes[id] as unknown as { props: Record<string, unknown> };
      const home = { type: 'page', target: state.site.homePageId };
      // 'anchor': the home page at a place on it.
      const own = change[linkProp] === 'anchor' ? { [linkProp]: { ...home, anchor: 'form' } } : {};
      node.props = { ...node.props, [labelProp]: 'Enquire about this home', [linkProp]: home, [aboutProp]: '', ...change, ...own };
      state.pages[page.id] = page;
      state.site.pageOrder.push(page.id);
      return { name: `enquiry-${i}`, pageId: page.id };
    });
    const rendered = await renderCases({ state, cases: drawn });
    try {
      return drawn.map((_, i) => {
        const tag = [...rendered.html(i).matchAll(/<a\b[^>]*>/g)].map(([t]) => t).find((t) => /so-btn--primary/.test(t)) ?? '';
        return /\shref="([^"]*)"/.exec(tag)?.[1]?.replaceAll('&amp;', '&');
      });
    } finally {
      rendered.dispose();
    }
  }

  it.each([
    ['listing.unit', 'quay-two', 'actionLink', 'actionAbout', 'actionLabel'],
    ['listing.house', 'mill-house', 'actionLink', 'actionAbout', 'actionLabel'],
    ['listing.room', 'window-seat', 'actionLink', 'actionAbout', 'actionLabel'],
    ['trip.route', 'headland-walk', 'actionLink', 'actionAbout', 'actionLabel'],
    ['booking.panel', 'request', 'primaryLink', 'primaryAbout', 'primaryLabel']
  ])('%s carries what it asks about to a page of the site, and nothing elsewhere', async (componentId, fixture, link, about, label) => {
    const got = await hrefs(componentId, fixture, link, about, label, [
      { [about]: 'Quay Two' },
      {},
      { [about]: 'Quay Two', [link]: { type: 'url', target: 'https://booking.example/quay-two' } },
      { [about]: 'Harbour & Hill', [label]: 'Ask about similar homes', [link]: 'anchor' },
      { [about]: '   ' }
    ]);
    expect(got[0]).toBe('/?waypost-about=Quay+Two&waypost-ask=Enquire+about+this+home');
    expect(got[1]).toBe('/');
    expect(got[2]).toBe('https://booking.example/quay-two');
    // The link's place on the page stays last.
    expect(got[3]).toBe('/?waypost-about=Harbour+%26+Hill&waypost-ask=Ask+about+similar+homes#form');
    expect(got[4]).toBe('/');
  });
});

describe('a Waypost action’s carried address', () => {
  const SENDERS = ['listing.room', 'listing.house', 'listing.unit', 'trip.route', 'booking.panel'];
  /** Each sender's own `carrying`, from its source. */
  const helpers = SENDERS.map((id) => {
    const source = sourceOf(id);
    const start = source.indexOf('\tfunction carrying(link, about, words) {');
    const end = source.indexOf('\n\t}\n', start);
    return [id, start < 0 || end < 0 ? '' : source.slice(start, end + 4)] as const;
  });

  it.each(helpers)('%s keeps the link’s own query and anchor, and replaces answers it already carried', (_id, code) => {
    expect(code).not.toBe('');
    const carrying = new Function(`${code}\nreturn carrying;`)() as (link: unknown, about: unknown, words: unknown) => { href?: string } | null;
    const href = (link: string, about: unknown = 'Quay Two', words: unknown = 'Enquire') => carrying({ href: link }, about, words)?.href;
    expect(href('/enquire/')).toBe('/enquire/?waypost-about=Quay+Two&waypost-ask=Enquire');
    expect(href('/enquire/?')).toBe('/enquire/?waypost-about=Quay+Two&waypost-ask=Enquire');
    expect(href('/enquire/?ref=a%20b&')).toBe('/enquire/?ref=a%20b&waypost-about=Quay+Two&waypost-ask=Enquire');
    // A value ending in "?" stays its own, and a "?" in the anchor is the anchor's.
    expect(href('/find/?q=what?#top?x')).toBe('/find/?q=what?&waypost-about=Quay+Two&waypost-ask=Enquire#top?x');
    expect(href('/enquire/#form#section')).toBe('/enquire/?waypost-about=Quay+Two&waypost-ask=Enquire#form#section');
    expect(href('/enquire/?waypost-about=Quay+One&x=1&waypost-ask#form')).toBe('/enquire/?x=1&waypost-about=Quay+Two&waypost-ask=Enquire#form');
    expect(href('/enquire/', 'Harbour & Hill #2 + café', '')).toBe('/enquire/?waypost-about=Harbour+%26+Hill+%232+%2B+caf%C3%A9');
    // Nothing to carry, or nowhere of the site's to carry it.
    for (const link of ['https://booking.example/x', '//other.example/x', '#form', 'mailto:a@b.example']) expect(href(link)).toBe(link);
    expect(href('/enquire/', '  ')).toBe('/enquire/');
    expect(href('/enquire/', { title: 'Quay Two' })).toBe('/enquire/');
    expect(carrying({ href: '/files/plan.pdf', download: 'plan.pdf' }, 'Quay Two', 'Enquire')?.href).toBe('/files/plan.pdf');
    expect(carrying(null, 'Quay Two', 'Enquire')).toBeNull();
    const editing = { type: 'page', target: 'pg_book' };
    expect(carrying(editing, 'Quay Two', 'Enquire')).toBe(editing);
  });

  it('is the same code in every sender', () => {
    expect(new Set(helpers.map(([, code]) => code)).size).toBe(1);
  });
});

// The form's carrying code, from its source: what it needs of the component, then from `const CARRIED` to the end of `carry`.
const formSource = sourceOf('contact.form');
const slice = (from: string, to: string) => {
  const start = formSource.indexOf(from);
  const end = formSource.indexOf(to, start);
  return start < 0 || end < 0 ? '' : formSource.slice(start, end + to.length);
};
const carryingCode = [
  slice('\tfunction choicesOf(field) {', '\n\t}\n'),
  slice('\tconst controlOf = ', ';\n'),
  slice('\tconst CARRIED = {', '\n\t\treplaceState(left, page.state).catch(() => {});\n\t}\n')
].join('\n');

describe('the Waypost contact form’s carried answers', () => {
  it('are read once the page has arrived, and given only to the fields that start with them', () => {
    for (const part of carryingCode.split('\n\n')) expect(part.trim()).not.toBe('');
    expect(carryingCode).toContain('function carry(given, url)');
    expect(formSource).toContain('bind:this={formElement}');
    expect(formSource).toMatch(/afterNavigate\(\(navigation\) => \{\n\t\tcancelAnimationFrame\(carrying\);/);
    // After SvelteKit gives a draft back, which on Back is after the navigation hooks: a frame later, never a microtask.
    expect(formSource).toContain('carrying = requestAnimationFrame(() => carry(given, url));');
    expect(formSource).toContain('$effect(() => () => cancelAnimationFrame(carrying));');
  });
});

const ORIGIN = 'http://enquiry.local';
const PAGE = `<!doctype html><html lang="en"><body><form>
<select data-field="0" name="purpose"><option value="">Choose one</option><option value="Request a viewing">Request a viewing</option><option value="Ask about similar homes">Ask about similar homes</option></select>
<select data-field="1" name="home"><option value="">No home in mind yet</option><option value="Quay One">Quay East</option><option value="Quay One 2">Quay One</option><option>Quay Two</option></select>
<input data-field="2" name="property">
<fieldset><input type="radio" data-field="3" name="tour" value="Ridge Day"><input type="radio" name="tour" value="Marsh Birds"></fieldset>
<select data-field="4" name="twice"><option value="">Choose</option><option>Quay Two</option><option>quay two</option></select>
<input data-field="5" name="message">
</form></body></html>`;
const FIELDS = [
  { name: 'purpose', type: 'select', prefillFrom: 'ask', options: [{ id: 'o1', label: 'Request a viewing' }, { id: 'o2', label: 'Ask about similar homes' }] },
  // Quay One was renamed Quay East, keeping the value it was first given; a new Quay One came after it.
  { name: 'home', type: 'select', prefillFrom: 'about', options: [{ id: 'h1', label: 'Quay East', value: 'Quay One' }, { id: 'h3', label: 'Quay One', value: 'Quay One 2' }, { id: 'h2', label: 'Quay Two' }] },
  { name: 'property', type: 'text', prefillFrom: 'about' },
  { name: 'tour', type: 'choice', prefillFrom: 'about', options: [{ id: 't1', label: 'Ridge Day' }, { id: 't2', label: 'Marsh Birds' }] },
  { name: 'twice', type: 'select', prefillFrom: 'about', options: [{ id: 'w1', label: 'Quay Two' }, { id: 'w2', label: 'quay two' }] },
  { name: 'message', type: 'textarea' }
];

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
  page = await browser.newPage();
  await page.route('**/*', (route) => (new URL(route.request().url()).origin === ORIGIN ? route.fulfill({ contentType: 'text/html; charset=utf-8', body: PAGE }) : route.abort()));
});
afterAll(async () => {
  await browser?.close();
});

type Arrival = { address: string; type?: string; editing?: boolean; before?: Record<string, string>; navigating?: string | null };
/** The form's answers and the addresses it asked for, after arriving at `address` with the form's own code. */
async function arrive({ address, type = 'link', editing = false, before = {}, navigating = null }: Arrival) {
  await page!.goto(ORIGIN + address);
  return page!.evaluate(
    async ({ code, fields, type, editing, before, navigating }) => {
      const form = document.querySelector('form')!;
      for (const [name, value] of Object.entries(before)) {
        const control = form.elements.namedItem(name);
        if (control instanceof RadioNodeList) control.value = value;
        else (control as HTMLInputElement).value = value;
      }
      const hooks: Array<(n: unknown) => void> = [];
      const replaced: string[] = [];
      let read = 0;
      const make = new Function(
        'fields', 'so_editing', 'status', 'readers', 'navigating', 'page', 'replaceState', 'afterNavigate', '$state', '$effect',
        `${code}\nreturn (form) => (formElement = form);`
      );
      const attach = make(
        fields, editing, 'idle', new Set([() => read++]), { type: navigating }, { state: {} },
        (url: URL) => (replaced.push(url.pathname + url.search + url.hash), Promise.resolve()),
        (fn: (n: unknown) => void) => hooks.push(fn),
        (v: unknown) => v,
        () => {}
      );
      attach(form);
      hooks.forEach((fn) => fn({ type, to: { url: new URL(location.href) } }));
      await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
      const value = (name: string) => {
        const control = form.elements.namedItem(name);
        return control instanceof RadioNodeList ? control.value : (control as HTMLInputElement).value;
      };
      return { answers: Object.fromEntries(['purpose', 'home', 'property', 'tour', 'twice', 'message'].map((n) => [n, value(n)])), replaced, read };
    },
    { code: carryingCode, fields: FIELDS, type, editing, before, navigating }
  );
}

describe('the Waypost contact form, arriving from a listing', () => {
  it('chooses the listing and the action the visitor chose, and leaves the rest', async (ctx) => {
    if (!page) return ctx.skip();
    const got = await arrive({ address: '/contact/?waypost-about=quay+two&waypost-ask=Ask+about+similar+homes#form' });
    expect(got.answers).toEqual({ purpose: 'Ask about similar homes', home: 'Quay Two', property: 'quay two', tour: '', twice: '', message: '' });
    // The carried words leave the address once used, keeping anything else in it.
    expect(got.replaced).toEqual(['/contact/#form']);
    expect(got.read).toBe(1);
  });

  it('picks a listing by the label the visitor reads, before a value a renamed choice kept', async (ctx) => {
    if (!page) return ctx.skip();
    const got = await arrive({ address: '/contact/?waypost-about=Quay+One' });
    expect(got.answers.home).toBe('Quay One 2');
  });

  it('ticks a single choice of that label', async (ctx) => {
    if (!page) return ctx.skip();
    const got = await arrive({ address: '/contact/?utm_source=x&waypost-about=Marsh%20Birds' });
    expect(got.answers.tour).toBe('Marsh Birds');
    expect(got.replaced).toEqual(['/contact/?utm_source=x']);
  });

  it('keeps every answer already there, as a draft given back has it', async (ctx) => {
    if (!page) return ctx.skip();
    const home = await arrive({ address: '/contact/?waypost-about=Quay+Two&waypost-ask=Request+a+viewing', before: { home: 'Quay One 2', purpose: 'Ask about similar homes', property: 'Mill House' } });
    expect(home.answers).toMatchObject({ purpose: 'Ask about similar homes', home: 'Quay One 2', property: 'Mill House' });
    expect(home.replaced).toEqual(['/contact/']);
    const tour = await arrive({ address: '/contact/?waypost-about=Ridge+Day', before: { tour: 'Marsh Birds' } });
    expect(tour.answers.tour).toBe('Marsh Birds');
  });

  it('chooses nothing for words no choice has', async (ctx) => {
    if (!page) return ctx.skip();
    const got = await arrive({ address: '/contact/?waypost-about=Roof+Four&waypost-ask=Book+now' });
    expect(got.answers).toMatchObject({ purpose: '', home: '', tour: '', twice: '', property: 'Roof Four' });
    expect(got.replaced).toEqual(['/contact/']);
  });

  it('carries nothing on Back or Forward, where the visitor’s own answers (a cleared one too) come back', async (ctx) => {
    if (!page) return ctx.skip();
    const got = await arrive({ address: '/contact/?waypost-about=Quay+Two&waypost-ask=Request+a+viewing', type: 'popstate' });
    expect(got.answers).toEqual({ purpose: '', home: '', property: '', tour: '', twice: '', message: '' });
    expect(got.replaced).toEqual([]);
  });

  it('does nothing without carried words, in the editor, or on the way to another page', async (ctx) => {
    if (!page) return ctx.skip();
    const plain = await arrive({ address: '/contact/' });
    expect(plain.answers).toEqual({ purpose: '', home: '', property: '', tour: '', twice: '', message: '' });
    expect(plain.replaced).toEqual([]);
    const editing = await arrive({ address: '/contact/?waypost-about=Quay+Two', editing: true });
    expect(editing.answers.home).toBe('');
    expect(editing.replaced).toEqual([]);
    // Filled, but the address is SvelteKit's to change while it moves on.
    const leaving = await arrive({ address: '/contact/?waypost-about=Quay+Two', navigating: 'link' });
    expect(leaving.answers.home).toBe('Quay Two');
    expect(leaving.replaced).toEqual([]);
  });
});
