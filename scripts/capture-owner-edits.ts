/**
 * What a site owner can still do with another theme's component once it is on their site (#281). The portability and
 * style-control tests check what a component declares; this checks what a person gets after placing it and editing it.
 *
 * Each case starts a blank site on the **host** theme, places the **source** theme's component through Studio's own
 * `node.insert` (installing it from the source, as Insert does), applies the owner's edits through `applyOperations`,
 * saves the project to its documents and reads them back (`stateToDocs`, `readState`), and renders the pages read back
 * with the capture harness (capture-project.ts `renderCases`): the host's tokens, base styles and fonts, and the
 * component's own styles, never the source theme's stylesheet. The pages are then opened in Chromium at each width the
 * case's expectations name, and each expectation reads what the case measured there.
 *
 * Every problem is reported with the source theme and component, the host, the case, the width and the edit it is
 * about, so a broken hook or an override that no longer reaches the page says where it went missing.
 */
import { readFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, posix } from 'node:path';
import type { Browser, Page } from 'playwright';
import type { PackMediaSource, ThemePack } from '@catalogue/pack';
import { createStarterState } from '@catalogue/starters';
import { definitionPack } from '@engine/install';
import { resolveRefs } from '@engine/theme-content';
import { STYLES_DIR, generateProject } from '@generator/index';
import { applyOperations } from '@pipeline/apply';
import { provisionalSamples } from '@pipeline/site-kits';
import { validateState } from '@pipeline/validate';
import { readState, stateToDocs } from '@builder/main/project/documents';
import type { EditOperation } from '@shared/ops';
import type { InstanceNode, ProjectState } from '@shared/types';
import { loadFixtures } from '../shared/fixtures';
import { sampleFiles } from '../shared/media';
import { renderCases, type Case, type Fixture } from './capture-project';

const ORIGIN = 'http://owner-edits.local';
/** Narrower screens are opened with touch emulated, as scripts/capture.ts photographs a phone. */
export const TOUCH_UNDER = 600;

/** The component as placed on a case's page, before the case's edits: what an edit needs to name. */
export interface Placed {
  owner: { kind: 'page'; id: string };
  nodeId: string;
  /** The stored IDs of a list property's items, in order. */
  itemIds(prop: string): string[];
}

/** One owner edit: its name in a failure, and the operations the editor sends for it. */
export interface Edit {
  edit: string;
  ops(at: Placed): EditOperation[];
}

/** What a case expects of its page at some widths, about one of its edits. Each string it returns is a problem. */
export interface Expectation<M> {
  edit: string;
  widths: readonly number[];
  problems(measured: M, width: number): Array<string | false | null | undefined>;
}

export interface OwnerEditCase<M> {
  /** A plain name, unique within the subject: it becomes the page's address. */
  name: string;
  /** The edits applied after placing, in order. */
  edits: Edit[];
  expect: Expectation<M>[];
}

export interface OwnerEditSubject<M> {
  /** The theme whose component is placed, and its sample pictures' sources (AuthoredPack.media). */
  source: { pack: ThemePack; media?: readonly PackMediaSource[] };
  componentId: string;
  /** How the placement starts: one of the component's review fixtures (its props and variants), and props over them. */
  start: { fixture?: string; props?: Record<string, unknown>; variants?: Record<string, string> };
  /** Reads the page as opened at one width, once for every expectation at that width. */
  measure(page: Page): Promise<M>;
  cases: OwnerEditCase<M>[];
}

/** The site the component is placed on: its pack, registered with the catalogue, and its font files. */
export interface Host {
  pack: ThemePack;
  files: ReadonlyMap<string, string>;
}

/** The label every problem of a case starts with. */
export function where(subject: Pick<OwnerEditSubject<unknown>, 'source' | 'componentId'>, host: string, name: string, width?: number, edit?: string): string {
  return `${subject.source.pack.id}/${subject.componentId} on ${host}, case ${name}${width === undefined ? '' : `, ${width}px`}${edit === undefined ? '' : `, after "${edit}"`}`;
}

/**
 * A blank site on `host` holding one page per case: the source's component placed on it and the case's edits applied,
 * each through Studio's edit pipeline, then saved to documents and read back. Throws, naming the case and edit, when
 * an edit is refused or the project read back has errors.
 */
