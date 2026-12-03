/**
 * Checks of the theme contract (core-contract.ts) against a theme and a component's source. Build-time only: the
 * tests and the scaffolding scripts read them; nothing here reaches a release.
 */
import { CORE_CLASSES, CORE_TOKEN_IDS, CORE_TOKEN_VARS } from './core-contract';

const CLASS_SELECTOR = /\.(so-[a-z][a-z0-9_-]*)/g;

/** The `so-*` classes a stylesheet's selectors name. */
export function classesIn(css: string): Set<string> {
  // Only selectors, not the `--so-*` custom properties or the comments around them.
  const stripped = css.replace(/\/\*[\s\S]*?\*\//g, '');
  return new Set([...stripped.matchAll(CLASS_SELECTOR)].map((m) => m[1]));
}

/** What a theme is missing of the contract: core tokens it does not define, core classes its base stylesheet does not style. */
export function themeContractProblems(theme: { tokens: Array<{ id: string }>; baseCss: string }): string[] {
  const tokens = new Set(theme.tokens.map((t) => t.id));
  const styled = classesIn(theme.baseCss);
  return [
    ...CORE_TOKEN_IDS.filter((id) => !tokens.has(id)).map((id) => `defines no ${id} token`),
    ...CORE_CLASSES.filter((c) => !styled.has(c)).map((c) => `its base stylesheet does not style .${c}`)
  ];
}

/** A Svelte component's `<style>` block and the rest of it. */
function split(source: string): { style: string; markup: string } {
  const style = [...source.matchAll(/<style[^>]*>([\s\S]*?)<\/style>/g)].map((m) => m[1]).join('\n');
  return { style, markup: source.replace(/<style[^>]*>[\s\S]*?<\/style>/g, '') };
}

/**
 * Where a component relies on its site's theme beyond the contract, so it would not render on another theme's site:
 *
 * - a `var(--so-…)` without a fallback that is neither a core token nor a custom property the component sets itself;
 * - a class the component uses without styling it, which some theme's base stylesheet styles but the contract does
 *   not include (`themeClasses`: every class any theme's base stylesheet names);
 * - a token reference in its manifest (`{ "token": … }`) to a token outside the core.
 */
export function componentPortabilityProblems(def: { componentId?: string; source?: string; properties?: unknown }, themeClasses: ReadonlySet<string>): string[] {
  const problems: string[] = [];
  const source = def.source ?? '';
  const { style, markup } = split(source);
  const declared = new Set([...source.matchAll(/(--so-[a-z0-9-]+)\s*:/g)].map((m) => m[1]));
  for (const m of source.matchAll(/var\(\s*(--so-[a-z0-9-]+)\s*([,)])/g)) {
    const [, name, next] = m;
    if (next === ',' || CORE_TOKEN_VARS.has(name) || declared.has(name)) continue;
    problems.push(`reads ${name} without a fallback, and it is neither a core token nor set by the component`);
  }
  // The component's own classes are the ones its scoped styles target; the ones it only names in :global() are another's.
  const ownStyle = style.replace(/:global\(([^()]*(?:\([^()]*\))*[^()]*)\)/g, '');
  const own = classesIn(ownStyle);
  const used = new Set<string>();
  for (const m of markup.matchAll(/(?<![-\w#.$])(so-[a-z][a-z0-9_-]*)/g)) used.add(m[1]);
  for (const m of style.matchAll(/:global\(([^()]*(?:\([^()]*\))*[^()]*)\)/g)) for (const c of classesIn(m[1])) used.add(c);
  for (const c of used) {
    if (own.has(c) || CORE_CLASSES.includes(c) || !themeClasses.has(c)) continue;
    problems.push(`relies on .${c}, which a theme's base stylesheet styles but the core contract does not include`);
  }
  for (const m of JSON.stringify(def.properties ?? {}).matchAll(/"token":"([^"]+)"/g))
    if (!(CORE_TOKEN_IDS as readonly string[]).includes(m[1])) problems.push(`its manifest refers to the ${m[1]} token, which is not a core token`);
  return [...new Set(problems)];
}
