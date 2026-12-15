/**
 * Every theme's worked examples (siteorigin/studio-themes#279) reach the model only when the pinned Studio's
 * `examplesFor` keeps them, and it drops one that does not validate for the project without a word. Each example of
 * every theme is looked for in each of its own site kits (a block through a host section, as Studio places it), and one
 * offered in none of them is reported by pack, component, example and rejected field.
 */
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import type { AiExample, ThemePack } from '@catalogue/pack';
import { listThemes, registerPacks } from '@catalogue/index';
import { createStarterState } from '@catalogue/starters';
import { hasCollections, listsEntries } from '@shared/entry-feed';
import { THEMES } from '@themes/index';
import { examplesFor } from '@agent/examples';
import { packOf } from '../shared/release';
import { rejectedExamples, reportLines, type ExampleState } from './helpers/ai-examples';

const root = process.cwd();
const previous = listThemes();
let packs: ThemePack[] = [];
beforeAll(() => {
  packs = THEMES.map((t) => packOf(t, root).pack);
  registerPacks(packs);
});
afterAll(() => registerPacks(previous));

/** Every site kit of a theme as a project, as Studio starts one. */
const kitStates = (pack: ThemePack): ExampleState[] =>
  (pack.siteKits ?? []).map((kit) => ({ name: kit.id, state: createStarterState(kit.id, 'Harbor Studio', false, pack.id) }));

/**
 * Examples that need a context no kit of their theme has, by theme and example ID. None needs one today; an entry here
 * names the state it is offered in and says why.
 */
const CONTEXTS: Record<string, Record<string, ExampleState[]>> = {};

describe("every theme's worked examples", () => {
  it('are each offered by Studio in at least one of the theme’s kits', () => {
    const lines = packs.filter((p) => p.aiProfile.examples?.length).flatMap((p) => reportLines(rejectedExamples(p, kitStates(p), CONTEXTS[p.id])));
    expect(lines).toEqual([]);
  });

  it('offers the four records #279 fixed in the kits they were written for', () => {
    const offeredIn = (themeId: string, kitId: string, componentId: string) =>
      examplesFor(createStarterState(kitId, 'Harbor Studio', false, themeId), componentId).map((e) => e.id);
    expect(offeredIn('bramwell', 'law-firm', 'features.grid')).toContain('features-service-index');
    expect(offeredIn('bramwell', 'law-firm', 'contact.details')).toContain('contact-details-firm');
    expect(offeredIn('rondo', 'branding-agency', 'features.grid')).toContain('features-grid-services-ruled');
    expect(offeredIn('rondo', 'branding-agency', 'content.steps')).toContain('steps-process-four');
  });
});

describe('the example check', () => {
  /** Runs `check` with `themeId`'s examples replaced by `examples`, as Studio would read them from its release. */
  function withExamples<T>(themeId: string, examples: AiExample[], check: (pack: ThemePack) => T): T {
    const pack = packs.find((p) => p.id === themeId)!;
    const replaced = { ...pack, aiProfile: { ...pack.aiProfile, examples } };
    registerPacks(packs.map((p) => (p.id === themeId ? replaced : p)));
    try {
      return check(replaced);
    } finally {
      registerPacks(packs);
    }
  }

  it('reports the pack, component, example and rejected field of an example Studio drops', () => {
    const pen: AiExample = {
      id: 'services-with-a-pen',
      componentId: 'features.grid',
      keywords: ['services'],
      description: 'Asks for an icon Studio does not have',
      props: { items: [{ icon: 'pen', title: 'Identity design', description: 'A mark and the rules for using it.' }] }
    };
    const lines = withExamples('rondo', [pen], (pack) => reportLines(rejectedExamples(pack, kitStates(pack))));
    expect(lines).toHaveLength(1);
    expect(lines[0]).toMatch(/^rondo features\.grid services-with-a-pen props\.items\[0\]\.icon: .*"pen" is not an available icon/);
  });

  it('reports a dropped example even when a valid one shares its ID', () => {
    const valid: AiExample = {
      id: 'services-shared-id',
      componentId: 'features.grid',
      keywords: ['services'],
      description: 'A valid record',
      props: { items: [{ icon: 'pen-tool', title: 'Identity design', description: 'A mark and the rules for using it.' }] }
    };
    const pen: AiExample = { ...valid, description: 'The same ID, with an icon Studio does not have', props: { items: [{ icon: 'pen', title: 'Identity design', description: 'A mark.' }] } };
    const lines = withExamples('rondo', [valid, pen], (pack) => reportLines(rejectedExamples(pack, kitStates(pack))));
    expect(lines).toHaveLength(1);
    expect(lines[0]).toMatch(/^rondo features\.grid services-shared-id props\.items\[0\]\.icon: .*"pen" is not an available icon/);
  });

  it('accepts an example in the explicit context it needs when no kit tried offers it', () => {
    const foundation = packs.find((p) => p.id === 'foundation')!;
    const feed = foundation.components.find((c) => c.category !== 'shell' && c.insertAs !== 'element' && listsEntries(c));
    expect(feed, 'a Foundation section that lists collection entries').toBeDefined();
    const blank: ExampleState = { name: 'blank', state: createStarterState('blank', 'Harbor Studio', false, 'foundation') };
    const kit = foundation.siteKits!.map((k) => createStarterState(k.id, 'Harbor Studio', false, 'foundation')).find(hasCollections);
    expect(kit, 'a Foundation kit with a collection').toBeDefined();
    // The pack names its components with the theme's prefix; an example names them as the theme does.
    const componentId = feed!.id.replace(/^foundation\./, '');
    const posts: AiExample = { id: 'latest-posts', componentId, keywords: ['posts'], description: 'The newest posts', props: {} };
    withExamples('foundation', [posts], (pack) => {
      expect(reportLines(rejectedExamples(pack, [blank]))).toEqual([`foundation ${componentId} latest-posts componentId: lists collection entries, and the project has no collection (blank)`]);
      expect(rejectedExamples(pack, [blank], { 'latest-posts': [{ name: 'with a collection', state: kit! }] })).toEqual([]);
    });
  });
});
