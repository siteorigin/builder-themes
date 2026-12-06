/**
 * Foundation's content (page layouts, patterns, site kits, style variations and the article layout) runs through the
 * Builder's own engine as the app runs it: each theme is made into a release, loaded by the pack loader, registered,
 * and every layout, pattern, variation and kit is then used through the same operations the editor sends. Nothing it
 * makes may keep a placeholder, link to a page that is not there, or fail to generate.
 */
import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import type { ImageValue, InstanceNode, LinkValue, ProjectState } from '@shared/types';
import type { ThemePack } from '@catalogue/pack';
import { PAGE_LAYOUT_CATEGORIES } from '@catalogue/content';
import { listThemes, registerPacks } from '@catalogue/index';
import { createStarterState, startersFor } from '@catalogue/starters';
import { applyOperations } from '@engine/apply';
import { sampleAssetId } from '@engine/theme-content';
import { installComponent, makeInstance } from '@engine/install';
import { evaluatePairs, isFailing } from '@shared/contrast';
import { generateProject } from '@generator/index';
import { missingSectionLinks, unlinkedButtons } from '@generator/checks';
import { FOUNDATION_PACK, THEMES } from '@themes/index';
import { loadedRelease } from './helpers/release';

// Releases encode their sample pictures with sharp; the stand-in makes the same files without the native library.
vi.mock('sharp', () => import('./helpers/sharp-stand-in'));

const previous = listThemes();
const root = mkdtempSync(join(tmpdir(), 'so-content-'));
let packs: ThemePack[] = [];
beforeAll(async () => {
  packs = [];
  for (const authored of THEMES) packs.push(await loadedRelease(authored, root));
  registerPacks(packs);
});
afterAll(() => {
  registerPacks(previous);
  rmSync(root, { recursive: true, force: true });
});

const pack = (id: string) => packs.find((p) => p.id === id)!;
/** The themes that carry content: Foundation, its development fixture, which shares it, and any theme with kits. */
const WITH_CONTENT = THEMES.filter((t) => t.siteKits?.length).map((t) => t.id);
/** Foundation and its fixture: the checks below that name Foundation's own layouts and kits are theirs alone. */
const FOUNDATION_PAIR = ['foundation', 'foundation-alt'];
const authored = (id: string) => THEMES.find((t) => t.id === id)!;
const instances = (s: ProjectState, pageId: string) => Object.values(s.pages[pageId].nodes).filter((n): n is InstanceNode => n.kind === 'instance');
const pageAt = (s: ProjectState, route: string) => Object.values(s.pages).find((p) => p.route === route)!;

/**
 * What content leaves behind when it was not placed properly: a placeholder still in the text, a link to nowhere, or
 * a button with a label and no destination (the site leaves it out; the editor flags it).
 */
function leftovers(s: ProjectState): string[] {
  const out: string[] = [];
  const json = JSON.stringify({ pages: s.pages, shell: s.site.shell, collections: s.collections, site: s.site.description });
  for (const m of json.matchAll(/@(page|media|collection):[a-z0-9-]+|\{(siteName|pageTitle)\}/g)) out.push(m[0]);
  const walk = (v: unknown): void => {
    if (Array.isArray(v)) return v.forEach(walk);
    if (!v || typeof v !== 'object') return;
    const o = v as Record<string, unknown>;
    if (o.type === 'page' && typeof o.target === 'string' && !s.pages[o.target]) out.push(`a link to the missing page ${o.target}`);
    if (o.type === 'collection' && typeof o.target === 'string' && !s.collections?.[o.target]) out.push(`a link to the missing collection ${o.target}`);
    if (typeof o.assetId === 'string' && !s.assets.assets[o.assetId]) out.push(`the missing picture ${o.assetId}`);
    Object.values(o).forEach(walk);
  };
  walk([s.pages, s.site.shell, s.collections]);
  const trees = [...Object.values(s.pages).map((p) => [p.route, p] as const), ['header', s.site.shell.header] as const, ['footer', s.site.shell.footer] as const];
  for (const [where, tree] of trees) {
    if (!tree) continue;
    for (const b of unlinkedButtons(s, tree)) out.push(`${where}: ${(tree.nodes[b.nodeId] as InstanceNode).definitionId} "${b.label}" goes nowhere`);
  }
  for (const issue of missingSectionLinks(s)) out.push(`a link to a missing section: ${JSON.stringify(issue)}`);
  return out;
}

