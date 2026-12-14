/**
 * Section outlines held to what their sections render (#283, scripts/outline-check.ts): for each section listed in
 * HELD, every case (its defaults, each variant option and each fixture) is rendered as the website renders it and read
 * as the site's Markdown copy reads it, through the outline its theme declares, and the two must agree: the same
 * words, in the same order, as the same headings, list items, quotes and links, inside the parts the outline names.
 * Studio's own check (studio/tests/unit/shipped-outlines.test.ts) reads only the releases committed to it.
 *
 * Between them the sections listed cover a heading level a property chooses, a repeated list with item headings,
 * conditional actions, a heading only the Markdown reads, a panel a visitor reveals, and a part the placement hides,
 * in four themes' markup. A section is listed once all its cases agree, or differ only as ACCEPTED says, with the reason.
 *
 * To reproduce a failure, or to see how any other section reads:
 *
 *   npm run outlines -- --theme broadsheet --component hero.split [--case filled]
 *   npx vitest run tests/section-outlines.test.ts -t 'broadsheet hero.split'
 */
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import type { ComponentDefinition, OutlineNode, ProjectState } from '@shared/types';
import type { ThemePack } from '@catalogue/pack';
import { listThemes, registerPacks } from '@catalogue/index';
import { documentMarkdown } from '@generator/llms';
import { THEMES } from '../themes/index';
import { packOf } from '../shared/release';
import { asPublished, findingLine, outlineFindings, outlineProject, outlineReads, outlinedComponents, type OutlineProject } from '../scripts/outline-check';

const root = process.cwd();

/** The sections held, by theme. */
const HELD: Record<string, string[]> = {
  // A heading level its placement chooses, two conditional buttons, a figure with its caption.
  broadsheet: ['hero.split', 'content.steps-media'],
  // Another theme's markup: numbered steps, each a list item with its own heading and an action.
  stator: ['content.steps'],
  // Plans repeated as list items, each titled one level below the section's heading.
  barrow: ['pricing.plans'],
  // A guide whose panels a visitor chooses, each kept in the page until then.
  foundation: ['media.guide']
};

/** Differences that are the design's, not the outline's: `theme / component / field: problem`, and why. */
const ACCEPTED: Record<string, string> = {
  'broadsheet / hero.split / caption: the page shows it, the outline does not':
    'the stylesheet hides the figure, its caption with it, while it holds no picture, as the outline does'
};

const previous = listThemes();
const packs = new Map<string, ThemePack>();
beforeAll(() => {
  for (const t of THEMES.filter((t) => Object.hasOwn(HELD, t.id))) packs.set(t.id, asPublished(packOf(t, root).pack));
  registerPacks([...packs.values()]);
});
afterAll(() => registerPacks(previous));

const accepted = (f: { theme: string; component: string; problem: string }) => Object.hasOwn(ACCEPTED, `${f.theme} / ${f.component} / ${f.problem}`);

/** The findings for `project`, not accepted, as lines. */
async function check(theme: string, project: OutlineProject): Promise<string[]> {
  return (await outlineFindings(theme, project)).filter((f) => !accepted(f)).map(findingLine);
}

/** Broadsheet with its Split hero changed by `change`, registered as published in its place for `run`. */
async function withHero(change: (def: ComponentDefinition) => void, run: (pack: ThemePack) => Promise<void>) {
  const original = packs.get('broadsheet')!;
  const pack: ThemePack = {
    ...original,
    components: original.components.map((c) => {
      if (c.componentId !== 'hero.split') return c;
      const def = structuredClone(c);
      change(def);
      return def;
    })
  };
  registerPacks([...[...packs.values()].filter((p) => p !== original), pack]);
  try {
    await run(pack);
  } finally {
    registerPacks([...packs.values()]);
  }
}

