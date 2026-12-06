/**
 * The foundations sheet (shared/foundations-sheet.ts) shows every token a theme defines, reads only custom properties
 * a generated site has, puts the core actions on every ground the way a section does, and says what fails.
 */
import { describe, expect, it } from 'vitest';
import { THEMES } from '@themes/index';
import { FOUNDATION_TOKENS } from '@themes/foundation/tokens';
import { FOUNDATION_CONTRAST_PAIRS } from '@themes/foundation/contrast';
import { CORE_TOKEN_VARS, TEXT_STYLE_FIELDS, tokenVar } from '../shared/core-contract';
import { SHEET_GROUNDS, foundationsSheet } from '../shared/foundations-sheet';

/** Every custom property the sheet reads. */
const varsRead = (s: string) => new Set([...s.matchAll(/var\((--so-[a-z0-9-]+)\)/g)].map((m) => m[1]));

describe('the foundations sheet', () => {
  it.each(THEMES.map((t) => [t.id, t] as const))('%s: shows every token and reads only properties its site defines', (_id, theme) => {
    const { css, body } = foundationsSheet(theme);
    expect(theme.tokens.filter((t) => !body.includes(`>${t.id}<`)).map((t) => t.id)).toEqual([]);
    const defined = new Set([...CORE_TOKEN_VARS, ...theme.tokens.flatMap((t) => (t.group === 'text' ? TEXT_STYLE_FIELDS.map((f) => `${tokenVar(t.id)}-${f}`) : [tokenVar(t.id)]))]);
    const unknown = [...varsRead(css + body)].filter((name) => !defined.has(name));
    expect(unknown).toEqual([]);
    // Each text style is set through its own parts, so the specimen is the style itself.
    expect(theme.tokens.filter((x) => x.group === 'text' && !body.includes(`font-size:var(${tokenVar(x.id)}-size)`)).map((t) => t.id)).toEqual([]);
  });

  it('puts the core actions on every ground, marked as a toned section is, with the light button on brand', () => {
    const { body } = foundationsSheet(THEMES[0]);
    for (const g of SHEET_GROUNDS) expect(body).toMatch(new RegExp(`class="so-section fs-band fs-band--tone-${g.tone}"`));
    for (const c of ['so-btn so-btn--primary', 'so-btn so-btn--secondary', 'so-btn so-btn--text', 'so-link', 'so-rich so-rich--check', 'so-surface']) expect(body).toContain(`class="${c}`);
    expect(body.match(/so-btn--light/g)).toHaveLength(1);
  });

  it('measures the contrast pairs and names a failing one and a missing core token', () => {
    const passing = foundationsSheet({ id: 'f', name: 'F', tokens: FOUNDATION_TOKENS, contrastPairs: FOUNDATION_CONTRAST_PAIRS }).body;
    expect(passing).toContain(`${FOUNDATION_CONTRAST_PAIRS.length} pairs from contrast.ts, none failing`);
    expect(passing).not.toContain('Missing core tokens');

    const pale = FOUNDATION_TOKENS.map((t) => (t.id === 'color.text' ? { ...t, value: '#eeeeee' } : t)).filter((t) => t.id !== 'shadow.lg');
    const failing = foundationsSheet({ id: 'f', name: 'F <&>', tokens: pale, contrastPairs: FOUNDATION_CONTRAST_PAIRS }).body;
    expect(failing).toMatch(/<strong>\d+ failing<\/strong>/);
    expect(failing).toContain('<tr class="fs-fail"><td>Text on the page</td>');
    expect(failing).toContain('Missing core tokens (the theme contract): shadow.lg');
    expect(failing).toContain('F &lt;&amp;&gt;');
  });
});
