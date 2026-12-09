/**
 * A published theme's static-HTML attestations: the components its release records in `pack.json` as checked to render
 * the same without JavaScript (ThemePack.staticHtml, siteorigin/builder#4980), which a Builder honours from a
 * SiteOrigin-signed release by serving a page built only from them as plain HTML, on every site that installs it. So a
 * release is signed only with attestations someone has reviewed:
 *
 * - `themes/<id>/static-html-checks.json` declares which components the theme attests, and with which check
 *   (`static`, `header` or `ticker`, as the Builder's STATIC_HTML_CHECKS declares Foundation's). The build records each
 *   one's code (the Builder's staticHtmlRecord) in the release's `pack.json`.
 * - `themes/<id>/static-html.json` is the reviewed baseline: each attested component's check and the SHA-256 of its
 *   code as the release ships it and as the exports ship it, without the editor's markers.
 *
 * `npm run sopack` signs nothing whose record is not exactly the baseline (stopsSigning): a new attestation, a changed
 * check or a change to either hash stops it, as does a baseline row the release no longer records. Accepting a change
 * is a reviewed change to the baseline, with the component's code read again: the failure prints the rows to commit.
 * A theme with neither file attests nothing, and its pages keep their scripts.
 *
 * Once signed, the installed release is put through the Builder's own plain-HTML check (placementProblems): each
 * attested component, placed on a page that asks for plain HTML on a site made with the theme, passes as the release
 * ships it and as the exports ship it, and the header and ticker checks hold only where the Builder says they do.
 */
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import type { InstanceNode, ProjectState } from '@shared/types';
import { sha256Hex } from '@shared/sha256';
import { codeAxisProps } from '@shared/variants';
import { STATIC_HTML_CHECK_KINDS, type AuthoredPack, type PackManifest, type StaticHtmlCheck, type StaticHtmlRow, type ThemePack } from '@catalogue/pack';
import { listThemes, registerPacks } from '@catalogue/index';
import { createStarterState } from '@catalogue/starters';
import { installComponent, makeInstance } from '@engine/install';
import { applyOperations } from '@pipeline/apply';
import { staticHtmlVerdict } from '@generator/static-pages';
import { withoutCodeMarkers } from '@builder/main/codecheck';
import { STATIC_HTML_CHECKS, staticHtmlRecord } from '@builder-scripts/packs/locked-releases';
import { packOf } from './release';

/** A theme's attested components, by component ID: the check each is attested with. */
export type StaticHtmlDeclaration = Readonly<Record<string, StaticHtmlCheck>>;
/** A theme's attestations as a release records them (ThemePack.staticHtml), by component ID. */
export type StaticHtmlRecord = Readonly<Record<string, StaticHtmlRow>>;

/** Where a theme's static-HTML files live, relative to the repository root. */
export const declarationFile = (id: string) => `themes/${id}/static-html-checks.json`;
export const baselineFile = (id: string) => `themes/${id}/static-html.json`;

/** What `npm run sopack` attests for a theme, and the reviewed baseline its release must match. */
export interface Attestations {
  declared: StaticHtmlDeclaration;
  /** The reviewed rows, as the checkout holds them now. */
  reviewed: () => Promise<StaticHtmlRecord>;
  /** Where the reviewed rows are committed, for the message that says how to accept a change; none for the smoke theme. */
  baseline?: string;
}

const SHA256 = /^[0-9a-f]{64}$/;
const isRecord = (v: unknown): v is Record<string, unknown> => !!v && typeof v === 'object' && !Array.isArray(v);
const isCheck = (v: unknown): v is StaticHtmlCheck => (STATIC_HTML_CHECK_KINDS as readonly unknown[]).includes(v);

/** A committed JSON file of the theme's, or `{}` when there is none. */
function readJson(root: string, rel: string): unknown {
  const file = join(root, rel);
  if (!existsSync(file)) return {};
  try {
    return JSON.parse(readFileSync(file, 'utf8'));
  } catch (e) {
    throw new Error(`${rel} is not JSON: ${(e as Error).message}`);
  }
}

/** A declaration as committed: component IDs, each with a check. */
export function parseDeclaration(value: unknown, where: string): StaticHtmlDeclaration {
  if (!isRecord(value)) throw new Error(`${where} must be an object of component IDs, each with a check.`);
  for (const [id, check] of Object.entries(value))
    if (!isCheck(check)) throw new Error(`${where}: ${id} is declared as ${JSON.stringify(check)}, not one of ${STATIC_HTML_CHECK_KINDS.join(', ')}.`);
  return value as StaticHtmlDeclaration;
}

