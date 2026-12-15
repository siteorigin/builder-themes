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
 *   that is the whole value of an attribute that names an element or a destination (`id`, `for`, `href`, `target`,
 *   the `aria-*` references, a form's `action`...) on an element or on the runtime's `SoLink`, which hands them to its
 *   own, or of `SoLink`'s `link`, or one shown as raw markup (`{@html}`). No review accepts one: take the field out of
 *   `copyFields`, or change the markup.
 * - a **use to review**: anything else the analysis cannot show to be only words, a picture or rich text (a helper
 *   that reads it, a test outside the markup, words inside a control or an element with an ID...). The answer of a
 *   helper that reads the field is one too, wherever it goes, since it may depend only on whether the field is set,
 *   and so is a stylesheet rule that selects on words the field may set (`img[alt="Archived"]`).
 *
 * A use to review qualifies for release only when it is recorded as read in the component's source as it is
 * (copySourceDigest: its script and markup, each rule of its stylesheet that selects on words an attribute carries, and
 * what the analysis reads of its manifest):
 *
 * - **reviewed**, in `themes/<id>/copy-review.json`: by component, the source it was read in and each field found to
 *   be copy all the same, with why;
 * - **pending**: one of the fields the first report found (#284) and nobody has read yet, kept so that the published
 *   themes still offer their clients what they offered before. shared/copy-pending.json holds them, frozen, each as
 *   the theme, component, field and source it was found in (pendingKey): a field stays pending only while its
 *   component's source is the one it was found in, and nothing is ever added, so the list only shrinks as components
 *   are changed and their uses read; a key no field is pending under any more is taken out (retiredPending).
 *
 * The release qualifies only when nothing is left over (copyReviewProblems): no conflict, every use to review reviewed
 * or pending, and no review recorded for a field with nothing to review (it would otherwise cover a later use unread).
 * `npm run copy-check` prints the findings and the entry to record; tests/copy-fields.test.ts holds every published
 * theme to it, and `npm run sopack` signs nothing it refuses.
 */
import { lstatSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { parse } from 'svelte/compiler';
import type { ComponentDefinition, PropSchema } from '@shared/types';
import { copyFieldProblem } from '@shared/copy-fields';
import { sha256Hex } from '@shared/sha256';
import { copyUses, type CopyUse } from '../studio/tests/unit/fixtures/svelte-copy-uses';
import FIRST_REPORT from './copy-pending.json';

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
  reviewed: Readonly<Record<string, string>>;
}

/** A theme's recorded reviews, by component ID. */
export type CopyReview = Readonly<Record<string, CopyReviewEntry>>;

/** Where a theme's recorded reviews live, relative to the repository root. */
export const copyReviewFile = (id: string) => `themes/${id}/copy-review.json`;

/** How the first report's unread fields are kept (shared/copy-pending.json): a field, in the source it was found in. */
export const pendingKey = (theme: string, component: string, field: string, source: string) =>
  sha256Hex(`${theme}\n${component}\n${field}\n${source}`).slice(0, 16);

/** The first report's unread fields (#284), as pendingKey gives them: frozen, and only ever made shorter. */
export const PENDING: ReadonlySet<string> = new Set(FIRST_REPORT);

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
  'target',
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
/**
 * …for a field read by a helper of the component's (named), whose answer the analysis then reads as it would the
 * field, at the line the helper is called on.
 */
const HELPER_READ = /^“([^”]+)” at line \d+ is read by ([\w$]+)\(\)\.$/;
/** …for a field shown as raw markup. */
const RAW_HTML = /^“([^”]+)” at line \d+ is used in a HtmlTag\b/;
/** The line a use is at. */
const AT_LINE = /^“[^”]+” at line (\d+) /;
const escapeRegExp = (text: string) => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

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
 * Whether a problem the analysis found for `path` proves it is not copy (above). `answer` says whether the use may be
 * a helper's answer rather than the field. Only an element's own attributes, and those the runtime's link hands to its
 * element, are known to name something: another component's attribute of the same name (an icon's `name`) is its own,
 * read where that component is, so it is a use to review.
 */
function provesConflict(problem: string, path: string, answer: (problem: string) => boolean): boolean {
  const raw = RAW_HTML.exec(problem);
  if (raw) return raw[1] === path && !answer(problem);
  const attribute = ATTRIBUTE.exec(problem);
  if (!attribute || attribute[1] !== path || answer(problem)) return false;
  const [, , name, tag, dynamic] = attribute;
  return (SINKS.has(name.toLowerCase()) && (!!dynamic || ELEMENT.test(tag) || tag === 'SoLink')) || (name === 'link' && tag === 'SoLink');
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
  // The helpers that read a list's field: the analysis reads each one's answer where it is called, in the words it
  // would use for the field itself, and names only the line. So a use is taken for a helper's answer only when every
  // value of that attribute on its line (or every raw markup tag) is an expression calling one; a line with any other
  // value of it, or the attribute's shorthand, may hold the field's own use, which stays a conflict.
  const helpers = read.problems.flatMap((p) => {
    const m = HELPER_READ.exec(p);
    return m && m[1] === path ? [escapeRegExp(m[2])] : [];
  });
  const lines = def.source.split('\n');
  const calls = (rest: string) => helpers.some((helper) => new RegExp(`^[^{}]*?(?<![\\w$.])${helper}\\s*\\(`).test(rest));
  const answer = (problem: string) => {
    const line = helpers.length ? lines[Number(AT_LINE.exec(problem)?.[1]) - 1] : undefined;
    if (!line) return false;
    const attribute = ATTRIBUTE.exec(problem);
    if (attribute) {
      const name = escapeRegExp(attribute[2]);
      if (new RegExp(`\\{\\s*${name}\\s*\\}`).test(line)) return false;
      const values = line.split(new RegExp(`(?<![\\w:-])${name}\\s*=\\s*`)).slice(1);
      return values.length > 0 && values.every((value) => /^["']?\{/.test(value) && calls(value.replace(/^["']?\{/, '')));
    }
    if (!RAW_HTML.test(problem)) return false;
    const tags = line.split(/\{@html\s/).slice(1);
    return tags.length > 0 && tags.every(calls);
  };
  const out = read.problems.map((use) => ({ severity: provesConflict(use, path, answer) ? ('conflict' as const) : ('review' as const), use }));
  // A rule that selects on words this field may set: a picture's alt text, or words a field puts in an attribute.
  for (const { attribute, rule } of styleOf(def.source).wordRules)
    if ((attribute === 'alt') === (shown === 'image') && shown !== 'rich')
      out.push({ severity: 'review', use: `“${path}” may set the ${attribute} its stylesheet selects on: ${rule.split('{')[0].trim()}.` });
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

/** Each of `record`'s members as `inputs` gives it, by name in a fixed order, so reordering them changes nothing. */
const byName = (record: Record<string, PropSchema>) =>
  Object.fromEntries(
    Object.keys(record)
      .sort()
      .map((k) => [k, schemaInputs(record[k])])
  );

/** What the analysis reads of a property's schema: its type, an enum's options, rich text's form, a list's feed and fields. */
function schemaInputs(schema: PropSchema): unknown {
  if (schema.type === 'enum') return { type: schema.type, options: schema.options.map((o) => o.value).sort() };
  if (schema.type === 'richtext') return { type: schema.type, codeForm: schema.codeForm ?? null };
  if (schema.type === 'list') return { type: schema.type, feed: schema.feed ?? null, fields: byName(schema.fields) };
  return { type: schema.type };
}

/**
 * Attributes whose value is words a copy field may set: an image's alt text, which the runtime's picture writes, and
 * the words an element's attribute may carry once its use is reviewed. A stylesheet never reads text otherwise.
 */
const WORD_ATTRIBUTES = new Set([
  'alt',
  'title',
  'placeholder',
  'label',
  'value',
  'abbr',
  'summary',
  'content',
  'aria-label',
  'aria-description',
  'aria-roledescription',
  'aria-valuetext',
  'aria-placeholder'
]);

/** A component's Svelte apart from its top-level stylesheet, and each rule there that selects on an attribute's words. */
interface Styled {
  code: string;
  /** Each such rule as written, with the attribute it reads (lower case). */
  wordRules: Array<{ attribute: string; rule: string }>;
}

const styled = new Map<string, Styled>();

/** What `source`'s stylesheet does that a copy field could reach: `[alt="Archived"]` hiding a part by its picture's words. */
function styleOf(source: string): Styled {
  const known = styled.get(source);
  if (known) return known;
  const out: Styled = { code: source, wordRules: [] };
  try {
    type Node = { type?: string; start: number; end: number; prelude?: unknown; block?: { children?: Node[] }; children?: Node[] };
    const css = (parse(source, { modern: true }) as { css?: Node | null }).css;
    if (css) {
      out.code = source.slice(0, css.start) + source.slice(css.end);
      const read = (value: unknown): string[] => {
        if (!value || typeof value !== 'object') return [];
        const node = value as { type?: string; name?: string; matcher?: string | null };
        const own = node.type === 'AttributeSelector' && node.matcher && WORD_ATTRIBUTES.has(String(node.name).toLowerCase()) ? [String(node.name).toLowerCase()] : [];
        return [...own, ...Object.entries(value).flatMap(([k, v]) => (k === 'parent' || k === 'metadata' ? [] : Array.isArray(v) ? v.flatMap(read) : read(v)))];
      };
      const walk = (nodes: Node[] | undefined) => {
        for (const node of nodes ?? []) {
          if (node.type === 'Rule')
            for (const attribute of new Set(read(node.prelude))) out.wordRules.push({ attribute, rule: source.slice(node.start, node.end) });
          walk(node.block?.children);
        }
      };
      walk(css.children);
    }
  } catch {
    // Source that does not parse is read whole; the analysis names it as a conflict anyway.
  }
  styled.set(source, out);
  return out;
}

/**
 * The source a review of a component's copy reads, as SHA-256 hex: its Svelte without its top-level stylesheet, so
 * restyling it never asks for a review again, but with each rule that selects on an attribute's words, whole (a copy
 * field may set them, and such a rule hides or shows by them), and what the analysis reads of its manifest
 * (schemaInputs).
 */
export function copySourceDigest(def: Pick<ComponentDefinition, 'source' | 'properties'>): string {
  const { code, wordRules } = styleOf(def.source ?? '');
  const rules = [...new Set(wordRules.map((r) => r.rule))].sort();
  return sha256Hex(JSON.stringify({ code, rules, properties: byName(def.properties) }));
}

const SHA256 = /^[0-9a-f]{64}$/;
const isRecord = (v: unknown): v is Record<string, unknown> => !!v && typeof v === 'object' && !Array.isArray(v);

/** A theme's recorded reviews as committed, refused when they are not exactly that shape. */
export function parseCopyReview(value: unknown, where: string): CopyReview {
  if (!isRecord(value)) throw new Error(`${where} must be an object of component IDs, each with its source and the fields reviewed.`);
  for (const [id, entry] of Object.entries(value)) {
    const bad = (why: string): never => {
      throw new Error(`${where}: ${id} ${why}`);
    };
    if (!isRecord(entry)) bad('is not an object.');
    const e = entry as Record<string, unknown>;
    const extra = Object.keys(e).filter((k) => k !== 'source' && k !== 'reviewed');
    if (extra.length) bad(`has ${extra.map((k) => `“${k}”`).join(', ')}: an entry holds only its source and the fields reviewed.`);
    if (typeof e.source !== 'string' || !SHA256.test(e.source)) bad('has no source: the SHA-256 digest npm run copy-check prints for it.');
    if (!isRecord(e.reviewed) || !Object.keys(e.reviewed).length) bad('records no field as reviewed.');
    for (const [field, why] of Object.entries(e.reviewed as Record<string, unknown>))
      if (typeof why !== 'string' || !why.trim()) bad(`records ${field} as reviewed without saying why it is copy all the same.`);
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

/** Read `components` (one theme's) against its recorded reviews, and the first report's unread fields (`pending`). */
export function copyReport(
  theme: string,
  components: readonly ComponentDefinition[],
  review: CopyReview,
  pending: ReadonlySet<string> = PENDING
): CopyReport {
  const findings = copyFindings(theme, components);
  const conflicts = findings.filter((f) => f.severity === 'conflict');
  const sources: Record<string, string> = {};
  const reviews: CopyReport['reviews'] = [];
  for (const f of findings) {
    if (f.severity !== 'review') continue;
    const def = components.find((c) => c.componentId === f.component)!;
    const source = (sources[f.component] ??= copySourceDigest(def));
    const entry = Object.hasOwn(review, f.component) ? review[f.component] : undefined;
    const reason = entry && Object.hasOwn(entry.reviewed, f.field) ? entry.reviewed[f.field] : undefined;
    const standing: ReviewStanding =
      reason !== undefined && entry!.source === source
        ? 'reviewed'
        : pending.has(pendingKey(theme, f.component, f.field, source))
          ? 'pending'
          : reason !== undefined
            ? 'changed'
            : 'unrecorded';
    reviews.push({ ...f, standing, ...(reason !== undefined ? { reason } : {}) });
  }
  const stale: string[] = [];
  const toReview = new Set(reviews.map((r) => `${r.component}\n${r.field}`));
  for (const [component, entry] of Object.entries(review)) {
    if (!components.some((c) => c.componentId === component)) {
      stale.push(`${theme} / ${component}: recorded in ${copyReviewFile(theme)}, but the theme has no such component.`);
      continue;
    }
    for (const field of Object.keys(entry.reviewed))
      if (!toReview.has(`${component}\n${field}`))
        stale.push(`${theme} / ${component} / ${field}: recorded in ${copyReviewFile(theme)}, but nothing in it is left to review: take it out.`);
  }
  return { theme, conflicts, reviews, stale, sources };
}

/**
 * The entry to record in copy-review.json for `component` once its uses are read: its source as it is, each review
 * that still holds in it, kept, and each field with a use nobody has read in it, with an empty reason to write. What
 * an earlier review of a field said is given apart (`before`), for it is to be read again, not copied. A pending field
 * needs no entry while it is pending.
 */
export function entryToRecord(report: CopyReport, component: string): { entry: CopyReviewEntry; before: Record<string, string> } {
  const uses = report.reviews.filter((r) => r.component === component);
  const reviewed: Record<string, string> = {};
  const before: Record<string, string> = {};
  for (const field of new Set(uses.map((r) => r.field))) {
    const use = uses.find((r) => r.field === field)!;
    if (use.standing === 'pending') continue;
    reviewed[field] = use.standing === 'reviewed' ? use.reason! : '';
    if (use.standing === 'changed') before[field] = use.reason!;
  }
  return { entry: { source: report.sources[component], reviewed }, before };
}

/** Where the first report's unread fields are frozen, relative to the repository root. */
export const PENDING_FILE = 'shared/copy-pending.json';

/**
 * The first report's keys that no field of `reports` (every published theme's, whole) is pending under any more, its
 * component changed or the field read: each is taken out of shared/copy-pending.json, so the list only shrinks and a
 * key never covers its field again, were the component's source ever to go back to the one it was found in.
 */
export function retiredPending(reports: readonly CopyReport[], pending: ReadonlySet<string> = PENDING): string[] {
  const held = new Set(
    reports.flatMap((r) => r.reviews.filter((u) => u.standing === 'pending').map((u) => pendingKey(r.theme, u.component, u.field, r.sources[u.component])))
  );
  return [...pending].filter((key) => !held.has(key)).sort();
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
            : `Nothing in ${copyReviewFile(r.theme)} records it as reviewed in the component's source as it is.`
        }`
    ),
    ...report.stale
  ];
  if (unreviewed.length || report.stale.length)
    lines.push(`npm run copy-check -- --theme ${report.theme} prints each finding and the entry to record once it is read.`);
  return lines;
}
