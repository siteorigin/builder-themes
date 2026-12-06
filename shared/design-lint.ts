/**
 * The design lint: the mechanical checks of `docs/DESIGN.md` §7, run on a component's Svelte source before any scored
 * design review, so the review spends its rounds on composition instead of rediscovering a hex colour. Adapted from
 * PageSugar's design lint (`reference/pagesugar/scripts/lib/catalogue/design-lint.ts`), written for scoped CSS on
 * `--so-*` tokens and `docs/SVELTE.md`'s conventions rather than Tailwind classes. Build-time only, like the rest of
 * `shared/`; `npm run lint:design` runs it.
 *
 * Each rule is an error or a warning. An error is a rule the documents state without exception (no hex colour in a
 * component, hover inside `@media (hover: hover)`, one class of specificity), read precisely enough that a hit is a
 * real finding; every theme's components are held to none (tests/design-lint.test.ts). A warning is a count or a
 * heuristic for the review to weigh: precision over recall, because an author reads these and a false positive costs
 * a review round.
 *
 * A deliberate exception is recorded in the component's own styles with its reason, so the next review reads it
 * rather than filing it again (DESIGN §2 House taste):
 *
 *   /* design-lint-allow literal-font-size: the input stays at 16px or more, or phones zoom the page on focus *\/
 *   font-size: max(var(--so-text-body-size), 16px);
 *
 * It covers the declaration or rule that follows it (a rule with everything nested in it); several directives in a
 * row cover the same one. `design-lint-allow-component <rule>: <reason>`, anywhere in the styles, covers the whole
 * component, for the counts that belong to no one declaration. A directive without a reason, naming no rule, or
 * covering nothing (for any rule it names), is itself an error.
 */
import type { TokenDef } from '@shared/types';
import { bare, type CssBlock, type CssDeclaration, type CssNode, lineAt, readStylesheet, type Stylesheet, splitSelectors, splitValues, withoutArguments } from './css-source';

export type Severity = 'error' | 'warning';

/** One row per rule: its stable ID, how hard it is, the section of DESIGN.md it enforces and why. */
export const DESIGN_LINT_RULES = {
  'literal-colour': { severity: 'error', section: '§3.2 Colour', rationale: 'Every colour is a token, a token mixed with transparent, or a color-mix() of tokens: never a hex value or a colour function with literal channels (§6.21).' },
  'literal-font-size': { severity: 'error', section: '§3.1 Typography', rationale: 'Type sizes come from the text style tokens, or are relative to them in em; a literal size is right in one theme and wrong in the others (§6.21).' },
  'literal-tracking': { severity: 'error', section: '§3.1 Typography', rationale: 'Tracking lives in the tokens; a literal letter-spacing escapes the theme’s right-to-left reset.' },
  'transition-all': { severity: 'error', section: '§3.6 Motion', rationale: 'Transition only the properties that change, never all.' },
  'opacity-hover': { severity: 'error', section: '§6.19 Opacity hover', rationale: 'Hover changes tone; a fade reads as disabled.' },
  'hover-guard': { severity: 'error', section: '§3.10 Where styles live', rationale: 'Hover rules sit inside @media (hover: hover), so a tap never leaves one stuck.' },
  'physical-direction': { severity: 'error', section: '§4 Alignment', rationale: 'Logical properties only (margin-inline-start, inset-inline-start, text-align: start), so right-to-left pages mirror.' },
  'selector-weight': { severity: 'error', section: '§3.10 Where styles live', rationale: 'Each rule weighs one class, with its context in :where(), so a placement’s part styles (one class heavier) always win (docs/SVELTE.md, Styles).' },
  'literal-font-weight': { severity: 'warning', section: '§3.1 Typography', rationale: 'A literal font-weight beside a text style adds a weight and needs a reason.' },
  'weight-budget': { severity: 'warning', section: '§3.1 Typography', rationale: 'Never more than three weights in one component, and a weight of its own is not paired with one less than 100 away.' },
  'spacing-budget': { severity: 'warning', section: '§3.3 Spacing and rhythm', rationale: 'Five space values a component at each size, section padding and gutters aside.' },
  'spacing-grid': { severity: 'warning', section: '§3.3 Spacing and rhythm', rationale: 'Spacing sits on a four-pixel grid; only 1 and 2px seam nudges fall between.' },
  'literal-radius': { severity: 'warning', section: '§3.4 Shape', rationale: 'Radii come from the radius tokens, or a calc() of them for a nested radius; never a literal.' },
  'radius-budget': { severity: 'warning', section: '§3.4 Shape', rationale: 'One radius scale a component: at most three radius tokens.' },
  'shadow-elevation': { severity: 'warning', section: '§3.5 Surfaces and depth', rationale: 'Every shadow is a shadow token, or a literal of two or more layers whose offsets all point down.' },
  'linear-motion': { severity: 'warning', section: '§3.6 Motion', rationale: 'Easing is cubic-bezier(0.2, 0, 0, 1) for state and cubic-bezier(0.16, 1, 0.3, 1) to enter; never linear, the Logo strip’s ticker aside.' },
  'motion-guard': { severity: 'error', section: '§3.6 Motion', rationale: 'A component’s own movement sits inside @media (prefers-reduced-motion: no-preference), or is reset under reduce: the theme’s own reset is not part of the contract, so a component carries its own to another theme’s site.' },
  'primary-count': { severity: 'warning', section: '§3.8 Controls', rationale: 'Exactly one primary action per state.' },
  'bad-allowance': { severity: 'error', section: '§2 House taste', rationale: 'A deliberate exception names a rule, says why, and covers something; a stale or unexplained one is noise the next review trips over.' }
} as const satisfies Record<string, { severity: Severity; section: string; rationale: string }>;


