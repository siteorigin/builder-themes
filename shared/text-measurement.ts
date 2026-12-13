/**
 * Line length, read from the page the way a reader meets it: for each paragraph of three lines or more, its role, the
 * characters on each line Chromium laid out, the median full line (every line but the last) and the longest, and its
 * width. And a face's average character width, from one unwrapped run of ordinary prose set in a text style.
 * DESIGN.md §3.1 sets the measure by role from these numbers; `npm run capture` reports the paragraphs in
 * measurements.json and `npm run foundations` prints the body face's width on the foundations sheet.
 *
 * TEXT_MEASUREMENT is plain JavaScript, evaluated in the page (`(${TEXT_MEASUREMENT}).paragraphs()`), because a
 * function handed to Playwright from code run through tsx carries helpers the page does not have. Its pure parts
 * (`groupLines`, `lineStats`) run in Node too, so the arithmetic is tested without a browser.
 *
 * A paragraph's role, first match wins (DESIGN.md §3.1):
 *   1. `data-measure-role` on the paragraph or an ancestor: `prose`, `lead`, `section-copy` or `card-text`.
 *   2. prose, inside `.so-rich`: the rich text a writer writes at length, wherever it sits.
 *   3. card text, when it sits in a repeated item of its own component: walking up from it to its section, an element
 *      with a sibling of the same tag and the same first class, as each card of a grid is. The walk stops where another
 *      component's markup begins (another Svelte scope class), so the columns of a layout holding it are not cards, and
 *      a table's rows are not items. It does not look at the layout, so a stack of cards at 390 px is still cards.
 *   4. a lead, when a rule of the page's styles that matches it sets `font-size` from `--so-text-lead-size`, and it is
 *      at that size: a lead at any width, even where the theme's lead and body sizes meet.
 *   5. section copy.
 */

/** The roles DESIGN.md §3.1 measures, and how each paragraph's was known (measurements.json's `roleFrom`). */
export const MEASURE_ROLES = ['prose', 'lead', 'section-copy', 'card-text'] as const;
export type MeasureRole = (typeof MEASURE_ROLES)[number];
export type RoleSource = 'attribute' | 'repeated item' | 'rich text' | 'lead style' | 'default';

/** One paragraph of three lines or more, as `paragraphs()` reports it. */
export interface ParagraphMeasure {
  /** Its place among the page's `<p>` elements, the same at every width. */
  index: number;
  /** Its first words, to find it by. */
  text: string;
  role: MeasureRole;
  roleFrom: RoleSource;
  /** Its content box, in CSS pixels. */
  width: number;
  /** Characters on each line, top to bottom: spaces between words count, the spaces a line ends on do not. */
  lineChars: number[];
  /** The median of every line but the last, which is a paragraph's short one. */
  medianFullLine: number;
  longestLine: number;
}

/** #102's target characters on the median line, and the share of the box they fill. */
export const PROSE_TARGET_CHARS = 76;
export const LEAD_TARGET_CHARS = 60;
export const MEDIAN_LINE_FILL = 0.95;

/** The measure, in em, that sets `chars` characters on the median line in a face of this average width. */
export const measureEm = (chars: number, emPerChar: number) => Math.round(((chars * emPerChar) / MEDIAN_LINE_FILL) * 10) / 10;

/**
 * Ordinary prose for a face's average width: its letters, spaces and punctuation in the proportions running text has.
 * A pangram would weigh rare letters as heavily as common ones.
 */
export const FACE_SAMPLE =
  'Body text carries the detail of a page: what a service includes, how long the work takes, and what happens after the first call. It has to stay easy to read over several lines, so the eye can move from the end of one line to the start of the next without losing its place.';