export async function ownerEditProject<M>(root: string, subject: OwnerEditSubject<M>, host: string): Promise<{ state: ProjectState; cases: Case[] }> {
  const { pack: source } = subject.source;
  let state = createStarterState('blank', 'Owner Edits', false, host);
  // The source's sample pictures, recorded as a site kit records them, so a fixture's `@media:<id>` names a picture.
  provisionalSamples(state, source, (source.media ?? []).map((m) => m.id));
  const fixture: Fixture = subject.start.fixture ? loadFixtures<Fixture>(root, source.id, subject.componentId)[subject.start.fixture] : {};
  if (!fixture) throw new Error(`${source.id} ${subject.componentId} has no fixture "${subject.start.fixture}".`);
  const props = resolveRefs(state, source, { ...fixture.props, ...subject.start.props }, {}) as Record<string, unknown>;
  const variants = { ...fixture.variants, ...subject.start.variants };
  const cases: Case[] = [];
  const apply = (ops: EditOperation[], label: string) => {
    try {
      state = applyOperations(state, ops).state;
    } catch (error) {
      throw new Error(`${label}: ${error instanceof Error ? error.message : String(error)}`);
    }
  };
  for (const [i, c] of subject.cases.entries()) {
    if (!/^[a-z0-9][a-z0-9-]*$/.test(c.name) || subject.cases.findIndex((o) => o.name === c.name) !== i) throw new Error(`${where(subject, host, c.name)}: not a plain, unique case name.`);
    const pageId = i === 0 ? state.site.homePageId! : `pg_owneredit${i}`;
    if (i > 0) apply([{ type: 'page.create', pageId, title: c.name, route: `/${c.name}/` }], where(subject, host, c.name, undefined, 'a page for the case'));
    const owner = { kind: 'page', id: pageId } as const;
    const nodeId = `n_owneredit${i}`;
    apply(
      [{ type: 'node.insert', newNodeId: nodeId, owner, parentId: null, index: 0, componentId: subject.componentId, packId: source.id, props: structuredClone(props), variants }],
      where(subject, host, c.name, undefined, 'placing it')
    );
    const placed: Placed = {
      owner,
      nodeId,
      itemIds: (prop) => {
        const node = state.pages[pageId].nodes[nodeId] as InstanceNode;
        const items = node.props[prop];
        return Array.isArray(items) ? items.map((item) => String((item as { id: unknown }).id)) : [];
      }
    };
    for (const e of c.edits) apply(e.ops(placed), where(subject, host, c.name, undefined, e.edit));
    cases.push({ name: c.name, pageId });
  }
  // Saved and opened again, as the app writes the project's documents and reads them when the project next opens.
  // Reading only the given documents touches no folder.
  const reloaded = await readState(join(tmpdir(), 'so-owner-edits-unread'), { only: stateToDocs(state) });
  const errors = validateState(reloaded, { sectionLinks: false }).filter((d) => d.severity === 'error');
  if (errors.length) throw new Error(`${where(subject, host, subject.cases.map((c) => c.name).join(', '))}: the project read back has errors: ${errors.map((d) => d.message).join(' ')}`);
  for (const c of cases) {
    const node = Object.values(reloaded.pages[c.pageId]?.nodes ?? {}).find((n) => n.kind === 'instance') as InstanceNode | undefined;
    const def = node && reloaded.components[node.definitionId];
    if (!def || def.componentId !== subject.componentId || definitionPack(reloaded, def) !== source.id)
      throw new Error(`${where(subject, host, c.name)}: the page read back does not hold ${source.id}'s ${subject.componentId}.`);
  }
  if (reloaded.site.themeId !== host) throw new Error(`${where(subject, host, cases[0]?.name ?? '')}: the site read back is on ${reloaded.site.themeId}.`);
  return { state: reloaded, cases };
}

/** The stylesheets a blank site on `themeId` is generated with: its tokens and its base styles. */
function siteSheets(themeId: string): { tokens: string; theme: string } {
  const files = generateProject(createStarterState('blank', 'Owner Edits', false, themeId));
  return { tokens: files.get(`${STYLES_DIR}/tokens.css`) ?? '', theme: files.get(`${STYLES_DIR}/theme.css`) ?? '' };
}

