/**
 * The design lint (shared/design-lint.ts): every theme's components keep to DESIGN.md's mechanical rules, with each
 * deliberate exception recorded beside it, and each rule finds what it should and nothing near it.
 */
import { describe, expect, it } from 'vitest';
import { THEMES } from '@themes/index';
import { FOUNDATION_TOKENS } from '@themes/foundation/tokens';
import { DESIGN_LINT_RULES, type DesignRuleId, formatFinding, lintComponent, specificity, withoutFallbacks } from '../shared/design-lint';
import { readStylesheet } from '../shared/css-source';

/** A component of the given styles (and markup), as its source. */
const component = (css: string, markup = '<section class="demo so-section"></section>') => `<script>\n\tlet { so_o = undefined } = $props();\n</script>\n\n${markup}\n\n<style>\n${css}\n</style>\n`;
const rules = (css: string, markup?: string) => lintComponent(component(css, markup)).map((f) => f.rule);
const only = (rule: DesignRuleId, css: string, markup?: string) => rules(css, markup).filter((r) => r === rule);

describe('every theme’s components', () => {
  it.each(THEMES.map((t) => [t.id, t] as const))('%s has no design lint errors', (_id, theme) => {
    expect(theme.components.filter((c) => !c.source?.trim()).map((c) => c.componentId)).toEqual([]);
    const errors = theme.components.flatMap((c) =>
      lintComponent(c.source ?? '', { tokens: theme.tokens })
        .filter((f) => f.severity === 'error')
        .map((f) => formatFinding(c.componentId, f))
    );
    expect(errors).toEqual([]);
  });
});

describe('reading a stylesheet', () => {
  it('finds declarations in nested at-rules and rules, past comments and strings, at their place in the source', () => {
    const source = component(`\t/* .ghost { color: #fff; } */\n\t.demo { content: "a;b{c}"; }\n\t@media (min-width: 768px) {\n\t\t@container (width > 30rem) {\n\t\t\t.demo__x {\n\t\t\t\tpadding:\n\t\t\t\t\tvar(--so-space-md);\n\t\t\t}\n\t\t}\n\t}`);
    const sheet = readStylesheet(source);
    expect(sheet.declarations.map((d) => [d.property, d.value])).toEqual([
      ['content', '" "'],
      ['padding', 'var(--so-space-md)']
    ]);
    const padding = sheet.declarations[1];
    expect(padding.block.prelude).toBe('.demo__x');
    expect(padding.block.parents.map((b) => b.prelude)).toEqual(['@media (min-width: 768px)', '@container (width > 30rem)']);
    expect(source.slice(padding.offset, padding.offset + 8)).toBe('padding:');
    expect(sheet.comments.map((c) => c.text)).toEqual(['.ghost { color: #fff; }']);
  });

  it('keeps the strings of a selector and blanks those of a value', () => {
    const sheet = readStylesheet(component(".demo__x:where([aria-current='page']) { content: '#fff'; }"));
    expect(sheet.blocks[0].prelude).toBe(".demo__x:where([aria-current='page'])");
    expect(rules(".demo__x:where([aria-current='page']) { content: '#fff'; }")).toEqual([]);
  });

  it('reads what Svelte reads: not a <style> in a markup comment, all of one with "</style>" in a string or an escape', () => {
    expect(lintComponent(`<!-- <style>.ghost { color: #fff; }</style> -->\n${component('.demo { color: var(--so-color-text); }')}`)).toEqual([]);
    expect(rules('.demo::before { content: "</style>"; color: #fff; }')).toEqual(['literal-colour']);
    expect(rules('.demo:where(.tag\\() { color: currentColor; }\n.demo__x { font-size: 12px; }')).toEqual(['literal-font-size']);
    // A comment beside the colon is neither property nor value; a comment in a string is text.
    expect(rules('.demo { font-size/**/: 12px; }\n.demo__x { font-size /* a: b */ : 12px !important; }')).toEqual(['literal-font-size', 'literal-font-size']);
    expect(rules('.demo::before { content: "/* design-lint-allow nothing */"; }')).toEqual([]);
  });

  it('reads a var() without its fallback', () => {
    expect(withoutFallbacks('var(--so-x, var(--so-y, #fff)) 1px')).toBe('var(--so-x) 1px');
  });

  it('weighs a selector as the browser does, with :where() weighing nothing', () => {
    expect(specificity('.a')).toEqual([0, 1]);
    expect(specificity(':where(.a .b:hover) .c')).toEqual([0, 1]);
    expect(specificity('.a:hover')).toEqual([0, 2]);
    expect(specificity('.a[open] > .b')).toEqual([0, 3]);
    expect(specificity(':global(a.b:where(.c))::after')).toEqual([0, 1]);
    expect(specificity('.a:not(#x)')).toEqual([1, 1]);
    expect(specificity('.a:is(.b, .c.d)')).toEqual([0, 3]);
    expect(specificity('.a::before')).toEqual([0, 1]);
    // Strings in attribute selectors are text, not selectors.
    expect(specificity('.a:where([data-note=")#face"])')).toEqual([0, 1]);
    expect(specificity('.a[data-note="].x"]')).toEqual([0, 2]);
    expect(specificity(':where([data-note="("]) .a.b')).toEqual([0, 2]);
    expect(specificity('.a:has(.b, #c)')).toEqual([1, 1]);
    expect(specificity(':nth-child(2 of .a, .b.c)')).toEqual([0, 3]);
    expect(specificity(':nth-child(2n + 1)')).toEqual([0, 1]);
  });

  it('reports a finding’s line and column', () => {
    const source = component('\t.demo {\n\t\tcolor: #123456;\n\t}');
    const [finding] = lintComponent(source);
    const line = source.split('\n')[finding.line - 1];
    expect(line.slice(finding.column - 1)).toBe('color: #123456;');
  });
});

