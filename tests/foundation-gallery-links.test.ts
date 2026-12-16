/**
 * The names of Foundation Gallery's picture links, as Chromium's accessibility tree computes them
 * (siteorigin/studio-themes#278). Chromium takes no name for a link from inside a `<figure>`, so a picture that links to
 * a page or opens full size said nothing of itself. The gallery is rendered on the server with the site's own runtime,
 * from a generated Foundation site.
 */
import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest';
import { mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, posix } from 'node:path';
import { compile } from 'svelte/compiler';
import { build, type Rolldown } from 'vite';
import type { Browser } from 'playwright';
import type { ProjectState } from '@shared/types';
import { listThemes, registerPacks } from '@catalogue/index';
import { createStarterState } from '@catalogue/starters';
import { showsItemsWithSoImage } from '@generator/checks';
import { generateProject, pageFile } from '@generator/index';
import { publishedState } from '@engine/published-state';
import { installComponent, makeInstance } from '@engine/install';
import { THEMES } from '@themes/index';
import { loadedRelease } from './helpers/release';

vi.mock('sharp', () => import('./helpers/sharp-stand-in'));

const previous = listThemes();
let root = '';
let browser: Browser | undefined;

beforeAll(async () => {
  root = mkdtempSync(join(tmpdir(), 'so-gallery-links-'));
  registerPacks([await loadedRelease(THEMES.find((t) => t.id === 'foundation')!, root)]);
  const { chromium } = await import('playwright');
  try {
    browser = await chromium.launch();
  } catch (err) {
    // A machine without `npx playwright install chromium` skips these, as tests/audit.test.ts does.
    if (!String(err).includes("Executable doesn't exist")) throw err;
  }
});
afterAll(async () => {
  registerPacks(previous);
  rmSync(root, { recursive: true, force: true });
  await browser?.close();
});

/** The body of the page written to `file` as the server renders the exported site. */
async function render(state: ProjectState, file: string): Promise<string> {
  const files = generateProject(publishedState(state));
  const src = new Map<string, string>([...files].map(([p, text]) => [`\0site/${p}`, text]));
  const out = (await build({
    configFile: false,
    logLevel: 'silent',
    ssr: { noExternal: true },
    plugins: [
      {
        name: 'exported-site',
        enforce: 'pre',
        resolveId(id, importer) {
          if (id === '\0entry' || id.startsWith('$app/')) return id.startsWith('\0') ? id : `\0${id}`;
          if (importer?.startsWith('\0site/') && id.startsWith('.')) {
            const path = `\0${posix.join(posix.dirname(importer.slice(1)), id)}`;
            for (const found of [path, `${path}.ts`, `${path}.js`]) if (src.has(found)) return found;
          }
          return src.has(id) ? id : null;
        },
        load(id) {
          if (id === '\0entry') return `import { render } from 'svelte/server'; import Page from '\0site/${file}'; export const page = () => render(Page);`;
          if (id === '\0$app/paths') return 'export const base = ""; export const resolve = (p) => p; export const asset = (p) => "/" + p;';
          if (id === '\0$app/navigation') return 'export const beforeNavigate = () => {}; export const afterNavigate = () => {};';
          const text = src.get(id);
          if (text === undefined) return null;
          if (id.endsWith('.svelte')) return { code: compile(text, { filename: id.slice(1), generate: 'server', css: 'injected' }).js.code, moduleType: 'js' };
          return { code: text, moduleType: id.endsWith('.ts') ? 'ts' : 'js' };
        }
      }
    ],
    build: { write: false, ssr: true, minify: false, rolldownOptions: { input: '\0entry', output: { format: 'esm', codeSplitting: false } } }
  })) as Rolldown.RolldownOutput | Rolldown.RolldownOutput[];
  const chunk = (Array.isArray(out) ? out[0] : out).output.find((o) => o.type === 'chunk');
  if (!chunk || chunk.type !== 'chunk') throw new Error('The page did not bundle');
  const { page } = (await import(/* @vite-ignore */ `data:text/javascript;base64,${Buffer.from(chunk.code).toString('base64')}`)) as { page: () => { body: string } };
  return page().body;
}

type Picture = { alt: string; caption: string; decorative?: boolean; action: 'link' | 'image' | 'none'; missing?: boolean };

/** A Foundation gallery with these pictures, each linking to an address of its own: its grid's markup. It stands on Business's About page in place of the team's portraits, since no kit page has a gallery. */
async function grid(pictures: Picture[]): Promise<string> {
  const state = createStarterState('business', 'Studio', true, 'foundation');
  const page = Object.values(state.pages).find((p) => p.route === '/about/')!;
  const gallery = Object.values(page.nodes).find((n) => n.kind === 'instance' && n.definitionId.endsWith('team.grid'));
  if (gallery?.kind !== 'instance') throw new Error('About has no team to stand the gallery in for');
  const sample = (gallery.props.people as { portrait: object }[])[0].portrait;
  Object.assign(gallery, { definitionId: installComponent(state, 'media.gallery'), props: { eyebrow: '', heading: 'Rooms', lead: '' }, variants: {}, partOverrides: {} });
  gallery.props.images = pictures.map(({ alt, caption, decorative, action, missing }, i) => ({
    id: `picture-${i}`,
    image: { ...sample, alt, decorative: decorative ?? false },
    caption,
    action,
    // A page that no longer exists leaves the link with nowhere to go.
    link: missing ? { type: 'page', target: 'gone' } : { type: 'url', target: `https://example.com/${i}` }
  }));
  const html = await render(state, pageFile(page));
  const found = /<ul class="gallery__grid[\s\S]*?<\/ul>/.exec(html);
  if (!found) throw new Error('The page drew no gallery');
  return found[0];
}