/** A blank site with the pages the content links to, so its links are made rather than cleared. */
function siteWithPages(themeId: string): ProjectState {
  const s = createStarterState('blank', 'Harbor Studio', false, themeId);
  return applyOperations(s, ['about', 'contact', 'pricing'].map((key) => ({ type: 'page.create', title: key[0].toUpperCase() + key.slice(1), route: `/${key}/` }))).state;
}

describe("Foundation's content", () => {
  it('has the page layouts the Builder asks for by name, and more of every kind', () => {
    const ids = FOUNDATION_PACK.pageLayouts!.map((l) => l.id);
    expect(ids.slice(0, 6)).toEqual(['intro', 'services', 'about', 'contact', 'pricing', 'faq']);
    expect(ids.length).toBeGreaterThanOrEqual(12);
    expect(new Set(FOUNDATION_PACK.pageLayouts!.map((l) => l.category))).toEqual(new Set(PAGE_LAYOUT_CATEGORIES));
    const intro = FOUNDATION_PACK.pageLayouts!.find((l) => l.id === 'intro')!;
    expect(intro.tree.rootIds).toHaveLength(1);
    expect(intro.tree.nodes[intro.tree.rootIds[0]]).toMatchObject({ componentId: 'intro.page', props: { heading: '{pageTitle}' } });
  });

  it('files every pattern under a category its components use', () => {
    const categories = new Set(FOUNDATION_PACK.components.map((c) => c.category));
    expect(FOUNDATION_PACK.patterns!.length).toBeGreaterThanOrEqual(15);
    for (const p of FOUNDATION_PACK.patterns!) expect(categories, p.id).toContain(p.category);
  });

  it('starts new projects from the Business kit, new blogs on the article layout and sections lifting in, and shares all of it with its fixture', () => {
    expect(FOUNDATION_PACK.defaults).toEqual({ siteKit: 'business', entryLayout: 'article', motion: { entrance: 'lift', speed: 'standard' } });
    expect(FOUNDATION_PACK.collectionLayouts!.find((l) => l.id === 'article')).toMatchObject({ target: 'entry', kind: 'editorial' });
    expect(WITH_CONTENT).toEqual(expect.arrayContaining(FOUNDATION_PAIR));
    for (const id of FOUNDATION_PAIR) expect(pack(id).switchFamily).toBe('foundation');
    for (const key of ['pageLayouts', 'patterns', 'siteKits', 'styleVariations', 'collectionLayouts', 'media', 'defaults'] as const) expect(pack('foundation-alt')[key], key).toEqual(pack('foundation')[key]);
    expect(startersFor('foundation')[0]).toMatchObject({ id: 'business', kit: true, samples: true });
  });

  it('keeps the sample pictures’ names and descriptions, under a licence that lets sites publish them', () => {
    expect(pack('foundation').media!.map((m) => [m.id, m.name, m.alt, m.license])).toEqual([
      ['hero', 'Hero interior', 'A bright living room with oak furniture and linen curtains', 'LicenseRef-SiteOrigin'],
      ['studio', 'Studio table', 'Material samples and drawings spread across a studio table', 'LicenseRef-SiteOrigin'],
      ['kitchen', 'Kitchen', 'A calm kitchen with timber cabinets and a stone worktop', 'LicenseRef-SiteOrigin'],
      ['bedroom', 'Bedroom', 'A quiet bedroom with soft morning light', 'LicenseRef-SiteOrigin'],
      ['reading', 'Reading nook', 'A reading corner with an armchair and shelves of books', 'LicenseRef-SiteOrigin'],
      ['dining', 'Dining room', 'A dining table set beside a tall window', 'LicenseRef-SiteOrigin'],
      ['person-1', 'Portrait 1', 'Portrait of Hannah Wells', 'LicenseRef-SiteOrigin'],
      ['person-2', 'Portrait 2', 'Portrait of Marcus Lee', 'LicenseRef-SiteOrigin'],
      ['person-3', 'Portrait 3', 'Portrait of Sofia Alvarez', 'LicenseRef-SiteOrigin']
    ]);
  });
});

