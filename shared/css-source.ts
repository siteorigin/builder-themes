/**
 * A component's scoped stylesheet read as blocks and declarations, each with its place in the component's source, for
 * the design lint (design-lint.ts). It reads what a Svelte `<style>` block holds: rules, at-rules nested to any depth
 * and nested rules, with comments and the contents of quoted strings blanked (a `#1432` in a comment or a
 * `content: "…"` is neither a colour nor a selector). It is not a validating parser: the Svelte compiler has already
 * accepted the source.
 */

/** A `{ … }` block: a rule (`.faq__item { … }`) or an at-rule (`@media (hover: hover) { … }`). */
export interface CssBlock {
  /** The text before its `{`, trimmed: a selector list or an at-rule's prelude. */
  prelude: string;
  /** Where the prelude starts in the component's source. */
  offset: number;
  /** The blocks around it, outermost first. */
  parents: CssBlock[];
  /** Where its `{` and `}` sit in the component's source, so a comment can be placed inside or before it. */
  open: number;
  close: number;
}

/** One `property: value` inside a block. */
export interface CssDeclaration {
  /** Lower-cased, as written (`margin-inline-start`, `--so-form-edge`). */
  property: string;
  /** Trimmed, with comments and strings blanked and whitespace runs collapsed to one space. */
  value: string;
  /** Where the property starts in the component's source. */
  offset: number;
  block: CssBlock;
}

/** A comment in the stylesheet, with its text and place. */
export interface CssComment {
  text: string;
  offset: number;
}

export interface Stylesheet {
  blocks: CssBlock[];
  declarations: CssDeclaration[];
  comments: CssComment[];
}

/** Each `<style>` block's contents and where they start in the source. */
export function styleBlocks(source: string): Array<{ css: string; offset: number }> {
  return [...source.matchAll(/<style\b[^>]*>([\s\S]*?)<\/style>/g)].map((m) => ({ css: m[1], offset: (m.index ?? 0) + m[0].indexOf('>') + 1 }));
}

/**
 * The same text twice, with every comment replaced by spaces (newlines kept): once with quoted strings kept, for
 * selectors (`[aria-current='page']`), and once with their contents blanked too, for finding the braces and semicolons
 * and reading values. And the comments.
 */
function blank(css: string): { text: string; selectors: string; comments: Array<{ text: string; at: number }> } {
  const comments: Array<{ text: string; at: number }> = [];
  const spaces = (s: string) => s.replace(/[^\n]/g, ' ');
  let selectors = '';
  let last = 0;
  const text = css.replace(/\/\*[\s\S]*?\*\/|(["'])(?:\\[\s\S]|(?!\1)[^\\\n])*\1/g, (m, quote: string | undefined, at: number) => {
    selectors += css.slice(last, at) + (quote ? m : spaces(m));
    last = at + m.length;
    if (quote) return quote + spaces(m.slice(1, -1)) + quote;
    comments.push({ text: m.slice(2, -2).trim(), at });
    return spaces(m);
  });
  return { text, selectors: selectors + css.slice(last), comments };
}

/** The blocks, declarations and comments of every `<style>` block in a component's source. */
export function readStylesheet(source: string): Stylesheet {
  const sheet: Stylesheet = { blocks: [], declarations: [], comments: [] };
  for (const { css, offset } of styleBlocks(source)) {
    const { text, selectors, comments } = blank(css);
    sheet.comments.push(...comments.map((c) => ({ text: c.text, offset: offset + c.at })));
    const stack: CssBlock[] = [];
    let start = 0;
    let depth = 0;
    const declaration = (end: number) => {
      const raw = text.slice(start, end);
      const colon = raw.indexOf(':');
      const block = stack.at(-1);
      if (!block || colon === -1) return;
      const property = raw.slice(0, colon).trim().toLowerCase();
      if (!/^-?-?[a-z][a-z0-9-]*$/.test(property)) return;
      const lead = raw.length - raw.trimStart().length;
      sheet.declarations.push({ property, value: raw.slice(colon + 1).replace(/\s+/g, ' ').trim(), offset: offset + start + lead, block });
    };
    for (let i = 0; i < text.length; i++) {
      const ch = text[i];
      if (ch === '(') depth++;
      else if (ch === ')') depth = Math.max(0, depth - 1);
      else if (depth) continue;
      else if (ch === ';') {
        declaration(i);
        start = i + 1;
      } else if (ch === '{') {
        const raw = selectors.slice(start, i);
        const lead = raw.length - raw.trimStart().length;
        const block: CssBlock = { prelude: raw.replace(/\s+/g, ' ').trim(), offset: offset + start + lead, parents: [...stack], open: offset + i, close: offset + text.length };
        sheet.blocks.push(block);
        stack.push(block);
        start = i + 1;
      } else if (ch === '}') {
        declaration(i);
        const block = stack.pop();
        if (block) block.close = offset + i;
        start = i + 1;
      }
    }
  }
  return sheet;
}

/** Split a selector list on its top-level commas. */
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