describe('the rules', () => {
  it('literal-colour: a hex or a colour function with literal channels, never a token, a mix or a fallback', () => {
    expect(only('literal-colour', '.demo { color: #fff; }')).toHaveLength(1);
    expect(only('literal-colour', '.demo { --so-demo-ink: #0a0a0a; }')).toHaveLength(1);
    expect(only('literal-colour', '.demo { box-shadow: 0 1px 2px rgb(0 0 0 / 0.1), 0 4px 8px rgb(0 0 0 / 0.1); }')).toHaveLength(1);
    expect(only('literal-colour', '.demo { background: linear-gradient(hsl(20 10% 90%), transparent); }')).toHaveLength(1);
    expect(only('literal-colour', '.demo { color: oklch(0.6 0.1 250); }')).toHaveLength(1);
    expect(only('literal-colour', '.demo { background-image: url(/sprite.svg#face); }')).toEqual([]);
    expect(only('literal-colour', '.demo { background-image: url(/a.svg#one), url(/b.svg#two); }')).toEqual([]);
    expect(only('literal-colour', '.demo { color: color-mix(in oklch, var(--so-color-brand) 88%, black); border-color: var(--so-x, #fff); outline-color: CanvasText; background: rgb(var(--so-rgb)); }')).toEqual([]);
  });

  it('literal-font-size: a length or a size keyword, never a token, a multiple of one, or em', () => {
    expect(only('literal-font-size', '.demo { font-size: 1.2rem; }')).toHaveLength(1);
    expect(only('literal-font-size', '.demo { font-size: max(var(--so-text-body-size), 16px); }')).toHaveLength(1);
    expect(only('literal-font-size', '.demo { font-size: small; }')).toHaveLength(1);
    expect(only('literal-font-size', '.demo { font: 600 14px/1.4 sans-serif; }')).toHaveLength(1);
    expect(only('literal-font-size', '.demo { font-size: xxx-large; }')).toHaveLength(1);
    expect(only('literal-font-size', '.demo { font-size: 4vw; }')).toHaveLength(1);
    expect(only('literal-font-size', '.demo { font: 1em/24px system-ui; }')).toEqual([]);
    expect(only('literal-font-size', '.demo { font-size: var(--so-text-h3-size); }\n.demo__a { font-size: calc(var(--so-text-body-size) * 0.95); }\n.demo__b { font-size: 1.25em; font: inherit; }')).toEqual([]);
  });

  it('literal-tracking: a length, never a token, zero or a reset', () => {
    expect(only('literal-tracking', '.demo { letter-spacing: -0.02em; }')).toHaveLength(1);
    expect(only('literal-tracking', '.demo { letter-spacing: 1px; }')).toHaveLength(1);
    expect(only('literal-tracking', '.demo { letter-spacing: 5%; }')).toHaveLength(1);
    expect(only('literal-tracking', '.demo { letter-spacing: 0em; }')).toEqual([]);
    expect(only('literal-tracking', '.demo { letter-spacing: var(--so-text-h2-tracking); }\n.demo__a { letter-spacing: inherit; }\n.demo__b { letter-spacing: 0; }\n.demo__c { letter-spacing: normal; }')).toEqual([]);
  });

  it('transition-all: all, said or implied, never named properties or none', () => {
    expect(only('transition-all', '.demo { transition: all 150ms ease; }')).toHaveLength(1);
    expect(only('transition-all', '.demo { transition: 150ms; }')).toHaveLength(1);
    expect(only('transition-all', '.demo { transition-property: color, all; }')).toHaveLength(1);
    expect(only('transition-all', '.demo { transition: ease 150ms; }')).toHaveLength(1);
    expect(only('transition-all', '.demo { transition: color 150ms, 150ms ease; }')).toHaveLength(1);
    expect(only('transition-all', '.demo { transition: 150ms ALLOW-DISCRETE; }')).toHaveLength(1);
    expect(only('transition-all', '.demo { transition: all 150ms var(--so-ease, ease); }')).toHaveLength(1);
    expect(only('transition-all', '.demo { transition: color 150ms cubic-bezier(0.2, 0, 0, 1), background-color 150ms; }\n.demo__a { transition: none; }\n.demo__b { transition: 150ms color; }\n.demo__c { transition: var(--so-x) 150ms; }')).toEqual([]);
  });

  it('opacity-hover: a fade on hover, never a reveal to full or a fade at rest', () => {
    expect(only('opacity-hover', '@media (hover: hover) { .demo:where(:hover) { opacity: 0.8; } }')).toHaveLength(1);
    expect(only('opacity-hover', '@media (hover: hover) { .demo:where(:hover) { opacity: 1; } }\n.demo__a { opacity: 0.6; }\n.demo__b:where(:not(:hover)) { opacity: 0.5; }')).toEqual([]);
    expect(only('opacity-hover', '@media (hover: hover) { .demo:where(:hover) { & .demo__x { opacity: 0.7; } } }')).toHaveLength(1);
    expect(only('opacity-hover', '.demo:where([data-note=":hover"]) { opacity: 0.8; }')).toEqual([]);
    expect(only('opacity-hover', '@media (hover: hover) { .demo:where(:hover) { opacity: 0.95; } }')).toHaveLength(1);
  });

  it('hover-guard: a hover outside @media (hover: hover), however its context is written', () => {
    expect(only('hover-guard', '.demo:where(:hover) { color: var(--so-color-text); }')).toHaveLength(1);
    expect(only('hover-guard', ':where(.demo:hover) :global(.demo__x) { color: var(--so-color-text); }')).toHaveLength(1);
    // An alternative without the feature lets the rule run on a device that cannot hover.
    expect(only('hover-guard', '@media (hover: hover), (min-width: 64rem) { .demo:where(:hover) { color: var(--so-color-text); } }')).toHaveLength(1);
    expect(only('hover-guard', '@container card (min-width: 30rem) { @media (hover: hover) { .demo:where(:hover) { color: var(--so-color-text); } } }')).toEqual([]);
    expect(only('hover-guard', '@media (min-width: 768px) and (hover: hover) { .demo:where(:hover) { color: var(--so-color-text); } }')).toEqual([]);
    expect(only('hover-guard', '.demo:where(:not(:hover)) { color: var(--so-color-text); }')).toEqual([]);
    expect(only('hover-guard', '@media (hover: hover) or (min-width: 64rem) { .demo:where(:hover) { color: var(--so-color-text); } }')).toHaveLength(1);
    expect(only('hover-guard', '@media (width > 1px) and (not (hover: hover)) { .demo:where(:hover) { color: var(--so-color-text); } }')).toHaveLength(1);
    expect(only('hover-guard', '@media ((hover: hover) and ((color) or (monochrome))) { .demo:where(:hover) { color: var(--so-color-text); } }')).toEqual([]);
    expect(only('hover-guard', '@media (any-hover: hover) { .demo:where(:hover) { color: var(--so-color-text); } }')).toEqual([]);
    // An `or` in parentheses is still an alternative; a `not` of something else, or a type, takes nothing away.
    expect(only('hover-guard', '@media ((hover: hover) or (min-width: 1px)) { .demo:where(:hover) { color: var(--so-color-text); } }')).toHaveLength(1);
    expect(only('hover-guard', '@media not screen and (hover: hover) { .demo:where(:hover) { color: var(--so-color-text); } }')).toHaveLength(1);
    const guarded = ['(hover: hover) and (not (width > 1000px))', 'only screen and (hover: hover)', '(hover)', '(HOVER: HOVER), print and (hover: hover)'];
    guarded.push('(hover:hover)and (color)', '(hover:hover)or (any-hover:hover)', '(hover: hover)\nand\n(color)');
    for (const query of guarded) expect(only('hover-guard', `@MEDIA ${query} { .demo:where(:hover) { color: var(--so-color-text); } }`), query).toEqual([]);
  });

  it('physical-direction: an inline side by name, a value or a lopsided shorthand, never a mirrored pair or a logical one', () => {
    expect(only('physical-direction', '.demo { margin-left: var(--so-space-md); }')).toHaveLength(1);
    expect(only('physical-direction', '.demo { text-align: right; }')).toHaveLength(1);
    expect(only('physical-direction', '.demo { float: left; }')).toHaveLength(1);
    expect(only('physical-direction', '.demo { padding: 0 var(--so-space-md) 0 0; }')).toHaveLength(1);
    expect(only('physical-direction', '.demo { clear: left; }\n.demo__a { clear: right; }')).toHaveLength(2);
    // A pair mirrors only at the same importance.
    expect(only('physical-direction', '.demo { margin-left: 8px !important; margin-right: 8px; }')).toHaveLength(2);
    expect(only('physical-direction', '.demo { margin-left: 8px; margin-right: 8px; }')).toEqual([]);
    expect(only('physical-direction', '.demo { left: 0; right: 0; }\n.demo__a { margin-inline-start: auto; text-align: end; float: inline-start; padding: 0 var(--so-space-md); top: 0; }')).toEqual([]);
  });

  it('selector-weight: more than one class, or an ID, outside :where()', () => {
    expect(only('selector-weight', '.demo__item[open] > .demo__summary { color: var(--so-color-text); }')).toHaveLength(1);
    expect(only('selector-weight', '.demo:disabled { color: var(--so-color-text); }')).toHaveLength(1);
    expect(only('selector-weight', '.demo:not(#none) { color: var(--so-color-text); }')).toHaveLength(1);
    expect(only('selector-weight', ':where(.demo__item[open]) > .demo__summary, :where(.demo) :global(.demo__icon)::after { color: var(--so-color-text); }')).toEqual([]);
    // A nested rule weighs its parent where its `&` stands, or before it.
    expect(only('selector-weight', '.demo { & .demo__x { color: var(--so-color-text); } }')).toHaveLength(1);
    expect(only('selector-weight', '.demo { & + & { color: var(--so-color-text); } }')).toHaveLength(1);
    expect(only('selector-weight', '.demo { .demo__x { color: var(--so-color-text); } }')).toHaveLength(1);
    expect(only('selector-weight', '.demo { :nth-child(2 of &) { color: var(--so-color-text); } }')).toHaveLength(1);
    expect(only('selector-weight', '.demo { &, /**/ :where(&) .demo__x { color: var(--so-color-text); } }')).toEqual([]);
    expect(only('selector-weight', '.demo__x { :where(&) .demo__y { color: var(--so-color-text); } }')).toEqual([]);
  });

  it('motion-guard: movement outside no-preference with no reset under reduce, never a change of tone', () => {
    expect(only('motion-guard', '.demo { transition: rotate 150ms cubic-bezier(0.2, 0, 0, 1); }')).toHaveLength(1);
    expect(only('motion-guard', '.demo { animation: demo-in 250ms cubic-bezier(0.16, 1, 0.3, 1); }')).toHaveLength(1);
    expect(only('motion-guard', '.demo { transition: color 150ms cubic-bezier(0.2, 0, 0, 1); }')).toEqual([]);
    expect(only('motion-guard', '@media (prefers-reduced-motion: no-preference) { .demo { transition: rotate 150ms cubic-bezier(0.2, 0, 0, 1); } }')).toEqual([]);
    expect(only('motion-guard', '.demo { transition: rotate 150ms cubic-bezier(0.2, 0, 0, 1); }\n@media (prefers-reduced-motion: reduce) { .demo { transition: none; } }')).toEqual([]);
    // A reset of the moved property itself, on a rule for the same element in a state.
    expect(only('motion-guard', '.demo { transition: scale 150ms cubic-bezier(0.2, 0, 0, 1); }\n.demo:where(:active) { scale: 0.9; }\n@media (prefers-reduced-motion: reduce) { .demo:where(:active) { scale: none; } }')).toEqual([]);
    // A rule under reduce that keeps the movement, or touches something else, or another element, resets nothing.
    expect(only('motion-guard', '.demo { transition: rotate 150ms; }\n@media (prefers-reduced-motion: reduce) { .demo { transition: rotate 500ms; } }')).toHaveLength(2);
    expect(only('motion-guard', '.demo { transition: transform 150ms; }\n@media (prefers-reduced-motion: reduce) { .demo { transition-delay: 0s; } }')).toHaveLength(1);
    expect(only('motion-guard', ':where(.a) .demo { transition: transform 150ms; }\n@media (prefers-reduced-motion: reduce) { :where(.b) .demo { transition: none; } }')).toHaveLength(1);
    // A delay is not a duration, and a longhand moves only for a duration its rule sets.
    expect(only('motion-guard', '.demo { transition: transform 0s 150ms; }\n.demo__a { transition-property: transform; transition-duration: 0s; }')).toEqual([]);
    expect(only('motion-guard', '.demo { transition-property: transform; transition-duration: 150ms; }')).toHaveLength(1);
    expect(only('motion-guard', '.demo { animation-name: demo-in; animation-duration: 250ms; }')).toHaveLength(1);
    // Each longhand name moves for the duration at its own place in the list.
    expect(only('motion-guard', '.demo { transition-property: transform, color; transition-duration: 0s, 150ms; }')).toEqual([]);
    expect(only('motion-guard', '.demo { animation-name: none, demo-in; animation-duration: 150ms, 0s; }')).toEqual([]);
    // A duration a function hides may move.
    expect(only('motion-guard', '.demo { --so-d: 1s; animation: drift var(--so-d) infinite; }')).toHaveLength(1);
    expect(only('motion-guard', '.demo { transition-property: transform; transition-duration: var(--so-d); }')).toHaveLength(1);
    expect(only('motion-guard', '.demo { animation: drift calc(1s + 1s); }')).toHaveLength(1);
    // A keyword taken twice is the second time a name; a lone iteration count names nothing.
    expect(only('motion-guard', '.demo { animation: 1s infinite infinite; }')).toHaveLength(1);
    expect(only('motion-guard', '.demo { animation: 1s .5; }')).toEqual([]);
    // Resets that cancel: a still duration (important or not) or none.
    for (const reset of ['transition-duration: 0s !important', 'transition: none', 'transition-property: none', 'transition: transform 0.01ms'])
      expect(only('motion-guard', `.demo { transition: transform 150ms; }\n@media (prefers-reduced-motion: reduce) { .demo { ${reset}; } }`), reset).toEqual([]);
    expect(only('motion-guard', '.demo { animation: drift 1s; }\n@media (prefers-reduced-motion: reduce) { .demo { animation-duration: 0s; } }')).toEqual([]);
    // Resets that do not: on a child, on another attribute value, under a negated query, before the movement, of unknown length.
    // Resets that do not, each leaving the movement's own finding: on a child, on another attribute value, on one
    // state of the element or one selector of its list, under a negated or narrower query, before the movement or
    // weaker than it, under another parent; and a reset that itself moves, found as well.
    const notReset = [
      ['.demo { animation: drift 1s infinite; }', '@media (prefers-reduced-motion: reduce) { .demo:where(:focus) > :where(.child) { animation: none; } }'],
      ['.demo[data-state="open"] { animation: drift 1s; }', '@media (prefers-reduced-motion: reduce) { .demo[data-state="idle"] { animation: none; } }'],
      ['.demo { animation: drift 1s; }', '@media (prefers-reduced-motion: reduce) { .demo:where(:focus) { animation: none; } }'],
      ['.demo, .demo__x { animation: drift 1s; }', '@media (prefers-reduced-motion: reduce) { .demo, .demo__x:where(:focus) { animation: none; } }'],
      ['.demo { animation: drift 1s; }', '@media not (prefers-reduced-motion: reduce) { .demo { animation: none; } }'],
      ['.demo { animation: drift 1s; }', '@media print and (prefers-reduced-motion: reduce) { .demo { animation: none; } }'],
      ['@media (prefers-reduced-motion: reduce) { .demo { animation: none; } }', '.demo { animation: drift 1s; }'],
      ['.demo { animation: drift 1s !important; }', '@media (prefers-reduced-motion: reduce) { .demo { animation: none; } }'],
      ['.a { & .demo { animation: drift 1s; } }', '@media (prefers-reduced-motion: reduce) { .b { & .demo { animation: none; } } }']
    ];
    for (const [a, b] of notReset) expect(only('motion-guard', `${a}\n${b}`), b).toHaveLength(1);
    expect(only('motion-guard', '.demo { transition: transform 150ms; }\n@media (prefers-reduced-motion: reduce) { .demo { transition: transform calc(1s + 1s); } }')).toHaveLength(2);
    // Resets that do: an earlier important one, a list in another order, a reset of the element less its state.
    expect(only('motion-guard', '@media (prefers-reduced-motion: reduce) { .demo { animation: none !important; } }\n.demo { animation: drift 1s; }')).toEqual([]);
    expect(only('motion-guard', '.a, .b { animation: drift 1s; }\n@media (prefers-reduced-motion: reduce) { .b, .a { animation: none; } }')).toEqual([]);
    expect(only('motion-guard', '.demo { scale: 0.5; transition: scale 150ms; }\n.demo:where(.is-on) { scale: 1; }\n@media (prefers-reduced-motion: reduce) { .demo { scale: none; } }')).toEqual([]);
    expect(only('motion-guard', '.demo { scale: 0.5; transition: scale 150ms; }\n.demo:where(.is-on) { scale: 1; }\n@media (prefers-reduced-motion: reduce) { .demo:where(.is-on) { scale: none; } }')).toHaveLength(1);
    // A rule's movement is read from its shorthand and longhands together, with the browser's defaults.
    expect(only('motion-guard', '.demo { animation: drift; animation-duration: 1s; }')).toHaveLength(1);
    expect(only('motion-guard', '.demo { transition-duration: 1s; }')).toHaveLength(1);
    expect(only('motion-guard', '.demo { transition: width 1s; }')).toHaveLength(1);
    expect(only('motion-guard', '.demo { transition-property: color, opacity, transform; transition-duration: 1s, 0s; }')).toHaveLength(1);
    expect(only('motion-guard', '.demo { transition-property: transform; transition-duration: +0s; }')).toEqual([]);
    expect(only('motion-guard', '.demo { transition-property: transform; transition-duration: 1e0s; }')).toHaveLength(1);
    expect(only('motion-guard', '.demo { transition: scale 150ms; }\n@media all and (prefers-reduced-motion: reduce) { .demo { transition: none; } }')).toEqual([]);
    // Found, and allowed, where the movement is named, though a later longhand retimes it.
    expect(rules('.demo {\n\t/* design-lint-allow motion-guard: a press that must be felt */\n\ttransition: transform 150ms;\n\ttransition-duration: 80ms;\n}')).toEqual([]);
    // A state that only retimes its element's own transition is that rule's movement.
    expect(only('motion-guard', '.demo { transition: color 150ms; }\n.demo:where(:active) { transition-duration: 80ms; }')).toEqual([]);
    // A literal delay beside a hidden duration, or a duration in calc() with no property, still moves.
    expect(only('motion-guard', '.demo { --so-d: 1s; transition: transform var(--so-d) 0s cubic-bezier(0.2, 0, 0, 1); }')).toHaveLength(1);
    expect(only('motion-guard', '.demo { transition: calc(1s + 1s) steps(4, end); }')).toHaveLength(1);
    expect(only('transition-all', '.demo { transition: calc(1s + 1s) steps(4, end); }')).toHaveLength(1);
    // An `or` in parentheses does not guard.
    expect(only('motion-guard', '@media ((prefers-reduced-motion: no-preference) or (min-width: 1px)) { .demo { animation: drift 1s infinite; } }')).toHaveLength(1);
  });

  it('literal-font-weight and weight-budget: a weight of the component’s own, four weights, or two less than 100 apart', () => {
    expect(only('literal-font-weight', '.demo { font-weight: 550; }')).toHaveLength(1);
    expect(only('literal-font-weight', '.demo { font-weight: var(--so-text-h3-weight); }\n.demo__a { font-weight: inherit; }')).toEqual([]);
    const tokens = { tokens: FOUNDATION_TOKENS };
    const weights = (css: string) => lintComponent(component(css), tokens).filter((f) => f.rule === 'weight-budget');
    // Foundation's h3 is 600: 550 beside it is too close.
    expect(weights('.demo { font-weight: var(--so-text-h3-weight); }\n.demo__a { font-weight: 550; }')).toHaveLength(1);
    expect(weights('.demo { font-weight: var(--so-text-h3-weight); }\n.demo__a { font-weight: var(--so-text-body-weight); }')).toEqual([]);
    expect(weights('.demo { font-weight: 300; }\n.demo__a { font-weight: 400; }\n.demo__b { font-weight: 500; }\n.demo__c { font-weight: 700; }')).toHaveLength(1);
    // The literal the heavier of the pair, and two text styles close together (the theme's choice: Foundation's 550 button and 600 h3).
    expect(weights('.demo { font-weight: var(--so-text-h3-weight); }\n.demo__a { font-weight: 650; }')).toHaveLength(1);
    expect(weights('.demo { font-weight: var(--so-text-h3-weight); }\n.demo__a { font-weight: var(--so-text-button-weight); }')).toEqual([]);
    expect(only('literal-font-weight', '.demo { font-weight: bold; }\n.demo__a { font-weight: bolder; }\n.demo__b { font-weight: lighter; }')).toHaveLength(3);
  });

  it('spacing-budget and spacing-grid: six space values at one size, or a length off the grid', () => {
    const six = '.demo__a { padding: var(--so-space-xs) var(--so-space-sm); gap: var(--so-space-md); }\n.demo__b { margin-block: var(--so-space-lg) var(--so-space-xl); }';
    expect(only('spacing-budget', six)).toEqual([]);
    expect(only('spacing-budget', `${six}\n@media (min-width: 1024px) { .demo__c { gap: var(--so-space-2xl); } }`)).toHaveLength(1);
    // Section padding and gutters are the theme's, and do not count.
    expect(only('spacing-budget', `${six}\n.demo { padding-block: var(--so-space-section); padding-inline: var(--so-container-gutter); }`)).toEqual([]);
    expect(only('spacing-grid', '.demo { margin-block-start: 5px; }')).toHaveLength(1);
    expect(only('spacing-grid', '.demo { margin-block-start: -1px; gap: 12px; }')).toEqual([]);
    expect(only('spacing-grid', '.demo { margin-block-start: -5px; }\n.demo__a { padding: 3px; }')).toHaveLength(2);
    expect(only('spacing-budget', '.demo__a { padding: 4px 8px; gap: 12px; }\n.demo__b { margin-block: 16px 20px; row-gap: 24px; }')).toHaveLength(1);
  });

  it('literal-radius and radius-budget: a literal radius, or four radius tokens', () => {
    expect(only('literal-radius', '.demo { border-radius: 12px; }')).toHaveLength(1);
    expect(only('literal-radius', '.demo { border-radius: var(--so-radius-md); }\n.demo__a { border-radius: calc(var(--so-radius-lg) - var(--so-space-xs)); }\n.demo__b { border-radius: 0; }')).toEqual([]);
    expect(only('literal-radius', '.demo { border-radius: 50%; }')).toHaveLength(1);
    const three = '.demo { border-radius: var(--so-radius-sm); }\n.demo__a { border-radius: var(--so-radius-md); }\n.demo__b { border-radius: var(--so-radius-lg); }';
    expect(only('radius-budget', three)).toEqual([]);
    expect(only('radius-budget', `${three}\n.demo__c { border-radius: var(--so-radius-pill); }`)).toHaveLength(1);
    expect(only('radius-budget', `${three}\n.demo__c { border-start-start-radius: var(--so-radius-pill); }`)).toHaveLength(1);
  });

  it('shadow-elevation: one literal layer, or a layer lit from below, never a token, an inset or a ring', () => {
    expect(only('shadow-elevation', '.demo { box-shadow: 0 4px 12px color-mix(in srgb, var(--so-color-text) 10%, transparent); }')).toHaveLength(1);
    expect(only('shadow-elevation', '.demo { box-shadow: 0 1px 2px var(--so-x), 0 -4px 8px var(--so-x); }')).toHaveLength(1);
    expect(only('shadow-elevation', '.demo { box-shadow: 0 -4px 8px var(--so-x), 0 1px 2px var(--so-x); }')).toHaveLength(1);
    expect(only('shadow-elevation', '.demo { box-shadow: 0 -1px 2px var(--so-x), 0 1px 2px var(--so-x); }')).toHaveLength(1);
    expect(only('shadow-elevation', '.demo { box-shadow: var(--so-shadow-md); }\n.demo__a { box-shadow: inset 0 0 0 1px var(--so-color-border); }\n.demo__b { box-shadow: 0 0 0 1px var(--so-x), inset 0 1px 0 var(--so-x); }\n.demo__c { box-shadow: 0 1px 2px var(--so-x), 0 4px 8px var(--so-x); }')).toEqual([]);
  });

  it('linear-motion: linear easing in a transition or animation', () => {
    expect(only('linear-motion', '@media (prefers-reduced-motion: no-preference) { .demo { animation: demo-drift 40s linear infinite; } }')).toHaveLength(1);
    expect(only('linear-motion', '.demo { transition: color 150ms linear; }\n.demo__a { transition-timing-function: linear; }\n.demo__b { animation-timing-function: linear; }')).toHaveLength(3);
    expect(only('linear-motion', '.demo { transition: color 150ms cubic-bezier(0.2, 0, 0, 1); }')).toEqual([]);
  });

  it('primary-count: two links drawn as the primary action', () => {
    const link = '<SoLink link={a} appearance="primary">A</SoLink>';
    expect(only('primary-count', '', `<section class="demo">${link}${link}</section>`)).toHaveLength(1);
    expect(only('primary-count', '', `<section class="demo">${link}<SoLink link={b} appearance="secondary">B</SoLink></section>`)).toEqual([]);
    expect(only('primary-count', '', `<section class="demo"><SoLink link={a} appearance='primary'>A</SoLink><SoLink link={b} appearance={'primary'}>B</SoLink></section>`)).toHaveLength(1);
    expect(only('primary-count', '', `<section class="demo">${link}<SoLink link={b} appearance={\`primary\`}>B</SoLink></section>`)).toHaveLength(1);
    expect(only('primary-count', '', `<section class="demo">${link}<!-- ${link} --></section>`)).toEqual([]);
  });

  it('gives every rule a section and a rationale', () => {
    for (const [id, rule] of Object.entries(DESIGN_LINT_RULES)) {
      expect(rule.section, id).toMatch(/^§\d/);
      expect(rule.rationale.length, id).toBeGreaterThan(20);
    }
  });
});

