/**
 * Solway after an owner's edit (siteorigin/studio-themes#296), rendered on the server with the site's runtime stood
 * in for. A physiotherapist who writes a fee's length as a range or in hours keeps a fees walk that draws only the
 * lengths it can measure; a therapist who clears the start of the unfinished sentence gets stage titles that stand
 * on their own; and the width controls a placement offers are only those its layout reads.
 */
import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest';
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { compile } from 'svelte/compiler';
import { render } from 'svelte/server';
import type { Component } from 'svelte';
import type { ComponentDefinition, InstanceNode, ProjectState } from '@shared/types';
import { listThemes, registerPacks } from '@catalogue/index';
import { createStarterState } from '@catalogue/starters';
import { documentMarkdown } from '@generator/llms';
import { handleShown, offeredVariables } from '@shared/part-variables';
import { SOLWAY_PACK } from '@themes/solway/index';
import { loadedRelease } from './helpers/release';

// Releases encode their sample pictures with sharp; the stand-in makes the same files without the native library.
vi.mock('sharp', () => import('./helpers/sharp-stand-in'));

const MODULES = { 'util.js': `export const has = (v) => (typeof v === 'string' ? v.trim() !== '' : !!v && v.type !== 'none');` };
const LINK = `<script>let { children, link, appearance, class: c } = $props();</script><a href="/next/">{@render children?.()}</a>`;

let dir: string;
const server = (source: string) => compile(source, { generate: 'server', runes: true }).js.code;

beforeAll(() => {
  mkdirSync(resolve('.tmp'), { recursive: true });
  dir = mkdtempSync(join(resolve('.tmp'), 'solway-owner-edits-'));
  for (const [name, code] of Object.entries(MODULES)) writeFileSync(join(dir, name), code);
  writeFileSync(join(dir, 'Link.js'), server(LINK));
});
afterAll(() => {
  if (dir) rmSync(dir, { recursive: true, force: true });
});

const definition = (componentId: string) => SOLWAY_PACK.components.find((c) => c.componentId === componentId)! as ComponentDefinition & { source: string };