// Every theme with content, through its own layouts, patterns, variations and kits.
describe.each(WITH_CONTENT)('%s', (themeId) => {
  const theme = authored(themeId);
  const foundations = FOUNDATION_PAIR.includes(themeId);
  const layouts = theme.pageLayouts ?? [];
  const patterns = theme.patterns ?? [];
  const variations = theme.styleVariations ?? [];
  const kits = theme.siteKits ?? [];

  if (layouts.length) it.each(layouts.map((l) => [l.id, l] as const))('makes a page from the %s layout', (_id, layout) => {
    const r = applyOperations(siteWithPages(themeId), [{ type: 'page.create', title: 'Our page', route: '/our-page/', layoutId: layout.id }]);
    const page = r.state.pages[r.results[0].pageId as string];
    expect(page.rootIds).toHaveLength(layout.tree.rootIds.length);
    expect(leftovers(r.state)).toEqual([]);
    if (foundations && layout.id === 'intro') expect(instances(r.state, page.id)[0].props.heading).toBe('Our page');
    expect(generateProject(r.state).size).toBeGreaterThan(0);
  });

  if (foundations) it('makes a layout’s links to pages the site does not have into no link, with no label', () => {
    const r = applyOperations(createStarterState('blank', 'Harbor Studio', false, themeId), [{ type: 'page.create', title: 'Home again', route: '/home-again/', layoutId: 'home-studio' }]);
    const hero = instances(r.state, r.results[0].pageId as string).find((n) => n.definitionId.endsWith('hero.split'))!;
    expect(hero.props.primaryLink).toMatchObject({ type: 'none' });
    expect(hero.props.primaryLabel).toBe('');
    expect(leftovers(r.state)).toEqual([]);
  });

  if (foundations) it('sends the plans’ buttons to Contact, or shows none without it', () => {
    const plansOf = (st: ProjectState, pageId: string) => instances(st, pageId).find((n) => n.definitionId.endsWith('pricing.plans'))!.props.plans as Array<{ actionLabel: string; actionLink: LinkValue }>;
    const withContact = applyOperations(siteWithPages(themeId), [{ type: 'page.create', title: 'Prices', route: '/prices/', layoutId: 'pricing' }]);
    const contact = pageAt(withContact.state, '/contact/');
    expect(plansOf(withContact.state, withContact.results[0].pageId as string).map((p) => p.actionLink)).toEqual([0, 1, 2].map(() => ({ type: 'page', target: contact.id })));
    const without = applyOperations(createStarterState('blank', 'Harbor Studio', false, themeId), [{ type: 'page.create', title: 'Prices', route: '/prices/', layoutId: 'pricing' }]);
    expect(plansOf(without.state, without.results[0].pageId as string).map((p) => [p.actionLabel, p.actionLink.type])).toEqual([0, 1, 2].map(() => ['', 'none']));
  });

  if (patterns.length) it.each(patterns.map((p) => [p.id, p] as const))('inserts the %s pattern', (_id, p) => {
    const s = siteWithPages(themeId);
    const home = s.site.homePageId;
    const r = applyOperations(s, [{ type: 'pattern.insert', owner: { kind: 'page', id: home }, patternId: p.id }]);
    expect(r.results[0].nodeIds).toHaveLength(p.tree.rootIds.length);
    expect(r.state.pages[home].rootIds).toEqual(r.results[0].nodeIds);
    expect(leftovers(r.state)).toEqual([]);
    expect(generateProject(r.state).size).toBeGreaterThan(0);
  });

  if (variations.length) it.each(variations.map((v) => [v.id, v] as const))('applies the %s style variation, every contrast pair still reading', (_id, v) => {
    const r = applyOperations(createStarterState('blank', 'Harbor Studio', false, themeId), [{ type: 'theme.applyVariation', variationId: v.id }]);
    expect(r.state.tokens.overrides).toEqual(v.tokens);
    const p = pack(themeId);
    const results = evaluatePairs(p.tokens, p.contrastPairs ?? [], undefined, v.tokens as Record<string, string>);
    expect(results.length).toBeGreaterThan(0);
    expect(results.filter(isFailing).map((f) => `${f.pair.use} (${f.fg} on ${f.bg}): ${f.ratio.toFixed(2)}, needs ${f.min}`)).toEqual([]);
    expect(results.filter((x) => x.status === 'unknown').map((x) => x.pair.id)).toEqual([]);
    // A font it sets is one the theme ships, so the published site has its files.
    for (const [id, value] of Object.entries(v.tokens)) if (id.startsWith('font.')) expect(p.fonts.map((f) => f.stack), id).toContain(value);
  });

  if (variations.length) it('applies any style variation over another and reads as the second alone', () => {
    const p = pack(themeId);
    for (const first of variations)
      for (const second of variations) {
        const blank = createStarterState('blank', 'Harbor Studio', false, themeId);
        const r = applyOperations(blank, [first, second].map((v) => ({ type: 'theme.applyVariation', variationId: v.id })));
        expect(r.state.tokens.overrides, `${first.id} then ${second.id}`).toEqual(second.tokens);
        const failing = evaluatePairs(p.tokens, p.contrastPairs ?? [], undefined, r.state.tokens.overrides as Record<string, string>).filter(isFailing);
        expect(failing.map((f) => `${first.id} then ${second.id}: ${f.pair.use}`)).toEqual([]);
      }
  });

  it.each(kits.map((k) => [k.id, k] as const))('makes a whole site from the %s kit, with and without sample pictures', (_id, kit) => {
    for (const samples of [true, false]) {
      const s = createStarterState(kit.id, 'Harbor Studio', samples, themeId);
      expect(s.site.pageOrder.map((id) => s.pages[id].route)).toEqual(kit.pages.map((p) => p.route));
      expect(s.site.pageOrder.map((id) => s.pages[id].title)).toEqual(kit.pages.map((p) => p.title));
      expect(s.manifest.starterKit).toEqual({ theme: themeId, kit: kit.id });
      expect(leftovers(s)).toEqual([]);
      if (!samples) expect(Object.keys(s.assets.assets)).toEqual([]);
      // Unless the kit gives its header links of its own, every page it keeps in its menus is in the header's menu, in
      // order, as many as the menu takes.
      const header = Object.values(s.site.shell.header!.nodes)[0] as InstanceNode;
      const ownLinks = Object.values(kit.header.nodes).some((n) => 'componentId' in n && Object.hasOwn(n.props ?? {}, 'links'));
      const schema = s.components[header.definitionId].properties.links as { max?: number; maxTopLevel?: number };
      const most = Math.min(schema.max ?? Infinity, schema.maxTopLevel ?? Infinity);
      const links = (header.props.links as Array<{ label: string; link: LinkValue }>).filter((l) => l.link.type === 'page');
      if (!ownLinks) expect(links.map((l) => l.link.target)).toEqual(s.site.pageOrder.filter((_, i) => kit.pages[i].inMenu !== false).slice(0, most));
      expect(generateProject(s).size).toBeGreaterThan(0);
    }
  });
});