/** The outline node with `id`, and the list of children it is in. */
function nodeOf(def: ComponentDefinition, id: string): { node: OutlineNode; siblings: OutlineNode[] } {
  const find = (n: OutlineNode, siblings: OutlineNode[]): ReturnType<typeof nodeOf> | undefined =>
    n.id === id ? { node: n, siblings } : 'children' in n ? n.children.map((c) => find(c, n.children)).find(Boolean) : undefined;
  const found = find(def.outline!.root, []);
  if (!found) throw new Error(`${def.componentId}'s outline has no node ${id}.`);
  return found;
}

/** A copy of the case `name` in `project`, its placement hiding the part `part` at every size: added to the project. */
function hidingPart(project: OutlineProject, name: string, part: string): string {
  const c = project.cases.find((x) => x.name === name)!;
  const page = structuredClone(project.state.pages[c.pageId]);
  const node = page.nodes[page.rootIds[0]] as { overrides?: Record<string, unknown> };
  node.overrides = { ...node.overrides, [part]: { base: { hidden: true } } };
  const pageId = `${c.pageId}hidden`;
  project.state.pages[pageId] = { ...page, id: pageId, route: `${page.route}hidden/` };
  project.state.site.pageOrder.push(pageId);
  project.cases.push({ ...c, name: `${name}-${part}-hidden`, pageId });
  return pageId;
}

