/**
 * Sample-default annotations across every theme's manifests: every mark obeys the Builder's schema rules, survives a
 * pack build and load on every theme, leaves existing placements compatible across theme updates, and distinguishes
 * illustrative studio copy and item stubs from ready-to-publish UI labels.
 */
import { afterAll, describe, expect, it, vi } from 'vitest';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import type { ComponentDefinition, ListProp, ObjectProp } from '@shared/types';
import { createStarterState } from '@catalogue/starters';
import { listThemes, registerPacks } from '@catalogue/index';
import { contractConflicts, themeUpdates } from '@engine/theme-updates';
import { FOUNDATION_PACK, THEMES } from '@themes/index';
import { loadedRelease } from './helpers/release';
import { componentOf } from './helpers/contract';
import { sampleDefaultProblems } from './helpers/theme-checks';

// Releases encode their sample pictures with sharp; the stand-in makes the same files without the native library.
vi.mock('sharp', () => import('./helpers/sharp-stand-in'));

const dirs: string[] = [];
afterAll(() => dirs.splice(0).forEach((d) => rmSync(d, { recursive: true, force: true })));

function stripSampleMarks(def: ComponentDefinition): ComponentDefinition {
  const copy = structuredClone(def);
  for (const prop of Object.values(copy.properties)) {
    delete (prop as { sampleDefault?: true }).sampleDefault;
    if ('fields' in prop && prop.fields) {
      for (const field of Object.values(prop.fields)) delete (field as { sampleDefault?: true }).sampleDefault;
    }
  }
  return copy;
}