export const TEXT_MEASUREMENT = String.raw`(() => {
  const ROLES = ['prose', 'lead', 'section-copy', 'card-text'];
  const segmenter = typeof Intl !== 'undefined' && Intl.Segmenter ? new Intl.Segmenter(undefined, { granularity: 'grapheme' }) : null;
  const graphemes = (s) => (segmenter ? [...segmenter.segment(s)].map((g) => g.segment) : Array.from(s));
  // Characters that take no place in a count: a soft hyphen (the hyphen a break shows is the browser's, not the text's),
  // zero-width spaces and joiners, and the byte-order mark.
  const INVISIBLE = /^[­​-‍⁠﻿]+$/;

  /**
   * Glyphs, in the order the text runs, into lines: each glyph is { top, bottom, ch, initial, box } (its box, its
   * characters, a space as ' ', false when it cannot be a drop initial, and true when top and bottom are those of the
   * flex or grid box it sits in). Glyphs of one line sit on one baseline, so their boxes' bottoms lie close together
   * whatever their size, direction or place across the line: a glyph stays on the line while its bottom is within 0.4 of
   * a line-height of the line's lowest, and starts the next line otherwise (a line below, or the top of the next column).
   * A flex or grid box set on the line (a padded link, a name written in over the line) joins the line it overlaps by
   * half and moves no baseline. A glyph taller than one and a half lines with no tall neighbour (a drop initial) joins
   * the line it is beside without starting one, unless it is marked as never one. Returns each line's text, its edges
   * trimmed; a line of nothing but spaces is no line.
   */
  function groupLines(glyphs, lineHeight) {
    const tall = (g) => Boolean(g) && !g.box && g.bottom - g.top > lineHeight * 1.5;
    // A drop initial: tall, alone, and in the paragraph's own run of text or a float beside it.
    const initial = (g, i) => g.initial !== false && tall(g) && !tall(glyphs[i - 1]) && !tall(glyphs[i + 1]);
    const lines = [];
    let pending = '';
    const start = (g) => {
      lines.push(g.box ? { top: null, bottom: null, boxTop: g.top, boxBottom: g.bottom, text: pending + g.ch } : { top: g.top, bottom: g.bottom, text: pending + g.ch });
      pending = '';
    };
    glyphs.forEach((g, i) => {
      if (initial(g, i)) {
        if (lines.length) lines[lines.length - 1].text += g.ch;
        else pending += g.ch;
        return;
      }
      const line = lines[lines.length - 1];
      if (!line) return start(g);
      let joins;
      if (g.box) {
        // On a line of text: overlapping half its band. On a line a box began: overlapping that box.
        joins =
          line.bottom === null
            ? g.top < line.boxBottom && g.bottom > line.boxTop
            : Math.min(line.bottom, g.bottom) - Math.max(line.top, g.top) >= (line.bottom - line.top) / 2;
      } else {
        joins = line.bottom === null ? g.bottom > line.boxTop && g.top < line.boxBottom : Math.abs(g.bottom - line.bottom) <= lineHeight * 0.4;
        if (joins) {
          line.top = line.top === null ? g.top : Math.min(line.top, g.top);
          line.bottom = line.bottom === null ? g.bottom : Math.max(line.bottom, g.bottom);
        }
      }
      if (joins) line.text += g.ch;
      else start(g);
    });
    if (pending) lines.push({ text: pending });
    return lines.map((l) => l.text.trim()).filter((t) => t.length);
  }

  /** Lines' character counts into the numbers a paragraph of three lines or more is judged on; null under three. */
  function lineStats(counts) {
    if (counts.length < 3) return null;
    const full = counts.slice(0, -1).sort((a, b) => a - b);
    const mid = Math.floor(full.length / 2);
    const medianFullLine = full.length % 2 ? full[mid] : (full[mid - 1] + full[mid]) / 2;
    return { medianFullLine, longestLine: Math.max(...counts) };
  }

  const px = (v) => parseFloat(v) || 0;
  function lineHeightOf(style) {
    const lh = parseFloat(style.lineHeight);
    return Number.isFinite(lh) ? lh : px(style.fontSize) * 1.2;
  }

  /**
   * Where a text node's glyphs sit in the paragraph's lines. Inside a flex or grid box set inline (inline-flex,
   * inline-grid), the box's items are laid out by the box, not as a line of text (a padded link, a name written in over
   * the line), so its glyphs take the box's place. Text in an inline-block flows and wraps as the paragraph's does, and
   * keeps its own boxes. Text in a block of the paragraph's own (an opening set on lines of its own) or in any inline box
   * makes lines of its own and is never a drop initial; only text in the paragraph's own run, or in a float, may be.
   */
  function frameOf(node, p) {
    let box = null;
    let initial = true;
    for (let el = node.parentElement; el && el !== p; el = el.parentElement) {
      const style = getComputedStyle(el);
      if (/^inline-(flex|grid|table)$/.test(style.display)) box = el;
      if (/^inline-/.test(style.display) || (style.display !== 'inline' && style.display !== 'contents' && style.float === 'none')) initial = false;
    }
    return { box, initial };
  }

  /** The glyphs of a paragraph as laid out, through links, emphasis and any other inline markup. */
  function glyphsOf(p) {
    const glyphs = [];
    const range = document.createRange();
    const walker = document.createTreeWalker(p, NodeFilter.SHOW_TEXT);
    for (let node = walker.nextNode(); node; node = walker.nextNode()) {
      if (node.parentElement && node.parentElement.closest('.so-visually-hidden, [hidden]')) continue;
      const { box: holder, initial } = frameOf(node, p);
      const frame = holder && holder.getBoundingClientRect();
      let offset = 0;
      for (const g of graphemes(node.data)) {
        const start = offset;
        offset += g.length;
        if (INVISIBLE.test(g)) continue;
        range.setStart(node, start);
        range.setEnd(node, offset);
        const rect = [...range.getClientRects()].find((r) => r.width > 0 || r.height > 0);
        // A space the browser collapsed, or one a line ends on, has no box worth counting.
        const space = /^\s+$/.test(g);
        if (!rect || (space && rect.width === 0)) continue;
        const at = frame || rect;
        glyphs.push({ top: at.top, bottom: at.bottom, initial, box: Boolean(frame), ch: space ? ' ' : g });
      }
    }
    return glyphs;
  }

  /** Whether an element is one of a run of items: a sibling has its tag and its first class. A table's parts are not. */
  const TABLE = /^(TABLE|THEAD|TBODY|TFOOT|TR|TD|TH|CAPTION|COLGROUP|COL)$/;
  const scopeOf = (el) => [...el.classList].find((c) => c.startsWith('svelte-'));
  const firstClass = (el) => [...el.classList].find((c) => !c.startsWith('svelte-'));
  function repeated(el) {
    if (TABLE.test(el.tagName)) return false;
    const first = firstClass(el);
    if (!first && el.tagName !== 'LI' && el.tagName !== 'ARTICLE') return false;
    const parent = el.parentElement;
    if (!parent) return false;
    return [...parent.children].some((s) => s !== el && s.tagName === el.tagName && (first ? s.classList.contains(first) : !firstClass(s)));
  }
  const boundary = (el) => !el || el === document.body || el.tagName === 'MAIN' || (el.parentElement && el.parentElement.tagName === 'MAIN') || el.classList.contains('so-section');

  function sizeOf(parent, value) {
    const probe = document.createElement('span');
    probe.style.cssText = 'position:absolute;visibility:hidden;font-size:' + value;
    parent.appendChild(probe);
    const size = px(getComputedStyle(probe).fontSize);
    probe.remove();
    return size;
  }

  // The selectors of every rule that sets a size from text.lead's, inside media, container and layer rules too, read
  // once: what a paragraph is styled as, whatever width the page is at.
  let leadSelectors = null;
  function leadRules() {
    if (leadSelectors) return leadSelectors;
    leadSelectors = [];
    const visit = (rules) => {
      for (const rule of rules) {
        if (rule.style && rule.selectorText && /--so-text-lead-size/.test(rule.style.getPropertyValue('font-size') + rule.style.getPropertyValue('font'))) leadSelectors.push(rule.selectorText);
        if (rule.cssRules) visit(rule.cssRules);
      }
    };
    for (const sheet of document.styleSheets) {
      try {
        visit(sheet.cssRules);
      } catch {
        // A sheet from elsewhere can't be read; the capture serves none.
      }
    }
    return leadSelectors;
  }
  const matches = (el, selector) => {
    try {
      return el.matches(selector);
    } catch {
      return false;
    }
  };

  function roleOf(p) {
    const tagged = p.closest('[data-measure-role]');
    const named = tagged && tagged.getAttribute('data-measure-role');
    if (ROLES.includes(named)) return [named, 'attribute'];
    if (p.closest('.so-rich')) return ['prose', 'rich text'];
    // The component the paragraph is part of: the first scope class on it or above it. A paragraph the Builder placed
    // itself (an element in a slot, classed so-n-*) is no component's, and the component holding it is not its own.
    let scope;
    for (let el = p; el && !scope; el = el.parentElement) scope = scopeOf(el);
    const placed = [...p.classList].some((c) => c.startsWith('so-n-'));
    for (let el = p.parentElement; !placed && !boundary(el); el = el.parentElement) {
      const own = scopeOf(el);
      if (own && scope && own !== scope) break;
      if (repeated(el)) return ['card-text', 'repeated item'];
    }
    if (p.parentElement && leadRules().some((selector) => matches(p, selector))) {
      const lead = sizeOf(p.parentElement, 'var(--so-text-lead-size)');
      if (Math.abs(px(getComputedStyle(p).fontSize) - lead) <= 0.5) return ['lead', 'lead style'];
    }
    return ['section-copy', 'default'];
  }

  /** Every visible paragraph of three lines or more on the page. */
  function paragraphs() {
    const rows = [];
    const all = [...document.querySelectorAll('p')];
    // Lines are read before any role is worked out: the role's size probe touches the page.
    const measured = [];
    all.forEach((p, index) => {
      const box = p.getBoundingClientRect();
      if (box.width <= 1 || box.height <= 1 || p.closest('.so-visually-hidden')) return;
      const style = getComputedStyle(p);
      const lineHeight = lineHeightOf(style);
      const inner = box.height - px(style.paddingTop) - px(style.paddingBottom) - px(style.borderTopWidth) - px(style.borderBottomWidth);
      if (inner < lineHeight * 2.5) return;
      const lineChars = groupLines(glyphsOf(p), lineHeight).map((line) => graphemes(line).length);
      const stats = lineStats(lineChars);
      if (!stats) return;
      const width = box.width - px(style.paddingLeft) - px(style.paddingRight) - px(style.borderLeftWidth) - px(style.borderRightWidth);
      measured.push({ p, index, width: Math.round(width), lineChars, ...stats });
    });
    for (const { p, index, width, lineChars, medianFullLine, longestLine } of measured) {
      const [role, roleFrom] = roleOf(p);
      const text = (p.textContent || '').replace(/\s+/g, ' ').trim();
      rows.push({ index, text: text.length > 60 ? text.slice(0, 57) + '...' : text, role, roleFrom, width, lineChars, medianFullLine, longestLine });
    }
    return rows;
  }

  /**
   * A face's average character width in em: the given text set in one unwrapped run with the given declarations (a
   * text style's), its advance divided by its characters and its font size. Waits for the face to load.
   */
  async function faceWidth(css, text) {
    const probe = document.createElement('span');
    probe.style.cssText = css + ';position:absolute;visibility:hidden;white-space:nowrap;inset-block-start:0;inset-inline-start:0';
    probe.textContent = text;
    document.body.appendChild(probe);
    try {
      const s = getComputedStyle(probe);
      // A face in the stack that fails to load leaves the ones that did: the width is read from what is drawn.
      await document.fonts.load(s.fontStyle + ' ' + s.fontWeight + ' ' + s.fontSize + ' ' + s.fontFamily, text).catch(() => null);
      const size = px(s.fontSize);
      const family = s.fontFamily;
      const emPerChar = probe.getBoundingClientRect().width / (graphemes(text).length * size);
      // Whether the stack's first face drew it: set in that face before two unlike fallbacks, the sample measures the
      // same when it did, and differently when a fallback stood in.
      const first = (/^\s*("(?:[^"\\]|\\.)*"|'(?:[^'\\]|\\.)*'|[^,]*)/.exec(family) || ['', family])[1].trim();
      const advance = (fallback) => {
        probe.style.fontFamily = first + ', ' + fallback;
        return probe.getBoundingClientRect().width;
      };
      const loaded = Math.abs(advance('monospace') - advance('serif')) < 0.5;
      return { emPerChar, fontSize: size, family, loaded };
    } finally {
      probe.remove();
    }
  }

  /** A paragraph's lines as laid out, each line's text. */
  const linesOf = (p) => groupLines(glyphsOf(p), lineHeightOf(getComputedStyle(p)));

  return { groupLines, lineStats, linesOf, paragraphs, faceWidth };
})()`;
