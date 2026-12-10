/**
 * Whether the style controls a component's parts declare can work as the canvas drags them (docs/SVELTE.md, "What the
 * canvas lets an owner drag"), read from its Svelte source:
 *
 * - a gap control (`gap`, `rowGap`, `columnGap`) is on an element the stylesheet lays out as flex or grid, whose items
 *   are not hairline-collapsed with negative margins, only `columnGap` where its items lay their rows on it (subgrid),
 *   and never `gap` or `columnGap` on a container whose column gap is the site grid's gutter (`--so-grid-gutter`);
 * - a part's variable (`parts.<id>.variables`) is set to its default on the part's own class, and read;
 * - a split handle's two parts sit inside the part that holds its variable, that part their nearest part around them,
 *   and take no column span or start of their own, which would fight the split.
 *
 * What the Builder's loader already checks of a manifest (names, bounds, presets) it checks through the pinned
 * Builder; this is what only the markup and the stylesheet can tell.
 */
import { parse } from 'svelte/compiler';
import { readStylesheet, splitSelectors, withoutArguments, type CssDeclaration, type Stylesheet } from './css-source';

type AstNode = { type: string; start: number; end: number; [key: string]: unknown };

/** A part's variable, as the manifest declares it under `parts.<id>.variables`. */
export interface PartVariable {
  kind?: string;
  default?: number;
  min?: number;
  max?: number;
  step?: number;
}

/** A canvas handle the manifest binds to a part's variable (`handles`). */
export interface SplitHandle {
  kind: string;
  label?: string;
  part: string;
  variable: string;
  between: [string, string];
  of?: number;
}

/** What this check reads of a component definition. */
export interface StyleControlsSubject {
  componentId: string;
  source?: string;
  parts: Record<string, { styleControls?: string[]; variables?: Record<string, PartVariable> }>;
  handles?: SplitHandle[];
}

/** Where a part's hook (`so_o?.<id>`) sits in the markup. */
export interface PartPlace {
  part: string;
  /** The element's own class names, written as plain strings beside the hook. */
  classes: string[];
  /** Drawn by a runtime helper (`SoImage`, `SoLink`, a shop piece), which lays out its own element. */
  helper: boolean;
  /** The nearest element around it that carries a part's hook. */
  parent?: string;
  /** The own classes of the elements directly inside it (through `{#if}`, `{#each}` and rendered snippets). */
  children: string[][];
}

const GAPS = ['gap', 'rowGap', 'columnGap'];
const SPANS = ['columnSpan', 'columnStart'];
/** The width controls a split's side never offers: the canvas measures its edges to place the divider. */
const SPLIT_WIDTHS = ['width', 'minWidth', 'maxWidth'];

/** The part IDs an expression names as `so_o?.<id>` (not `so_oi`, which repeats a part already named). */
function hooksIn(node: unknown, out: string[] = []): string[] {
  if (!node || typeof node !== 'object') return out;
  const n = node as AstNode;
  if (n.type === 'MemberExpression') {
    const object = n.object as AstNode;
    const property = n.property as AstNode;
    if (object?.type === 'Identifier' && object.name === 'so_o' && property?.type === 'Identifier' && !n.computed) out.push(property.name as string);
  }
  for (const [key, value] of Object.entries(n)) {
    if (key === 'start' || key === 'end' || key === 'loc') continue;
    if (Array.isArray(value)) value.forEach((v) => hooksIn(v, out));
    else if (value && typeof value === 'object') hooksIn(value, out);
  }
  return out;
}

/** The plain class names an attribute's value writes: static text, or string literals in its expression. */
function classNamesIn(attr: AstNode | undefined): string[] {
  if (!attr) return [];
  const value = attr.value as AstNode | AstNode[] | true;
  if (value === true) return [];
  const parts = Array.isArray(value) ? value : [value];
  const out: string[] = [];
  const literals = (node: unknown) => {
    if (!node || typeof node !== 'object') return;
    const n = node as AstNode;
    if (n.type === 'Literal' && typeof n.value === 'string') out.push(...(n.value as string).split(/\s+/));
    else if (n.type === 'TemplateLiteral') return;
    else if (n.type === 'ArrayExpression') (n.elements as AstNode[]).forEach(literals);
    else if (n.type === 'LogicalExpression' || n.type === 'ConditionalExpression') return;
  };
  for (const p of parts) {
    if (p.type === 'Text') out.push(...String(p.data).split(/\s+/));
    else if (p.type === 'ExpressionTag') literals(p.expression);
  }
  return out.filter((c) => /^[a-z][\w-]*$/i.test(c));
}

