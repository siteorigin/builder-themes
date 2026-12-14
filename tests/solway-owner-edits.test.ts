/**
 * Solway after an owner's edit (siteorigin/studio-themes#296), rendered on the server with the site's runtime stood
 * in for. A physiotherapist who writes a fee's length as a range or in hours keeps a fees walk that draws only the
 * lengths it can measure; a therapist who clears the start of the unfinished sentence gets stage titles that stand
 * on their own; and the width controls a placement offers are only those its layout reads.
 */
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { compile } from 'svelte/compiler';
import { render } from 'svelte/server';
import type { Component } from 'svelte';
import type { ComponentDefinition } from '@shared/types';
import { handleShown, offeredVariables } from '@shared/part-variables';
import { SOLWAY_PACK } from '@themes/solway/index';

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

/** Each fee row of a drawn walk: its length as written, whether it has a line, and the share of the longest it is drawn at. */
function walkRows(html: string) {
  return [...html.matchAll(/<li class="walk__fee[^"]*">([\s\S]*?)<\/li>/g)].map(([, row]) => ({
    minutes: /<span class="walk__minutes[^"]*"><span[^>]*>([^<]*)<\/span>/.exec(row)?.[1],
    line: /class="walk__line/.test(row),
    at: Number(/--walk-at: ([\d.]+)/.exec(row)?.[1])
  }));
}

describe('Solway’s fees walk after a fee is revised', () => {
  it('draws a line only for a length it can measure, to one scale', async () => {
    const rows = walkRows(await draw('pricing.walk', fixture('pricing.walk', 'physio-fee-edited')));
    expect(rows).toEqual([
      // 45 minutes beside the longest, an hour.
      { minutes: '45', line: true, at: 0.75 },
      // A range is not drawn at its first number.
      { minutes: '30–40', line: false, at: 0 },
      { minutes: '1 hour', line: true, at: 1 },
      { minutes: '30 min', line: true, at: 0.5 }
    ]);
  });

  it('keeps a plain number, the shared word and words that are not a length as they were', async () => {
    const fees = (minutes: string[]) => minutes.map((m, i) => ({ id: `fee-${i}`, name: `Fee ${i}`, minutes: m, price: '£50', description: '', tag: '' }));
    const html = await draw('pricing.walk', { props: { heading: '', fees: fees(['40', 'from 30', 'by arrangement', '20 minutes', '1.5 hours']) } });
    expect(walkRows(html)).toEqual([
      { minutes: '40', line: true, at: 0.4444 },
      { minutes: 'from 30', line: false, at: 0 },
      { minutes: 'by arrangement', line: false, at: 0 },
      { minutes: '20 minutes', line: true, at: 0.2222 },
      { minutes: '1.5 hours', line: true, at: 1 }
    ]);
    // Only the bare number takes the shared word.
    expect(html).toMatch(/>40<\/span> minutes/);
    expect(html).not.toMatch(/30<\/span> minutes/);
    // A range of plain numbers is not drawn, but takes the shared word like a number.
    expect(await draw('pricing.walk', fixture('pricing.walk', 'physio-fee-edited'))).toMatch(/>30–40<\/span> minutes/);
    // A word for minutes the owner chose also counts as the unit.
    expect(walkRows(await draw('pricing.walk', { props: { heading: '', minutesLabel: 'Minuten', fees: fees(['30 Minuten', '60']) } }))).toEqual([
      { minutes: '30 Minuten', line: true, at: 0.5 },
      { minutes: '60', line: true, at: 1 }
    ]);
  });
});

describe('Solway’s unfinished sentence after the first visit is rewritten', () => {
  it('styles the stage titles as endings only while the sentence has its start', async () => {
    const phrase = fixture('content.visit', 'phrase');
    const whole = await draw('content.visit', phrase);
    expect(whole).toMatch(/class="visit so-section [^"]*visit--layout-phrase visit--stem/);
    expect(whole).toMatch(/<h3[^>]*class="visit__title/);

    const cleared = await draw('content.visit', { ...phrase, props: { ...phrase.props, heading: '' } });
    expect(cleared).toMatch(/visit--layout-phrase/);
    expect(cleared).not.toMatch(/visit--stem/);
    // With no heading the stages keep the section's own level.
    expect(cleared).toMatch(/<h2[^>]*class="visit__title/);
  });
});

describe('Solway’s width controls on each layout', () => {
  const handles = (componentId: string, layout: string) =>
    (definition(componentId).handles ?? []).filter((h) => handleShown(definition(componentId), h, { layout })).map((h) => h.variable);
  const variables = (componentId: string, part: string, layout: string) =>
    offeredVariables(definition(componentId), part, { layout }).map(([key]) => key.replace(/^var:/, ''));

  it('offers the first visit’s split only on the unfinished sentence, and each scale on its own telling', () => {
    expect(handles('content.visit', 'phrase')).toEqual(['headingShare']);
    for (const layout of ['sheet', 'aloud', 'mirror', 'mat', 'questions']) expect(handles('content.visit', layout)).toEqual([]);
    expect(variables('content.visit', 'container', 'sheet')).toEqual([]);
    expect(variables('content.visit', 'mirrorPanel', 'mirror')).toEqual(['bulbScale']);
    expect(variables('content.visit', 'mirrorPanel', 'sheet')).toEqual([]);
    expect(variables('content.visit', 'mat', 'mat')).toEqual(['rollScale']);
    expect(variables('content.visit', 'mat', 'phrase')).toEqual([]);
  });

  it('offers the fees list’s splits only on the layouts that draw them', () => {
    expect(handles('pricing.menu', 'tight')).toEqual(['introShare']);
    for (const layout of ['default', 'columns', 'figures']) expect(handles('pricing.menu', layout)).toEqual([]);
    expect(variables('pricing.menu', 'groups', 'default')).toEqual(['categoryShare']);
    for (const layout of ['columns', 'tight', 'figures']) expect(variables('pricing.menu', 'groups', layout)).toEqual([]);
  });
});
