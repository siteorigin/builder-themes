/**
 * Tenure's owner edits (#290). On Planner Home a planner reorders the ways in and lengthens one; each way keeps its own
 * words and destination, in the new order, on the page and in its Markdown copy, and a way's detail follows the
 * section's own choice to show details. From the service it leads to, the Fee fact leads on to the page that explains
 * the fees, in every kit with one. On that page a qualification beside an amount stays with its own charge.
 */
import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import type { InstanceNode, ProjectState } from '@shared/types';
import { listThemes, registerPacks } from '@catalogue/index';
import { createStarterState } from '@catalogue/starters';
import { documentMarkdown } from '@generator/llms';
import { applyOperations } from '@pipeline/apply';
import { TENURE_PACK } from '../themes/tenure';
import { TENURE_EXAMPLES } from '../themes/tenure/ai-examples';
import { renderCases } from '../scripts/capture-project';
import { loadedRelease } from './helpers/release';
import { siteWithPages } from './helpers/theme-checks';

// Releases encode their sample pictures with sharp; the stand-in makes the same files without the native library.
vi.mock('sharp', () => import('./helpers/sharp-stand-in'));

const previous = listThemes();
const root = mkdtempSync(join(tmpdir(), 'so-tenure-owner-'));
beforeAll(async () => registerPacks([await loadedRelease(TENURE_PACK, root)]));
afterAll(() => {
  registerPacks(previous);
  rmSync(root, { recursive: true, force: true });
});

type Way = { id: string; label: string; text: string; link: { type: string; target: string } };
const kit = (id: string) => createStarterState(id, 'Harbor Studio', true, 'tenure');
const pageMarkdown = (s: ProjectState, pageId: string) => documentMarkdown(s, { kind: 'page', pageId }, '/');
/** The one placement of a component on a page. */
function placed(s: ProjectState, pageId: string, componentId: string) {
  const nodes = Object.entries(s.pages[pageId].nodes).filter(([, n]) => (n as InstanceNode).definitionId === `tenure.${componentId}`);
  expect(nodes, componentId).toHaveLength(1);
  return { owner: { kind: 'page' as const, id: pageId }, nodeId: nodes[0][0], node: nodes[0][1] as InstanceNode };
}
async function html(s: ProjectState, pageId: string) {
  const rendered = await renderCases({ state: s, cases: [{ name: 'page', pageId }] });
  try {
    return rendered.html(0);
  } finally {
    rendered.dispose();
  }
}
const pageKey = (s: ProjectState, route: string) => s.site.pageOrder.find((id) => s.pages[id].route === route)!;

