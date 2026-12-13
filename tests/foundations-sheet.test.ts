/**
 * The foundations sheet (shared/foundations-sheet.ts) shows every token a theme defines, reads only custom properties
 * a generated site has, puts the core actions on every ground the way a section does, and says what fails.
 */
import { describe, expect, it } from 'vitest';
import { evaluatePairs } from '@shared/contrast';
import { tokenVar, tokenVarNames } from '@shared/styles';
import { THEMES } from '@themes/index';
import { FOUNDATION_TOKENS } from '@themes/foundation/tokens';
import { FOUNDATION_CONTRAST_PAIRS } from '@themes/foundation/contrast';
import { foundationsSheet } from '../shared/foundations-sheet';

/** Every custom property the sheet reads. */
const varsRead = (s: string) => [...s.matchAll(/var\((--so-[a-z0-9-]+)\)/g)].map((m) => m[1]);
/** Each ground's band, by its tone, as the sheet writes it. */
const bands = (body: string) => Object.fromEntries([...body.matchAll(/<section class="so-section fs-band fs-band--tone-([a-z]+)"[^>]*>([\s\S]*?)<\/section>/g)].map((m) => [m[1], m[2]]));

describe('the foundations sheet', () => {
  it.each(THEMES.map((t) => [t.id, t] as const))('%s: shows every token and reads only properties its site defines', (_id, theme) => {
    const { css, body } = foundationsSheet(theme);
    expect(theme.tokens.filter((t) => !body.includes(`<code class="fs-code">${t.id}</code>`)).map((t) => t.id)).toEqual([]);
    // tokens.css defines exactly these (the generator's own list): a misspelt reference reads nothing.
    const defined = tokenVarNames(theme.tokens);
    expect([...new Set(varsRead(css + body))].filter((name) => !defined.has(name))).toEqual([]);
    // Each specimen is set in its own style, through every one of its parts.
    for (const t of theme.tokens.filter((x) => x.group === 'text')) {
      const name = tokenVar(t.id);
      expect(body, t.id).toContain(`font-family:var(${name}-family);font-size:var(${name}-size);line-height:var(${name}-line-height);font-weight:var(${name}-weight);letter-spacing:var(${name}-tracking);text-transform:var(${name}-transform)`);
    }
  });

  it('puts the core actions on every ground, marked as a toned section is, with the light button on brand alone', () => {
    const grounds = bands(foundationsSheet(THEMES[0]).body);
    expect(Object.keys(grounds)).toEqual(['default', 'muted', 'inverse', 'brand']);
    for (const [tone, band] of Object.entries(grounds)) {
      for (const c of ['so-btn so-btn--primary', 'so-btn so-btn--secondary', 'so-btn so-btn--text', 'so-link', 'so-rich so-rich--check', 'so-surface fs-card']) expect(band, `${tone}: ${c}`).toContain(`class="${c}`);
      expect(band.includes('so-btn--light'), tone).toBe(tone === 'brand');
    }
  });

  it('measures the contrast pairs and names failing ones, missing core tokens, and escapes what the author wrote', () => {
    const passing = foundationsSheet({ id: 'f', name: 'F', tokens: FOUNDATION_TOKENS, contrastPairs: FOUNDATION_CONTRAST_PAIRS }).body;
    // The Builder measures every pair but those that only repeat Primary text's (a `currentColor` ink at rest on a plain
    // ground), so the sheet counts the pairs it measured.
    const measured = evaluatePairs(FOUNDATION_TOKENS, FOUNDATION_CONTRAST_PAIRS).length;
    expect(measured).toBeGreaterThan(0);
    expect(measured).toBeLessThanOrEqual(FOUNDATION_CONTRAST_PAIRS.length);
    expect(passing).toContain(`${measured} pairs from contrast.ts, none failing`);
    expect(passing).not.toContain('class="fs-fail"');
    expect(passing).not.toContain('Missing core tokens');

    // Pale text fails against the page, the cards and the soft sections (1.1:1), and nothing else.
    const pale = FOUNDATION_TOKENS.map((t) => (t.id === 'color.text' ? { ...t, value: '#eeeeee' } : t)).filter((t) => t.id !== 'shadow.lg' && t.id !== 'radius.sm');
    const failing = foundationsSheet({ id: 'f', name: 'F <&>', description: '"quoted"', tokens: pale, contrastPairs: FOUNDATION_CONTRAST_PAIRS }).body;
    const failedUses = [...failing.matchAll(/<tr class="fs-fail"><td>([^<]+)<\/td>.*?<td>Fails<\/td><\/tr>/g)].map((m) => m[1]);
    expect(failedUses).toEqual(expect.arrayContaining(['Text on the page', 'Text on cards and panels', 'Text on alternate sections']));
    expect(failing).toContain(`<strong>${failedUses.length} failing</strong>`);
    expect(failing).toContain('Missing core tokens (the theme contract): radius.sm, shadow.lg');
    expect(failing).toContain('<h1 class="fs-title">F &lt;&amp;&gt;</h1>');
    expect(failing).toContain('<p class="fs-note">&quot;quoted&quot;</p>');
    expect(failing).toContain('<h2 class="fs-band__title">F &lt;&amp;&gt; on the page</h2>');
  });

  it('prints the body face’s width and the prose and lead measures it gives, once measured', () => {
    const theme = THEMES[0];
    expect(foundationsSheet(theme).body).toContain('are measured from <code class="fs-code">text.body</code> when <code class="fs-code">npm run foundations</code> draws this sheet');
    const narrow = foundationsSheet(theme, { emPerChar: 0.4, fontSize: 20, family: '"Newsreader Variable", Georgia, serif', viewport: 1280 }).body;
    expect(narrow).toContain('<strong class="fs-measure__value">0.400 em</strong> a character: Newsreader Variable at 20.0 px, read at 1280 px');
    // 76 characters × 0.40 ÷ 0.95, and 60 the same way.
    expect(narrow).toContain('<strong class="fs-measure__value">32.0em</strong> for 76 characters on the median line');
    expect(narrow).toContain('<strong class="fs-measure__value">25.3em</strong> for 60 characters');
    const wide = foundationsSheet(theme, { emPerChar: 0.4712, fontSize: 17, family: '"Inter, Display" , system-ui', viewport: 1440 }).body;
    expect(wide).toContain('<strong class="fs-measure__value">0.471 em</strong> a character: Inter, Display at 17.0 px, read at 1440 px');
    expect(wide).toContain('<strong class="fs-measure__value">37.7em</strong> for 76 characters on the median line');
    expect(wide).toContain('<strong class="fs-measure__value">29.8em</strong> for 60 characters');
    expect(wide).not.toContain('did not load');
    expect(foundationsSheet(theme, { emPerChar: 0.47, fontSize: 17, family: 'Inter', viewport: 1280, loaded: false }).body).toContain('(the face did not load: a fallback may have drawn it)');
    // What the browser reports is escaped like everything else the sheet prints.
    expect(foundationsSheet(theme, { emPerChar: 0.4, fontSize: 16, family: '"A<b>&"', viewport: 1280 }).body).toContain('a character: A&lt;b&gt;&amp; at 16.0 px');
  });
});
