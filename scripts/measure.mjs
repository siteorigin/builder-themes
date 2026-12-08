/**
 * Where a page's spacing, type sizes and line widths come from: the answer to "where did that come from?" at a gate.
 * Opens a page (a showcase or starter preview, or any site), resolves the theme's tokens at that width, and prints:
 *
 *   gaps    every vertical gap between one band of content and the next, with the margins, paddings, borders and
 *           gaps that make it, each named by the token it matches (or "off-token")
 *   type    every font size in use, the text token it matches, and where it is used
 *   widths  every width a text block is held to (a max-width, or a container), the token it matches, and where
 *
 *   node scripts/measure.mjs <url> [--width 1280] [--only gaps,type,widths] [--json]
 *
 * Read only: it changes nothing and writes nothing unless --json is piped somewhere.
 */
import { chromium } from 'playwright';

const args = process.argv.slice(2);
const url = args.find((a) => /^https?:\/\//.test(a));
const opt = (name, fallback) => (args.includes(`--${name}`) ? args[args.indexOf(`--${name}`) + 1] : fallback);
const width = Number(opt('width', '1280'));
const only = new Set(opt('only', 'gaps,type,widths').split(','));
if (!url || !/^https?:\/\//.test(url)) {
  console.error('usage: node scripts/measure.mjs <url> [--width 1280] [--only gaps,type,widths] [--json]');
  process.exit(2);
}

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width, height: 900 } });
await page.goto(url, { waitUntil: 'networkidle' });
const result = await page.evaluate(() => {
  const px = (v) => Math.round(parseFloat(v) * 100) / 100 || 0;
  const label = (el) => {
    for (let e = el; e && e !== document.body; e = e.parentElement) {
      const cls = [...e.classList].find((c) => c.includes('__') || c.startsWith('so-')) ?? null;
      if (cls) return e === el ? `.${cls}` : `.${cls} ${el.tagName.toLowerCase()}`;
    }
    return el.tagName.toLowerCase();
  };

  // The theme's tokens, resolved to pixels at this width by a probe that uses each one.
  const names = new Set();
  for (const sheet of document.styleSheets) {
    let rules;
    try { rules = sheet.cssRules; } catch { continue; }
    const walk = (list) => { for (const r of list) { if (r.style) for (const p of r.style) if (p.startsWith('--so-')) names.add(p); if (r.cssRules) walk(r.cssRules); } };
    walk(rules);
  }
  const probe = document.createElement('div');
  probe.style.cssText = 'position:absolute;visibility:hidden;inset-inline-start:0;top:0';
  document.body.append(probe);
  const space = [], containers = [], text = [];
  for (const n of names) {
    if (/^--so-(space|container)-/.test(n)) {
      probe.style.width = `var(${n})`;
      const v = probe.getBoundingClientRect().width;
      if (v > 0) (n.startsWith('--so-space') ? space : containers).push({ token: n.replace('--so-', '').replace('-', '.'), px: Math.round(v * 10) / 10 });
    } else if (/^--so-text-[a-z0-9-]+-size$/.test(n)) {
      probe.style.fontSize = `var(${n})`;
      const v = px(getComputedStyle(probe).fontSize);
      if (v > 0) text.push({ token: n.replace('--so-text-', 'text.').replace('-size', ''), px: v });
    }
  }
  probe.remove();
  const near = (list, v, tol = 1) => list.filter((t) => Math.abs(t.px - v) <= tol).map((t) => t.token);
  const nameSpace = (v) => {
    if (!v) return null;
    const one = near(space, v);
    if (one.length) return one.join('|');
    for (const a of space) for (const b of space) if (Math.abs(a.px + b.px - v) <= 1 && a.px >= b.px) return `${a.token} + ${b.token}`;
    const sec = space.find((t) => t.token === 'space.section');
    if (sec) for (const m of [0.5, 0.66, 0.75, 1.25, 1.33, 1.5, 2]) if (Math.abs(sec.px * m - v) <= 1) return `space.section × ${m}`;
    return 'off-token';
  };

  // Blocks: the innermost block-level boxes that show something, then bands of them that overlap vertically.
  const visible = (el) => { const cs = getComputedStyle(el); return cs.visibility !== 'hidden' && cs.display !== 'none' && +cs.opacity !== 0; };
  const shows = (el) => [...el.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim()) || /^(IMG|SVG|VIDEO|INPUT|TEXTAREA|SELECT|BUTTON|HR|IFRAME|CANVAS|PICTURE)$/i.test(el.tagName);
  const blockOf = (el) => { for (let e = el; e && e !== document.body; e = e.parentElement) { const d = getComputedStyle(e).display; if (!d.startsWith('inline') || /^(IMG|SVG|INPUT|BUTTON|SELECT|TEXTAREA)$/i.test(e.tagName)) return e; } return el; };
  const fixed = (el) => { for (let e = el; e && e !== document.body; e = e.parentElement) if (getComputedStyle(e).position === 'fixed') return true; return false; };
  const blocks = new Set();
  for (const el of document.body.querySelectorAll('*')) {
    if (!visible(el) || !shows(el) || fixed(el) || el.closest('.so-skip-link, [class*="skip"]')) continue;
    const r = el.getBoundingClientRect();
    if (r.width < 2 || r.height < 2) continue;
    blocks.add(blockOf(el));
  }
  for (const el of document.body.querySelectorAll('*')) {
    const cs = getComputedStyle(el);
    if (['Top', 'Bottom'].some((s) => px(cs[`border${s}Width`]) > 0 && cs[`border${s}Style`] !== 'none') && el.getBoundingClientRect().width > 80) blocks.add(el);
  }
  const boxes = [...blocks].map((el) => ({ el, r: el.getBoundingClientRect() })).filter((b) => b.r.height > 0).sort((a, b) => a.r.top - b.r.top);
  const bands = [];
  for (const b of boxes) {
    const last = bands[bands.length - 1];
    if (last && b.r.top < last.bottom - 0.5) { if (b.r.bottom > last.bottom) { last.bottom = b.r.bottom; last.lastEl = b.el; } }
    else bands.push({ top: b.r.top, bottom: b.r.bottom, firstEl: b.el, lastEl: b.el });
  }
  const edge = (el, side) => {
    const cs = getComputedStyle(el); const S = side === 'end' ? 'Bottom' : 'Top';
    return { margin: px(cs[`margin${S}`]), border: px(cs[`border${S}Width`]) * (cs[`border${S}Style`] === 'none' ? 0 : 1), padding: px(cs[`padding${S}`]) };
  };
  // The ground an element sits on: the nearest ancestor that paints a background. A gap that crosses from one ground
  // to another is two bands' own room, not one gap, and is reported as such.
  const ground = (el) => { for (let e = el; e; e = e.parentElement) { const bg = getComputedStyle(e).backgroundColor; if (bg && bg !== 'transparent' && !/rgba\(.*,\s*0\)$/.test(bg)) return e; } return document.documentElement; };
  const gaps = [];
  for (let i = 1; i < bands.length; i++) {
    const a = bands[i - 1].lastEl, b = bands[i].firstEl;
    const gap = Math.round((bands[i].top - bands[i - 1].bottom) * 10) / 10;
    if (gap < 4) continue;
    const parts = [], made = [];
    const add = (text, v, isSpace = true) => { parts.push(text); made.push({ v, token: isSpace ? nameSpace(v) : 'border' }); };
    const common = (() => { const s = new Set(); for (let e = a; e; e = e.parentElement) s.add(e); for (let e = b; e; e = e.parentElement) if (s.has(e)) return e; return document.body; })();
    for (let e = a, first = true; e && e !== common; e = e.parentElement, first = false) {
      const x = edge(e, 'end');
      if (!first && x.padding) add(`${label(e)} padding-end ${x.padding} (${nameSpace(x.padding)})`, x.padding);
      if (!first && x.border) add(`${label(e)} border-end ${x.border}`, x.border, false);
      if (x.margin) add(`${label(e)} margin-end ${x.margin} (${nameSpace(x.margin)})`, x.margin);
    }
    const cg = getComputedStyle(common).rowGap;
    if (px(cg)) add(`${label(common)} row-gap ${px(cg)} (${nameSpace(px(cg))})`, px(cg));
    const down = []; for (let e = b; e && e !== common; e = e.parentElement) down.unshift(e);
    for (const e of down) {
      const x = edge(e, 'start');
      if (x.margin) add(`${label(e)} margin-start ${x.margin} (${nameSpace(x.margin)})`, x.margin);
      if (e !== b && x.border) add(`${label(e)} border-start ${x.border}`, x.border, false);
      if (e !== b && x.padding) add(`${label(e)} padding-start ${x.padding} (${nameSpace(x.padding)})`, x.padding);
    }
    // Name the gap by the tokens its parts actually use; fall back to the value only when the parts don't explain it.
    const sum = made.reduce((n, m) => n + m.v, 0);
    const spaced = made.filter((m) => m.token !== 'border');
    const named = spaced.length && Math.abs(sum - gap) <= 1.5 && spaced.every((m) => m.token && !m.token.includes('|') && m.token !== 'off-token' && !m.token.includes(' '))
      ? spaced.map((m) => m.token).join(' + ') + (made.length > spaced.length ? ' + border' : '')
      : `${nameSpace(gap)} (by value${made.length ? `; parts sum ${Math.round(sum * 10) / 10}` : ''})`;
    const crossing = ground(a) !== ground(b) && getComputedStyle(ground(a)).backgroundColor !== getComputedStyle(ground(b)).backgroundColor;
    gaps.push({ y: Math.round(bands[i - 1].bottom + scrollY), gap, from: label(a), to: label(b), token: crossing ? `${named}, across a ground change` : named, parts });
  }

  // Type: every font size shown, by the elements that show it.
  const sizes = new Map();
  for (const el of document.body.querySelectorAll('*')) {
    if (!visible(el) || fixed(el) || ![...el.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim())) continue;
    const cs = getComputedStyle(el); const s = px(cs.fontSize);
    const key = `${s}px ${cs.fontFamily.split(',')[0].replace(/["']/g, '')} ${cs.fontWeight}`;
    const entry = sizes.get(key) ?? { size: s, family: cs.fontFamily.split(',')[0].replace(/["']/g, ''), weight: cs.fontWeight, token: near(text, s, 0.5).join('|') || 'off-token', where: new Set(), chars: 0 };
    entry.where.add(label(el)); entry.chars += el.textContent.trim().length; sizes.set(key, entry);
  }

  // Widths: what holds each text block's width.
  const widths = new Map();
  for (const el of document.body.querySelectorAll('p, h1, h2, h3, h4, h5, h6, li, blockquote, dl, table, ul, ol, figcaption')) {
    if (!visible(el) || fixed(el)) continue;
    const r = el.getBoundingClientRect(); if (r.width < 40 || !el.textContent.trim()) continue;
    let holder = null;
    for (let e = el; e && e !== document.body; e = e.parentElement) { const mw = getComputedStyle(e).maxWidth; if (mw !== 'none') { holder = { el: e, max: mw }; break; } }
    const w = Math.round(r.width);
    const maxPx = holder ? Math.round(px(getComputedStyle(holder.el).maxWidth) || holder.el.getBoundingClientRect().width) : null;
    const key = holder ? `${maxPx}px max-width (${holder.max.includes('ch') || holder.max.includes('em') ? holder.max : near(containers, maxPx, 2).join('|') || holder.max})` : `${w}px, no max-width`;
    const entry = widths.get(key) ?? { width: holder ? maxPx : w, rendered: new Set(), where: new Set() };
    entry.rendered.add(w); entry.where.add(holder ? label(holder.el) : label(el)); widths.set(key, entry);
  }

  return {
    tokens: { space, containers, text },
    gaps,
    type: [...sizes.values()].sort((a, b) => b.size - a.size).map((e) => ({ ...e, where: [...e.where].slice(0, 6) })),
    widths: [...widths.entries()].map(([holder, e]) => ({ holder, width: e.width, rendered: [...e.rendered].sort((a, b) => b - a).slice(0, 4), where: [...e.where].slice(0, 6) })).sort((a, b) => b.width - a.width),
  };
});
await browser.close();

if (args.includes('--json')) {
  console.log(JSON.stringify({ url, width, ...result }, null, 2));
} else {
  const t = result.tokens;
  console.log(`# ${url} at ${width}px\n`);
  console.log(`tokens: ${t.space.map((s) => `${s.token} ${s.px}`).join(', ')}`);
  console.log(`        ${t.containers.map((s) => `${s.token} ${s.px}`).join(', ')}`);
  console.log(`        ${t.text.map((s) => `${s.token} ${s.px}`).join(', ')}\n`);
  if (only.has('gaps')) {
    console.log('## gaps (y, gap px, token, from → to; what makes it)');
    for (const g of result.gaps) console.log(`${String(g.y).padStart(5)} ${String(g.gap).padStart(6)}  ${g.token.padEnd(24)} ${g.from} → ${g.to}\n${g.parts.map((p) => `               ${p}`).join('\n')}`);
    console.log('');
  }
  if (only.has('type')) {
    console.log('## type (size, family, weight, token, characters, where)');
    for (const s of result.type) console.log(`${String(s.size).padStart(6)}px  ${s.family.padEnd(18)} ${String(s.weight).padEnd(4)} ${s.token.padEnd(14)} ${String(s.chars).padStart(5)}  ${s.where.join(', ')}`);
    console.log('');
  }
  if (only.has('widths')) {
    console.log('## widths (what holds the line, rendered widths, where)');
    for (const w of result.widths) console.log(`${w.holder.padEnd(44)} ${w.rendered.join('/').padEnd(18)} ${w.where.join(', ')}`);
  }
}
