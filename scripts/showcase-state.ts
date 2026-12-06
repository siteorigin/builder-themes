/**
 * The showcase site's content (scripts/showcase.ts): which component goes on which page, filled from which fixture,
 * and the optional Mixed page that puts several themes' sections on one page between the site theme's own. Kept apart
 * from the script, which builds and serves the site, so the tests can make the same state.
 */
import type { GraphNode, ProjectState } from '@shared/types';
import type { ThemePack } from '@catalogue/pack';
import { catalogueEntries } from '@catalogue/index';
import { createStarterState } from '@catalogue/starters';
import { resolveRefs } from '@engine/theme-content';
import { provisionalSamples } from '@engine/site-kits';
import { installComponent, makeInstance } from '@engine/install';
import { defFile } from '@generator/index';
import { ADOPTED_COMPONENTS } from '../themes/index';
import { loadFixtures } from '../shared/fixtures';

/** A component's first review case: the props and variants it is placed with. */
export type Fixture = { props: Record<string, unknown>; variants?: Record<string, string> };

/** The first fixture of a theme's component written for an English page: fixtures in other languages are for other captures. */
export function firstFixture(root: string, themeId: string, componentId: string): Fixture {
  const fixtures = Object.values(loadFixtures<{ props?: Record<string, unknown>; variants?: Record<string, string>; lang?: string }>(root, themeId, componentId, ADOPTED_COMPONENTS[themeId]));
  const f = fixtures.find((x) => !x.lang) ?? {};
  return { props: f.props ?? {}, variants: f.variants };
}

/**
 * The pages: Home is a site as an owner might assemble it from the strongest sections; the rest show every component
 * the theme ships, grouped the way a visitor would meet them. A component no group claims lands on "More".
 */
export const HOME = ['hero.split', 'logos.strip', 'features.grid', 'content.media', 'stats.row', 'testimonials.grid', 'pricing.plans', 'faq.list', 'cta.banner'];
export const PAGES: Array<{ title: string; route: string; match: (id: string) => boolean }> = [
  { title: 'Home', route: '/', match: (id) => HOME.includes(id) },
  { title: 'Heroes', route: '/heroes/', match: (id) => id.startsWith('hero.') || id === 'intro.page' },
  { title: 'Features', route: '/features/', match: (id) => id.startsWith('features.') || id.startsWith('tabs.') || id.startsWith('content.steps') },
  { title: 'Content', route: '/content/', match: (id) => ['content.media', 'content.text', 'data.table'].includes(id) || id.startsWith('layout.') },
  { title: 'Media', route: '/media/', match: (id) => id.startsWith('media.') },
  { title: 'Proof', route: '/proof/', match: (id) => ['logos.strip', 'stats.row', 'testimonials.grid', 'team.grid'].includes(id) },
  { title: 'Pricing', route: '/pricing/', match: (id) => id.startsWith('pricing.') || id === 'faq.list' },
  { title: 'Contact', route: '/contact/', match: (id) => id.startsWith('contact.') || id === 'cta.banner' },
  { title: 'Blog', route: '/blog/', match: (id) => id.startsWith('blog.') || ['content.pages', 'site.search'].includes(id) },
  { title: 'Shop', route: '/shop/', match: (id) => id.startsWith('shop.') },
  { title: 'Blocks', route: '/blocks/', match: (id) => id.startsWith('block.') },
  { title: 'More', route: '/more/', match: () => true }
];
/** The page that mixes themes, after the others. */
export const MIXED_PAGE = { title: 'Mixed', route: '/mixed/' };

const isHero = (id: string) => id.startsWith('hero.');
const isCta = (id: string) => id.startsWith('cta.');

/** A section placed on the Mixed page: the component, and the theme it comes from. */
export type Placement = { pack: string; componentId: string };

/**
 * The Mixed page's sections: the site theme's hero, then the chosen themes' sections taking turns through Home's
 * middle (each slot from the next theme that has that component), then the site theme's call to action. A chosen
 * theme that has none of Home's middle sections still shows its first section that is not a hero, call to action or
 * block, so every theme chosen is on the page.
 */