describe('section outlines read as their sections render', () => {
  it('lists only sections their themes read through an outline', () => {
    for (const [theme, ids] of Object.entries(HELD)) {
      const outlined = outlinedComponents(packs.get(theme)!).map((c) => c.componentId);
      expect(ids.filter((id) => !outlined.includes(id)), theme).toEqual([]);
    }
    const held = new Set(Object.entries(HELD).flatMap(([theme, ids]) => ids.map((id) => `${theme} / ${id} / `)));
    expect(Object.keys(ACCEPTED).filter((k) => ![...held].some((h) => k.startsWith(h)))).toEqual([]);
  });

  it.each(Object.entries(HELD).flatMap(([theme, ids]) => ids.map((id) => ({ theme, id }))))('$theme $id', async ({ theme, id }) => {
    const project = outlineProject(root, packs.get(theme)!, [id]);
    expect(project.cases.length).toBeGreaterThan(1);
    const found = await outlineFindings(theme, project);
    expect(found.filter((f) => !accepted(f)).map(findingLine)).toEqual([]);
    // An accepted difference that no longer shows is taken out.
    const prefix = `${theme} / ${id} / `;
    for (const key of Object.keys(ACCEPTED).filter((k) => k.startsWith(prefix)))
      expect(
        found.some((f) => `${f.theme} / ${f.component} / ${f.problem}` === key),
        key
      ).toBe(true);
  });

  it('reads the words the Markdown copy writes, in its order', () => {
    const squeeze = (s: string) => s.replace(/\\(?=[^\s])/g, '').replace(/\s+/g, '');
    // The Markdown's own marks at the start of a line (headings, list and checklist items, quotes, nested) and its bold
    // item titles.
    const unmarked = (md: string) => md.replace(/^(?:[ \t]*(?:#{1,6}|[-*+](?:[ \t]+\[[ xX]\])?|\d+[.)]|>)[ \t]+)+/gm, '').replace(/\*\*/g, '');
    const words = (state: ProjectState, pageId: string) => {
      const md = squeeze(unmarked(documentMarkdown(state, { kind: 'page', pageId }, '/')));
      let at = 0;
      // Rich text is the author's, written with Markdown's marks inside it: the outline's own words are what it holds in place.
      return outlineReads(state, pageId)!.flatMap((r) => {
        if (r.rich) return [];
        const found = md.indexOf(squeeze(r.words), at);
        if (found < 0) return [`${r.key} after ${md.slice(Math.max(0, at - 30), at)}`];
        at = found + squeeze(r.words).length;
        return [];
      });
    };
    for (const [theme, ids] of Object.entries(HELD)) {
      const project = outlineProject(root, packs.get(theme)!, ids);
      for (const c of project.cases) expect(words(project.state, c.pageId), `${theme} / ${c.component} / ${c.name}`).toEqual([]);
    }
  });

  it('leaves out what a part the placement hides holds, on the page and in the outline', async () => {
    const project = outlineProject(root, packs.get('broadsheet')!, ['hero.split'], { 'hero.split': ['editorial-label'] });
    const pageId = hidingPart(project, 'editorial-label', 'content');
    expect(outlineReads(project.state, pageId)!.map((r) => r.key)).toEqual(['caption']);
    expect(await check('broadsheet', project)).toEqual([]);
  });
});

describe('a section changed without its outline', () => {
  const only = { 'hero.split': ['filled', 'editorial-label', 'no-link'] };
  const findings = async (pack: ThemePack, hide?: string) => {
    const project = outlineProject(root, pack, ['hero.split'], only);
    if (hide) hidingPart(project, 'editorial-label', hide);
    return check('broadsheet', project);
  };

  it('agrees before it is changed', async () => {
    await withHero(
      () => {},
      async (pack) => expect(await findings(pack, 'content')).toEqual([])
    );
  });

  it('names a heading the markup moves into another part', async () => {
    const heading = /\t\t\t\{#if has\(heading\)\}[\s\S]*?\{\/if\}\n/;
    await withHero(
      (def) => {
        const block = heading.exec(def.source!)![0];
        def.source = def.source!.replace(block, '').replace('\t\t\t{#if has(caption)}', `${block}\t\t\t{#if has(caption)}`);
      },
      async (pack) => {
        const found = await findings(pack);
        expect(found).toContain(
          'broadsheet / hero.split / editorial-label / heading: the outline puts it in container, content, heading, root, the page in container, figure, heading, root'
        );
        expect(found).toContain('broadsheet / hero.split / editorial-label / heading: the outline reads it before lead, the page after');
      }
    );
  });

  it('names words the markup shows under another condition', async () => {
    await withHero(
      (def) => (def.source = def.source!.replace('{#if has(lead)}', '{#if has(lead) && has(eyebrow)}')),
      async (pack) => {
        const found = await findings(pack);
        expect(found).toContain('broadsheet / hero.split / filled / lead: the outline shows it, the page does not');
        // The case with an eyebrow still shows its lead.
        expect(found.filter((f) => f.includes('/ editorial-label / lead:'))).toEqual([]);
      }
    );
  });

  it('names words the outline shows under another condition', async () => {
    await withHero(
      (def) => (nodeOf(def, 'heading').node.when = { $prop: 'eyebrow' }),
      async (pack) => expect(await findings(pack)).toContain('broadsheet / hero.split / filled / heading: the page shows it, the outline does not')
    );
  });

  it('names a heading the outline puts at another level or in another part', async () => {
    await withHero(
      (def) => {
        const { node } = nodeOf(def, 'heading');
        (node as { tag: unknown }).tag = 'p';
      },
      async (pack) => expect(await findings(pack)).toContain('broadsheet / hero.split / editorial-label / heading: the outline reads not a heading, the page h2')
    );
    await withHero(
      (def) => {
        const { node, siblings } = nodeOf(def, 'heading');
        siblings.splice(siblings.indexOf(node), 1);
        (nodeOf(def, 'figure').node as { children: OutlineNode[] }).children.unshift(node);
      },
      async (pack) => {
        const found = await findings(pack);
        expect(found).toContain(
          'broadsheet / hero.split / editorial-label / heading: the outline puts it in container, figure, heading, root, the page in container, content, heading, root'
        );
      }
    );
  });

  it('names words a hidden part hides on the page that the outline still shows', async () => {
    await withHero(
      (def) => {
        // The outline without the content part: its words directly in the container.
        const { node, siblings } = nodeOf(def, 'content');
        siblings.splice(siblings.indexOf(node), 1, ...(node as { children: OutlineNode[] }).children);
      },
      async (pack) => {
        const found = await findings(pack, 'content');
        expect(found).toContain('broadsheet / hero.split / editorial-label-content-hidden / heading: the outline shows it, the page does not');
        expect(found).toContain('broadsheet / hero.split / editorial-label-content-hidden / lead: the outline shows it, the page does not');
      }
    );
  });
});