describe('component defaults', () => {
  /** The label each link field pairs with: `actionLink` → `actionLabel`, `link` → `linkLabel`. */
  const labelOf = (key: string) => (key === 'link' ? 'linkLabel' : key.endsWith('Link') ? `${key.slice(0, -4)}Label` : undefined);
  const isNone = (v: unknown) => !!v && typeof v === 'object' && (v as { type?: unknown }).type === 'none';
  /** Labels set beside a link to nowhere, in a value (a prop's default, a list's items, an object's fields). */
  const strandedIn = (v: unknown, where: string): string[] => {
    if (Array.isArray(v)) return v.flatMap((x, i) => strandedIn(x, `${where}[${i}]`));
    if (!v || typeof v !== 'object') return [];
    const o = v as Record<string, unknown>;
    return Object.entries(o).flatMap(([k, x]) => {
      const label = labelOf(k);
      const own = label && isNone(x) && typeof o[label] === 'string' && (o[label] as string).trim() ? [`${where}.${label} "${o[label]}"`] : [];
      return [...own, ...strandedIn(x, `${where}.${k}`)];
    });
  };
  /** The same in a manifest: each prop's default, the defaults a new list item or an object starts with, and theirs. */
  const strandedSchema = (props: Record<string, { default?: unknown; fields?: Record<string, never> }>, where: string): string[] => {
    const defaults = Object.fromEntries(Object.entries(props).filter(([, p]) => p.default !== undefined).map(([k, p]) => [k, p.default]));
    return [...strandedIn(defaults, where), ...Object.entries(props).flatMap(([k, p]) => (p.fields ? strandedSchema(p.fields, `${where}.${k}`) : []))];
  };

  it.each(THEMES.map((t) => [t.id, t] as const))('%s: no default gives a button label without its link', (_id, theme) => {
    expect(theme.components.flatMap((c) => strandedSchema(c.properties as never, c.componentId))).toEqual([]);
  });

  // A button with a label and no destination is left out of the site and flagged in the editor: a component placed as
  // it comes must have none, so its sample buttons either go somewhere in any site or wait for the author to fill both.
  it.each(THEMES.map((t) => [t.id] as const))('%s: no component starts with a button that goes nowhere', (themeId) => {
    const s = createStarterState('blank', 'Harbor Studio', false, themeId);
    const found: string[] = [];
    for (const c of pack(themeId).components) {
      const node = makeInstance(s.components[installComponent(s, c.componentId)]);
      for (const b of unlinkedButtons(s, { rootIds: [node.id], nodes: { [node.id]: node } })) found.push(`${c.componentId}: "${b.label}"`);
    }
    expect(found).toEqual([]);
  });
});