export function mixedPlacements(site: string, mix: readonly string[]): Placement[] {
  const sections = (pack: string) => catalogueEntries(pack).filter((e) => !e.block && !e.componentId.startsWith('shell.')).map((e) => e.componentId);
  const siteSections = sections(site);
  const hero = siteSections.includes('hero.split') ? 'hero.split' : siteSections.find(isHero);
  const cta = siteSections.includes('cta.banner') ? 'cta.banner' : siteSections.find(isCta);
  if (!hero || !cta) throw new Error(`The Mixed page needs a hero and a call to action from the site theme "${site}".`);
  const has = new Map(mix.map((pack) => [pack, new Set(sections(pack))]));
  const middle: Placement[] = [];
  let turn = 0;
  for (const componentId of HOME.filter((id) => !isHero(id) && !isCta(id))) {
    for (let k = 0; k < mix.length; k++) {
      const pack = mix[(turn + k) % mix.length];
      if (!has.get(pack)!.has(componentId)) continue;
      middle.push({ pack, componentId });
      turn = (turn + k + 1) % mix.length;
      break;
    }
  }
  for (const pack of mix) {
    if (middle.some((p) => p.pack === pack)) continue;
    const own = [...has.get(pack)!].find((id) => !isHero(id) && !isCta(id));
    if (!own) throw new Error(`The theme "${pack}" has no section to show on the Mixed page.`);
    middle.push({ pack, componentId: own });
  }
  return [{ pack: site, componentId: hero }, ...middle, { pack: site, componentId: cta }];
}

/**
 * The showcase site for theme `site`: a page per group of its components, and with `mix` (two or more theme IDs, the
 * site theme among them or not) the Mixed page too. Every pack named must be registered.
 */
export function showcaseState(opts: { site: string; packs: readonly ThemePack[]; fixture: (pack: string, componentId: string) => Fixture; mix?: readonly string[] }): ProjectState {
  const { site, packs, fixture, mix } = opts;
  const packOf = (id: string) => {
    const pack = packs.find((p) => p.id === id);
    if (!pack) throw new Error(`No theme has the ID "${id}".`);
    return pack;
  };
  if (mix && new Set(mix).size < 2) throw new Error('The Mixed page needs two or more different themes.');
  const sitePack = packOf(site);
  const state = createStarterState('blank', `${sitePack.name} showcase`, false, site);
  // Each theme's sample pictures, as a site kit records them; fixtures name them `@media:<id>`.
  for (const id of new Set([site, ...(mix ?? [])])) {
    const pack = packOf(id);
    provisionalSamples(state, pack, (pack.media ?? []).map((m) => m.id));
  }
  const place = (componentId: string, packId = site) => {
    const def = state.components[installComponent(state, componentId, packId)];
    const { props, variants } = fixture(packId, componentId);
    return makeInstance(def, resolveRefs(state, packOf(packId), props, {}) as Record<string, unknown>, variants);
  };
  const home = state.pages[state.site.homePageId];
  const byPage = new Map<string, GraphNode[]>(PAGES.map((p) => [p.route, []]));
  for (const entry of catalogueEntries(site)) {
    if (entry.componentId.startsWith('shell.')) continue;
    // Home's sections appear on Home in its order (below) and again on their own page.
    const page = PAGES.slice(1).find((p) => p.match(entry.componentId))!;
    byPage.get(page.route)!.push(place(entry.componentId));
  }
  for (const id of HOME.filter((id) => sitePack.components.some((c) => c.componentId === id))) byPage.get('/')!.push(place(id));
  const pages: Array<{ title: string; route: string }> = [...PAGES];
  if (mix) {
    pages.push(MIXED_PAGE);
    byPage.set(MIXED_PAGE.route, mixedPlacements(site, [...new Set(mix)]).map((p) => place(p.componentId, p.pack)));
  }
  state.site.pageOrder = [];
  const links: Array<{ id: string; label: string; link: { type: 'page'; target: string } }> = [];
  for (const [i, p] of pages.entries()) {
    const nodes = byPage.get(p.route)!;
    // Home stays even with nothing on it (a theme of only a header and footer): the site needs its first page.
    if (!nodes.length && i > 0) continue;
    const id = i === 0 ? home.id : `pg_showcase${i}`;
    state.pages[id] = { ...structuredClone(home), id, title: p.title, route: p.route, rootIds: nodes.map((n) => n.id), nodes: Object.fromEntries(nodes.map((n) => [n.id, n])) };
    state.site.pageOrder.push(id);
    links.push({ id: `i${i + 1}`, label: p.title, link: { type: 'page', target: id } });
  }
  // The header and footer link every page.
  for (const shell of [state.site.shell.header, state.site.shell.footer]) {
    for (const n of Object.values(shell?.nodes ?? {})) if (n.kind === 'instance' && 'links' in (n.props ?? {})) n.props.links = links;
  }
  // Two themes' components whose IDs differ only in punctuation would be written to one file, the later one winning
  // (siteorigin/builder#3799): refuse that rather than show the wrong component.
  const files = new Map<string, string>();
  for (const def of Object.values(state.components)) {
    const file = defFile(def);
    const other = files.get(file);
    if (other) throw new Error(`${other} and ${def.id} would both be generated as ${file}.`);
    files.set(file, def.id);
  }
  return state;
}

/** The showcase's pages in order, as the screenshot script (shoot-showcase.mjs) reads them from `pages.json`. */
export function showcasePages(state: ProjectState): Array<{ title: string; route: string }> {
  return state.site.pageOrder.map((id) => ({ title: state.pages[id].title, route: state.pages[id].route }));
}