describe('sample-default annotations', () => {
  it.each(THEMES.map((t) => [t.id, t] as const))('%s marks sample defaults where they may stand, never on an empty default, and on every seeded non-form list', (_id, theme) => {
    expect(sampleDefaultProblems(theme)).toEqual([]);
  });

  it('distinguishes illustrative defaults and item stubs from ready-to-publish UI labels', () => {
    const get = (id: string) => componentOf(FOUNDATION_PACK, id)!;

    // Illustrative copy, seeded rows, object fields and table defaults are marked.
    const testimonials = get('testimonials.grid').properties;
    expect(testimonials.heading).toMatchObject({ sampleDefault: true });
    expect(testimonials.lead).toMatchObject({ sampleDefault: true });
    expect(testimonials.items).toMatchObject({
      sampleDefault: true,
      fields: { quote: { sampleDefault: true }, name: { sampleDefault: true } }
    });

    const logos = get('logos.strip').properties;
    expect(logos.heading).toMatchObject({ sampleDefault: true });
    expect(logos.logos).toMatchObject({ sampleDefault: true, fields: { name: { sampleDefault: true } } });

    const compare = get('pricing.compare').properties;
    expect((compare.planOne as ObjectProp).fields.name).toMatchObject({ sampleDefault: true });
    expect((compare.planOne as ObjectProp).fields.price).toMatchObject({ sampleDefault: true });
    expect((compare.planTwo as ObjectProp).fields.period.sampleDefault).toBeUndefined();
    expect((compare.planThree as ObjectProp).fields.price.sampleDefault).toBeUndefined();
    expect((compare.planThree as ObjectProp).fields.period).toMatchObject({ sampleDefault: true });
    // The fourth plan starts empty, hidden until it is named, so none of its words are sample text.
    expect((compare.planFour as ObjectProp & { default: { name: string } }).default.name).toBe('');
    expect((compare.planFour as ObjectProp).fields.name.default).toBe('');
    expect(Object.values((compare.planFour as ObjectProp).fields).filter((f) => (f as { sampleDefault?: true }).sampleDefault)).toEqual([]);
    expect((compare.planOne as ObjectProp).fields.actionLabel.sampleDefault).toBeUndefined();
    expect((compare.highlightLabel as { sampleDefault?: true }).sampleDefault).toBeUndefined();
    expect((compare.includedLabel as { sampleDefault?: true }).sampleDefault).toBeUndefined();
    expect((compare.excludedLabel as { sampleDefault?: true }).sampleDefault).toBeUndefined();

    expect(get('data.table').properties.table).toMatchObject({ sampleDefault: true });
    // The Table block's sample table is marked and shown in full. Its caption starts empty, for the column or design
    // around it to name the table, and so is unmarked, as is its switch.
    const table = get('block.table').properties;
    expect(table.table).toMatchObject({ type: 'table', sampleDefault: true, published: true });
    expect(table.caption).toMatchObject({ type: 'string', default: '' });
    expect((table.caption as { sampleDefault?: true }).sampleDefault).toBeUndefined();
    expect((table.rowHeaders as { sampleDefault?: true }).sampleDefault).toBeUndefined();
    expect((get('faq.list').properties.items as ListProp).fields).toMatchObject({
      question: { sampleDefault: true },
      answer: { sampleDefault: true }
    });
    // A button with no destination by default starts with no label (it would go nowhere), and so is unmarked.
    expect(get('content.steps').properties.actionLabel).toMatchObject({ default: '' });
    expect((get('content.steps').properties.actionLabel as { sampleDefault?: true }).sampleDefault).toBeUndefined();
    expect((get('block.stat').properties.unit as { sampleDefault?: true }).sampleDefault).toBeUndefined();

    // Reusable UI labels and standard form fields stay unmarked, while sample leads and new-field stubs are marked.
    for (const prop of Object.values(get('site.search').properties)) {
      expect((prop as { sampleDefault?: true }).sampleDefault).toBeUndefined();
    }
    const form = get('contact.form').properties;
    expect((form.heading as { sampleDefault?: true }).sampleDefault).toBeUndefined();
    expect((form.submitLabel as { sampleDefault?: true }).sampleDefault).toBeUndefined();
    expect(form.lead).toMatchObject({ sampleDefault: true });
    expect((form.fields as ListProp).sampleDefault).toBeUndefined();
    expect((form.fields as ListProp).fields.label).toMatchObject({ sampleDefault: true });

    const signup = get('block.signup').properties;
    expect((signup.heading as { sampleDefault?: true }).sampleDefault).toBeUndefined();
    expect(signup.lead).toMatchObject({ sampleDefault: true });
    expect((signup.fields as ListProp).sampleDefault).toBeUndefined();
    expect((signup.fields as ListProp).fields.label).toMatchObject({ sampleDefault: true });

    const toggle = get('pricing.toggle').properties;
    expect((toggle.eyebrow as { sampleDefault?: true }).sampleDefault).toBeUndefined();
    expect((toggle.monthlyLabel as { sampleDefault?: true }).sampleDefault).toBeUndefined();
    expect((toggle.annualLabel as { sampleDefault?: true }).sampleDefault).toBeUndefined();
    expect((toggle.switchLabel as { sampleDefault?: true }).sampleDefault).toBeUndefined();

    expect((get('content.text').properties.heading as { sampleDefault?: true }).sampleDefault).toBeUndefined();
    expect((get('blog.posts').properties.heading as { sampleDefault?: true }).sampleDefault).toBeUndefined();
    expect((get('blog.posts').properties.readMoreLabel as { sampleDefault?: true }).sampleDefault).toBeUndefined();
    expect((get('shell.footer').properties.linksHeading as { sampleDefault?: true }).sampleDefault).toBeUndefined();
    expect((get('shell.footer').properties.siteName as { sampleDefault?: true }).sampleDefault).toBe(true);
  });

  it('survives buildPack and loadPackDir unchanged across every theme and stays compatible on theme refresh', async () => {
    const previous = listThemes();
    try {
      const loadedPacks = [];
      for (const authored of THEMES) {
        const root = mkdtempSync(join(tmpdir(), 'so-sample-pack-'));
        dirs.push(root);
        const loaded = await loadedRelease(authored, root);
        expect(loaded.components.map((c) => c.properties)).toEqual(authored.components.map((c) => c.properties));
        loadedPacks.push(loaded);
      }

      const unannotated = loadedPacks.map((p) => ({ ...p, components: p.components.map(stripSampleMarks) }));
      registerPacks(unannotated);
      const state = createStarterState('business', 'Harbor Studio', false, 'foundation');
      registerPacks(loadedPacks);
      const updates = themeUpdates(state);
      expect(updates.kept).toEqual([]);
      expect(updates.available.length).toBeGreaterThan(0);
      for (const next of loadedPacks[0].components) {
        const prior = stripSampleMarks(next);
        expect(contractConflicts(state, prior, next), next.componentId).toEqual([]);
      }
    } finally {
      registerPacks(previous);
    }
  });
});