/** A baseline as committed: component IDs, each with a check and two SHA-256 digests, and nothing else. */
export function parseBaseline(value: unknown, where: string): StaticHtmlRecord {
  if (!isRecord(value)) throw new Error(`${where} must be an object of component IDs, each with a check and two SHA-256 digests.`);
  for (const [id, row] of Object.entries(value)) {
    const ok =
      isRecord(row) &&
      Object.keys(row).sort().join() === 'check,shipped,unmarked' &&
      isCheck(row.check) &&
      typeof row.shipped === 'string' &&
      SHA256.test(row.shipped) &&
      typeof row.unmarked === 'string' &&
      SHA256.test(row.unmarked);
    if (!ok) throw new Error(`${where}: ${id} is not a check with its shipped and unmarked SHA-256 digests.`);
  }
  return value as StaticHtmlRecord;
}

/** A published theme's attestations: its declaration and reviewed baseline, committed beside it. */
export function themeAttestations(id: string, root: string): Attestations {
  const baseline = baselineFile(id);
  return {
    declared: parseDeclaration(readJson(root, declarationFile(id)), declarationFile(id)),
    reviewed: async () => parseBaseline(readJson(root, baseline), baseline),
    baseline
  };
}

/**
 * The smoke theme's (Foundation under another ID, sopack.ts smokeTheme): Foundation's declared checks, as the Builder
 * declares them, against rows worked out afresh from the checkout's Foundation. Foundation's code is reviewed where the
 * Builder refreshes its committed release, so the smoke run asks for no second review here; the rows are never read
 * from the staged release, so a release changed after it was built still fails. Never signed with the release key.
 */
export function smokeAttestations(theme: AuthoredPack, root: string): Attestations {
  const declared = STATIC_HTML_CHECKS.foundation;
  return {
    declared,
    reviewed: async () => {
      const { record, problems } = await staticHtmlRecord(packOf(theme, root).pack, declared);
      if (problems.length) throw new Error(problems.join(' '));
      return record;
    }
  };
}

/** The rows `declared` gives for the code a pack ships, or the Builder's reasons it gives none. */
export async function attest(pack: Pick<ThemePack, 'id' | 'components'>, declared: StaticHtmlDeclaration): Promise<StaticHtmlRecord> {
  const { record, problems } = await staticHtmlRecord(pack as ThemePack, declared);
  if (problems.length) throw new Error(`its static-HTML checks do not hold: ${problems.join(' ')}`);
  return record;
}

const FIELDS = ['check', 'shipped', 'unmarked'] as const;

/**
 * How a release's attestations (`release`) differ from the reviewed baseline, one line per component: a new
 * attestation, a changed check or hash, or a reviewed one the release no longer records. Empty when they are the same.
 */
export function unreviewed(baseline: StaticHtmlRecord, release: StaticHtmlRecord): string[] {
  const out: string[] = [];
  for (const id of [...new Set([...Object.keys(release), ...Object.keys(baseline)])].sort()) {
    const was = Object.hasOwn(baseline, id) ? baseline[id] : undefined;
    const now = Object.hasOwn(release, id) ? release[id] : undefined;
    if (!was) out.push(`${id} is attested as ${now!.check}, and the baseline holds no review of it.`);
    else if (!now) out.push(`${id} is no longer attested, and the baseline still holds it: take it out of the baseline.`);
    else {
      const changed = FIELDS.filter((f) => was[f] !== now[f]);
      if (changed.length) out.push(`${id} changed its ${changed.join(', ')} since it was reviewed${changed.includes('check') ? ` (${was.check} → ${now.check})` : ''}.`);
    }
  }
  return out;
}

const same = (a: StaticHtmlRecord, b: StaticHtmlRecord) => unreviewed(a, b).length === 0;

/**
 * Why a built release must not be signed, or null when it may be: its `pack.json` must record exactly the attestations
 * its declaration gives for the code it ships, worked out again here rather than read from the build, and those must be
 * exactly the reviewed baseline. The message names each difference and gives the rows to review and commit.
 */