describe('Planner Home: the ways in, reordered and lengthened', () => {
  const LONG = 'Stopping work, or cutting down to three days a week first';
  const DETAIL = 'What you can spend, for how long, and what happens to the pension you leave in place if you stop sooner than you planned';

  function edited() {
    let s = kit('planner');
    const home = s.site.homePageId;
    const { owner, nodeId, node } = placed(s, home, 'hero.routes');
    const ways = node.props.items as Way[];
    const stopping = ways.find((w) => w.label === 'Stopping work')!;
    s = applyOperations(s, [
      { type: 'instance.listMove', owner, nodeId, prop: 'items', itemId: stopping.id, index: 0 },
      { type: 'instance.setProp', owner, nodeId, prop: 'items', itemId: stopping.id, field: 'label', value: LONG },
      { type: 'instance.setProp', owner, nodeId, prop: 'items', itemId: stopping.id, field: 'text', value: DETAIL }
    ]).state;
    return {
      get s() {
        return s;
      },
      home,
      owner,
      nodeId,
      ways: () => (s.pages[home].nodes[nodeId] as InstanceNode).props.items as Way[],
      set: (next: ProjectState) => (s = next)
    };
  }

  it('keeps each way’s own words and destination, in the new order, on the page and in Markdown', async () => {
    const { s, home, ways } = edited();
    expect(ways().map((w) => w.label)).toEqual([LONG, 'Helping the children', 'Selling the business', 'Growing old at home']);
    const page = await html(s, home);
    const list = page.slice(page.indexOf('class="ways__list'));
    const order = [LONG, 'Helping the children', 'Selling the business', 'Growing old at home'].map((l) => list.indexOf(l));
    expect(order.every((at) => at > 0)).toBe(true);
    expect([...order].sort((a, b) => a - b)).toEqual(order);
    expect(list).toMatch(new RegExp(`href="[^"]*services/retirement-planning/"[^>]*>(?:(?!</a>)[\\s\\S])*${LONG}`));
    expect(list).toMatch(/href="[^"]*services\/families-and-protection\/"[^>]*>(?:(?!<\/a>)[\s\S])*Helping the children/);
    const md = pageMarkdown(s, home);
    expect(md).toContain(
      [
        `- [${LONG}](./services/retirement-planning/)\n  ${DETAIL}`,
        '- [Helping the children](./services/families-and-protection/)\n  What to give, and when',
        '- [Selling the business](./services/business-owners/)\n  Before, during and after the sale',
        '- [Growing old at home](./people/eleanor-harrow/)\n  Later life, planned with Eleanor'
      ].join('\n')
    );
    // The primary action stays its own, ahead of the ways and apart from them.
    const action = md.indexOf('[Arrange a first conversation](./contact/)');
    expect(action).toBeGreaterThan(-1);
    expect(action).toBeLessThan(md.indexOf(`- [${LONG}]`));
  }, 120_000);

  it('leaves the details out of Markdown when the section hides them, as the page does', async () => {
    const t = edited();
    t.set(applyOperations(t.s, [{ type: 'instance.setProp', owner: t.owner, nodeId: t.nodeId, prop: 'showDetails', value: false }]).state);
    const page = await html(t.s, t.home);
    expect(page).not.toContain(DETAIL);
    for (const label of [LONG, 'Helping the children', 'Selling the business', 'Growing old at home']) expect(page).toContain(label);
    const md = pageMarkdown(t.s, t.home);
    expect(md).toContain(`- [${LONG}](./services/retirement-planning/)\n- [Helping the children]`);
    expect(md).not.toContain(DETAIL);
    expect(md).not.toContain('What to give, and when');
  }, 120_000);

  it('links a way that has only a detail by its detail, and keeps an unlinked one as words', async () => {
    const t = edited();
    const [first, second] = t.ways();
    t.set(
      applyOperations(t.s, [
        { type: 'instance.setProp', owner: t.owner, nodeId: t.nodeId, prop: 'items', itemId: first.id, field: 'label', value: '' },
        { type: 'instance.setProp', owner: t.owner, nodeId: t.nodeId, prop: 'items', itemId: second.id, field: 'label', value: '' },
        { type: 'instance.setProp', owner: t.owner, nodeId: t.nodeId, prop: 'items', itemId: second.id, field: 'link', value: { type: 'none', target: '' } }
      ]).state
    );
    const page = await html(t.s, t.home);
    expect(page).toMatch(new RegExp(`href="[^"]*services/retirement-planning/"[^>]*>(?:(?!</a>)[\\s\\S])*${DETAIL}`));
    expect(page).toContain('What to give, and when');
    const md = pageMarkdown(t.s, t.home);
    expect(md).toContain(`- [${DETAIL}](./services/retirement-planning/)\n- What to give, and when\n- [Selling the business]`);
  }, 120_000);
});