describe('the Business kit', () => {
  it('is the original Business starter: its pages, words, sections and pictures', () => {
    const s = createStarterState('business', 'Harbor Studio', true, 'foundation');
    const picture = (id: string) => sampleAssetId('foundation', id);
    expect(s.site.description).toBe('Harbor Studio is an independent interior design studio creating calm, practical homes and small workplaces.');
    const home = pageAt(s, '/');
    const about = pageAt(s, '/about/');
    const contact = pageAt(s, '/contact/');
    expect([home.title, about.title, contact.title]).toEqual(['Home', 'About', 'Contact']);
    expect(about.seo.description).toBe('Meet the team behind Harbor Studio.');
    expect(contact.seo.description).toBe('Contact Harbor Studio.');
    const sections = (pageId: string) => instances(s, pageId).filter((n) => s.pages[pageId].rootIds.includes(n.id));
    const ids = (pageId: string) => sections(pageId).map((n) => n.definitionId.replace(/^foundation\./, ''));
    expect(ids(home.id)).toEqual(['hero.split', 'logos.strip', 'features.grid', 'content.media', 'stats.row', 'media.gallery', 'testimonials.grid', 'cta.banner']);
    expect(ids(about.id)).toEqual(['intro.page', 'content.media', 'team.grid', 'cta.banner']);
    expect(ids(contact.id)).toEqual(['intro.page', 'contact.details', 'faq.list']);

    const [hero, , features, media, stats, gallery, testimonials, cta] = sections(home.id);
    expect(hero.props).toMatchObject({
      eyebrow: 'Interior design studio',
      heading: 'Calm, considered spaces for everyday life',
      lead: 'Harbor Studio designs homes and small workplaces that feel good to live and work in, with clear plans, honest materials and no surprises.',
      primaryLabel: 'Start a project',
      primaryLink: { type: 'page', target: contact.id },
      secondaryLabel: 'About the studio',
      secondaryLink: { type: 'page', target: about.id }
    });
    expect((hero.props.image as ImageValue).assetId).toBe(picture('hero'));
    expect((features.props.items as Array<{ title: string; icon: string }>).map((i) => [i.icon, i.title])).toEqual([
      ['compass', 'Planning & layout'],
      ['palette', 'Materials & color'],
      ['hammer', 'Project delivery']
    ]);
    expect(media.variants).toEqual({ layout: 'media-end' });
    expect(media.props).toMatchObject({ heading: 'Good design starts with listening', actionLabel: 'Meet the team', actionLink: { type: 'page', target: about.id } });
    expect((media.props.image as ImageValue).assetId).toBe(picture('studio'));
    expect(stats.variants).toEqual({ tone: 'inverse' });
    expect((gallery.props.images as Array<{ image: ImageValue; caption: string }>).map((i) => [i.image.assetId, i.caption])).toEqual([
      [picture('kitchen'), 'Kitchen, Millbrook'],
      [picture('bedroom'), 'Bedroom, Ashford'],
      [picture('reading'), 'Reading room, Old Mill']
    ]);
    expect(testimonials.variants).toEqual({ tone: 'muted' });
    expect(cta.props).toMatchObject({ heading: 'Let’s make your space work better', primaryLabel: 'Get in touch', primaryLink: { type: 'page', target: contact.id }, secondaryLabel: '' });

    const team = sections(about.id)[2];
    expect((team.props.people as Array<{ name: string; role: string; portrait: ImageValue }>).map((p) => [p.name, p.role, p.portrait.assetId])).toEqual([
      ['Hannah Wells', 'Founder & lead designer', picture('person-1')],
      ['Marcus Lee', 'Project manager', picture('person-2')],
      ['Sofia Alvarez', 'Interior designer', picture('person-3')]
    ]);
    expect((sections(about.id)[1].props.image as ImageValue).assetId).toBe(picture('dining'));
    expect(sections(contact.id)[0].props).toMatchObject({ eyebrow: 'Contact', heading: 'Let’s talk' });

    const header = Object.values(s.site.shell.header!.nodes)[0] as InstanceNode;
    expect(header.props).toMatchObject({ siteName: 'Harbor Studio', ctaLabel: 'Book a call', ctaLink: { type: 'page', target: contact.id } });
    expect((header.props.links as Array<{ label: string }>).map((l) => l.label)).toEqual(['Home', 'About', 'Contact']);
    const footer = Object.values(s.site.shell.footer!.nodes)[0] as InstanceNode;
    expect(footer.props).toMatchObject({ tagline: s.site.description, copyright: '© {year} Harbor Studio. All rights reserved.' });
  });
});

