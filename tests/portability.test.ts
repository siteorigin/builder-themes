/**
 * The theme contract (shared/core-contract.ts): every theme defines the core tokens and styles the core classes, and
 * every component relies on nothing else from its site's theme, so a site can place any theme's component.
 */
import { describe, expect, it } from 'vitest';
import { FOUNDATION_TOKENS } from '@themes/foundation/tokens';
import { FOUNDATION_BASE_CSS } from '@themes/foundation/base.css';
import { THEMES } from '@themes/index';
import { CORE_CLASSES, CORE_TOKEN_IDS } from '../shared/core-contract';
import { classesIn, componentPortabilityProblems, themeContractProblems } from '../shared/portability';
import { componentOf } from './helpers/contract';

/** Every class any theme's base stylesheet names: a component relying on one outside the core would break elsewhere. */
const themeClasses = new Set(THEMES.flatMap((t) => [...classesIn(t.baseCss)]));

/** What Foundation sets round its pictures and on its notebook page, beyond the core tokens. */
const SURROUND = ['color.mat', 'color.mat-soft', 'color.mat-strong', 'border.mat', 'space.mat', 'radius.frame', 'radius.picture', 'shadow.frame', 'space.hero', 'ratio.hero', 'color.sheet-rule', 'space.sheet-margin'];

describe('the theme contract', () => {
  it('is taken from Foundation: its tokens are the core tokens, its own Heading 4, secondary button and picture surrounds, and its stylesheet styles every core class', () => {
    // Heading 4 styles subheadings inside Foundation's own rich text, and the secondary button's colours and edge style
    // its own .so-btn--secondary, which no component reads: a theme need not define them. Its components read the
    // surround of a picture, the picture's corners and shadow and an opening's room only with a fallback.
    expect(FOUNDATION_TOKENS.map((t) => t.id).sort()).toEqual([...CORE_TOKEN_IDS, 'text.h4', 'color.button-secondary', 'color.button-secondary-edge', 'space.button-secondary-edge', ...SURROUND].sort());
    const styled = classesIn(FOUNDATION_BASE_CSS);
    expect(CORE_CLASSES.filter((c) => !styled.has(c))).toEqual([]);
    expect(new Set(CORE_CLASSES).size).toBe(CORE_CLASSES.length);
  });

  it.each(THEMES.map((t) => [t.id, t] as const))('%s defines every core token and styles every core class', (_id, theme) => {
    expect(themeContractProblems(theme)).toEqual([]);
  });

  it.each(THEMES.map((t) => [t.id, t] as const))("%s's components rely only on the core tokens and classes", (_id, theme) => {
    const problems = theme.components.flatMap((c) => componentPortabilityProblems(c, themeClasses).map((p) => `${c.componentId}: ${p}`));
    expect(problems).toEqual([]);
  });
});

describe('a text button, on any theme', () => {
  // The Builder supplies the icon on either side. A theme that adds a forward arrow must let an explicit icon
  // replace it, including when the page direction reverses the arrow.
  it.each(THEMES.filter((t) => t.baseCss.includes('.so-btn--text::after')).map((t) => [t.id, t] as const))('%s lets the chosen icon replace its arrow', (_id, theme) => {
    expect(theme.baseCss).toMatch(/\.so-btn--text:has\(\.so-link__icon\)::after\s*\{[^}]*content:\s*none/);
  });
});