async function component(componentId: string): Promise<Component<Record<string, unknown>>> {
  const code = server(definition(componentId).source)
    .replace(/(['"])\.\.\/runtime\/([\w-]+)\.svelte\1/g, "'./$2.js'")
    .replace(/(['"])\.\.\/runtime\/([\w.-]+\.js)\1/g, "'./$2'");
  const file = join(dir, `${componentId}.js`);
  writeFileSync(file, code);
  return (await import(/* @vite-ignore */ pathToFileURL(file).href)).default;
}

type Fixture = { props: Record<string, unknown>; variants?: Record<string, string> };
const fixture = (componentId: string, name: string): Fixture =>
  JSON.parse(readFileSync(resolve('themes/solway/components', componentId, 'fixtures.json'), 'utf8'))[name];

/** The page as drawn, with a fixture's variant choices passed as the generator passes them. */
async function draw(componentId: string, { props, variants = {} }: Fixture): Promise<string> {
  const variantProps = Object.fromEntries(Object.entries(variants).map(([axis, option]) => [`variant_${axis}`, option]));
  return render(await component(componentId), { props: { ...props, ...variantProps } }).body.replace(/<!--[\s\S]*?-->/g, '');
}

/** Each fee row of a drawn walk: its length as written, the shared word after it, whether it has a line, and the share of the longest it is drawn at. */
function walkRows(html: string) {
  return [...html.matchAll(/<li class="walk__fee[^"]*">([\s\S]*?)<\/li>/g)].map(([, row]) => {
    const [, minutes, word] = /<span class="walk__minutes[^"]*"><span[^>]*>([^<]*)<\/span>([^<]*)<\/span>/.exec(row) ?? [];
    return { minutes, word, line: /<span class="walk__line[ "]/.test(row), at: Number(/--walk-at: ([\d.]+)/.exec(row)?.[1]) };
  });
}
const fees = (minutes: string[]) => minutes.map((m, i) => ({ id: `fee-${i}`, name: `Fee ${i}`, minutes: m, price: '£50', description: '', tag: '' }));
const walk = async (minutes: string[], props: Record<string, unknown> = {}) => walkRows(await draw('pricing.walk', { props: { heading: '', ...props, fees: fees(minutes) } }));

describe('Solway’s fees walk after a fee is revised', () => {
  it('draws a line only for a length it can measure, to one scale', async () => {
    const html = await draw('pricing.walk', fixture('pricing.walk', 'physio-fee-edited'));
    expect(walkRows(html)).toEqual([
      // 45 minutes beside the longest, an hour.
      { minutes: '45', word: ' minutes', line: true, at: 0.75 },
      // A range is not drawn at its first number, and reads in minutes like a number.
      { minutes: '30–40', word: ' minutes', line: false, at: 0 },
      { minutes: '1 hour', word: '', line: true, at: 1 },
      { minutes: '30 min', word: '', line: true, at: 0.5 }
    ]);
    // The revised name and fee are the ones drawn.
    expect(html).toMatch(/>Follow-up and exercise review</);
    expect(html).toMatch(/>from £55</);
  });

  it('keeps a plain number, the shared word and words that are not a length as they were', async () => {
    expect(await walk(['40', 'from 30', 'by arrangement', '20 minutes', '1.5 hours'])).toEqual([
      { minutes: '40', word: ' minutes', line: true, at: 0.4444 },
      { minutes: 'from 30', word: '', line: false, at: 0 },
      { minutes: 'by arrangement', word: '', line: false, at: 0 },
      { minutes: '20 minutes', word: '', line: true, at: 0.2222 },
      { minutes: '1.5 hours', word: '', line: true, at: 1 }
    ]);
    // A closing full stop and a decimal comma are still one length.
    expect(await walk(['40.', '1 hour.', '1,5 h'])).toEqual([
      { minutes: '40.', word: '', line: true, at: 0.4444 },
      { minutes: '1 hour.', word: '', line: true, at: 0.6667 },
      { minutes: '1,5 h', word: '', line: true, at: 1 }
    ]);
  });

  it('reads the owner’s own word for minutes as the unit, never in place of an hour', async () => {
    expect(await walk(['30 Minuten', '60'], { minutesLabel: 'Minuten' })).toEqual([
      { minutes: '30 Minuten', word: '', line: true, at: 0.5 },
      { minutes: '60', word: ' Minuten', line: true, at: 1 }
    ]);
    expect(await walk(['30 min  per visit', '60'], { minutesLabel: 'min per visit' })).toEqual([
      { minutes: '30 min  per visit', word: '', line: true, at: 0.5 },
      { minutes: '60', word: ' min per visit', line: true, at: 1 }
    ]);
    // An hour is an hour, even when the shared word is "h".
    expect(await walk(['1 h', '45'], { minutesLabel: 'h' })).toEqual([
      { minutes: '1 h', word: '', line: true, at: 1 },
      { minutes: '45', word: ' h', line: true, at: 0.75 }
    ]);
  });
});

/** The tag of every stage title drawn. */
const titleTags = (html: string) => [...html.matchAll(/<(h[1-6])[^>]*class="visit__title/g)].map((m) => m[1]);

describe('Solway’s unfinished sentence after the first visit is rewritten', () => {
  it('styles the stage titles as endings only while the sentence has its start', async () => {
    const edited = await draw('content.visit', fixture('content.visit', 'therapist-phrase-edited'));
    expect(edited).toMatch(/class="visit so-section [^"]*visit--layout-phrase visit--stem/);
    expect(titleTags(edited)).toEqual(['h3', 'h3', 'h3', 'h3']);

    const cleared = await draw('content.visit', fixture('content.visit', 'phrase-heading-cleared'));
    expect(cleared).toMatch(/visit--layout-phrase/);
    expect(cleared).not.toMatch(/visit--stem/);
    // With no heading the stages keep the section's own level.
    expect(titleTags(cleared)).toEqual(['h2', 'h2', 'h2', 'h2']);
  });

  it('keeps the endings’ italic, colour and indent, and the column caps, in the stylesheet', () => {
    const css = definition('content.visit').source.replace(/\s+/g, ' ');
    expect(css).toContain('.visit__title:where(.visit--layout-phrase.visit--stem *) { color: var(--visit-label); font-style: italic; }');
    expect(css).toContain('.visit__list:where(.visit--layout-phrase.visit--stem *) { padding-inline-start: var(--so-space-xl); }');
    expect(css).not.toMatch(/\.visit__title:where\(\.visit--layout-phrase \*\) \{[^}]*italic/);
    expect(css).toContain('font-size: min(var(--so-text-h1-size), 14cqi);');
    expect(css).toContain('font-size: min(var(--so-text-display-size), calc(10cqi * (12 - var(--visit-split)) / 7));');
  });
});

describe('Solway’s width controls on each layout', () => {
  const layouts = (componentId: string) => Object.keys(definition(componentId).variantAxes?.layout?.options ?? {});
  const handles = (componentId: string, layout: string) =>
    (definition(componentId).handles ?? []).filter((h) => handleShown(definition(componentId), h, { layout })).map((h) => h.variable);
  const variables = (componentId: string, part: string, layout: string) =>
    offeredVariables(definition(componentId), part, { layout }).map(([key]) => key.replace(/^var:/, ''));
  /** On which layouts a part offers each control and the handle that sets it. */
  const offered = (componentId: string, part: string) =>
    Object.fromEntries(layouts(componentId).map((l) => [l, [...variables(componentId, part, l), ...handles(componentId, l).map((h) => `handle:${h}`)]]));

  it('offers the first visit’s split only on the unfinished sentence, and each scale on its own telling', () => {
    expect(layouts('content.visit')).toEqual(['sheet', 'phrase', 'aloud', 'mirror', 'mat', 'questions']);
    const none = { sheet: [], phrase: [], aloud: [], mirror: [], mat: [], questions: [] };
    expect(offered('content.visit', 'container')).toEqual({ ...none, phrase: ['headingShare', 'handle:headingShare'] });
    for (const layout of layouts('content.visit')) {
      expect(variables('content.visit', 'mirrorPanel', layout)).toEqual(layout === 'mirror' ? ['bulbScale'] : []);
      expect(variables('content.visit', 'mat', layout)).toEqual(layout === 'mat' ? ['rollScale'] : []);
    }
  });

  it('offers the fees list’s splits only on the layouts that draw them', () => {
    expect(layouts('pricing.menu')).toEqual(['default', 'columns', 'tight', 'figures']);
    expect(offered('pricing.menu', 'container')).toEqual({ default: [], columns: [], tight: ['introShare', 'handle:introShare'], figures: [] });
    for (const layout of layouts('pricing.menu')) expect(variables('pricing.menu', 'groups', layout)).toEqual(layout === 'default' ? ['categoryShare'] : []);
  });
});

describe('Solway’s first visit in the Markdown copy', () => {
  const previous = listThemes();
  const root = mkdtempSync(join(tmpdir(), 'so-solway-owner-edits-'));
  beforeAll(async () => {
    registerPacks([await loadedRelease(SOLWAY_PACK, root)]);
  });
  afterAll(() => {
    registerPacks(previous);
    rmSync(root, { recursive: true, force: true });
  });

  /** Therapist's Home with its first visit given labels, a time and a note, as an owner might, and its Markdown. */
  function home(edit: Record<string, unknown>): string {
    const state: ProjectState = createStarterState('solway-therapist', 'Willow Counselling', false, SOLWAY_PACK.id);
    const pageId = state.site.pageOrder[0];
    const visit = Object.values(state.pages[pageId].nodes).find((n): n is InstanceNode => n.kind === 'instance' && n.definitionId === 'solway.content.visit')!;
    const steps = visit.props.steps as Array<Record<string, unknown>>;
    steps[0] = { ...steps[0], when: 'Before we meet', note: 'Ask for a call at a time that suits you.' };
    Object.assign(visit.props, { textLabel: 'What I do', noteLabel: 'What you can do' }, edit);
    return documentMarkdown(state, { kind: 'page', pageId }, '/');
  }

  it('leaves out the labels the page hides, and keeps the words', () => {
    const shown = home({ showLabels: true });
    for (const label of ['Before we meet', 'What I do', 'What you can do']) expect(shown).toContain(label);

    const hidden = home({ showLabels: false });
    for (const label of ['Before we meet', 'What I do', 'What you can do']) expect(hidden).not.toContain(label);
    expect(hidden).toContain('**know where to begin.**');
    expect(hidden).toContain('Ask for a call at a time that suits you.');
    expect(hidden).toContain('[What happens on the first call?](./first-call/)');
  });

  it('has no label for words a stage lacks, and no action without a destination', () => {
    const md = home({ showLabels: true, actionLink: { type: 'none', target: '' } });
    // Each of the four stages has words, so the label is said four times, once for each.
    expect(md.match(/What I do/g)).toHaveLength(4);
    expect(home({ showLabels: true, steps: [{ id: 'one', when: '', title: 'know where to begin.', description: '', note: '' }] })).not.toContain('What I do');
    expect(md).not.toContain('What happens on the first call?');
  });
});