/** Where every part's hook sits in a component's markup, with the part around it and the elements inside it. */
export function partPlaces(source: string): PartPlace[] {
  const ast = parse(source, { modern: true }) as unknown as { fragment: { nodes: AstNode[] } };
  const snippets = new Map<string, AstNode[]>();
  const findSnippets = (nodes: AstNode[]) => {
    for (const node of nodes) {
      if (node.type === 'SnippetBlock') snippets.set((node.expression as AstNode).name as string, ((node.body as { nodes: AstNode[] }).nodes));
      for (const key of ['fragment', 'body', 'consequent', 'alternate', 'fallback', 'pending', 'then', 'catch'])
        if ((node[key] as { nodes?: AstNode[] } | undefined)?.nodes) findSnippets((node[key] as { nodes: AstNode[] }).nodes);
    }
  };
  findSnippets(ast.fragment.nodes);

  const places: PartPlace[] = [];
  /** The elements a list of nodes lays out directly, through blocks and rendered snippets. */
  const elements = (nodes: AstNode[], seen: string[] = []): AstNode[] =>
    nodes.flatMap((node) => {
      if (['RegularElement', 'SvelteElement', 'Component'].includes(node.type)) return [node];
      // A snippet lays out where it is rendered, not where it is written.
      if (node.type === 'SnippetBlock') return [];
      if (node.type === 'RenderTag') {
        const callee = ((node.expression as AstNode).callee ?? (node.expression as AstNode).expression) as AstNode | undefined;
        const name = (callee?.type === 'Identifier' ? callee.name : (callee?.callee as AstNode | undefined)?.name) as string | undefined;
        const body = name ? snippets.get(name) : undefined;
        return body && !seen.includes(name!) ? elements(body, [...seen, name!]) : [];
      }
      return ['fragment', 'body', 'consequent', 'alternate', 'fallback', 'pending', 'then', 'catch']
        .map((k) => (node[k] as { nodes?: AstNode[] } | undefined)?.nodes)
        .filter((n): n is AstNode[] => !!n)
        .flatMap((n) => elements(n, seen));
    });
  const attributes = (node: AstNode) => (node.attributes as AstNode[]).filter((a) => a.type === 'Attribute');
  const visit = (node: AstNode, parent: string | undefined) => {
    const attrs = attributes(node);
    const hooks = [...new Set(attrs.flatMap((a) => hooksIn(a.value)))];
    const kids = elements((node.fragment as { nodes: AstNode[] }).nodes);
    for (const part of hooks) {
      // The classes written beside the hook: a helper's `imageClass` names its picture, not its own root.
      const holder = attrs.find((a) => hooksIn(a.value).includes(part));
      places.push({ part, classes: classNamesIn(holder), helper: node.type === 'Component', parent, children: kids.map((k) => classNamesIn(attributes(k).find((a) => a.name === 'class'))) });
    }
    const inner = hooks.length === 1 ? hooks[0] : (hooks.find((h) => h !== parent) ?? parent);
    for (const kid of kids) visit(kid, hooks.length ? inner : parent);
  };
  for (const node of elements(ast.fragment.nodes)) visit(node, undefined);
  return places;
}

/**
 * What a selector selects, as its last compound with every `:global(…)` unwrapped and the arguments of `:where()`,
 * `:is()`, `:not()` and `:has()` blanked: `.a :where(.b)` selects no class of its own, `.b:where(:hover)` selects `.b`.
 */
function subjectOf(selector: string): string {
  let s = selector;
  for (let guard = 0; guard < 20 && s.includes(':global('); guard++) {
    const i = s.indexOf(':global(');
    let depth = 0;
    let j = i + 7;
    for (; j < s.length; j++) {
      if (s[j] === '(') depth++;
      else if (s[j] === ')' && --depth === 0) break;
    }
    s = s.slice(0, i) + s.slice(i + 8, j) + s.slice(j + 1);
  }
  const compounds = withoutArguments(s, ['where', 'is', 'not', 'has']).trim().split(/\s*[>+~]\s*|\s+/).filter(Boolean);
  return compounds.at(-1) ?? '';
}

const hasClass = (compound: string, cls: string) => new RegExp(`\\.${cls.replace(/[-]/g, '\\-')}(?![\\w-])`).test(compound);

/** The declarations of rules whose selector picks an element by one of these classes. */
function declarationsOn(sheet: Stylesheet, classes: string[]): CssDeclaration[] {
  return sheet.declarations.filter((d) => {
    if (!d.block || d.block.prelude.startsWith('@')) return false;
    return splitSelectors(d.block.prelude).some((sel) => classes.some((c) => hasClass(subjectOf(sel), c)));
  });
}

/** The same, from rules outside any at-rule and with no context: what the element always has. */
function baseDeclarationsOn(sheet: Stylesheet, classes: string[]): CssDeclaration[] {
  return declarationsOn(sheet, classes).filter(
    (d) => !d.block.parents.length && splitSelectors(d.block.prelude).some((sel) => classes.some((c) => sel.trim() === `.${c}`))
  );
}

