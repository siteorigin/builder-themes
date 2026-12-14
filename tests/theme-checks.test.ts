/**
 * The checks every theme is held to (helpers/theme-checks.ts) catch what they are for: a theme made broken on
 * purpose, one fault for each check, is made into a release and loaded as the app loads it, and every check fails it
 * with problems naming the theme and the fault. A check that passed this theme would pass a broken one in the suite.
 */
import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import type { ComponentDefinition } from '@shared/types';
import type { AuthoredPack, ThemePack } from '@catalogue/pack';
import { createPack } from '@catalogue/dsl';
import { kitPage, pageLayout, pattern, siteKit, styleVariation } from '@catalogue/content-dsl';
import type { ContentBuilder } from '@catalogue/content-dsl';
import { listThemes, registerPacks } from '@catalogue/index';
import { FIELD_NAME_SOURCE } from '@shared/form-contract';
import { FOUNDATION_PACK } from '@themes/index';
import { loadedRelease } from './helpers/release';
import { descriptionProblems, formProblems, kitProblems, layoutProblems, patternProblems, sampleDefaultProblems, variationProblems } from './helpers/theme-checks';

// Releases encode their sample pictures with sharp; the stand-in makes the same files without the native library.
vi.mock('sharp', () => import('./helpers/sharp-stand-in'));

const BROKEN = 'broken-fixture';

/**
 * Buttons with a label and nowhere to go, which the site leaves out and the editor flags: one of the tree's own, and
 * one of a component's (which Studio's check reads only in its bundled sections, so the themes' naming finds it).
 */
const nowhere = (b: ContentBuilder) => [
  b.el('nowhere', 'div', { styles: { 'base:focus': { zIndex: 1 } } }, [b.link('nowhere-button', { type: 'none', target: '' }, 'Go nowhere', 'primary')]),
  b.place('hero.split', { primaryLabel: 'Start nowhere', primaryLink: { type: 'none', target: '' } })
];

/** Foundation's components with one fault each in two of them: a form without its contract, an empty sample default. */
function broken(def: ComponentDefinition): ComponentDefinition {
  // The same code, spaced otherwise: it still works, but the editor no longer recognises how it names its fields.
  if (def.componentId === 'contact.form') return { ...def, source: def.source!.replace(FIELD_NAME_SOURCE, FIELD_NAME_SOURCE.replace('function fieldName(', 'function fieldName (')) };
  if (def.componentId === 'content.steps') {
    const properties = structuredClone(def.properties);
    Object.assign(properties.actionLabel, { default: '', sampleDefault: true });
    return { ...def, properties };
  }
  // A description with no picture, in a manifest's default and in the code's.
  if (def.componentId === 'content.media') {
    const properties = structuredClone(def.properties);
    Object.assign(properties.image, { default: { assetId: null, alt: 'A manifest description' } });
    return { ...def, properties, source: def.source!.replace("image = { src: null, alt: '' }", "image = { src: null, alt: 'A code description' }") };
  }
  // The same in a list's item, written with no asset ID at all.
  if (def.componentId === 'tabs.showcase') {
    const properties = structuredClone(def.properties);
    const [first] = (properties.tabs as { default: Array<Record<string, unknown>> }).default;
    first.image = { alt: 'A list description' };
    return { ...def, properties };
  }
  return def;
}

/** Foundation's components and tokens, under another ID, with content of its own that is broken in every kind. */
function brokenTheme(): AuthoredPack {
  const { components, pageLayouts: _l, patterns: _p, siteKits: _k, styleVariations: _v, collectionLayouts: _c, media: _m, defaults: _d, switchFamily: _f, ...meta } = FOUNDATION_PACK;
  const pack = createPack({
    ...meta,
    id: BROKEN,
    name: 'Broken (test fixture)',
    description: 'A theme with one fault for each check every theme is held to.',
    devOnly: true,
    pageLayouts: [pageLayout({ id: 'stranded', name: 'Stranded', description: 'A button to nowhere.', category: 'other' }, nowhere)],
    patterns: [pattern({ id: 'stranded', name: 'Stranded', description: 'A button to nowhere.', category: 'content' }, nowhere)],
    styleVariations: [
      // Readable alone: it fails only beside the unreadable one.
      styleVariation({ id: 'warm', name: 'Warm', description: 'Another accent.', tokens: { 'color.accent': '#e5a060' } }),
      // Text the colour of the page, in a font the theme does not ship.
      styleVariation({ id: 'unreadable', name: 'Unreadable', description: 'Text on its own colour.', tokens: { 'color.text': '#f8f3ea', 'font.body': "'Unshipped Sans', sans-serif" } }),
      // Foundation's own accent and background: the default look under another name.
      styleVariation({ id: 'restated', name: 'Restated', description: 'The theme’s own look again.', tokens: { 'color.accent': '#d3a25a', 'color.background': '#f8f3ea' } }),
      // No tokens at all: the default look too.
      styleVariation({ id: 'empty', name: 'Empty', description: 'Nothing of its own.', tokens: {} })
    ],
    siteKits: [
      siteKit(
        { id: 'stranded', name: 'Stranded', description: 'A home page with a button to nowhere.', pages: [kitPage({ key: 'home', title: 'Home', route: '/' }, nowhere)] },
        { header: (b) => [b.place('shell.header', { siteName: '{siteName}' })], footer: (b) => [b.place('shell.footer', { siteName: '{siteName}' })] }
      )
    ]
  });
  return pack.define(components.map((d) => pack.adopt(broken(d))));
}