export type DesignRuleId = keyof typeof DESIGN_LINT_RULES;

export interface DesignFinding {
  rule: DesignRuleId;
  severity: Severity;
  /** 1-based line and column in the component's source. */
  line: number;
  column: number;
  message: string;
}

export interface LintOptions {
  /** The theme's tokens, to resolve the weights of the text styles a component reads (weight-budget). */
  tokens?: readonly TokenDef[];
}

interface Allowance {
  rules: string[];
  reason: string;
  offset: number;
  component: boolean;
  /** What it covers: a declaration, or a block and everything nested in it; neither when it sits where nothing follows. */
  declaration?: CssDeclaration;
  block?: CssBlock;
  /** The rules it named that something it covers found. */
  used: Set<string>;
}

type Target = { declaration: CssDeclaration } | { block: CssBlock } | undefined;

const ALLOW = /^design-lint-allow(-component)?(?![\w-])\s*([^:]*?)\s*(?::([\s\S]*))?$/i;

/**
 * The allowances a stylesheet's comments record. Each covers the next declaration, rule or at-rule among the comment's
 * own siblings; a comment inside a declaration or a selector covers nothing.
 */
function allowancesOf(sheet: Stylesheet): Allowance[] {
  const out: Allowance[] = [];
  for (const comment of sheet.comments) {
    const m = ALLOW.exec(comment.text);
    if (!m) continue;
    const allowance: Allowance = { rules: m[2].split(/[\s,]+/).filter(Boolean), reason: (m[3] ?? '').trim(), offset: comment.offset, component: !!m[1], used: new Set() };
    if (!allowance.component) {
      const inside = (n: CssNode) => n.start < comment.offset && comment.end <= n.end;
      // The innermost block whose braces hold the comment, unless the comment sits inside a node's own text.
      const container = sheet.blocks.filter((b) => b.open < comment.offset && comment.end <= b.close).at(-1);
      const within = sheet.nodes.some((n) => inside(n) && (n.declaration || (n.block && !(n.block.open < comment.offset && comment.end <= n.block.close))));
      const next = within ? undefined : sheet.nodes.find((n) => n.container === container && n.start >= comment.end);
      allowance.declaration = next?.declaration;
      allowance.block = next?.block;
    }
    out.push(allowance);
  }
  return out;
}

function covers(a: Allowance, rule: DesignRuleId, target: Target): boolean {
  if (!a.rules.includes(rule)) return false;
  if (a.component) return true;
  if (!target) return false;
  if ('declaration' in target && a.declaration === target.declaration) return true;
  const block = 'declaration' in target ? target.declaration.block : target.block;
  return !!a.block && (block === a.block || block.parents.includes(a.block));
}

// ---------------------------------------------------------------------------
// Reading values and selectors

/** A value with every `var(--x, fallback)` reduced to `var(--x)`: a fallback is the portability check's business. */
export function withoutFallbacks(value: string): string {
  let out = '';
  for (let i = 0; i < value.length; i++) {
    if (!value.startsWith('var(', i)) {
      out += value[i];
      continue;
    }
    let depth = 0;
    let j = i + 3;
    let comma = -1;
    for (; j < value.length; j++) {
      if (value[j] === '(') depth++;
      else if (value[j] === ')' && --depth === 0) break;
      else if (value[j] === ',' && depth === 1 && comma === -1) comma = j;
    }
    out += `${value.slice(i, comma === -1 ? j : comma).trimEnd()})`;
    i = j;
  }
  return out;
}

/** The value with each `var(…)` and `url(…)` blanked, so only what the component wrote itself is left. */
const literalPart = (value: string) =>
  withoutFallbacks(value)
    .replace(/var\(\s*--[\w-]+\s*\)/g, 'var()')
    .replace(/url\([^)]*\)/gi, 'url()');

const chain = (block: CssBlock) => [...block.parents, block];
const mediaOf = (block: CssBlock) => chain(block).filter((b) => b.prelude.startsWith('@')).map((b) => b.prelude);
const rulesOf = (block: CssBlock) => chain(block).filter((b) => !b.prelude.startsWith('@')).map((b) => bare(b.prelude));
const inKeyframes = (block: CssBlock) => mediaOf(block).some((p) => /^@(?:-webkit-)?keyframes\b/i.test(p));

/** Split text on a separator at the top level of its parentheses. */
function topLevel(text: string, separator: RegExp): string[] {
  const sticky = new RegExp(separator.source, `${separator.flags.replace('y', '')}y`);
  const parts: string[] = [];
  let depth = 0;
  let start = 0;
  for (let i = 0; i < text.length; i++) {
    if (text[i] === '(') depth++;
    else if (text[i] === ')') depth--;
    else if (depth === 0) {
      sticky.lastIndex = i;
      const m = sticky.exec(text);
      if (m && m[0].length) {
        parts.push(text.slice(start, i));
        start = i + m[0].length;
        i = start - 1;
      }
    }
  }
  parts.push(text.slice(start));
  return parts.map((p) => p.trim()).filter(Boolean);
}

/** A media query keyword as a separator, written with or without whitespace around it (`(hover:hover)and (color)`). */
const keyword = (word: string) => new RegExp(`(?<![\\w-])\\s*${word}(?![\\w-])\\s*`, 'i');

/** Whether text is one parenthesised group, its closing parenthesis the last character. */
function wrapped(text: string): boolean {
  if (!text.startsWith('(')) return false;
  let depth = 0;
  for (let i = 0; i < text.length; i++) {
    if (text[i] === '(') depth++;
    else if (text[i] === ')' && --depth === 0) return i === text.length - 1;
  }
  return false;
}