describe('Estate practice Home: the urgent door and the ordinary one', () => {
  it('keeps each door’s words and destination, reordered and lengthened, on the page and in Markdown', async () => {
    let s = kit('estate-practice');
    const home = s.site.homePageId;
    const { owner, nodeId, node } = placed(s, home, 'hero.split');
    const [ahead, died] = node.props.routes as Way[];
    expect([ahead.label, died.label]).toEqual(['I want to plan ahead', 'Someone has died']);
    const URGENT = 'Someone has died, and the funeral or the house cannot wait';
    s = applyOperations(s, [
      { type: 'instance.listMove', owner, nodeId, prop: 'routes', itemId: died.id, index: 0 },
      { type: 'instance.setProp', owner, nodeId, prop: 'routes', itemId: died.id, field: 'label', value: URGENT }
    ]).state;
    const page = await html(s, home);
    const routes = page.slice(page.indexOf('class="hero__routes'));
    expect(routes.indexOf(URGENT)).toBeGreaterThan(0);
    expect(routes.indexOf(URGENT)).toBeLessThan(routes.indexOf('I want to plan ahead'));
    expect(routes).toMatch(new RegExp(`href="[^"]*/after-a-death/"[^>]*>(?:(?!</a>)[\\s\\S])*${URGENT}`));
    const md = pageMarkdown(s, home);
    expect(md).toContain(
      `- [${URGENT}](./after-a-death/)\n  What needs doing first, and what can wait\n- [I want to plan ahead](./planning-ahead/)\n  Wills, lasting powers of attorney and trusts`
    );
    // A door with no destination reads as a note, in Markdown as on the page.
    s = applyOperations(s, [{ type: 'instance.setProp', owner, nodeId, prop: 'routes', itemId: ahead.id, field: 'link', value: { type: 'none', target: '' } }]).state;
    expect(pageMarkdown(s, home)).toContain(`- I want to plan ahead\n  Wills, lasting powers of attorney and trusts`);
  }, 120_000);

  it('keeps an unlinked way’s name in Planner Home’s Markdown', () => {
    let s = kit('planner');
    const home = s.site.homePageId;
    const { owner, nodeId, node } = placed(s, home, 'hero.routes');
    const [first] = node.props.items as Way[];
    s = applyOperations(s, [{ type: 'instance.setProp', owner, nodeId, prop: 'items', itemId: first.id, field: 'link', value: { type: 'none', target: '' } }]).state;
    expect(pageMarkdown(s, home)).toContain(`- ${first.label}\n  ${first.text}\n- [`);
  });
});

describe('a service’s fee, and the page that explains it', () => {
  it.each(['planner', 'private-office', 'estate-practice'])('leads from every %s service’s Fee fact to its Fees page', async (id) => {
    const s = kit(id);
    const fees = pageKey(s, '/fees/');
    expect(fees, `${id} has a Fees page`).toBeTruthy();
    const services = s.collections.services;
    const entries = Object.values(services.entries);
    expect(entries.length).toBeGreaterThan(0);
    for (const entry of entries) {
      const fee = (entry.values.facts as unknown as { label: string; value: string; link?: { type: string; target: string } }[]).find((f) => f.label === 'Fee');
      expect(fee?.link, `${id} ${entry.slug}`).toEqual({ type: 'page', target: fees });
      const md = documentMarkdown(s, { kind: 'entry', collectionId: 'services', entryId: entry.id }, '/');
      expect(md, `${id} ${entry.slug}`).toContain(`**Fee**\n\n[${fee!.value}](./fees/)`);
    }
    const rendered = await renderCases({ state: s, cases: entries.map((e) => ({ name: e.slug, pageId: '', entry: { collectionId: 'services', entryId: e.id } })) });
    try {
      entries.forEach((e, i) => {
        const fee = (e.values.facts as unknown as { label: string; value: string }[]).find((f) => f.label === 'Fee')!;
        const value = fee.value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
        expect(rendered.html(i), `${id} ${e.slug}`).toMatch(new RegExp(`<a [^>]*href="[^"]*/fees/"[^>]*>(?:(?!</a>)[\\s\\S])*${value}`));
      });
    } finally {
      rendered.dispose();
    }
  }, 120_000);

  it('keeps a planner’s qualification with its own amount on the Fees page', async () => {
    let s = kit('planner');
    const fees = pageKey(s, '/fees/');
    const { owner, nodeId, node } = placed(s, fees, 'pricing.statement');
    const [plan] = node.props.items as { id: string; label: string }[];
    const QUALIFIED = 'Quoted in writing after the first conversation, and more for a plan that covers a business as well as a family.';
    s = applyOperations(s, [{ type: 'instance.setProp', owner, nodeId, prop: 'items', itemId: plan.id, field: 'detail', value: QUALIFIED }]).state;
    const page = await html(s, fees);
    const entry = page.slice(page.indexOf('class="statement__entry'));
    const first = entry.slice(0, entry.indexOf('class="statement__entry', 10));
    expect(first).toContain('£1,800');
    expect(first).toContain(QUALIFIED);
    const md = pageMarkdown(s, fees);
    expect(md).toContain(`**${plan.label}**\n\n£1,800\n\n${QUALIFIED}`);
  }, 120_000);
});