/**
 * Places, edits, reloads and renders each case on `host`, opens each page at every width its expectations name, and
 * returns every problem, each starting with where it was found. An empty list means every expectation held.
 */
export async function checkOwnerEdits<M>(root: string, browser: Browser, subject: OwnerEditSubject<M>, host: Host): Promise<string[]> {
  const hostId = host.pack.id;
  const project = await ownerEditProject(root, subject, hostId);
  const problems: string[] = [];
  // The pages draw with the host's tokens and base styles, and never the source theme's own stylesheet.
  const own = siteSheets(hostId);
  if (!own.tokens || !own.theme) throw new Error(`${hostId}: a blank site is generated without its tokens or base styles.`);
  const foreign = subject.source.pack.id === hostId ? undefined : siteSheets(subject.source.pack.id);
  const rendered = await renderCases(project);
  try {
    for (const [i, c] of project.cases.entries()) {
      const html = rendered.html(i);
      if (!html.includes(own.tokens) || !html.includes(own.theme)) problems.push(`${where(subject, hostId, c.name)}: the page is not drawn with ${hostId}'s tokens and base styles.`);
      if (foreign && foreign.theme !== own.theme && html.includes(foreign.theme)) problems.push(`${where(subject, hostId, c.name)}: the page loads ${subject.source.pack.id}'s stylesheet.`);
    }
    const fonts = new Map([...host.files].filter(([rel]) => rel.startsWith('fonts/')).map(([rel, abs]) => [rel.slice('fonts/'.length), abs]));
    const images = sampleFiles(subject.source.pack.id, subject.source.media);
    let current = '';
    let missing: string[] = [];
    const serve = async (page: Page) =>
      page.route('**/*', async (route) => {
        const url = new URL(route.request().url());
        // Links the owner set (a plan's PDF elsewhere) are read, never followed.
        if (url.origin !== ORIGIN) return route.abort();
        if (url.pathname === '/page.html') return route.fulfill({ contentType: 'text/html; charset=utf-8', body: current });
        const font = url.pathname.startsWith('/fonts/') ? fonts.get(url.pathname.slice('/fonts/'.length)) : undefined;
        if (font) return route.fulfill({ contentType: 'font/woff2', body: readFileSync(font) });
        const image = images.get(posix.basename(url.pathname));
        if (image) return route.fulfill({ path: image });
        missing.push(url.pathname);
        return route.abort();
      });
    const options = { deviceScaleFactor: 1, locale: 'en-US', colorScheme: 'light', reducedMotion: 'reduce' } as const;
    const context = await browser.newContext(options);
    const touchContext = await browser.newContext({ ...options, hasTouch: true });
    try {
      const mouse = await context.newPage();
      const touch = await touchContext.newPage();
      await serve(mouse);
      await serve(touch);
      for (const [i, c] of subject.cases.entries()) {
        current = rendered.html(i);
        const widths = [...new Set(c.expect.flatMap((e) => e.widths))].sort((a, b) => a - b);
        for (const width of widths) {
          const page = width < TOUCH_UNDER ? touch : mouse;
          missing = [];
          await page.setViewportSize({ width, height: 900 });
          await page.goto(`${ORIGIN}/page.html`, { waitUntil: 'load' });
          await page.evaluate('document.fonts.ready.then(() => undefined)');
          // Pictures below the fold load too, decoded before anything is measured; one that fails stays broken.
          await page.evaluate(`Promise.all([...document.images].map((img) => { img.loading = 'eager'; return img.decode().catch(() => null); }))`);
          const measured = await subject.measure(page);
          if (missing.length) problems.push(`${where(subject, hostId, c.name, width)}: the page asked for files the site does not have: ${[...new Set(missing)].join(', ')}.`);
          for (const e of c.expect) {
            if (!e.widths.includes(width)) continue;
            for (const problem of e.problems(measured, width)) if (problem) problems.push(`${where(subject, hostId, c.name, width, e.edit)}: ${problem}`);
          }
        }
      }
    } finally {
      await context.close();
      await touchContext.close();
    }
  } finally {
    rendered.dispose();
  }
  return problems;
}
