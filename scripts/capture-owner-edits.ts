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
import type { Browser, BrowserContext, Page } from 'playwright';
import type { PackMediaSource, ThemePack } from '@catalogue/pack';
import { createStarterState } from '@catalogue/starters';
import { definitionPack } from '@engine/install';
import { resolveRefs } from '@engine/theme-content';
import { STYLES_DIR, generateProject } from '@generator/index';
import { applyOperations } from '@pipeline/apply';
import { provisionalSamples } from '@pipeline/site-kits';
import { blocksSaving, introducedDiagnostics, validateState } from '@pipeline/validate';
import { readState, stateToDocs } from '@builder/main/project/documents';
import type { EditOperation } from '@shared/ops';
import type { InstanceNode, ProjectState } from '@shared/types';
import { loadFixtures } from '../shared/fixtures';
import { sampleFiles } from '../shared/media';
import { renderCases, type Case, type Fixture } from './capture-project';

const ORIGIN = 'http://owner-edits.local';
/** Narrower screens are opened with touch emulated, as scripts/capture.ts photographs a phone. */
export const TOUCH_UNDER = 600;

const message = (error: unknown) => (error instanceof Error ? error.message : String(error));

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
 * an edit is refused or brings in an error, or the project read back has errors.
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
  const saving = (s: ProjectState) => validateState(s, { sectionLinks: false }).filter(blocksSaving);
  // Each edit as the editor sends it: refused whole, or applied; and one that brings in a problem the app refuses a
  // change for is refused here too, even if a later edit would clear it.
  const apply = (ops: () => EditOperation[], label: string) => {
    const before = state;
    try {
      state = applyOperations(state, ops()).state;
    } catch (error) {
      throw new Error(`${label}: ${message(error)}`);
    }
    const added = introducedDiagnostics(saving(before), saving(state));
    if (added.length) throw new Error(`${label}: the edit brings in errors: ${added.map((d) => d.message).join(' ')}`);
  };
  for (const [i, c] of subject.cases.entries()) {
    if (!/^[a-z0-9][a-z0-9-]*$/.test(c.name) || subject.cases.findIndex((o) => o.name === c.name) !== i) throw new Error(`${where(subject, host, c.name)}: not a plain, unique case name.`);
    const pageId = i === 0 ? state.site.homePageId! : `pg_owneredit${i}`;
    if (i > 0) apply(() => [{ type: 'page.create', pageId, title: c.name, route: `/${c.name}/` }], where(subject, host, c.name, undefined, 'a page for the case'));
    const owner = { kind: 'page', id: pageId } as const;
    const nodeId = `n_owneredit${i}`;
    apply(
      () => [{ type: 'node.insert', newNodeId: nodeId, owner, parentId: null, index: 0, componentId: subject.componentId, packId: source.id, props: structuredClone(props), variants }],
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
    for (const e of c.edits) apply(() => e.ops(placed), where(subject, host, c.name, undefined, e.edit));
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

/** A stylesheet as the pieces between its font faces, which follow the site's content: each exactly as generated. */
const pieces = (css: string) =>
  css
    .split(/@font-face\s*\{[^}]*\}/)
    .map((piece) => piece.trim())
    .filter(Boolean);
/** Whether `html` holds every piece of a stylesheet, in order. */
const holds = (html: string, sheet: string[]) => {
  let at = 0;
  for (const piece of sheet) {
    const found = html.indexOf(piece, at);
    if (found < 0) return false;
    at = found + piece.length;
  }
  return true;
};

/** What a blank site on `themeId` is drawn with: its tokens.css and its base styles, theme.css. */
function siteSheets(themeId: string): { tokens: string[]; theme: string[] } {
  const files = generateProject(createStarterState('blank', 'Owner Edits', false, themeId));
  return { tokens: pieces(files.get(`${STYLES_DIR}/tokens.css`) ?? ''), theme: pieces(files.get(`${STYLES_DIR}/theme.css`) ?? '') };
}

/**
 * Places, edits, reloads and renders each case on `host`, opens each page at every width its expectations name, and
 * returns every problem, each starting with where it was found. An empty list means every expectation held.
 */
export async function checkOwnerEdits<M>(root: string, browser: Browser, subject: OwnerEditSubject<M>, host: Host): Promise<string[]> {
  const hostId = host.pack.id;
  const sourceId = subject.source.pack.id;
  const project = await ownerEditProject(root, subject, hostId);
  const problems: string[] = [];
  // The pages draw with the host's tokens and base styles, and never the source theme's own stylesheet.
  const own = siteSheets(hostId);
  if (!own.tokens.length || !own.theme.length) throw new Error(`${hostId}: a blank site is generated without its tokens or base styles.`);
  const foreign = sourceId === hostId ? undefined : siteSheets(sourceId).theme.join('\n');
  // Only a source stylesheet the host's own does not already contain can tell the two apart.
  const telling = foreign && !own.theme.join('\n').includes(foreign) ? foreign : undefined;
  const rendered = await renderCases(project).catch((error: unknown) => {
    throw new Error(`${where(subject, hostId, subject.cases.map((c) => c.name).join(', '))}: the pages read back do not render: ${message(error)}`);
  });
  const fonts = new Map([...host.files].filter(([rel]) => rel.startsWith('fonts/')).map(([rel, abs]) => [rel.slice('fonts/'.length), abs]));
  const images = sampleFiles(sourceId, subject.source.media);
  const options = { deviceScaleFactor: 1, locale: 'en-US', colorScheme: 'light', reducedMotion: 'reduce' } as const;
  const contexts: Partial<Record<'mouse' | 'touch', BrowserContext>> = {};
  try {
    contexts.mouse = await browser.newContext(options);
    contexts.touch = await browser.newContext({ ...options, hasTouch: true });
    for (const [i, c] of project.cases.entries()) {
      const html = ((): string | undefined => {
        try {
          return rendered.html(i);
        } catch (error) {
          problems.push(`${where(subject, hostId, c.name)}: the page read back does not render: ${message(error)}`);
          return undefined;
        }
      })();
      if (html === undefined) continue;
      for (const [sheet, name] of [[own.tokens, 'tokens'], [own.theme, 'base styles']] as const)
        if (!holds(html, sheet)) problems.push(`${where(subject, hostId, c.name)}: the page is not drawn with ${hostId}'s ${name}.`);
      if (telling && html.includes(telling)) problems.push(`${where(subject, hostId, c.name)}: the page loads ${sourceId}'s stylesheet.`);
      const expect = subject.cases[i].expect;
      const widths = [...new Set(expect.flatMap((e) => e.widths))].sort((a, b) => a - b);
      for (const width of widths) {
        const missing = new Set<string>();
        const elsewhere = new Set<string>();
        let measured: { value: M } | undefined;
        let page: Page | undefined;
        try {
          // A page of its own for each width, so every request it makes is its own.
          page = await contexts[width < TOUCH_UNDER ? 'touch' : 'mouse']!.newPage();
          await page.route('**/*', async (route) => {
            const url = new URL(route.request().url());
            // Nothing outside the site is fetched; anything the page asks of another site is reported.
            if (url.origin !== ORIGIN) {
              elsewhere.add(`${url.origin}${url.pathname}`);
              return route.abort();
            }
            if (url.pathname === '/page.html') return route.fulfill({ contentType: 'text/html; charset=utf-8', body: html });
            const font = url.pathname.startsWith('/fonts/') ? fonts.get(url.pathname.slice('/fonts/'.length)) : undefined;
            if (font) return route.fulfill({ contentType: 'font/woff2', body: readFileSync(font) });
            const image = images.get(posix.basename(url.pathname));
            if (image) return route.fulfill({ path: image });
            missing.add(url.pathname);
            return route.abort();
          });
          await page.setViewportSize({ width, height: 900 });
          await page.goto(`${ORIGIN}/page.html`, { waitUntil: 'load' });
          await page.evaluate('document.fonts.ready.then(() => undefined)');
          // Pictures below the fold load too, decoded before anything is measured; one that fails stays broken.
          await page.evaluate(`Promise.all([...document.images].map((img) => { img.loading = 'eager'; return img.decode().catch(() => null); }))`);
          measured = { value: await subject.measure(page) };
        } catch (error) {
          problems.push(`${where(subject, hostId, c.name, width)}: the page could not be opened and measured: ${message(error)}`);
        } finally {
          await page?.close().catch(() => undefined);
        }
        if (!measured) continue;
        if (missing.size) problems.push(`${where(subject, hostId, c.name, width)}: the page asked for files the site does not have: ${[...missing].join(', ')}.`);
        if (elsewhere.size) problems.push(`${where(subject, hostId, c.name, width)}: the page asked another site for files: ${[...elsewhere].join(', ')}.`);
        for (const e of expect) {
          if (!e.widths.includes(width)) continue;
          for (const problem of e.problems(measured.value, width)) if (problem) problems.push(`${where(subject, hostId, c.name, width, e.edit)}: ${problem}`);
        }
      }
    }
  } finally {
    await Promise.allSettled(Object.values(contexts).map((context) => context.close()));
    rendered.dispose();
  }
  return problems;
}