describe('what a fee or a figure says in Markdown, as the section shows it', () => {
  /** A blank Tenure site with one fresh section on Home, and its Markdown after `edits`. */
  function section(componentId: string, edits: (o: { owner: { kind: 'page'; id: string }; nodeId: string; node: InstanceNode }) => Parameters<typeof applyOperations>[1]) {
    let s = siteWithPages('tenure', []);
    const owner = { kind: 'page' as const, id: s.site.homePageId };
    s = applyOperations(s, [{ type: 'node.insert', owner, componentId }]).state;
    const nodeId = s.pages[owner.id].rootIds.at(-1)!;
    const before = pageMarkdown(s, owner.id);
    s = applyOperations(s, edits({ owner, nodeId, node: s.pages[owner.id].nodes[nodeId] as InstanceNode })).state;
    return { before, after: pageMarkdown(s, owner.id) };
  }

  it('writes a menu item’s period only beside its price', () => {
    const priced = section('pricing.menu', ({ owner, nodeId, node }) => {
      const [item] = node.props.items as { id: string }[];
      return [{ type: 'instance.setProp', owner, nodeId, prop: 'items', itemId: item.id, field: 'period', value: 'each review' }];
    });
    expect(priced.after).toContain('£650');
    expect(priced.after).toContain('each review');
    const { before, after } = section('pricing.menu', ({ owner, nodeId, node }) => {
      const [item] = node.props.items as { id: string }[];
      return [
        { type: 'instance.setProp', owner, nodeId, prop: 'items', itemId: item.id, field: 'period', value: 'each review' },
        { type: 'instance.setProp', owner, nodeId, prop: 'items', itemId: item.id, field: 'price', value: '' }
      ];
    });
    expect(before).toContain('£650');
    expect(after).not.toContain('£650');
    expect(after).not.toContain('each review');
    expect(after).toContain('Pension transfer review');
  });

  it('leaves the pay row out when the year hides it', () => {
    const { before, after } = section('data.months', ({ owner, nodeId }) => [{ type: 'instance.setProp', owner, nodeId, prop: 'showPay', value: false }]);
    const pay = 'The employer pays to the end of May and again from November.';
    expect(before).toContain(pay);
    expect(after).not.toContain(pay);
  });

  it('leaves written amounts out when the pots are shown as percentages', () => {
    const { before, after } = section('data.levels', ({ owner, nodeId }) => [{ type: 'instance.setProp', owner, nodeId, prop: 'usePercentages', value: true }]);
    for (const amount of ['£20,000', '£40,000']) {
      expect(before).toContain(amount);
      expect(after).not.toContain(amount);
    }
    expect(after).toContain('Before');
  });
});

describe('an assistant example on the fee side', () => {
  it('places the risk warning as the example gives it, on the page and in Markdown', async () => {
    const example = TENURE_EXAMPLES.find((e) => e.id === 'block-disclosure-risk')!;
    let s = siteWithPages('tenure', []);
    const owner = { kind: 'page' as const, id: s.site.homePageId };
    s = applyOperations(s, [{ type: 'node.insert', owner, componentId: example.componentId }]).state;
    const nodeId = s.pages[owner.id].rootIds.at(-1)!;
    s = applyOperations(s, [
      ...Object.entries(example.props).map(([prop, value]) => ({ type: 'instance.setProp' as const, owner, nodeId, prop, value })),
      ...Object.entries(example.variants ?? {}).map(([axis, value]) => ({ type: 'instance.setVariant' as const, owner, nodeId, axis, variant: value as string }))
    ]).state;
    const text = example.props.text as string;
    expect(await html(s, owner.id)).toContain(text);
    const md = pageMarkdown(s, owner.id);
    expect(md).toContain(example.props.label as string);
    expect(md).toContain(text);
  }, 120_000);
});