describe('the Studio kit', () => {
  it('keeps the buttons its layouts give, each to its page, and drops the one to a page it has not got', () => {
    const s = createStarterState('studio', 'Harbor Studio', false, 'foundation');
    const home = pageAt(s, '/');
    const hero = instances(s, home.id).find((n) => n.definitionId.endsWith('hero.split'))!;
    expect(hero.props).toMatchObject({
      primaryLabel: 'Book a consultation',
      primaryLink: { type: 'page', target: pageAt(s, '/contact/').id },
      secondaryLabel: 'See recent projects',
      secondaryLink: { type: 'page', target: pageAt(s, '/work/').id }
    });
    // No Pricing page: "See our packages" is not there at all.
    const cta = instances(s, home.id).find((n) => n.definitionId.endsWith('cta.banner'))!;
    expect(cta.props).toMatchObject({ primaryLink: { type: 'page', target: pageAt(s, '/contact/').id }, secondaryLabel: '', secondaryLink: { type: 'none' } });
  });
});

describe('the Journal kit', () => {
  it('makes the journal with its posts on the article layout, linked from Home and the menu', () => {
    const s = createStarterState('journal', 'Harbor Studio', true, 'foundation');
    const journal = s.collections.journal;
    expect(journal.settings).toMatchObject({ name: 'Journal', route: '/journal/', kind: 'editorial' });
    const entries = Object.values(journal.entries);
    expect(entries.map((e) => e.title).sort()).toEqual(['A reading corner in a square metre', 'Choosing a white that stays white', 'Three questions to ask before you plan a kitchen']);
    expect(entries.every((e) => !e.draft)).toBe(true);
    const home = pageAt(s, '/');
    const hero = instances(s, home.id).find((n) => n.definitionId.endsWith('hero.centered'))!;
    expect(hero.props.primaryLink).toEqual({ type: 'collection', target: 'journal' });
    const header = Object.values(s.site.shell.header!.nodes)[0] as InstanceNode;
    expect((header.props.links as Array<{ label: string }>).map((l) => l.label)).toEqual(['Home', 'About', 'Contact', 'Journal']);
  });
});
