/**
 * Foundation's Split hero takes one Supporting block, Key facts or a Feature card, in its copy column under the words
 * and buttons (#282). An empty slot leaves no wrapper behind, a block alone keeps the hero on the page, the block
 * survives a switch to the development fixture, and a page whose hero holds a block served as plain HTML stays plain
 * only while that block needs no scripts.
 */
import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import type { InstanceNode, ProjectState } from '@shared/types';
import type { ThemePack } from '@catalogue/pack';
import { listThemes, registerPacks } from '@catalogue/index';
import { createStarterState } from '@catalogue/starters';
import { applyOperations } from '@pipeline/apply';
import { validateState } from '@pipeline/validate';
import { staticHtmlVerdict } from '@generator/static-pages';
import { FOUNDATION_PACK } from '../themes/foundation';
import { FOUNDATION_ALT_PACK } from '../themes/foundation-alt';
import { renderCases } from '../scripts/capture-project';
import { attest, themeAttestations } from '../shared/static-html';
import { loadedRelease } from './helpers/release';

// Releases encode their sample pictures with sharp; the stand-in makes the same files without the native library.
vi.mock('sharp', () => import('./helpers/sharp-stand-in'));

const SLOT = 'supplement';
const BLANK = { eyebrow: '', heading: '', lead: '', primaryLabel: '', secondaryLabel: '', image: { assetId: null, alt: '' } };
const FACTS = {
  heading: 'A first visit at a glance',
  headingLevel: 'h2',
  items: [
    { id: 'fact-1', label: 'Fee', value: '$350, fixed', link: { type: 'none', target: '' } },
    { id: 'fact-2', label: 'Time in your home', value: 'Two hours', link: { type: 'none', target: '' } }
  ]
};