describe('a secondary button, on any ground', () => {
  it("takes Foundation's site-wide colours and edge, and the text around it on dark and brand grounds", () => {
    const rule = /\.so-btn--secondary \{[^}]*\}/.exec(FOUNDATION_BASE_CSS)?.[0] ?? '';
    expect(rule).toContain('color: var(--so-btn-fg, var(--so-surface-ink-secondary, var(--so-color-button-secondary, currentColor)));');
    expect(rule).toContain('border-color: var(--so-surface-ink-secondary-edge, var(--so-color-button-secondary-edge, color-mix(in srgb, currentColor 52%, transparent)));');
    expect(rule).toContain('border-width: var(--so-space-button-secondary-edge, 1px);');
    // Every other button gives none, whatever button it sits in.
    expect(FOUNDATION_BASE_CSS).toMatch(/\.so-btn \{[^}]*--so-btn-edge-give: 0px;/);
    // A heavier edge comes out of the padding, on both axes.
    expect(rule).toContain('--so-btn-edge-give: calc(var(--so-space-button-secondary-edge, 1px) - 1px);');
    expect(rule).toContain('padding: max(0px, calc(0.7em - var(--so-btn-edge-give))) max(0px, calc(1.35em - var(--so-btn-edge-give)));');
    // A step stronger on the brand ground, whose lighter colour (Terracotta's, Night's) leaves less room for 3:1.
    for (const [tone, edge] of [['inverse', 52], ['brand', 56]] as const)
      expect(FOUNDATION_BASE_CSS, tone).toMatch(new RegExp(`--tone-${tone} '\\]\\)\\) \\{[^}]*--so-surface-ink-secondary: currentColor;[^}]*--so-surface-ink-secondary-edge: color-mix\\(in srgb, currentColor ${edge}%, transparent\\);`));
    // Any other section or light card starts afresh, with the site's colours.
    expect(FOUNDATION_BASE_CSS).toMatch(/\.so-surface,[^{]*\{[^}]*--so-surface-ink-secondary: initial; --so-surface-ink-secondary-edge: initial;/);
  });

  // Only a theme whose stylesheet draws its secondary button from the pair: another may set --so-surface-ink and draw it otherwise.
  it.each(THEMES.filter((t) => t.baseCss.includes('--so-surface-ink-secondary')).map((t) => [t.id, t] as const))('%s: every ground that sets its own ink sets the secondary button’s too', (_id, theme) => {
    // A dark header, footer or panel that sets --so-surface-ink without the secondary button's pair would draw a
    // secondary button in the light page's colours on it.
    const problems = theme.components.flatMap((c) =>
      [...(c.source ?? '').matchAll(/\{[^{}]*\}/g)]
        .map((m) => m[0])
        .filter((block) => /--so-surface-ink:/.test(block) !== /--so-surface-ink-secondary:/.test(block) || /--so-surface-ink:/.test(block) !== /--so-surface-ink-secondary-edge:/.test(block))
        .map((block) => `${c.componentId}: ${block.replace(/\s+/g, ' ').slice(0, 80)}`)
    );
    expect(problems).toEqual([]);
  });
});