const theme = brokenTheme();
const previous = listThemes();
const root = mkdtempSync(join(tmpdir(), 'so-broken-'));
let loaded: ThemePack;
beforeAll(async () => {
  loaded = await loadedRelease(theme, root);
  registerPacks([loaded]);
});
afterAll(() => {
  registerPacks(previous);
  rmSync(root, { recursive: true, force: true });
});

/** Every problem names the theme, and among them is each fault named. */
function expectFaults(problems: string[], ...faults: string[]): void {
  expect(problems.length).toBeGreaterThan(0);
  for (const p of problems) expect(p.startsWith(`${BROKEN}: `), p).toBe(true);
  for (const fault of faults) expect(problems.some((p) => p.includes(fault)), `${fault} in\n${problems.join('\n')}`).toBe(true);
}

describe('a broken theme', () => {
  it('fails the layout check', () => {
    expectFaults(layoutProblems(BROKEN, loaded.pageLayouts!), `${BROKEN}: the stranded layout: /layout-under-test/: `, `${BROKEN}: the stranded layout on a site without its pages: `, '"Go nowhere" goes nowhere', `${BROKEN}.hero.split.primaryLabel "Start nowhere" has no link`, 'STYLE_STATE_PROPERTY');
  });

  it('fails the pattern check', () => {
    expectFaults(patternProblems(BROKEN, loaded.patterns!), `${BROKEN}: the stranded pattern: /: `, '"Go nowhere" goes nowhere', 'primaryLabel "Start nowhere" has no link', 'STYLE_STATE_PROPERTY');
  });

  it('fails the variation check, alone and over another', () => {
    expectFaults(
      variationProblems(loaded, loaded.styleVariations!),
      `${BROKEN}: the unreadable variation: `,
      'sets font.body to a font the theme does not ship',
      `${BROKEN}: the unreadable variation over warm: Text on the page (#f8f3ea on #f8f3ea) reads 1.00, needs 4.5`,
      `${BROKEN}: the restated variation: looks exactly like the theme’s own`,
      `${BROKEN}: the empty variation: looks exactly like the theme’s own`
    );
    expect(variationProblems(loaded, loaded.styleVariations!).filter((p) => p.includes('warm variation'))).toEqual([]);
  });

  it('fails the kit check, with and without sample pictures', () => {
    const problems = kitProblems(BROKEN, loaded.siteKits!);
    for (const run of ['with', 'without'])
      expectFaults(
        problems.filter((p) => p.startsWith(`${BROKEN}: the stranded kit ${run} sample pictures: `)),
        '"Go nowhere" goes nowhere',
        'primaryLabel "Start nowhere" has no link',
        'STYLE_STATE_PROPERTY'
      );
  });

  it('fails the form check', () => {
    expectFaults(formProblems(theme), `${BROKEN}: contact.form: fails namesFormFields`);
    expect(formProblems(theme).filter((p) => p.includes('compiles'))).toEqual([]);
    expect(formProblems(theme).some((p) => p.includes('block.signup'))).toBe(false);
  });

  it('fails the sample-default check', () => {
    expectFaults(sampleDefaultProblems(theme), `${BROKEN}: content.steps: actionLabel marks an empty default`);
  });

  it('fails the image-description check', () => {
    expectFaults(descriptionProblems(theme), 'its manifest.properties.image.default describes no picture: "A manifest description"', 'its code describes no picture: "A code description"', 'its manifest.properties.tabs.default[0].image describes no picture: "A list description"');
  });

  it('is reported, not checked on another theme, when it is not registered', () => {
    // Another theme loaded in its place, which a site asked for on an unknown theme would quietly fall back to.
    registerPacks([{ ...loaded, id: 'stand-in' }]);
    try {
      expectFaults(layoutProblems(BROKEN, loaded.pageLayouts!), `the theme ${BROKEN} is not registered`);
    } finally {
      registerPacks([loaded]);
    }
  });
});
