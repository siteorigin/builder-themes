/**
 * A theme's forms are code the Builder's editor reads: it finds their service settings, field names and checks by the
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

describe("Foundation's forms", () => {
  it('implement every form contract', () => {
    expect(FOUNDATION_PACK.components.map((c) => c.componentId).filter((id) => FORM_CONTRACTS.includes(id))).toEqual([...FORM_CONTRACTS]);
  });
});