describe('a table from the runtime, on any theme and any ground', () => {
  it('fills pinned row headings with a soft, dark or brand ground’s own colour, from core tokens', () => {
    for (const [tone, token] of [['muted', 'surface-alt'], ['inverse', 'inverse'], ['brand', 'brand']])
      expect(FOUNDATION_BASE_CSS, tone).toMatch(new RegExp(`--tone-${tone} '\\]\\)\\) \\{[^}]*--so-table-pin-fill: var\\(--so-color-${token}\\);`));
    // Any other section or light card starts afresh, on the page's colour.
    expect(FOUNDATION_BASE_CSS).toMatch(/\.so-surface,[^{]*\{[^}]*--so-table-pin-fill: initial;/);
  });

  it.each(THEMES.filter((t) => componentOf(t, 'block.table')).map((t) => [t.id, t] as const))('%s’s Table block draws the runtime Table and gives it each of its parts', (_id, theme) => {
    const block = componentOf(theme, 'block.table')!;
    expect(Object.keys(block.parts)).toEqual(['root', 'table', 'columnHead', 'rowHead', 'cell']);
    expect(block.source).toContain("import SoTable from '../runtime/Table.svelte';");
    for (const [prop, part] of [['tableClass', 'table'], ['columnHeadClass', 'columnHead'], ['rowHeadClass', 'rowHead'], ['cellClass', 'cell']])
      expect(block.source).toContain(`${prop}={so_o?.${part}}`);
    expect(block.source).not.toMatch(/<(table|th|td|caption)\b/);
  });
});

describe('the contract checks', () => {
  const base = { componentId: 'demo.section', properties: {} };
  const own = '<style>\n\t.demo { color: var(--so-color-text); }\n</style>';

  it('accepts core tokens, fallbacks and custom properties the component sets itself', () => {
    const source = `<section class={['demo', 'so-section']}></section>
<style>
	.demo { --so-demo-ink: var(--so-color-text); color: var(--so-demo-ink); font-size: var(--so-text-h2-size); background: var(--so-surface-ink, var(--so-color-brand)); }
</style>`;
    expect(componentPortabilityProblems({ ...base, source }, new Set(['so-section']))).toEqual([]);
  });

  it('refuses a token outside the core read without a fallback', () => {
    const source = `<section class="demo"></section>\n<style>\n\t.demo { color: var(--so-color-sparkle); }\n</style>`;
    expect(componentPortabilityProblems({ ...base, source }, new Set())).toEqual([expect.stringContaining('--so-color-sparkle')]);
  });

  it("refuses a class a theme's base stylesheet styles outside the core, but not the component's own classes", () => {
    const source = `<section class={['demo', 'so-sparkle', 'so-own']}></section>\n<style>\n\t.so-own { color: var(--so-color-text); }\n</style>`;
    expect(componentPortabilityProblems({ ...base, source }, new Set(['so-sparkle', 'so-own']))).toEqual([expect.stringContaining('.so-sparkle')]);
  });

  it('refuses a class named through :global() that only a theme styles', () => {
    const source = `<section class="demo"><span class="demo__x"></span></section>\n<style>\n\t:where(:global(.so-sparkle)) .demo__x { color: var(--so-color-text); }\n</style>`;
    expect(componentPortabilityProblems({ ...base, source }, new Set(['so-sparkle']))).toEqual([expect.stringContaining('.so-sparkle')]);
  });

  it('reads past comments, strings and nested :global() arguments, and counts a style: directive as setting a property', () => {
    const commented = `<section class="demo"></section>\n<style>\n\t/* --so-sparkle: set by the theme */\n\t.demo { color: var(/* accent */ --so-sparkle); }\n</style>`;
    expect(componentPortabilityProblems({ ...base, source: commented }, new Set())).toEqual([expect.stringContaining('--so-sparkle')]);
    const directive = `<section class="demo" style:--so-demo-ink={ink}></section>\n<style>\n\t.demo { color: var(--so-demo-ink); }\n</style>`;
    expect(componentPortabilityProblems({ ...base, source: directive }, new Set())).toEqual([]);
    const nested = `<section class="demo"><span class="demo__x"></span></section>\n<style>\n\t:where(:global(.so-sparkle:is(:not([hidden])))) .demo__x { color: var(--so-color-text); }\n</style>`;
    expect(componentPortabilityProblems({ ...base, source: nested }, new Set(['so-sparkle']))).toEqual([expect.stringContaining('.so-sparkle')]);
    expect(classesIn('.so-link::after { content: ".so-btn"; }')).toEqual(new Set(['so-link']));
  });

  it('refuses a text style read whole: only its parts are written', () => {
    const source = `<section class="demo"></section>\n<style>\n\t.demo { font-size: var(--so-text-h2); }\n</style>`;
    expect(componentPortabilityProblems({ ...base, source }, new Set())).toEqual([expect.stringContaining('--so-text-h2')]);
  });

  it('refuses a token outside the core in an example, too', () => {
    expect(componentPortabilityProblems({ ...base, source: own, examples: [{ props: { accent: { token: 'color.sparkle' } } }] }, new Set())).toEqual([expect.stringContaining('color.sparkle')]);
  });

  it('refuses a manifest token outside the core', () => {
    expect(componentPortabilityProblems({ ...base, source: own, properties: { tone: { default: { token: 'color.sparkle' } } } }, new Set())).toEqual([expect.stringContaining('color.sparkle')]);
  });

  it('reports a theme missing a core token or class', () => {
    const problems = themeContractProblems({ tokens: CORE_TOKEN_IDS.filter((id) => id !== 'color.error').map((id) => ({ id })), baseCss: CORE_CLASSES.filter((c) => c !== 'so-btn').map((c) => `.${c}{}`).join('\n') });
    expect(problems).toEqual(['defines no color.error token', 'its base stylesheet does not style .so-btn']);
  });
});