describe('the Supporting block in Foundation’s Split hero', () => {
  const previous = listThemes();
  const root = mkdtempSync(join(tmpdir(), 'so-hero-slot-'));
  let foundation: ThemePack;
  beforeAll(async () => {
    foundation = await loadedRelease(FOUNDATION_PACK, root);
    registerPacks([foundation, await loadedRelease(FOUNDATION_ALT_PACK, root)]);
  });
  afterAll(() => {
    registerPacks(previous);
    rmSync(root, { recursive: true, force: true });
  });

  /** A blank Foundation site whose Home holds one Split hero with these properties. */
  function hero(props: Record<string, unknown> = {}) {
    const blank = createStarterState('blank', 'Hero slot', false, 'foundation');
    const owner = { kind: 'page' as const, id: blank.site.homePageId };
    const r = applyOperations(blank, [{ type: 'node.insert', owner, componentId: 'hero.split' }]);
    const heroId = r.results[0].nodeId as string;
    const set = Object.entries(props).map(([prop, value]) => ({ type: 'instance.setProp' as const, owner, nodeId: heroId, prop, value }));
    return { state: set.length ? applyOperations(r.state, set).state : r.state, owner, heroId };
  }
  const node = (s: ProjectState, pageId: string, id: string) => s.pages[pageId].nodes[id] as InstanceNode;
  /** The page's markup as the site serves it, without its stylesheets and Svelte's hydration comments. */
  const html = async (state: ProjectState, pageId: string) => {
    const rendered = await renderCases({ state, cases: [{ name: 'home', pageId }] });
    try {
      return rendered.html(0).replace(/<style[\s\S]*?<\/style>/g, '').replace(/<!--[\s\S]*?-->/g, '');
    } finally {
      rendered.dispose();
    }
  };

  it('declares one slot that takes Key facts or a Feature card, and the fixture adopts it', () => {
    const def = foundation.components.find((c) => c.componentId === 'hero.split')!;
    expect(def.slots).toEqual({ [SLOT]: expect.objectContaining({ label: 'Supporting block', componentIds: ['block.facts', 'block.feature'], max: 1 }) });
    const alt = listThemes().find((t) => t.id === 'foundation-alt')!.components.find((c) => c.componentId === 'hero.split')!;
    expect(alt.slots).toEqual(def.slots);
  });

  it('takes one block in the slot, refuses a section or a second block, and gives the slot back when it is removed', () => {
    const { state, owner, heroId } = hero();
    const filled = applyOperations(state, [{ type: 'node.insert', owner, parentId: heroId, slot: SLOT, componentId: 'block.facts' }]);
    const factsId = filled.results[0].nodeId as string;
    expect(node(filled.state, owner.id, heroId).slots).toEqual({ [SLOT]: [factsId] });
    expect(validateState(filled.state).filter((d) => d.severity === 'error')).toEqual([]);

    // A section would break the copy column, and the slot holds one block.
    for (const section of ['layout.section', 'features.grid'])
      expect(() => applyOperations(state, [{ type: 'node.insert', owner, parentId: heroId, slot: SLOT, componentId: section }])).toThrow(/Supporting block.* takes .*block\.facts.*block\.feature/);
    expect(() => applyOperations(filled.state, [{ type: 'node.insert', owner, parentId: heroId, slot: SLOT, componentId: 'block.feature' }])).toThrow(/holds at most one item/);

    const removed = applyOperations(filled.state, [{ type: 'node.remove', owner, nodeId: factsId }]);
    expect(node(removed.state, owner.id, heroId).slots?.[SLOT] ?? []).toEqual([]);
    expect(applyOperations(removed.state, [{ type: 'node.insert', owner, parentId: heroId, slot: SLOT, componentId: 'block.feature' }]).results[0].nodeId).toBeTruthy();
  });

  it('renders nothing for an empty slot, and a block in the copy column after the buttons', async () => {
    const { state, owner, heroId } = hero({ primaryLabel: 'Book a visit', primaryLink: { type: 'url', target: 'https://example.com/book' } });
    const empty = await html(state, owner.id);
    expect(empty).toContain('class="hero__content');
    expect(empty).not.toContain('hero__supplement');
    expect(empty).not.toContain('so-slot-empty');

    const filled = applyOperations(state, [{ type: 'node.insert', owner, parentId: heroId, slot: SLOT, componentId: 'block.facts', props: FACTS }]).state;
    const page = await html(filled, owner.id);
    const content = page.slice(page.indexOf('class="hero__content'), page.indexOf('</section>'));
    // The heading, the button, then the block, all in the copy column, in the order a keyboard reaches them.
    const order = ['hero__heading', 'https://example.com/book', 'hero__supplement', 'A first visit at a glance', 'Time in your home'].map((s) => content.indexOf(s));
    expect(order.every((i) => i >= 0)).toBe(true);
    expect([...order].sort((a, b) => a - b)).toEqual(order);
  });

  it('keeps a hero that holds only a block on the page', async () => {
    const { state, owner, heroId } = hero(BLANK);
    // With no words, buttons or picture the hero is left out, as before.
    expect(await html(state, owner.id)).toMatch(/<section[^>]*class="hero[^"]*"[^>]*\shidden/);
    const filled = applyOperations(state, [{ type: 'node.insert', owner, parentId: heroId, slot: SLOT, componentId: 'block.facts', props: FACTS }]).state;
    const page = await html(filled, owner.id);
    expect(page).not.toMatch(/<section[^>]*class="hero[^"]*"[^>]*\shidden/);
    expect(page).toMatch(/class="hero__content[^"]*"[^>]*>\s*<div class="hero__supplement[^"]*">/);
    expect(page).toContain('Time in your home');
  });

  it('keeps the block, its facts and their order through a switch to the development fixture', () => {
    const { state, owner, heroId } = hero();
    let s = applyOperations(state, [{ type: 'node.insert', owner, parentId: heroId, slot: SLOT, componentId: 'block.facts', props: FACTS }]).state;
    const factsId = node(s, owner.id, heroId).slots![SLOT][0];
    // An owner reorders the facts, then the site moves to the fixture.
    s = applyOperations(s, [{ type: 'instance.listMove', owner, nodeId: factsId, prop: 'items', itemId: 'fact-2', index: 0 }]).state;
    const switched = applyOperations(s, [{ type: 'theme.apply', themeId: 'foundation-alt' }]).state;
    expect(switched.site.themeId).toBe('foundation-alt');
    const moved = node(switched, owner.id, heroId);
    expect(moved.slots).toEqual({ [SLOT]: [factsId] });
    const facts = node(switched, owner.id, factsId);
    expect(switched.components[facts.definitionId].componentId).toBe('block.facts');
    expect((facts.props.items as { id: string }[]).map((i) => i.id)).toEqual(['fact-2', 'fact-1']);
    expect(validateState(switched).filter((d) => d.severity === 'error')).toEqual([]);
  });

  it('serves a page as plain HTML with a block that needs no scripts, and keeps the scripts one needs', async () => {
    const declared = themeAttestations('foundation', process.cwd()).declared;
    const signed: ThemePack = { ...foundation, signed: true, staticHtml: await attest(foundation, declared) };
    const before = listThemes();
    registerPacks([signed]);
    try {
      const page = (child: string, props: Record<string, unknown>) => {
        const { state, owner, heroId } = hero();
        let s = applyOperations(state, [{ type: 'page.update', pageId: owner.id, showHeader: false, showFooter: false, preferStaticHtml: true }]).state;
        // A checklist is not one of the slot's blocks: placed there anyway, by a definition that allows it, it stands
        // for an interactive child, which the page needs scripts for.
        s = structuredClone(s);
        const heroDef = node(s, owner.id, heroId).definitionId;
        s.components[heroDef].slots![SLOT].componentIds!.push('block.checklist');
        s = applyOperations(s, [{ type: 'node.insert', owner, parentId: heroId, slot: SLOT, componentId: child, props }]).state;
        return staticHtmlVerdict(s, owner.id);
      };
      expect(page('block.facts', FACTS)).toMatchObject({ static: true });
      expect(page('block.feature', {})).toMatchObject({ static: true });
      expect(page('block.checklist', {})).toMatchObject({ static: false });
    } finally {
      registerPacks(before);
    }
  });
});