/**
 * Whether a media query matches only where a feature holds: the feature itself, a conjunction with it among its
 * terms, or a disjunction whose every alternative needs it. A `not` needs nothing (it may negate the feature).
 */
function needs(query: string, feature: RegExp): boolean {
  const q = query.trim();
  if (feature.test(q)) return true;
  if (/^not\b/i.test(q)) return false;
  const alternatives = topLevel(q, keyword('or'));
  if (alternatives.length > 1) return alternatives.every((a) => needs(a, feature));
  const terms = topLevel(q, keyword('and'));
  if (terms.length > 1) return terms.some((t) => needs(t, feature));
  return wrapped(q) && needs(q.slice(1, -1), feature);
}

/** Whether an @media prelude needs a feature in every query of its list. */
function guaranteed(prelude: string, feature: RegExp): boolean {
  if (!/^@media\b/i.test(prelude)) return false;
  const queries = topLevel(prelude.slice('@media'.length), /,/);
  return queries.length > 0 && queries.every((q) => needs(q, feature));
}

/** Whether an @media prelude applies wherever a feature holds: one of its queries is the feature alone. */
function wherever(prelude: string, feature: RegExp): boolean {
  if (!/^@media\b/i.test(prelude)) return false;
  return topLevel(prelude.slice('@media'.length), /,/).some((q) => {
    let query = q.trim().replace(/^(?:only\s+)?all\s+and\s+/i, '');
    while (wrapped(query) && !feature.test(query)) query = query.slice(1, -1).trim();
    return feature.test(query);
  });
}
/** Each feature exactly, a boolean `(hover)` included (it matches only `hover: hover`). */
const HOVER_FEATURE = /^\(\s*(?:any-)?hover\s*(?::\s*hover\s*)?\)$/i;
const NO_PREFERENCE = /^\(\s*prefers-reduced-motion\s*:\s*no-preference\s*\)$/i;
const REDUCE = /^\(\s*prefers-reduced-motion\s*(?::\s*reduce\s*)?\)$/i;
const guardedBy = (block: CssBlock, feature: RegExp) => mediaOf(block).some((p) => guaranteed(p, feature));

/** Whether a selector (strings blanked) matches only while hovered: a `:hover` outside any `:not()`, a resting state. */
const hovers = (selector: string) => /:hover\b/.test(withoutArguments(selector, ['not']));

/** Whether any rule around a block, or the block itself, matches only while hovered. */
const hoverRule = (block: CssBlock) => rulesOf(block).some((prelude) => splitSelectors(prelude).every(hovers));

const PSEUDO_ELEMENTS = /^(?:before|after|first-line|first-letter)$/;
const heaviest = (list: string): [number, number] => splitSelectors(list).map(specificity).sort((a, b) => b[0] - a[0] || b[1] - a[1])[0] ?? [0, 0];

/** A selector's specificity as [ids, classes]: classes, attributes and pseudo-classes, with `:where()` weighing nothing. */
export function specificity(selector: string): [number, number] {
  const s = bare(selector);
  let ids = 0;
  let classes = 0;
  for (let i = 0; i < s.length; i++) {
    const ch = s[i];
    if (ch === '#') {
      ids++;
      i += /^#[\w-]*/.exec(s.slice(i))![0].length - 1;
    } else if (ch === '.') {
      classes++;
      i += /^\.[\w-]*/.exec(s.slice(i))![0].length - 1;
    } else if (ch === '[') {
      classes++;
      i = s.indexOf(']', i);
      if (i === -1) break;
    } else if (ch === ':') {
      if (s[i + 1] === ':') {
        i += /^::[\w-]*/.exec(s.slice(i))![0].length - 1;
        continue;
      }
      const name = /^:([\w-]*)/.exec(s.slice(i))![1].toLowerCase();
      let end = i + name.length;
      let argument: string | undefined;
      if (s[end + 1] === '(') {
        let depth = 0;
        let j = end + 1;
        for (; j < s.length; j++) {
          if (s[j] === '(') depth++;
          else if (s[j] === ')' && --depth === 0) break;
        }
        argument = s.slice(end + 2, j);
        end = j;
      }
      if (name === 'where') {
        // Nothing.
      } else if (/^nth-(?:last-)?child$/.test(name) && argument && /\sof\s/i.test(argument)) {
        // `:nth-child(An+B of S)` weighs one pseudo-class and its heaviest S.
        const [i2, c2] = heaviest(argument.slice(argument.search(/\sof\s/i) + 4));
        ids += i2;
        classes += 1 + c2;
      } else if (['global', 'is', 'not', 'has', 'matches'].includes(name)) {
        const [i2, c2] = heaviest(argument ?? '');
        ids += i2;
        classes += c2;
      } else if (!PSEUDO_ELEMENTS.test(name)) classes++;
      i = end;
    }
  }
  return [ids, classes];
}

/** A nested rule's selectors with their parents in place: each `&` (or, without one, the start) becomes `:is(parent)`. */
function resolvedSelectors(block: CssBlock): string[] {
  const parent = block.parents.filter((p) => !p.prelude.startsWith('@')).at(-1);
  // Split and substitute where the text with its strings blanked says, keeping the strings as written.
  const written = block.prelude;
  const blank = bare(written);
  const own: Array<[string, string]> = [];
  let depth = 0;
  let start = 0;
  for (let i = 0; i <= blank.length; i++) {
    const ch = blank[i];
    if (ch === '(' || ch === '[') depth++;
    else if (ch === ')' || ch === ']') depth--;
    else if (i === blank.length || (ch === ',' && depth === 0)) {
      // Trimmed where the blanked text has spaces, so a comment at either end goes with them.
      const lead = blank.slice(start, i).search(/\S|$/);
      const end = start + blank.slice(start, i).trimEnd().length;
      own.push([written.slice(start + lead, end), blank.slice(start + lead, end)]);
      start = i + 1;
    }
  }
  const list = own.filter(([w]) => w);
  if (!parent) return list.map(([w]) => w);
  const outer = `:is(${resolvedSelectors(parent).join(', ')})`;
  return list.map(([w, b]) => {
    if (!b.includes('&')) return `${outer} ${w}`;
    let out = '';
    for (let i = 0; i < w.length; i++) out += b[i] === '&' ? outer : w[i];
    return out;
  });
}

