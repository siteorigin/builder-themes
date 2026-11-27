/**
 * The theme's forms are code the Builder's editor reads: it finds their service settings, field names and checks by
 * the snippets their source carries. A restyle of the forms must keep every one of them, and compile cleanly.
 */
import { describe, expect, it } from 'vitest';
import { compile } from 'svelte/compiler';
import { formRefusesClashes, formRefusesUnchoosable, namesFormFields, offersFormChoices, readsFormServices } from '@catalogue/foundation/form';
import { loadComponent } from '@themes/foundation/components';

const contactForm = loadComponent('contact.form');
const signupForm = loadComponent('block.signup');

describe.each([contactForm, signupForm].map((d) => [d.componentId, d] as const))('%s', (_id, def) => {
  it('keeps the source the editor recognises', () => {
    expect(readsFormServices(def)).toBe(true);
    expect(namesFormFields(def)).toBe(true);
    expect(formRefusesClashes(def)).toBe(true);
    expect(offersFormChoices(def)).toBe(true);
    expect(formRefusesUnchoosable(def)).toBe(true);
  });

  it('compiles for the server and the browser without warnings', () => {
    for (const generate of ['server', 'client'] as const) {
      const { warnings } = compile(def.source!, { filename: 'Form.svelte', generate, runes: true });
      expect(warnings.map((w) => w.code)).toEqual([]);
    }
  });
});
