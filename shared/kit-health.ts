/**
 * A new site made from each of a theme's site kits, held to Studio's Project health: the site the editor opens on
 * starts with no error its owner would have to repair before the first edit. The site is made as the app makes it
 * (`createStarterState`), from the release registered under the theme's ID, and checked by the pinned Studio's own
 * validator (`validateState`), so there is no second set of rules here and no list of kits allowed to fail.
 *
 * Only errors fail. A new site's warnings are its owner's first jobs, not faults of the theme: a form that sends
 * nowhere until its owner names where (`FORM_UNCONNECTED`), a shop not yet connected, sample text and pictures to
 * replace. They are kept apart, and a release never needs a service address to pass.
 *
 * The tests run it on every theme's loaded release (tests/helpers/theme-checks.ts, `kitProblems`), and a published
 * theme's release build runs it on the release it staged, before anything is signed (scripts/sopack-run.ts).
 * Build-time only: nothing here reaches a release.
 */
import type { Diagnostic } from '@shared/api';
import type { ProjectState } from '@shared/types';
import type { SiteKit } from '@catalogue/content';
import type { ThemePack } from '@catalogue/pack';
import { treeFor } from '@shared/model';
import { adoptedRelease, listThemes, keptReleases, registerPacks } from '@catalogue/index';
import { createStarterState } from '@catalogue/starters';
import { loadPackDir } from '@builder/main/packs/loader';
import { validateState } from '@pipeline/validate';

/** The name a new site is given in these checks. */
export const NEW_SITE_NAME = 'Willow House';

/** One new site made from a kit: what it is, and the site, or why it is not the kit's. */
export interface KitStart {
  kit: string;
  samples: boolean;
  /** Who the problems are reported as: the theme, the kit and the sample choice. */
  label: string;
  state?: ProjectState;
  /** Why the site is not a new site from this kit on this release: made on another theme or kit, or not made. */
  wrong?: string;
}

/** The label a problem with a new site from `kit` starts with. */
export const kitLabel = (themeId: string, kit: string, samples: boolean) => `${themeId}: the ${kit} kit ${samples ? 'with' : 'without'} sample pictures`;

/**
 * A new site from each kit, with and without sample pictures, made from the registered release `pack` (registered as
 * the caller has it: `withOnly` registers it alone): each made on that very release and recorded as that kit's, or
 * `wrong` says what it was made from instead.
 */
export function kitStarts(pack: ThemePack, kits: readonly Pick<SiteKit, 'id'>[] = pack.siteKits ?? []): KitStart[] {
  return kits.flatMap((kit) =>
    [true, false].map((samples): KitStart => {
      const start = { kit: kit.id, samples, label: kitLabel(pack.id, kit.id, samples) };
      let state: ProjectState;
      try {
        state = createStarterState(kit.id, NEW_SITE_NAME, samples, pack.id);
      } catch (e) {
        return { ...start, wrong: `threw ${e instanceof Error ? e.message : String(e)}` };
      }
      if (state.site.themeId !== pack.id) return { ...start, state, wrong: `made a site on ${state.site.themeId}` };
      if (adoptedRelease(state) !== pack) return { ...start, state, wrong: `made a site on another release of ${pack.id} than the one checked` };
      const recorded = state.manifest.starterKit;
      if (recorded?.theme !== pack.id || recorded.kit !== kit.id) return { ...start, state, wrong: `records the starter kit as ${JSON.stringify(recorded)}` };
      return { ...start, state };
    })
  );
}

/**
 * Where in a site a diagnostic is, as its owner would look for it: the page's route, the header or footer, a
 * collection's layout or a component, then the placed component and the field.
 */
export function diagnosticPlace(s: ProjectState, d: Diagnostic): string {
  const parts: string[] = [];
  const owner = d.owner;
  if (owner) {
    if (owner.kind === 'page') parts.push(`page ${s.pages[owner.id]?.route ?? owner.id}`);
    else if (owner.kind === 'shell') parts.push(owner.id);
    else if (owner.kind === 'template' || owner.kind === 'archive') parts.push(`the ${owner.id} ${owner.kind === 'template' ? 'entry' : 'index'} layout`);
    else parts.push(`${owner.kind} ${owner.id}`);
  }
  const tree = owner ? treeFor(s, owner as Parameters<typeof treeFor>[1]) : undefined;
  const node = d.nodeId ? tree?.nodes[d.nodeId] : undefined;
  // The placement by its component and its ID, so two of the same component on a page read apart.
  if (d.nodeId) parts.push(node?.kind === 'instance' ? `${node.definitionId} #${d.nodeId}` : `#${d.nodeId}`);
  // A `site` that only repeats the element, or is a key Studio tells findings apart by (JSON), names no field.
  const site = d.site && d.site !== d.nodeId && !d.site.startsWith('[') ? d.site : undefined;
  const field = d.at ? `${d.at.prop}${d.at.itemId ? `[${d.at.itemId}]` : ''}${d.at.field ? `.${d.at.field}` : ''}` : (d.prop ?? site);
  if (field) parts.push(field);
  return parts.join(', ');
}

/** A diagnostic as a line of a report: its code, where it is, and Studio's message. */
export const describeDiagnostic = (s: ProjectState, d: Diagnostic) => {
  const place = diagnosticPlace(s, d);
  return `${d.code}${place ? ` (${place})` : ''}: ${d.message}`;
};

/** What Project health shows on a new site: the errors that fail a kit, and the warnings left as its owner's setup. */
export function newSiteHealth(s: ProjectState): { errors: Diagnostic[]; warnings: Diagnostic[] } {
  const found = validateState(s);
  return { errors: found.filter((d) => d.severity === 'error'), warnings: found.filter((d) => d.severity === 'warning') };
}

/**
 * `check` run with `pack` the only theme registered, as on a computer with only that theme installed, and the registry
 * put back as it was after. Every caller checks a kit this way, so the tests and a release build find the same: with
 * other themes registered, Studio would lend a kit's collections another theme's layouts.
 */
export function withOnly<T>(pack: ThemePack, check: () => T): T {
  const previous = listThemes();
  const kept = keptReleases();
  registerPacks([pack]);
  try {
    return check();
  } finally {
    registerPacks(previous, kept);
  }
}

/**
 * The errors a new site from each kit of the registered release `pack` starts with, each naming its kit and place,
 * with the themes registered as the caller has them: beside others, Studio may lend a kit's collection another
 * theme's layout.
 */
export function kitStartErrors(pack: ThemePack, kits?: readonly Pick<SiteKit, 'id'>[]): string[] {
  return kitStarts(pack, kits).flatMap(({ label, state, wrong }) =>
    wrong ? [`${label}: ${wrong}`] : newSiteHealth(state!).errors.map((d) => `${label}: reports ${describeDiagnostic(state!, d)}`)
  );
}

/** The errors a new site from each kit of the release `pack` starts with, registered alone (`withOnly`). */
export function kitHealthProblems(pack: ThemePack, kits?: readonly Pick<SiteKit, 'id'>[]): string[] {
  return withOnly(pack, () => kitStartErrors(pack, kits));
}

/** The errors a new site from each kit of the release in `dir` starts with, loaded as the app loads a theme. */
export async function releaseKitHealthProblems(dir: string, parent: string): Promise<string[]> {
  const { pack } = await loadPackDir(dir, { dir: parent, source: 'bundled' });
  return kitHealthProblems(pack);
}
