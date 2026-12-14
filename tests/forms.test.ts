/**
 * A theme's forms are code Studio's editor reads: it finds their service settings, field names and checks by the
 * snippets their source carries. Every theme's forms (its components implementing a form contract) must keep every
 * one of them, and compile cleanly (helpers/theme-checks.ts).
 */
import { describe, expect, it } from 'vitest';
import { FORM_CONTRACTS } from '@shared/form-contract';
import { FOUNDATION_PACK, THEMES } from '@themes/index';
import { formProblems } from './helpers/theme-checks';

describe.each(THEMES.map((t) => [t.id, t] as const))('%s forms', (_id, theme) => {
  it('keep the source the editor recognises, and compile for the server and the browser without warnings', () => {
    expect(formProblems(theme)).toEqual([]);
  });
});

/**
 * A closed dropdown shows one line of its answer. Every theme's contact form writes out in full, under the dropdown, an
 * answer it cuts short (#242): each dropdown measures its answer, and the readback is shown to the eye alone (the
 * dropdown already names its answer to a screen reader) and wraps, however long the answer.
 */
describe.each(THEMES.map((t) => [t.id, t] as const))("%s contact form's dropdowns", (_id, theme) => {
  const source = theme.components.find((c) => c.componentId === 'contact.form')?.source ?? '';
  it.skipIf(!source.includes('<select'))('write out an answer the closed dropdown cuts short', () => {
    // A tag runs to the line that closes it: its attributes hold arrow functions.
    const selects = source.match(/<select\b[\s\S]*?\n\s*>/g) ?? [];
    expect(selects.length).toBeGreaterThan(0);
    for (const tag of selects) expect(tag).toContain('{@attach readBack(i)}');
    expect(source).toMatch(/<\/select>\s*(<\/span>\s*)?\{#if chosen\[i\]\}<span class="so-form__chosen" aria-hidden="true">\{chosen\[i\]\}<\/span>\{\/if\}/);
    expect(source).toMatch(/const readBack = \(i\) => \(select\) => \{/);
    expect(source).toMatch(/function cutShort\(select, label\)/);
    const rule = source.match(/\n\t\.so-form__chosen \{[^}]*\}/)?.[0] ?? '';
    expect(rule).toContain('display: block');
    expect(rule).toContain('overflow-wrap: anywhere');
  });
});

describe("Foundation's forms", () => {
  it('implement every form contract', () => {
    expect(FOUNDATION_PACK.components.map((c) => c.componentId).filter((id) => FORM_CONTRACTS.includes(id))).toEqual([...FORM_CONTRACTS]);
  });
});
