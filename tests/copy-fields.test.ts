/**
 * The copy each published theme offers a live session's Copy Editor (`copyFields`) is held to what its components'
 * Svelte does with it (shared/copy-check.ts, #284), read by the pinned Studio's own analysis: a field proven to name an
 * element or a destination is a conflict no review accepts, and any other use the analysis cannot show to be copy
 * qualifies the theme for release only once themes/<id>/copy-review.json records it as read in the component's source
 * as it is.
 *
 * To see a theme's findings, and the entry to record once a use is read:
 *
 *   npm run copy-check -- --theme broadsheet [--component site.search] [--all]
 */
import { afterAll, describe, expect, it } from 'vitest';
import { mkdirSync, mkdtempSync, rmSync, symlinkSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import type { ComponentDefinition, PropSchema } from '@shared/types';
import { FOUNDATION_PACK, PUBLISHED_THEMES } from '@themes/index';
import { packOf } from '../shared/release';
import {
  copyFindings,
  copyReport,
  copyReviewFile,
  copyReviewProblems,
  copySourceDigest,
  findingLine,
  parseCopyReview,
  readCopyReview,
  type CopyReview
} from '../shared/copy-check';

const root = process.cwd();
const dirs: string[] = [];
afterAll(() => dirs.splice(0).forEach((d) => rmSync(d, { recursive: true, force: true })));

const properties: Record<string, PropSchema> = {
  heading: { type: 'string', label: 'Heading', default: '' },
  body: { type: 'richtext', label: 'Body', default: [], codeForm: 'blocks' },
  image: { type: 'image', label: 'Picture', default: { assetId: null, alt: '' } },
  items: {
    type: 'list',
    label: 'Items',
    default: [],
    fields: {
      title: { type: 'string', label: 'Title', default: '' },
      link: { type: 'link', label: 'Link', default: { type: 'none' } }
    }
  }
};

/** A section showing ordinary copy, rich text, a picture and a stored list's text field, each only as copy. */
const SECTION = [
  '<script>',
  "\timport { has } from '../runtime/util.js';",
  "\timport SoImage from '../runtime/Image.svelte';",
  "\timport SoRichText from '../runtime/RichText.svelte';",
  "\timport SoLink from '../runtime/Link.svelte';",
  "\tlet { heading = '', body = [], image = null, items = [], so_id = undefined } = $props();",
  '</script>',
  '',
  '<section id={so_id}>',
  '\t{#if has(heading)}<h2>{heading}</h2>{/if}',
  '\t<SoRichText value={body} />',
  '\t<figure><SoImage {image} /></figure>',
  '\t{#if has(items)}<ul>{#each items as row (row.id)}<li>{row.title}</li>{/each}</ul>{/if}',
  '</section>',
  '',
  '<style>',
  '\th2 { color: red; }',
  '</style>',
  ''
].join('\n');

const section = (source = SECTION, copyFields = ['heading', 'body', 'image', 'items.title']): ComponentDefinition =>
  ({ componentId: 'example.section', name: 'Example', kind: 'code', category: 'content', properties, copyFields, source }) as unknown as ComponentDefinition;
/** The section with one line of its markup (`from`, which must be there) changed to `to`. */
const changed = (from: string, to: string) => {
  expect(SECTION).toContain(from);
  return section(SECTION.replace(from, to));
};
const lines = (def: ComponentDefinition) => copyFindings('example', [def]).map((f) => `${f.severity}: ${findingLine(f)}`);

describe('reading the copy a section declares', () => {
  it('finds nothing in words, rich text, a picture and a stored list’s text field that are only shown', () => {
    expect(lines(section())).toEqual([]);
  });

  it('proves a conflict when the same words newly set an element’s ID or a destination, naming the theme, component, field and use', () => {
    // The same schema and the same words shown: only how the markup uses them has changed.
    expect(lines(changed('<h2>{heading}</h2>', '<h2 id={heading}>{heading}</h2>'))).toEqual([
      'conflict: example / example.section / heading: “heading” at line 10 is the id attribute of <h2>.',
      'review: example / example.section / heading: “heading” at line 10 is inside <h2>, which has an ID.'
    ]);
    expect(lines(changed('<li>{row.title}</li>', '<li><a href={row.title}>Open</a> {row.title}</li>'))).toEqual([
      'conflict: example / example.section / items.title: “items.title” at line 13 is the href attribute of <a>.'
    ]);
    expect(lines(changed('<li>{row.title}</li>', '<li><SoLink link={row.title}>{row.title}</SoLink></li>'))).toEqual([
      'conflict: example / example.section / items.title: “items.title” at line 13 is the link attribute of <SoLink>.'
    ]);
    expect(lines(changed('<h2>{heading}</h2>', '<h2 aria-describedby={heading}>Hi</h2><p>{heading}</p>'))).toContain(
      'conflict: example / example.section / heading: “heading” at line 10 is the aria-describedby attribute of <h2>.'
    );
    expect(lines(changed('<h2>{heading}</h2>', '<h2>{@html heading}</h2>'))).toEqual([
      'conflict: example / example.section / heading: “heading” at line 10 is used in a HtmlTag inside a Fragment.'
    ]);
  });

  it('leaves to a review what the analysis cannot prove: a helper’s answer, a component’s own attribute, a control’s words', () => {
    // A helper that reads the title to decide whether the item links: the destination is the item's link, so whether
    // rewording can change it is for someone to read (as Broadsheet's logos.strip does).
    const helper = section(
      SECTION.replace(
        "so_id = undefined } = $props();",
        'so_id = undefined } = $props();\n\tconst destination = (row) => (has(row.title) ? row.link : undefined);'
      ).replace('<li>{row.title}</li>', '<li><SoLink link={destination(row)}>{row.title}</SoLink></li>')
    );
    expect(lines(helper)).toEqual([
      'review: example / example.section / items.title: “items.title” at line 7 is read by destination().',
      'review: example / example.section / items.title: “items.title” at line 14 is the link attribute of <SoLink>.'
    ]);
    // An icon's name is the icon's, not an element's ID.
    expect(lines(changed('<h2>{heading}</h2>', '<h2>{heading}</h2><Icon name={heading} />'))).toEqual([
      'review: example / example.section / heading: “heading” at line 10 is the name attribute of <Icon>.'
    ]);
    expect(lines(changed('<li>{row.title}</li>', '<li><button onclick={() => alert(row.title)}>{row.title}</button></li>'))).toEqual([
      'review: example / example.section / items.title: “items.title” at line 13 is used in a CallExpression inside a ArrowFunctionExpression.',
      'review: example / example.section / items.title: “items.title” at line 13 is the words of <button>.'
    ]);
  });

  it('proves a conflict in what no copy editor could hold, whatever the markup shows', () => {
    expect(lines(section(SECTION, ['items.link', 'missing']))).toEqual([
      'conflict: example / example.section / items.link: The “link” field of “items” is link, not text, rich text or a picture.',
      'conflict: example / example.section / missing: “missing” is not one of the component’s properties.'
    ]);
  });

  it('reads a review’s source as the component’s script and markup, and what the analysis reads of its manifest, never its styles', () => {
    const digest = copySourceDigest(section());
    expect(digest).toMatch(/^[0-9a-f]{64}$/);
    expect(copySourceDigest(changed('h2 { color: red; }', 'h2 { color: blue; }'))).toBe(digest);
    expect(copySourceDigest(changed('<li>{row.title}</li>', '<li class="x">{row.title}</li>'))).not.toBe(digest);
    const level = { ...section(), properties: { ...properties, level: { type: 'enum', label: 'Level', default: 'h2', options: [{ value: 'h2', label: 'H2' }] } } };
    const linked = { ...level, properties: { ...level.properties, level: { ...level.properties.level, options: [{ value: 'a', label: 'Link' }] } } } as ComponentDefinition;
    expect(copySourceDigest(level as ComponentDefinition)).not.toBe(copySourceDigest(linked));
    // A label or a default is not what the analysis reads.
    const relabelled = { ...section(), properties: { ...properties, heading: { ...properties.heading, label: 'Title', default: 'Hello' } } } as ComponentDefinition;
    expect(copySourceDigest(relabelled)).toBe(digest);
  });
});

describe('qualifying a theme for release on its copy', () => {
  /** The section with a use to review: its title shown inside a list that is a landmark. */
  const flagged = changed('<ul>', '<ul role="list">');
  const source = copySourceDigest(flagged);
  const use = 'example / example.section / items.title: “items.title” at line 13 is inside <ul>, which has role.';
  const problems = (def: ComponentDefinition, review: CopyReview) => copyReviewProblems(copyReport('example', [def], review));
  const howTo = 'npm run copy-check -- --theme example prints each finding and the entry to record once it is read.';

  it('qualifies a section whose copy is only copy, with nothing recorded', () => {
    expect(problems(section(), {})).toEqual([]);
  });

  it('refuses a use to review that nothing records, and takes one recorded as read, or pending, in the source as it is', () => {
    expect(problems(flagged, {})).toEqual([`${use} Nothing in themes/example/copy-review.json records it as reviewed.`, howTo]);
    expect(problems(flagged, { 'example.section': { source, reviewed: { 'items.title': 'role="list" keeps the list a list.' } } })).toEqual([]);
    expect(problems(flagged, { 'example.section': { source, pending: ['items.title'] } })).toEqual([]);
    const report = copyReport('example', [flagged], { 'example.section': { source, reviewed: { 'items.title': 'A list.' } } });
    expect(report.reviews).toEqual([expect.objectContaining({ field: 'items.title', standing: 'reviewed', reason: 'A list.' })]);
    expect(report.sources).toEqual({ 'example.section': source });
  });

  it('asks for a review again once the component’s markup changes, but not its styles', () => {
    const review: CopyReview = { 'example.section': { source, pending: ['items.title'] } };
    const restyled = section(flagged.source!.replace('h2 { color: red; }', 'h2 { color: blue; }'));
    expect(problems(restyled, review)).toEqual([]);
    const remarked = section(flagged.source!.replace('<h2>{heading}</h2>', '<h2 class="title">{heading}</h2>'));
    expect(problems(remarked, review)).toEqual([
      `${use} The component's source has changed since its copy was recorded in themes/example/copy-review.json: read it again.`,
      howTo
    ]);
  });

  it('refuses a conflict however it is recorded', () => {
    const id = section(flagged.source!.replace('<h2>{heading}</h2>', '<h2 id={heading}>Hi</h2><p>{heading}</p>'));
    expect(problems(id, { 'example.section': { source: copySourceDigest(id), reviewed: { heading: 'Read.', 'items.title': 'Read.' } } })).toEqual([
      'example / example.section / heading: “heading” at line 10 is the id attribute of <h2>. A copy field never does this: take it out of copyFields, or change the markup.',
      // A conflict is never a use to review, so a review recorded for it covers nothing.
      'example / example.section / heading: recorded in themes/example/copy-review.json, but nothing in it is left to review: take it out.',
      howTo
    ]);
  });

  it('refuses a record that covers nothing left to review, so it cannot cover a later use unread', () => {
    expect(problems(section(), { 'example.section': { source: copySourceDigest(section()), pending: ['items.title'] } })).toEqual([
      'example / example.section / items.title: recorded in themes/example/copy-review.json, but nothing in it is left to review: take it out.',
      howTo
    ]);
    expect(problems(section(), { 'example.gone': { source, reviewed: { heading: 'Read.' } } })).toEqual([
      'example / example.gone: recorded in themes/example/copy-review.json, but the theme has no such component.',
      howTo
    ]);
  });

  it('reads a theme’s record only as committed, in exactly its shape', () => {
    const where = 'themes/example/copy-review.json';
    expect(() => parseCopyReview([], where)).toThrow(/must be an object of component IDs/);
    expect(() => parseCopyReview({ a: { source: 'x', pending: ['f'] } }, where)).toThrow(/a has no source/);
    expect(() => parseCopyReview({ a: { source, reviewed: { f: ' ' } } }, where)).toThrow(/a records f as reviewed without saying why/);
    expect(() => parseCopyReview({ a: { source, pending: ['f'], reviewed: { f: 'Read.' } } }, where)).toThrow(/a records f twice/);
    expect(() => parseCopyReview({ a: { source } }, where)).toThrow(/a records no field/);
    expect(() => parseCopyReview({ a: { source, pending: ['f'], note: 'x' } }, where)).toThrow(/a has “note”/);
    const dir = mkdtempSync(join(tmpdir(), 'so-copy-review-'));
    dirs.push(dir);
    expect(readCopyReview('example', dir)).toEqual({});
    mkdirSync(join(dir, 'themes/example'), { recursive: true });
    writeFileSync(join(dir, 'elsewhere.json'), '{}');
    symlinkSync(join(dir, 'elsewhere.json'), join(dir, copyReviewFile('example')));
    expect(() => readCopyReview('example', dir)).toThrow('themes/example/copy-review.json must be a plain file.');
  });

  it('finds Foundation’s FAQ newly giving a question’s words as its ID, in the theme’s own Svelte', () => {
    const { pack } = packOf(FOUNDATION_PACK, root);
    const faq = pack.components.find((c) => c.componentId === 'faq.list')!;
    const review = readCopyReview('foundation', root);
    expect(copyFindings('foundation', [faq])).toEqual([]);
    const shown = "class={['faq__question', so_o?.question, so_oi?.[item.id]?.question]}>{item.question}</span>";
    expect(faq.source).toContain(shown);
    const named = { ...faq, source: faq.source!.replace(shown, shown.replace('class=', 'id={item.question} class=')) };
    const problems = copyReviewProblems(copyReport('foundation', pack.components.map((c) => (c === faq ? named : c)), review));
    expect(problems.filter((p) => p.startsWith('foundation / faq.list /'))).toEqual([
      expect.stringMatching(/^foundation \/ faq\.list \/ items\.question: “items\.question” at line \d+ is the id attribute of <span>\. A copy field never does this/),
      expect.stringMatching(/^foundation \/ faq\.list \/ items\.question: “items\.question” at line \d+ is inside <span>, which has an ID\. Nothing in themes\/foundation\/copy-review\.json/)
    ]);
  });
});

describe('every published theme', () => {
  it.each(PUBLISHED_THEMES.map((t) => [t.id, t] as const))('%s declares as copy only what its components show as copy, or what is recorded as read', (id, theme) => {
    const { pack } = packOf(theme, root);
    expect(copyReviewProblems(copyReport(id, pack.components, readCopyReview(id, root)))).toEqual([]);
  });
});