/** What keeps one component's declared style controls from working, one sentence each. */
export function styleControlProblems(def: StyleControlsSubject): string[] {
  if (typeof def.source !== 'string') return [];
  const problems: string[] = [];
  const places = partPlaces(def.source);
  const sheet = readStylesheet(def.source);
  const own = (part: string) => places.filter((p) => p.part === part && !p.helper && p.classes.length);

  for (const [partId, part] of Object.entries(def.parts)) {
    const controls = part.styleControls ?? [];
    const gaps = controls.filter((c) => GAPS.includes(c));
    if (gaps.length && places.some((p) => p.part === partId && !p.helper && !p.classes.length))
      problems.push(`${partId} declares ${gaps.join(', ')}, and an element it hooks has no class of its own, so nothing shows it is laid out as flex or grid.`);
    for (const place of gaps.length ? own(partId) : []) {
      const decls = declarationsOn(sheet, place.classes);
      if (!decls.some((d) => d.property === 'display' && /^(inline-)?(flex|grid)$/.test(d.value)))
        problems.push(`${partId} declares ${gaps.join(', ')}, and .${place.classes[0]} is never laid out as flex or grid.`);
      if (gaps.some((g) => g !== 'rowGap') && decls.some((d) => (d.property === 'column-gap' || d.property === 'gap') && d.value.includes('--so-grid-gutter')))
        problems.push(`${partId} declares ${gaps.filter((g) => g !== 'rowGap').join(', ')} on a container whose column gap is the site grid's gutter: offer rowGap there.`);
      for (const kid of place.children.filter((k) => k.length)) {
        const kidDecls = declarationsOn(sheet, kid);
        if (kidDecls.some((d) => /^margin/.test(d.property) && /(^|\s)-1px/.test(d.value)))
          problems.push(`${partId} declares ${gaps.join(', ')}, and its items (.${kid[0]}) are joined by negative-margin hairlines a gap would pull apart.`);
        // A subgrid item's own row gap spaces its rows, and the grid's row gap still opens between the tracks it spans.
        const rows = gaps.filter((g) => g !== 'columnGap');
        if (rows.length && kidDecls.some((d) => d.property === 'grid-template-rows' && d.value.includes('subgrid')))
          problems.push(`${partId} declares ${rows.join(', ')}, and its items (.${kid[0]}) lay their rows on its own, so a row gap would open inside each: offer columnGap there.`);
      }
    }

    for (const [name, variable] of Object.entries(part.variables ?? {})) {
      const places = own(partId);
      if (!places.length) problems.push(`${partId} declares ${name}, and has no element of its own with a class to set it on.`);
      for (const place of places) {
        const set = baseDeclarationsOn(sheet, place.classes).findLast((d) => d.property === name);
        if (!set) problems.push(`${partId} declares ${name}, and .${place.classes[0]} does not set its default.`);
        else if (Number(set.value) !== variable.default) problems.push(`${partId} declares ${name} with the default ${variable.default}, and .${place.classes[0]} sets ${set.value}.`);
      }
      if (!sheet.declarations.some((d) => new RegExp(`var\\(\\s*${name}\\s*[,)]`).test(d.value))) problems.push(`${partId} declares ${name}, and the stylesheet never reads it.`);
    }
  }

  for (const handle of def.handles ?? []) {
    if (handle.kind !== 'split') continue;
    for (const partId of handle.between ?? []) {
      const at = places.filter((p) => p.part === partId);
      if (!at.length) problems.push(`The split "${handle.label}" names ${partId}, which the markup never shows.`);
      for (const place of at)
        if (place.parent !== handle.part) problems.push(`The split "${handle.label}" names ${partId}, whose nearest part around it is ${place.parent ?? 'none'}, not ${handle.part}.`);
      const spans = (def.parts[partId]?.styleControls ?? []).filter((c) => SPANS.includes(c));
      if (spans.length) problems.push(`The split "${handle.label}" names ${partId}, which declares ${spans.join(' and ')} of its own.`);
      // The canvas places the divider from the two sides' edges: each fills its share, and a width goes on what it holds.
      const widths = (def.parts[partId]?.styleControls ?? []).filter((c) => SPLIT_WIDTHS.includes(c));
      if (widths.length) problems.push(`The split "${handle.label}" names ${partId}, which declares ${widths.join(' and ')}: a side fills its share, and a width goes on what it holds.`);
    }
    if (!def.parts[handle.part]?.variables?.[handle.variable]) problems.push(`The split "${handle.label}" binds ${handle.variable}, which ${handle.part} does not declare.`);
  }
  // A part drawn in several places (one per heading level, a form per state) says each thing once.
  return [...new Set(problems)];
}