export async function stopsSigning(manifest: Pick<PackManifest, 'id' | 'components' | 'staticHtml'>, attestations: Attestations): Promise<string | null> {
  const record = await attest(manifest, attestations.declared);
  const recorded = manifest.staticHtml ?? {};
  if (!same(record, recorded))
    return `its ${'pack.json'} does not record the static-HTML attestations its declaration gives for the code it ships: ${unreviewed(record, recorded).join(' ')} Build it again.`;
  const reviewed = await attestations.reviewed();
  const differences = unreviewed(reviewed, record);
  if (!differences.length) return null;
  const accept = attestations.baseline
    ? `Read each component's code again, and once it renders the same without JavaScript, commit these rows as ${attestations.baseline}:\n${JSON.stringify(record, null, '\t')}`
    : 'Its attestations are worked out from the checkout, so the release changed after it was built: build it again.';
  return `it attests components for plain HTML that no one has reviewed. ${differences.join(' ')}\n${accept}`;
}

/** A page that asks for plain HTML, on a blank site made with `pack`, holding one placement of `componentId`. */
function placed(pack: ThemePack, componentId: string, props: Record<string, unknown> = {}, variants?: Record<string, string>) {
  let state = createStarterState('blank', 'Static HTML check', false, pack.id);
  const pageId = state.site.homePageId;
  // Only the placement: no shared header or footer around it.
  state = applyOperations(state, [{ type: 'page.update', pageId, showHeader: false, showFooter: false, preferStaticHtml: true }]).state;
  state = structuredClone(state);
  const defId = installComponent(state, componentId, pack.id);
  const node: InstanceNode = makeInstance(state.components[defId], props, variants);
  const page = state.pages[pageId];
  state.pages[pageId] = { ...page, rootIds: [node.id], nodes: { [node.id]: node } };
  return { state, pageId, defId };
}

type Case = { label: string; props?: Record<string, unknown>; variants?: Record<string, string>; blocker?: string };

/** The placements each check is held to: passing where the Builder says the code needs no scripts, and kept off plain HTML where it says it does. */
function cases(pack: ThemePack, componentId: string, check: StaticHtmlCheck): Case[] {
  if (check === 'header')
    return [
      { label: 'sticking without a notice', props: { notice: '', sticky: true } },
      { label: 'sticking with a notice', props: { notice: 'A notice', sticky: true }, blocker: 'notice' }
    ];
  if (check === 'ticker') {
    const def = pack.components.find((c) => c.componentId === componentId)!;
    const axis = codeAxisProps(def).find(([, prop]) => prop === 'variant_layout')?.[0];
    if (!axis) return [{ label: 'with no layout axis', blocker: 'ticker' }];
    return [
      { label: 'wrapping', variants: { [axis]: 'wrap' } },
      { label: 'as a ticker', variants: { [axis]: 'ticker' }, blocker: 'ticker' }
    ];
  }
  return [{ label: 'as placed' }];
}

/**
 * What the Builder's plain-HTML check says against a signed release's attestations, one line per failure: with the
 * release registered alone, as the theme a site is made with, each attested component placed by itself on a page that
 * asks for plain HTML must pass (or be kept off it, for a header's notice or a ticker) both as the release ships its code
 * and as both exports ship it, without the editor's markers, whose digest must be the one the release records.
 * The registered packs are put back afterwards.
 */
export async function placementProblems(pack: ThemePack): Promise<string[]> {
  if (!pack.signed) return [`${pack.id} is not loaded as signed, so the Builder takes none of its attestations.`];
  const problems: string[] = [];
  const before = listThemes();
  registerPacks([pack]);
  try {
    for (const [componentId, row] of Object.entries(pack.staticHtml ?? {})) {
      for (const c of cases(pack, componentId, row.check)) {
        const { state, pageId, defId } = placed(pack, componentId, c.props, c.variants);
        const def = state.components[defId];
        const unmarked = await withoutCodeMarkers(def.source!);
        if (sha256Hex(unmarked) !== row.unmarked) {
          problems.push(`${componentId}: its code without the editor's markers is not the code the release records.`);
          break;
        }
        for (const [form, source] of [
          ['as shipped', def.source!],
          ['as exported', unmarked]
        ] as const) {
          const checked: ProjectState = { ...state, components: { ...state.components, [defId]: { ...def, source } } };
          const verdict = staticHtmlVerdict(checked, pageId);
          const got = verdict.static ? null : verdict.blocker;
          if (got !== (c.blocker ?? null))
            problems.push(
              `${componentId} (${row.check}) ${c.label}, ${form}: ${got ? `keeps its scripts (${got})` : 'is served as plain HTML'}, where the Builder should ${c.blocker ? `keep its scripts (${c.blocker})` : 'serve it as plain HTML'}.`
            );
        }
      }
    }
  } finally {
    registerPacks(before);
  }
  return problems;
}