// ---------------------------------------------------------------------------
// Rules on one declaration or rule

const HEX = /#[0-9a-f]{3,8}\b/i;
const COLOUR_FUNCTION = /\b(?:rgba?|hsla?|hwb|lab|lch|oklab|oklch)\(\s*-?[\d.]/i;
const LENGTH = /(?<![\w.#-])-?\d*\.?\d+(?:px|rem|pt|pc|cm|mm|in|q|vw|vh|vi|vb|vmin|vmax|svh|lvh|dvh|ch|ex|cap|ic|lh|rlh)\b/i;
const RELATIVE_LENGTH = /(?<![\w.#-])-?\d*\.?\d+(?:em|%)(?![\w-])/i;
const SIZE_KEYWORD = /^(?:xx-small|x-small|small|medium|large|x-large|xx-large|xxx-large)$/;
/** Properties whose transition moves or resizes something on the page. */
const MOVEMENT = /^(?:all|transform|translate|rotate|scale|inset(?:-[\w-]+)?|top|right|bottom|left|offset[\w-]*|(?:min-|max-)?(?:width|height|inline-size|block-size)|(?:margin|padding)(?:-[\w-]+)?|grid-template-(?:rows|columns))$/;
const EASING = /^(?:ease|ease-in|ease-out|ease-in-out|linear|step-start|step-end)$|^(?:cubic-bezier|steps|linear)\(/;
const PHYSICAL_PROPERTY: Record<string, string> = {
  'margin-left': 'margin-inline-start',
  'margin-right': 'margin-inline-end',
  'padding-left': 'padding-inline-start',
  'padding-right': 'padding-inline-end',
  left: 'inset-inline-start',
  right: 'inset-inline-end',
  'border-left': 'border-inline-start',
  'border-right': 'border-inline-end',
  'border-left-width': 'border-inline-start-width',
  'border-right-width': 'border-inline-end-width',
  'border-left-color': 'border-inline-start-color',
  'border-right-color': 'border-inline-end-color',
  'border-left-style': 'border-inline-start-style',
  'border-right-style': 'border-inline-end-style',
  'border-top-left-radius': 'border-start-start-radius',
  'border-top-right-radius': 'border-start-end-radius',
  'border-bottom-left-radius': 'border-end-start-radius',
  'border-bottom-right-radius': 'border-end-end-radius',
  'scroll-margin-left': 'scroll-margin-inline-start',
  'scroll-margin-right': 'scroll-margin-inline-end',
  'scroll-padding-left': 'scroll-padding-inline-start',
  'scroll-padding-right': 'scroll-padding-inline-end'
};
/** Each physical inline-axis property and its mirror: a pair set to the same value mirrors itself. */
const MIRROR: Record<string, string> = Object.fromEntries(
  Object.keys(PHYSICAL_PROPERTY).map((p) => [p, p.replace(/left|right/, (side) => (side === 'left' ? 'right' : 'left'))])
);
/** Shorthands whose fourth value is the left side and second the right. */
const FOUR_SIDES = new Set(['margin', 'padding', 'inset', 'scroll-margin', 'scroll-padding', 'border-width', 'border-color', 'border-style']);


/** Split a value on its top-level whitespace. */
function words(value: string): string[] {
  const out: string[] = [];
  let depth = 0;
  let current = '';
  for (const ch of value) {
    if (ch === '(') depth++;
    else if (ch === ')') depth--;
    if (/\s/.test(ch) && depth === 0) {
      if (current) out.push(current);
      current = '';
    } else current += ch;
  }
  if (current) out.push(current);
  return out;
}

/** Milliseconds of a time (`150ms`, `.2s`), or undefined. */
const millis = (word: string) => {
  const m = /^([+-]?(?:\d+\.?\d*|\.\d+)(?:e[+-]?\d+)?)(ms|s)$/i.exec(word);
  return m ? Number(m[1]) * (m[2].toLowerCase() === 's' ? 1000 : 1) : undefined;
};
/** A duration short enough to be no movement: the theme's own reduced-motion reset uses 0.01ms. */
const STILL = 0.01;

interface Layer {
  /** The property or animation it names (`all` or `none` when it names none), or undefined when a function hides it. */
  property?: string;
  /** Undefined when a function (`var()`, `calc()`) hides it. */
  duration?: number;
  delay: number;
  easing?: string;
}

const HIDDEN = /^(?:var|calc|min|max|clamp|env|attr)\(/i;
/** The animation longhands whose keywords come before a name: each takes the first of its keywords. */
const ANIMATION_KEYWORDS = [/^(?:infinite|\d*\.?\d+)$/i, /^(?:normal|reverse|alternate|alternate-reverse)$/i, /^(?:none|forwards|backwards|both)$/i, /^(?:running|paused)$/i];

/** Each layer of a `transition` or `animation` shorthand: the first time is its duration, the second its delay. */
function layersOf(value: string, kind: 'transition' | 'animation'): Layer[] {
  return splitValues(value).map((layer) => {
    const w = words(layer);
    const times = w.map(millis).filter((t): t is number => t !== undefined);
    const easing = w.find((x) => EASING.test(x.toLowerCase()));
    // A var() may stand for any part, a property or a name included; calc() and the like only for a time. With one
    // time written beside it, which of the two is the duration is unknown.
    const varied = w.some((x) => x !== easing && /^var\(/i.test(x));
    const timed = w.some((x) => x !== easing && HIDDEN.test(x));
    const rest = w.filter((x) => millis(x) === undefined && x !== easing && !HIDDEN.test(x));
    let property: string | undefined;
    if (kind === 'transition') property = rest.map((x) => x.toLowerCase()).find((x) => !/^(?:normal|allow-discrete)$/.test(x)) ?? (varied ? undefined : 'all');
    else {
      const taken = new Set<number>();
      for (const x of rest) {
        const k = ANIMATION_KEYWORDS.findIndex((c, i) => !taken.has(i) && c.test(x));
        if (k === -1) property = x;
        else taken.add(k);
      }
      property ??= varied ? undefined : 'none';
    }
    return { property, duration: timed && times.length < 2 ? undefined : (times[0] ?? 0), delay: times[1] ?? 0, easing };
  });
}

/** Whether a duration moves: longer than still, or hidden behind a function. */
const moves = (duration: number | undefined) => duration === undefined || duration > STILL;

type Emit = (rule: DesignRuleId, offset: number, message: string, target?: Target) => void;

function checkDeclaration(d: CssDeclaration, siblings: CssDeclaration[], emit: Emit) {
  const { property, block, written } = d;
  const value = withoutFallbacks(d.value);
  const literal = literalPart(d.value);
  const at = (rule: DesignRuleId, message: string) => emit(rule, d.offset, message, { declaration: d });

  if (HEX.test(literal)) at('literal-colour', `${property}: ${written} writes a hex colour; read a colour token, or color-mix() one`);
  else if (COLOUR_FUNCTION.test(literal)) at('literal-colour', `${property}: ${written} writes a literal colour; read a colour token, or color-mix() one`);
  if (property.startsWith('--')) return;

  if (property === 'font-size' && (LENGTH.test(literal) || SIZE_KEYWORD.test(literal)))
    at('literal-font-size', `font-size: ${written} is a literal type size; read a text style token (--so-text-<style>-size), or size relative to one in em`);
  // The shorthand's size is the length before its `/line-height`, or its last length.
  if (property === 'font' && LENGTH.test(literal.replace(/\/\s*[^\s,]+/g, ' ')))
    at('literal-font-size', `font: ${written} sets a literal type size; read the text style tokens`);
  if (property === 'letter-spacing' && (LENGTH.test(literal) || RELATIVE_LENGTH.test(literal)) && !/^-?0+(?:\.0+)?[a-z%]*$/.test(literal))
    at('literal-tracking', `letter-spacing: ${written} is literal tracking; read a text style token (--so-text-<style>-tracking)`);
  if (property === 'font-weight' && /^(?:\d+|bold|bolder|lighter)$/.test(literal))
    at('literal-font-weight', `font-weight: ${written} adds a weight of the component's own; read a text style's weight, or say why`);

  if (property === 'transition' && value !== 'none' && layersOf(value, 'transition').some((l) => l.property === 'all'))
    at('transition-all', `transition: ${written} transitions every property; name the ones that change`);
  if (property === 'transition-property' && splitValues(value).includes('all'))
    at('transition-all', `transition-property: ${written} transitions every property; name the ones that change`);
  if (/^(?:transition|animation)(?:-timing-function)?$/.test(property) && /(?<![\w-])linear\b/.test(value))
    at('linear-motion', `${property}: ${written} eases linearly; use cubic-bezier(0.2, 0, 0, 1) for a change of state`);

  const physical = PHYSICAL_PROPERTY[property];
  if (physical) {
    const paired = siblings.some((s) => s.property === MIRROR[property] && s.value === d.value && s.important === d.important);
    if (!paired) at('physical-direction', `${property} does not mirror on right-to-left pages; write ${physical}`);
  }
  if (FOUR_SIDES.has(property)) {
    const sides = words(value);
    if (sides.length === 4 && sides[1] !== sides[3]) at('physical-direction', `${property}: ${written} sets the left and right sides apart, which does not mirror on right-to-left pages; write the -inline-start and -inline-end properties`);
  }
  if ((property === 'text-align' || property === 'float' || property === 'clear') && /^(?:left|right)$/.test(value)) {
    const logical = property === 'text-align' ? (value === 'left' ? 'start' : 'end') : value === 'left' ? 'inline-start' : 'inline-end';
    at('physical-direction', `${property}: ${value} does not mirror on right-to-left pages; write ${property}: ${logical}`);
  }

  if (property === 'opacity' && !inKeyframes(block) && hoverRule(block) && /^\d*\.?\d+$/.test(value) && Number(value) < 1)
    at('opacity-hover', `opacity: ${value} fades on hover; change the tone instead`);

  if (/^border(?:-[a-z]+)*-radius$/.test(property) && !rulesOf(block).some((r) => /:focus(?:-visible)?\b/.test(r))) {
    const outside = literal.replace(/\b(?:calc|min|max|clamp)\([^()]*(?:\([^()]*\)[^()]*)*\)/g, ' ');
    const found = outside.split(/[\s/]+/).find((w) => (LENGTH.test(w) || /^\d*\.?\d+%$/.test(w)) && !/^0+(?:\.0+)?[a-z%]*$/.test(w));
    if (found) at('literal-radius', `${property}: ${written} writes a literal radius (${found}); read a radius token, or calc() a nested one from it`);
  }

  if (property === 'box-shadow' && value !== 'none') checkShadow(value, written, at);
}

/** Whether a selector is another with only `:where()` states added to its last compound. */
function inState(selector: string, of: string): boolean {
  if (!selector.startsWith(of)) return false;
  const rest = bare(selector.slice(of.length));
  if (!rest) return false;
  for (let i = 0; i < rest.length; i++) {
    if (!rest.startsWith(':where(', i)) return false;
    let depth = 0;
    let j = i + ':where'.length;
    for (; j < rest.length; j++) {
      if (rest[j] === '(') depth++;
      else if (rest[j] === ')' && --depth === 0) break;
    }
    if (j >= rest.length) return false;
    i = j;
  }
  return true;
}

/** Whether a rule under reduce applies to every element another does: it lists each selector, or it less its states. */
const coversAll = (reset: string[], moving: string[]) => moving.every((m) => reset.some((r) => m === r || inState(m, r)));

const sheetBlocks = (all: CssDeclaration[]) => [...new Set(all.map((d) => d.block))];

/** Whether a declaration wins the cascade over another on the same element at the same weight. */
const wins = (r: CssDeclaration, d: CssDeclaration) => (r.important && !d.important) || (r.important === d.important && r.offset > d.offset);

/**
 * A rule's transition or animation, read as the browser does from its shorthand and longhands in order: each name
 * moves for the duration at its place in the list (wrapping), and the defaults are `all` and no animation, for 0s.
 */
function motionOf(declarations: CssDeclaration[], kind: 'transition' | 'animation') {
  const nameProperty = kind === 'transition' ? 'transition-property' : 'animation-name';
  let names: Array<string | undefined> | undefined;
  let durations: Array<number | undefined> | undefined;
  let last: CssDeclaration | undefined;
  let namer: CssDeclaration | undefined;
  for (const d of declarations) {
    const value = withoutFallbacks(d.value);
    if (d.property === kind) {
      const layers = layersOf(value, kind);
      names = layers.map((l) => l.property);
      durations = layers.map((l) => l.duration);
      namer = d;
    } else if (d.property === nameProperty) (namer = d), (names = splitValues(value).map((v) => (/^var\(/i.test(v) ? undefined : v.toLowerCase())));
    else if (d.property === `${kind}-duration`) durations = splitValues(value).map((v) => (HIDDEN.test(v) ? undefined : (millis(v) ?? 0)));
    else continue;
    last = d;
  }
  if (!last) return undefined;
  const n = names ?? [kind === 'transition' ? 'all' : 'none'];
  const t = durations?.length ? durations : [0];
  const moved = n.filter((name, i): name is string => name !== undefined && name !== 'none' && moves(t[i % t.length]) && (kind === 'animation' || MOVEMENT.test(name)));
  return { moved, last, named: !!namer, at: namer ?? last };
}

function checkMotionGuard(block: CssBlock, kind: 'transition' | 'animation', byBlock: Map<CssBlock, CssDeclaration[]>, all: CssDeclaration[], emit: Emit) {
  if (block.prelude.startsWith('@') || inKeyframes(block) || guardedBy(block, NO_PREFERENCE)) return;
  const motion = motionOf(byBlock.get(block) ?? [], kind);
  if (!motion?.moved.length) return;
  const { moved, last, named, at } = motion;
  const selectors = resolvedSelectors(block);
  const nameProperty = kind === 'transition' ? 'transition-property' : 'animation-name';
  // A state that only retimes what its element's own rule names (`:active { transition-duration: 80ms }`) is that
  // rule's movement, checked there.
  const base = (b: CssBlock) => b !== block && resolvedSelectors(b).some((x) => selectors.some((m) => inState(m, x)));
  if (!named && sheetBlocks(all).some((b) => base(b) && (byBlock.get(b) ?? []).some((d) => d.property === kind || d.property === nameProperty))) return;

  // A reset applies wherever reduce holds (every at-rule around it a query of reduce alone), and wins the cascade.
  const resetBlock = (b: CssBlock) => !inKeyframes(b) && chain(b).filter((p) => p.prelude.startsWith('@')).every((p) => wherever(p.prelude, REDUCE)) && mediaOf(b).length > 0;
  const resets = all.filter((r) => resetBlock(r.block));
  const still = (t: number | undefined) => t !== undefined && t <= STILL;

  // The transition or animation itself, cancelled on every element the rule moves.
  const cancelled = resets.some(
    (r) =>
      wins(r, last) &&
      coversAll(resolvedSelectors(r.block), selectors) &&
      (((r.property === kind || r.property === `${kind}-property` || r.property === `${kind}-name`) && r.value === 'none') ||
        (r.property === `${kind}-duration` && splitValues(r.value).every((t) => still(millis(t)))) ||
        (r.property === kind && layersOf(r.value, kind).every((l) => still(l.duration))))
  );
  if (cancelled) return;

  // Or, for a transition, every value the moved property takes on those elements is reset to none.
  const propertyReset = (name: string) => {
    if (kind === 'animation' || name === 'all') return false;
    const setters = all.filter((s) => s.property === name && s.value !== 'none' && !resetBlock(s.block) && resolvedSelectors(s.block).some((x) => selectors.some((m) => x === m || inState(x, m))));
    return setters.length > 0 && setters.every((s) => resets.some((r) => r.property === name && r.value === 'none' && wins(r, s) && coversAll(resolvedSelectors(r.block), resolvedSelectors(s.block))));
  };
  if (moved.every(propertyReset)) return;
  // Reported where the movement is named, where an allowance for it is written.
  emit('motion-guard', at.offset, `${at.property}: ${at.written} moves (${[...new Set(moved)].join(', ')}) outside @media (prefers-reduced-motion: no-preference), with no reset under reduce that cancels it; move it inside`, { declaration: at });
}

function checkShadow(value: string, written: string, at: (rule: DesignRuleId, message: string) => void) {
  const layers = splitValues(value).map(words);
  if (layers.every((l) => l.length === 1 && l[0].startsWith('var('))) return;
  const numbers = (l: string[]) => l.filter((w) => /^-?\d*\.?\d+[a-z]*$/.test(w));
  const elevation = layers.filter((l) => {
    if (l.includes('inset') || l.some((w) => w.startsWith('var(--so-shadow'))) return false;
    const [, y = '0', blur = '0'] = numbers(l);
    return !(parseFloat(y) === 0 && parseFloat(blur) === 0);
  });
  if (elevation.some((l) => parseFloat(numbers(l)[1] ?? '0') < 0)) at('shadow-elevation', `box-shadow: ${written} casts a layer upwards; shadows are lit from above, their offsets pointing down`);
  else if (elevation.length === 1) at('shadow-elevation', `box-shadow: ${written} is a single literal layer; read a shadow token, or layer two with their offsets pointing down`);
}

function checkRule(block: CssBlock, emit: Emit) {
  if (block.prelude.startsWith('@') || inKeyframes(block)) return;
  const selectors = splitSelectors(bare(block.prelude));

  if (selectors.some(hovers) && !guardedBy(block, HOVER_FEATURE) && !block.parents.some((p) => !p.prelude.startsWith('@') && splitSelectors(bare(p.prelude)).every(hovers)))
    emit('hover-guard', block.offset, `"${block.prelude}" hovers outside @media (hover: hover); put it inside, so a tap never leaves it stuck`, { block });

  const written = splitSelectors(block.prelude);
  resolvedSelectors(block).forEach((selector, i) => {
    const [ids, classes] = specificity(selector);
    if (ids > 0 || classes > 1)
      emit('selector-weight', block.offset, `"${written[i] ?? selector}" weighs ${ids ? `${ids} ID and ` : ''}${classes} classes; keep one class and put the rest of its context in :where()`, { block });
  });
}

// ---------------------------------------------------------------------------
// Counts across the component

const SPACING = /^(?:margin|padding)(?:-(?:block|inline|top|right|bottom|left)(?:-(?:start|end))?)?$|^(?:row-|column-)?gap$/;
/** Theme-fixed lengths that do not count against a component's spacing: section padding and the container's edges. */
const THEME_FIXED = /^var\(--so-(?:space-section|container-[\w-]+)\)$/;
const WIDTH_QUERY = /\b(?:min-|max-)?(?:width|inline-size)\b|\bwidth\s*[<>]/;

interface Use {
  value: string;
  offset: number;
}

function checkSpacing(declarations: CssDeclaration[], emit: Emit) {
  const groups = new Map<string, Use[]>();
  for (const d of declarations) {
    if (!SPACING.test(d.property)) continue;
    const media = mediaOf(d.block);
    if (media.some((p) => /\bprint\b|forced-colors/.test(p))) continue;
    const value = withoutFallbacks(d.value);
    for (const word of words(value)) {
      const px = /^(-?\d*\.?\d+)px$/.exec(word);
      if (px && Math.abs(Number(px[1])) > 2 && Number(px[1]) % 4 !== 0)
        emit('spacing-grid', d.offset, `${d.property}: ${d.written} is ${px[1]}px, off the 4px grid (only 1 and 2px nudges fall between); read a space token`, { declaration: d });
    }
    // Arithmetic and layout-dependent lengths are the review's to read.
    if (/\b(?:calc|min|max|clamp)\(/.test(value)) continue;
    const key = media.filter((p) => WIDTH_QUERY.test(p)).join(' ') || 'base';
    for (const word of words(value)) {
      if (THEME_FIXED.test(word) || /^(?:0|auto|inherit|initial|unset|-?\d*\.?\d+%)$/.test(word) || /^-?0+(?:\.0+)?[a-z]+$/.test(word)) continue;
      const space = /^var\((--so-space-[\w-]+)\)$/.exec(word);
      const length = /^-?(\d*\.?\d+)(px|rem|em)$/.exec(word);
      const normal = space ? space[1].replace('--so-space-', 'space.') : length ? (length[2] === 'rem' ? `${Number(length[1]) * 16}px` : `${Number(length[1])}${length[2]}`) : undefined;
      if (!normal || (length && length[2] === 'px' && Number(length[1]) <= 2)) continue;
      groups.set(key, [...(groups.get(key) ?? []), { value: normal, offset: d.offset }]);
    }
  }
  const base = groups.get('base') ?? [];
  const sizes = [...groups.keys()].filter((k) => k !== 'base');
  const report = (sizes.length ? sizes : []).map((k) => ({ at: k, uses: [...base, ...groups.get(k)!] }));
  report.unshift({ at: 'base', uses: base });
  const over = report.map(({ at, uses }) => ({ at, uses, values: [...new Set(uses.map((u) => u.value))] })).filter((r) => r.values.length > 5);
  if (!over.length) return;
  const worst = over.sort((a, b) => b.values.length - a.values.length)[0];
  const where = worst.at === 'base' ? 'at every size' : `under ${worst.at}`;
  emit('spacing-budget', worst.uses[0].offset, `${worst.values.length} space values ${where} (budget 5): ${worst.values.join(', ')}${over.length > 1 ? `; over budget at ${over.length} sizes` : ''}`);
}

function checkWeights(declarations: CssDeclaration[], tokens: readonly TokenDef[] | undefined, emit: Emit) {
  const styleWeight = (style: string) => {
    const token = tokens?.find((t) => t.id === `text.${style}`)?.value as { weight?: number | string } | undefined;
    return token?.weight === undefined ? undefined : Number(token.weight);
  };
  const weights = new Map<number, { own: boolean; offset: number; how: string }>();
  for (const d of declarations) {
    if (d.property !== 'font-weight') continue;
    const value = withoutFallbacks(d.value);
    const style = /^var\(--so-text-([\w-]+)-weight\)$/.exec(value);
    const n = style ? styleWeight(style[1]) : value === 'normal' ? 400 : value === 'bold' ? 700 : /^\d+$/.test(value) ? Number(value) : undefined;
    if (n === undefined || Number.isNaN(n)) continue;
    const seen = weights.get(n);
    if (!seen || (!seen.own && !style)) weights.set(n, { own: !style, offset: seen?.offset ?? d.offset, how: style ? `text.${style[1]}` : 'literal' });
  }
  const all = [...weights.entries()].sort((a, b) => a[0] - b[0]);
  if (all.length > 3) emit('weight-budget', all[0][1].offset, `${all.length} weights (${all.map(([w, x]) => `${w} ${x.how}`).join(', ')}); a component uses three at most`);
  for (let i = 0; i < all.length; i++)
    for (let j = i + 1; j < all.length; j++) {
      const [a, x] = all[i];
      const [b, y] = all[j];
      // Two text styles close together are the theme's choice; a weight of the component's own beside one is its own.
      if (b - a < 100 && (x.own || y.own)) emit('weight-budget', (x.own ? x : y).offset, `weights ${a} (${x.how}) and ${b} (${y.how}) are less than 100 apart; skip adjacent weights`);
    }
}

function checkRadii(declarations: CssDeclaration[], emit: Emit) {
  const tokens = new Map<string, number>();
  for (const d of declarations)
    if (/radius$/.test(d.property)) for (const m of withoutFallbacks(d.value).matchAll(/var\((--so-radius-[\w-]+)\)/g)) if (!tokens.has(m[1])) tokens.set(m[1], d.offset);
  if (tokens.size > 3) emit('radius-budget', [...tokens.values()][3], `${tokens.size} radius tokens (${[...tokens.keys()].join(', ')}); one scale a component, three at most`);
}


function checkPrimaries(source: string, emit: Emit) {
  const blank = (s: string) => s.replace(/[^\n]/g, ' ');
  const markup = source.replace(/<!--[\s\S]*?-->/g, blank).replace(/<style\b[\s\S]*?<\/style>/g, blank);
  const primaries = [...markup.matchAll(/\bappearance\s*=\s*(?:"primary"|'primary'|\{\s*['"`]primary['"`]\s*\})/g)];
  if (primaries.length > 1) emit('primary-count', primaries[1].index ?? 0, `${primaries.length} links are drawn as the primary action; one per state (several in branches that never show together are fine: allow it, saying so)`);
}

// ---------------------------------------------------------------------------
// Entry points

/** Every finding of the design lint in one component's Svelte source, in source order. */
export function lintComponent(source: string, options: LintOptions = {}): DesignFinding[] {
  const sheet = readStylesheet(source);
  const allowances = allowancesOf(sheet);
  const found: Array<DesignFinding & { offset: number }> = [];
  const push = (rule: DesignRuleId, offset: number, message: string) =>
    found.push({ rule, severity: DESIGN_LINT_RULES[rule].severity, line: lineAt(source, offset), column: offset - source.lastIndexOf('\n', offset - 1), message, offset });
  const emit: Emit = (rule, offset, message, target) => {
    const covering = allowances.filter((a) => covers(a, rule, target));
    for (const a of covering) a.used.add(rule);
    if (!covering.length) push(rule, offset, message);
  };

  const byBlock = new Map<CssBlock, CssDeclaration[]>();
  for (const d of sheet.declarations) byBlock.set(d.block, [...(byBlock.get(d.block) ?? []), d]);
  for (const d of sheet.declarations) checkDeclaration(d, byBlock.get(d.block) ?? [], emit);
  for (const block of sheet.blocks) {
    checkRule(block, emit);
    for (const kind of ['transition', 'animation'] as const) checkMotionGuard(block, kind, byBlock, sheet.declarations, emit);
  }
  checkSpacing(sheet.declarations, emit);
  checkWeights(sheet.declarations, options.tokens, emit);
  checkRadii(sheet.declarations, emit);
  checkPrimaries(source, emit);

  for (const a of allowances) {
    const unknown = a.rules.filter((r) => !(r in DESIGN_LINT_RULES) || r === 'bad-allowance');
    const unused = a.rules.filter((r) => !unknown.includes(r) && !a.used.has(r));
    if (!a.rules.length) push('bad-allowance', a.offset, 'the allowance names no rule; write design-lint-allow <rule>: <reason>');
    if (unknown.length) push('bad-allowance', a.offset, `the allowance names ${unknown.join(', ')}, which is not a design lint rule`);
    if (unused.length) push('bad-allowance', a.offset, `the allowance for ${unused.join(', ')} covers nothing that rule finds; remove it, or move it before what it is for`);
    if (a.rules.length && !a.reason) push('bad-allowance', a.offset, `the allowance for ${a.rules.join(', ')} gives no reason; write it after a colon`);
  }
  return found.sort((a, b) => a.offset - b.offset).map(({ offset: _offset, ...f }) => f);
}

/** One finding as a line of the report: `path:line:column error [rule] message (DESIGN §…)`. */
export function formatFinding(path: string, f: DesignFinding): string {
  return `${path}:${f.line}:${f.column} ${f.severity} [${f.rule}] ${f.message} (DESIGN ${DESIGN_LINT_RULES[f.rule].section})`;
}