describe('allowances', () => {
  it('cover the declaration or rule they precede, and nothing else', () => {
    const declaration = '.demo {\n\t/* design-lint-allow literal-font-size: the phone floor */\n\tfont-size: 16px;\n\tletter-spacing: 1px;\n}';
    expect(rules(declaration)).toEqual(['literal-tracking']);
    const rule = '/* design-lint-allow literal-font-size literal-tracking: a mark at its own size */\n.demo { font-size: 16px; letter-spacing: 1px; }\n.demo__a { font-size: 12px; }';
    expect(rules(rule)).toEqual(['literal-font-size']);
    const nested = '/* design-lint-allow hover-guard: opens a submenu without scripts */\n@media (min-width: 768px) {\n\t.demo:where(:hover) { color: var(--so-color-text); }\n}';
    expect(rules(nested)).toEqual([]);
    const stacked = '/* design-lint-allow literal-font-size: a */\n/* design-lint-allow literal-tracking: b */\n.demo { font-size: 14px; letter-spacing: 1px; }';
    expect(rules(stacked)).toEqual([]);
  });

  it('cover the whole component when they say so, for the counts', () => {
    const css = '/* design-lint-allow-component spacing-grid: seams */\n.demo { margin-block-start: 5px; }\n.demo__a { margin-block-start: 7px; }';
    expect(rules(css)).toEqual([]);
    const counted = '.demo__a { padding: 4px 8px; gap: 12px; }\n.demo__b { margin-block: 16px 20px; row-gap: 24px; }';
    expect(rules(counted)).toEqual(['spacing-budget']);
    expect(rules(`/* design-lint-allow-component spacing-budget: a dense table */\n${counted}`)).toEqual([]);
    expect(rules(`${counted}\n/* design-lint-allow-component spacing-budget: a dense table */`)).toEqual([]);
    // A plain allowance has no declaration to attach a count to.
    expect(rules(`/* design-lint-allow spacing-budget: a dense table */\n${counted}`)).toEqual(['bad-allowance', 'spacing-budget']);
  });

  it('cover only the next node among their siblings: never from inside a value, nor past a statement', () => {
    expect(rules('.demo { color: /* design-lint-allow literal-font-size: misplaced */ currentColor; font-size: 12px; }')).toEqual(['bad-allowance', 'literal-font-size']);
    expect(rules('/* design-lint-allow literal-font-size: misplaced */\n@layer demo;\n.demo { font-size: 12px; }')).toEqual(['bad-allowance', 'literal-font-size']);
    expect(rules('@media /* design-lint-allow hover-guard: misplaced */ print { .demo:where(:hover) { color: currentColor; } }')).toEqual(['bad-allowance', 'hover-guard']);
  });

  it('are errors themselves without a reason, naming no rule or an unknown one, or covering nothing', () => {
    expect(rules('.demo {\n\t/* design-lint-allow literal-font-size */\n\tfont-size: 16px;\n}')).toEqual(['bad-allowance']);
    expect(rules('/* design-lint-allow: why */\n.demo { color: var(--so-color-text); }')).toEqual(['bad-allowance']);
    expect(rules('/* design-lint-allow literal-fontsize: typo */\n.demo { font-size: 16px; }')).toEqual(['bad-allowance', 'literal-font-size']);
    expect(rules('/* design-lint-allow LITERAL-FONT-SIZE: shouting */\n.demo { font-size: 16px; }')).toEqual(['bad-allowance', 'literal-font-size']);
    expect(rules('/* DESIGN-LINT-ALLOW literal-font-size: a loud prefix is still one */\n.demo { font-size: 16px; }')).toEqual([]);
    expect(rules('.demo {\n\t/* design-lint-allow literal-font-size:   */\n\tfont-size: 16px;\n}')).toEqual(['bad-allowance']);
    // Each rule a directive names must cover something.
    expect(rules('/* design-lint-allow literal-font-size literal-tracking: one of two */\n.demo { font-size: 12px; }')).toEqual(['bad-allowance']);
    expect(rules('/* design-lint-allow literal-font-size: stale */\n.demo { font-size: var(--so-text-h3-size); }')).toEqual(['bad-allowance']);
    expect(lintComponent(component('/* design-lint-allow literal-font-size: stale */\n.demo { color: var(--so-color-text); }')).map((f) => [f.rule, f.severity])).toEqual([['bad-allowance', 'error']]);
  });
});
