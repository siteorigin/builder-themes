/**
 * A component's scoped stylesheet read as blocks and declarations, each with its place in the component's source, for
 * the design lint (design-lint.ts). The Svelte compiler parses it, so it reads what Svelte reads (the one `<style>`,
 * nested rules and at-rules, escapes and strings); its CSS comments, which Svelte's tree leaves out, are found
 * around the nodes it gives.
 */
import { parse } from 'svelte/compiler';

/** A rule (`.faq__item { … }`) or an at-rule (`@media (hover: hover) { … }`, or a statement such as `@layer x;`). */
export interface CssBlock {
  /** A rule's selector list as written, or an at-rule's `@name prelude`. */
  prelude: string;
  /** Where it starts in the component's source. */
  offset: number;
  /** The rules and at-rules around it, outermost first. */
  parents: CssBlock[];
  /** Where its `{` and `}` sit in the source, or both its end for a statement at-rule. */
  open: number;
  close: number;
}

/** One `property: value` inside a block. */
export interface CssDeclaration {
  /** Lower-cased, as written (`margin-inline-start`, `--so-form-edge`). */
  property: string;
  /** With comments and the contents of quoted strings blanked, whitespace runs collapsed to one space, and no `!important`. */
  value: string;
  important: boolean;
  /** As written, whitespace collapsed: what a message quotes. */
  written: string;
  /** Where it starts and ends in the source. */
  offset: number;
  end: number;
  block: CssBlock;
}

/** A comment in the stylesheet, with its text and place. */
export interface CssComment {
  text: string;
  offset: number;
  end: number;
}

/** A declaration or block, in order among its siblings: what a comment before it can be attached to. */
export interface CssNode {
  start: number;
  end: number;
  /** The block it sits in, or none at the top of the stylesheet. */
  container?: CssBlock;
  declaration?: CssDeclaration;
  block?: CssBlock;
}

export interface Stylesheet {
  blocks: CssBlock[];
  declarations: CssDeclaration[];
  comments: CssComment[];
  nodes: CssNode[];
}

type AstNode = { type: string; start: number; end: number; [key: string]: unknown };

const spaces = (s: string) => s.replace(/[^\n]/g, ' ');
const STRING_OR_COMMENT = /\/\*[\s\S]*?\*\/|(["'])(?:\\[\s\S]|(?!\1)[^\\\n])*\1/g;

/** Text with its comments, the contents of its quoted strings and its escapes blanked (lengths kept). */
export function bare(text: string): string {
  return text.replace(/\\[\s\S]/g, '__').replace(STRING_OR_COMMENT, (m, quote: string | undefined) => (quote ? quote + spaces(m.slice(1, -1)) + quote : spaces(m)));
}

/** Text with each run of whitespace outside its quoted strings collapsed to one space, and trimmed. */
const collapse = (text: string) => text.replace(/(["'])(?:\\[\s\S]|(?!\1)[^\\\n])*\1|\s+/g, (m) => (/^\s/.test(m) ? ' ' : m)).trim();

/** The blocks, declarations, comments and nodes of a component's `<style>`. */
export function readStylesheet(source: string): Stylesheet {
  const sheet: Stylesheet = { blocks: [], declarations: [], comments: [], nodes: [] };
  const css = parse(source, { modern: true }).css as unknown as (AstNode & { children: AstNode[]; content: { start: number; end: number } }) | null;
  if (!css) return sheet;

  const content = source.slice(css.content.start, css.content.end);
  for (const m of content.matchAll(STRING_OR_COMMENT))
    if (!m[1]) sheet.comments.push({ text: m[0].slice(2, -2).trim(), offset: css.content.start + m.index!, end: css.content.start + m.index! + m[0].length });

  const visit = (children: AstNode[], parents: CssBlock[]) => {
    const container = parents.at(-1);
    for (const node of children) {
      if (node.type === 'Declaration') {
        // The first colon outside a comment ends the property, so a comment beside it is neither.
        const raw = source.slice(node.start, node.end);
        const blanked = bare(raw);
        const colon = blanked.indexOf(':');
        const property = blanked.slice(0, colon).trim().toLowerCase();
        const after = raw.slice(colon + 1);
        const full = bare(after).replace(/\s+/g, ' ').trim();
        const value = full.replace(/\s*!\s*important$/i, '');
        const declaration: CssDeclaration = { property, value, important: value !== full, written: after.replace(/\s+/g, ' ').trim(), offset: node.start, end: node.end, block: container! };
        sheet.declarations.push(declaration);
        sheet.nodes.push({ start: node.start, end: node.end, container, declaration });
        continue;
      }
      const inner = node.block as (AstNode & { children: AstNode[] }) | null;
      let prelude: string;
      if (node.type === 'Rule') {
        const list = node.prelude as AstNode;
        prelude = source.slice(list.start, list.end);
      } else if (node.type === 'Atrule') prelude = `@${node.name as string} ${node.prelude as string}`.trim();
      else continue;
      const block: CssBlock = { prelude: collapse(prelude), offset: node.start, parents, open: inner?.start ?? node.end, close: inner ? inner.end - 1 : node.end };
      sheet.blocks.push(block);
      sheet.nodes.push({ start: node.start, end: node.end, container, block });
      if (inner) visit(inner.children, [...parents, block]);
    }
  };
  visit(css.children, []);
  return sheet;
}

/** Split text on its commas outside parentheses and brackets (a selector list, a value's layers). */
export function splitSelectors(list: string): string[] {
  const parts: string[] = [];
  let depth = 0;
  let current = '';
  for (const ch of list) {
    if (ch === '(' || ch === '[') depth++;
    else if (ch === ')' || ch === ']') depth--;
    if (ch === ',' && depth === 0) {
      parts.push(current.trim());
      current = '';
    } else current += ch;
  }
  parts.push(current.trim());
  return parts.filter(Boolean);
}

/** Split a value on its top-level commas (`transition: color 150ms, rotate 150ms`, a shadow's layers). */
export const splitValues = splitSelectors;

/** A selector with the argument of every `name(…)` pseudo-class blanked to `name()`, its parentheses balanced. */
export function withoutArguments(selector: string, names: readonly string[]): string {
  let out = '';
  for (let i = 0; i < selector.length; i++) {
    const name = names.find((n) => selector.startsWith(`:${n}(`, i));
    if (!name) {
      out += selector[i];
      continue;
    }
    let depth = 0;
    let j = i + name.length + 1;
    for (; j < selector.length; j++) {
      if (selector[j] === '(') depth++;
      else if (selector[j] === ')' && --depth === 0) break;
    }
    out += `:${name}()`;
    i = j;
  }
  return out;
}

/** The 1-based line of an offset in a text. */
export function lineAt(text: string, offset: number): number {
  let line = 1;
  for (let i = 0; i < offset && i < text.length; i++) if (text.charCodeAt(i) === 10) line++;
  return line;
}