/** Each link's name in Chromium's accessibility tree, in page order. */
async function linkNames(html: string): Promise<string[]> {
  const page = await browser!.newPage();
  try {
    await page.setContent(html);
    const session = await page.context().newCDPSession(page);
    const { nodes } = await session.send('Accessibility.getFullAXTree');
    return nodes.filter((n) => !n.ignored && n.role?.value === 'link').map((n) => String(n.name?.value ?? '').replace(/\s+/g, ' ').trim());
  } finally {
    await page.close();
  }
}

/** Each link's markup, and each caption's, in page order. */
const links = (html: string) => html.match(/<a\b[\s\S]*?<\/a>/g) ?? [];
const captions = (html: string) => [...html.matchAll(/<figcaption\b([^>]*)>([\s\S]*?)<\/figcaption>/g)].map(([, attrs, text]) => ({ hidden: attrs.includes('aria-hidden="true"'), text }));

const LINKED: Picture[] = [
  { alt: 'The light-filled studio', caption: '', action: 'link' },
  { alt: 'A long oak table', caption: 'The kitchen', action: 'link' },
  { alt: 'The  boot room', caption: ' The boot room ', action: 'link' },
  { alt: 'A wall in June', decorative: true, caption: 'The walled garden', action: 'link' }
];
const UNNAMED: Picture[] = [
  { alt: 'A wall in June', decorative: true, caption: '', action: 'link' },
  { alt: '  ', caption: '', action: 'link' }
];
const OPENED: Picture[] = [
  { alt: 'The light-filled studio', caption: '', action: 'image' },
  { alt: 'A long oak table', caption: 'The kitchen', action: 'image' },
  { alt: 'The boot room', caption: 'The boot room', action: 'image' }
];
const INERT: Picture[] = [
  { alt: 'The boot room', caption: 'The boot room', action: 'none' },
  { alt: 'Stairs', caption: 'Stairs', action: 'link', missing: true }
];

// The markup is checked everywhere; the names Chromium computes from it, wherever Chromium is installed.
describe('Foundation Gallery picture links', () => {
  it('names a link to a page by its picture and caption, each said once', async (ctx) => {
    const html = await grid(LINKED);
    expect(html.match(/<figure role="presentation"/g)).toHaveLength(4);
    expect(captions(html).map((c) => c.hidden)).toEqual([false, true, false]);
    if (!browser) return ctx.skip();
    expect(await linkNames(html)).toEqual(['The light-filled studio', 'A long oak table The kitchen', 'The boot room', 'The walled garden']);
  });

  it('names a link by its address when neither the picture nor a caption says anything', async (ctx) => {
    const html = await grid(UNNAMED);
    expect(links(html).map((a) => /<span class="so-visually-hidden[^"]*">([^<]*)<\/span>/.exec(a)?.[1])).toEqual(['https://example.com/0', 'https://example.com/1']);
    if (!browser) return ctx.skip();
    expect(await linkNames(html)).toEqual(['https://example.com/0', 'https://example.com/1']);
  });

  it('tells pictures that open full size apart, and keeps each caption where the viewer reads it', async (ctx) => {
    const html = await grid(OPENED);
    expect(links(html).map((a) => captions(a).map((c) => c.text))).toEqual([[], ['The kitchen'], ['The boot room']]);
    if (!browser) return ctx.skip();
    const names = await linkNames(html);
    const action = names[0].replace('The light-filled studio ', '');
    expect(action).not.toBe(names[0]);
    expect(names).toEqual([`The light-filled studio ${action}`, `A long oak table The kitchen ${action}`, `The boot room ${action}`]);
  });

  it('leaves a picture that no link wraps a figure with its caption', async () => {
    const html = await grid(INERT);
    expect(links(html)).toEqual([]);
    expect(html.match(/<figure\b/g)).toHaveLength(2);
    expect(html).not.toMatch(/role=|aria-hidden="true"[^>]*>The boot room/);
    expect(captions(html).map((c) => c.hidden)).toEqual([false, false]);
  });

  it.each(['themes/foundation', 'scaffold'])('leaves %s’s pictures ones Studio can drop another onto', (from) => {
    const source = readFileSync(`${from}/components/media.gallery/MediaGallery.svelte`, 'utf8');
    expect(showsItemsWithSoImage(source, 'images', 'image')).toBe(true);
  });
});
