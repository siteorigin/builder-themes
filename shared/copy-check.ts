/**
 * The copy a published theme offers a live session's Copy Editor, held to what each component's Svelte does with it
 * (#284). A section declares in its manifest's `copyFields` which properties, and which fields of a stored list's items
 * (`list.field`), are copy: words, rich text or a picture a client may change without changing anything else
 * (docs/SVELTE.md). Studio honours the declaration of every SiteOrigin-signed release (bundledCopyFields), so a theme
 * that starts using a declared field some other way, its name and type unchanged, would let a client change a
 * destination, an element's ID or what a control does by rewording it.
 *
 * Each declared field is read by the pinned Studio's own analysis of a section's source (copyUses,
 * studio/tests/unit/fixtures/svelte-copy-uses.ts, the one Studio's tests hold the releases committed to it to), never
 * by a second one here. That analysis is strict on purpose: every use it cannot follow is a problem. Each is either:
 *
 * - a **conflict**, proven by the analysis itself: a declaration no copy editor could hold (copyFieldProblem), a field
 *   that is the whole value of an element's attribute that names an element or a destination (`id`, `for`, `href`,
 *   the `aria-*` references, a form's `action`...) or of `SoLink`'s `link`, or one shown as raw markup (`{@html}`).
 *   No review accepts one: take the field out of `copyFields`, or change the markup.
 * - a **use to review**: anything else the analysis cannot show to be only words, a picture or rich text (a helper
 *   that reads it, a test outside the markup, words inside a control or an element with an ID...). A field read by a
 *   helper whose answer is such an attribute is one too, since the answer may only depend on whether the field is set.
 *
 * `themes/<id>/copy-review.json` records, by component, the uses to review that the release may still ship, bound to
 * the source they were read in (copySourceDigest: the component's script and markup, without its stylesheet, and
 * what the analysis reads of its manifest):
 *
 * - `reviewed`: each field someone read in that source and found to be copy all the same, with the reason;
 * - `pending`: the fields the first report found (#284) and nobody has read yet, kept so that the published themes
 *   still offer their clients what they offered before. Nothing joins it: once a component's source changes, each of
 *   its pending fields is reviewed, or fixed, or taken out of `copyFields`.
 *
 * The release qualifies only when nothing is left over (copyReviewProblems): no conflict, every use to review covered
 * by an entry whose source is the component's, and no entry for a field with nothing to review (it would otherwise
 * cover a later use unread). `npm run copy-check` prints the findings and the entry to record; tests/copy-fields.test.ts
 * holds every published theme to it, and `npm run sopack` signs nothing it refuses.
 */
import { lstatSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { parse } from 'svelte/compiler';
import type { ComponentDefinition, PropSchema } from '@shared/types';
import { copyFieldProblem } from '@shared/copy-fields';
import { sha256Hex } from '@shared/sha256';
import { copyUses, type CopyUse } from '../studio/tests/unit/fixtures/svelte-copy-uses';

/** How a finding stands: proven not to be copy, or a use someone has to read. */
export type CopySeverity = 'conflict' | 'review';

/** One use of a declared field that the analysis does not show to be copy. */
export interface CopyFinding {
  theme: string;
  component: string;
  /** The field as `copyFields` declares it: `heading`, or `list.field`. */
  field: string;
  severity: CopySeverity;
  /** The use, as the analysis words it (with its line), or why the declaration holds no copy. */
  use: string;
}

/** A component's recorded review: the source it was read in, and its fields. */
export interface CopyReviewEntry {
  /** copySourceDigest of the component the fields were read in. */
  source: string;
  /** Fields read and found to be copy all the same, each with why. */
  reviewed?: Readonly<Record<string, string>>;
  /** Fields the first report found and nobody has read yet. */
  pending?: readonly string[];
}

/** A theme's recorded reviews, by component ID. */
export type CopyReview = Readonly<Record<string, CopyReviewEntry>>;

/** Where a theme's recorded reviews live, relative to the repository root. */
export const copyReviewFile = (id: string) => `themes/${id}/copy-review.json`;

/** The use that shows a field of each type. */
const SHOWN: Partial<Record<PropSchema['type'], CopyUse>> = { string: 'text', richtext: 'rich', image: 'image' };

/**
 * Attributes whose value names an element or a destination: words that are all of one select a target or set an ID,
 * which no copy editor may change.
 */
const SINKS = new Set([
  'id',
  'for',
  'href',
  'src',
  'srcset',
  'action',
  'formaction',
  'name',
  'form',
  'list',
  'headers',
  'popovertarget',
  'commandfor',
  'aria-controls',
  'aria-labelledby',
  'aria-describedby',
  'aria-owns',
  'aria-activedescendant',
  'aria-details',
  'aria-errormessage',
  'aria-flowto'
]);
/**
 * The analysis's words for a field that is a whole attribute's value (svelte-copy-uses.ts, `reference`): of `<tag>`, or
 * of a `<svelte:element>`, which it names by its node type.
 */
const ATTRIBUTE = /^“([^”]+)” at line \d+ is the (\S+) attribute of (?:<([^>]+)>|(SvelteElement))\.$/;
/** …for a field read by a helper of the component's, whose answer is then read as the field would be. */
const HELPER_READ = /^“([^”]+)” at line \d+ is read by [^\s()]+\(\)\.$/;
/** …for a field shown as raw markup. */
const RAW_HTML = /^“([^”]+)” at line \d+ is used in a HtmlTag\b/;

/** The schema of `path` (a property, or `list.field`) in `properties`, with the property and field it names. */
function copySchema(properties: ComponentDefinition['properties'], path: string): { schema?: PropSchema; list: string; field?: string } {
  const [list, field] = path.split('.');
  const top = Object.hasOwn(properties, list) ? properties[list] : undefined;
  if (field === undefined) return { schema: top, list };
  return { schema: top?.type === 'list' && Object.hasOwn(top.fields, field) ? top.fields[field] : undefined, list, field };
}

/** An HTML element's own name, as the analysis names the element an attribute is on: not a component's. */
const ELEMENT = /^[a-z][a-z0-9-]*$/;

/**
 * Whether a problem the analysis found for `path` proves it is not copy (above), `viaHelper` when a helper reads it.
 * Only an element's own attributes are known to name something: a component's attribute of the same name (an icon's
 * `name`) is its own, read where the component is, so it is a use to review.
 */
function provesConflict(problem: string, path: string, viaHelper: boolean): boolean {
  const raw = RAW_HTML.exec(problem);
  if (raw) return raw[1] === path;
  const attribute = ATTRIBUTE.exec(problem);
  if (!attribute || attribute[1] !== path || viaHelper) return false;
  const [, , name, tag, dynamic] = attribute;
  return (SINKS.has(name.toLowerCase()) && (!!dynamic || ELEMENT.test(tag))) || (name === 'link' && tag === 'SoLink');
}

/**
 * Every use of the declared field `path` that the analysis does not show to be copy, each with its severity: none
 * when the component's source shows it only as its words, picture or rich text and otherwise only tests whether it is
 * set.
 */
export function fieldFindings(def: ComponentDefinition, path: string): Array<{ severity: CopySeverity; use: string }> {
  const conflict = (use: string) => [{ severity: 'conflict' as const, use }];
  if (def.kind !== 'code' || typeof def.source !== 'string') return conflict(`${def.componentId} has no Svelte source to read “${path}” in.`);
  // What no copy editor could hold, whatever the code shows: Studio's loader refuses it too.
  const unheld = copyFieldProblem(def.properties, path);
  if (unheld) return conflict(unheld);
  const { schema, list, field } = copySchema(def.properties, path);
  const shown = schema && SHOWN[schema.type];
  if (!shown) return conflict(`“${path}” is ${schema?.type ?? 'missing'}, not text, rich text or a picture.`);
  let read: ReturnType<typeof copyUses>;
  try {
    read = copyUses(def.source, list, def.properties, field);
  } catch (error) {
    return conflict(`${def.componentId}'s Svelte cannot be read: ${(error as Error).message.split('\n')[0]}`);
  }
  const viaHelper = field !== undefined && read.problems.some((p) => HELPER_READ.exec(p)?.[1] === path);
  const out = read.problems.map((use) => ({ severity: provesConflict(use, path, viaHelper) ? ('conflict' as const) : ('review' as const), use }));
  // Read whole, as Studio's own test reads it: shown as what it is, and as nothing else.
  if (!out.length && !read.uses.includes(shown)) out.push({ severity: 'review', use: `“${path}” is never shown as ${shown === 'text' ? 'words' : shown === 'rich' ? 'rich text' : 'a picture'}.` });
  const other = read.uses.find((u) => u !== shown && u !== 'presence');
  if (!out.length && other) out.push({ severity: 'review', use: `“${path}” is also shown as ${other}.` });
  return out;
}

/** Every finding for every field `components` declare as copy, in the order they declare them. */
export function copyFindings(theme: string, components: readonly ComponentDefinition[]): CopyFinding[] {
  return components.flatMap((def) =>
    (def.copyFields ?? []).flatMap((field) => fieldFindings(def, field).map((f) => ({ theme, component: def.componentId, field, ...f })))
  );
}

/** What the analysis reads of a property's schema: its type, an enum's options, rich text's form, a list's feed and fields. */
function schemaInputs(schema: PropSchema): unknown {
  if (schema.type === 'enum') return { type: schema.type, options: schema.options.map((o) => o.value) };
  if (schema.type === 'richtext') return { type: schema.type, codeForm: schema.codeForm ?? null };
  if (schema.type === 'list')
    return { type: schema.type, feed: schema.feed ?? null, fields: Object.fromEntries(Object.entries(schema.fields).map(([k, f]) => [k, schemaInputs(f)])) };
  return { type: schema.type };
}

/**
 * The source a review of a component's copy reads: its Svelte without its top-level stylesheet, so restyling it never
 * asks for a review again, and what the analysis reads of its manifest (schemaInputs), as SHA-256 hex.
 */
export function copySourceDigest(def: Pick<ComponentDefinition, 'source' | 'properties'>): string {
  const source = def.source ?? '';
  let code = source;
  try {
    const css = (parse(source, { modern: true }) as { css?: { start: number; end: number } | null }).css;
    if (css) code = source.slice(0, css.start) + source.slice(css.end);
  } catch {
    // Source that does not parse is read whole; the analysis names it as a conflict anyway.
  }
  const properties = Object.fromEntries(Object.entries(def.properties).map(([k, s]) => [k, schemaInputs(s)]));
  return sha256Hex(JSON.stringify({ code, properties }));
}

const SHA256 = /^[0-9a-f]{64}$/;
const isRecord = (v: unknown): v is Record<string, unknown> => !!v && typeof v === 'object' && !Array.isArray(v);

/** A theme's recorded reviews as committed, refused when they are not exactly that shape. */
export function parseCopyReview(value: unknown, where: string): CopyReview {
  if (!isRecord(value)) throw new Error(`${where} must be an object of component IDs, each with its source and the fields reviewed or pending.`);
  for (const [id, entry] of Object.entries(value)) {
    const bad = (why: string): never => {
      throw new Error(`${where}: ${id} ${why}`);
    };
    if (!isRecord(entry)) bad('is not an object.');
    const e = entry as Record<string, unknown>;
    const extra = Object.keys(e).filter((k) => !['source', 'reviewed', 'pending'].includes(k));
    if (extra.length) bad(`has ${extra.map((k) => `“${k}”`).join(', ')}: an entry holds only its source, reviewed and pending.`);
    if (typeof e.source !== 'string' || !SHA256.test(e.source)) bad('has no source: the SHA-256 digest npm run copy-check prints for it.');
    if (e.reviewed !== undefined) {
      if (!isRecord(e.reviewed)) bad('has reviewed fields that are not an object of fields and reasons.');
      for (const [field, why] of Object.entries(e.reviewed as Record<string, unknown>))
        if (typeof why !== 'string' || !why.trim()) bad(`records ${field} as reviewed without saying why it is copy all the same.`);
    }
    if (e.pending !== undefined && (!Array.isArray(e.pending) || !e.pending.every((f) => typeof f === 'string')))
      bad('has pending fields that are not a list of fields.');
    const pending = (e.pending as string[] | undefined) ?? [];
    const reviewed = Object.keys((e.reviewed as Record<string, unknown> | undefined) ?? {});
    if (!pending.length && !reviewed.length) bad('records no field.');
    const twice = pending.filter((f, i) => pending.indexOf(f) !== i || reviewed.includes(f));
    if (twice.length) bad(`records ${[...new Set(twice)].join(', ')} twice.`);
  }
  return value as CopyReview;
}

/** A theme's recorded reviews, committed beside it, or none when it has no file. */
export function readCopyReview(id: string, root: string): CopyReview {
  const rel = copyReviewFile(id);
  const file = join(root, rel);
  // The file itself, as committed and reviewed: never a link to something else.
  const stat = lstatSync(file, { throwIfNoEntry: false });
  if (!stat) return {};
  if (!stat.isFile()) throw new Error(`${rel} must be a plain file.`);
  let value: unknown;
  try {
    value = JSON.parse(readFileSync(file, 'utf8'));
  } catch (e) {
    throw new Error(`${rel} is not JSON: ${(e as Error).message}`);
  }
  return parseCopyReview(value, rel);
}

/** How a use to review stands against the recorded reviews. */
export type ReviewStanding = 'reviewed' | 'pending' | 'unrecorded' | 'changed';

/** The findings for a theme's components, each use to review with how it stands, and the entries that cover nothing. */
export interface CopyReport {
  theme: string;
  conflicts: CopyFinding[];
  /** Each use to review, with how it stands and, where its field was recorded as reviewed, why (if in another source). */
  reviews: Array<CopyFinding & { standing: ReviewStanding; reason?: string }>;
  /** Recorded entries, or fields in them, that no use to review needs: each said as one line. */
  stale: string[];
  /** Each component with a use to review, and its source as an entry records it (copySourceDigest). */
  sources: Record<string, string>;
}

/** Read `components` (one theme's) against its recorded reviews. */
export function copyReport(theme: string, components: readonly ComponentDefinition[], review: CopyReview): CopyReport {
  const findings = copyFindings(theme, components);
  const conflicts = findings.filter((f) => f.severity === 'conflict');
  const sources: Record<string, string> = {};
  const reviews: CopyReport['reviews'] = [];
  for (const f of findings) {
    if (f.severity !== 'review') continue;
    const def = components.find((c) => c.componentId === f.component)!;
    const source = (sources[f.component] ??= copySourceDigest(def));
    const entry = Object.hasOwn(review, f.component) ? review[f.component] : undefined;
    const reason = entry?.reviewed && Object.hasOwn(entry.reviewed, f.field) ? entry.reviewed[f.field] : undefined;
    const recorded = reason !== undefined || !!entry?.pending?.includes(f.field);
    const standing: ReviewStanding = !recorded ? 'unrecorded' : entry!.source !== source ? 'changed' : reason !== undefined ? 'reviewed' : 'pending';
    reviews.push({ ...f, standing, ...(reason !== undefined ? { reason } : {}) });
  }
  const stale: string[] = [];
  const toReview = new Set(reviews.map((r) => `${r.component}\n${r.field}`));
  for (const [component, entry] of Object.entries(review)) {
    if (!components.some((c) => c.componentId === component)) {
      stale.push(`${theme} / ${component}: recorded in ${copyReviewFile(theme)}, but the theme has no such component.`);
      continue;
    }
    for (const field of [...Object.keys(entry.reviewed ?? {}), ...(entry.pending ?? [])])
      if (!toReview.has(`${component}\n${field}`))
        stale.push(`${theme} / ${component} / ${field}: recorded in ${copyReviewFile(theme)}, but nothing in it is left to review: take it out.`);
  }
  return { theme, conflicts, reviews, stale, sources };
}

/** One line for a finding: `theme / component / field: use`. */
export const findingLine = (f: Pick<CopyFinding, 'theme' | 'component' | 'field' | 'use'>) => `${f.theme} / ${f.component} / ${f.field}: ${f.use}`;

/**
 * Why a theme does not qualify for release on its copy: each conflict, each use to review that no entry covers in the
 * component's source as it is, and each entry that covers nothing. Empty when it qualifies.
 */
export function copyReviewProblems(report: CopyReport): string[] {
  const unreviewed = report.reviews.filter((r) => r.standing === 'unrecorded' || r.standing === 'changed');
  const lines = [
    ...report.conflicts.map((f) => `${findingLine(f)} A copy field never does this: take it out of copyFields, or change the markup.`),
    ...unreviewed.map(
      (r) =>
        `${findingLine(r)} ${
          r.standing === 'changed'
            ? `The component's source has changed since its copy was recorded in ${copyReviewFile(r.theme)}: read it again.`
            : `Nothing in ${copyReviewFile(r.theme)} records it as reviewed.`
        }`
    ),
    ...report.stale
  ];
  if (unreviewed.length || report.stale.length)
    lines.push(`npm run copy-check -- --theme ${report.theme} prints each finding and the entry to record once it is read.`);
  return lines;
}
