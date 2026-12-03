/**
 * Review fixtures: the cases a component is captured and reviewed in, kept beside it as
 * `themes/<theme>/components/<componentId>/fixtures.json` (`{ "<name>": { "props": {...}, "variants": {...} } }`;
 * scripts/capture.ts documents every field). Each theme owns its components' fixtures.
 */
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

/**
 * The folder a theme's component is authored in: the theme's own, or, for a component it adopted from another theme
 * (the development fixture adopts Foundation's), the folder whose Svelte source is the component's.
 */
export function componentFolder(root: string, themeId: string, def: { componentId?: string; source?: string }): string | undefined {
  const id = def.componentId ?? '';
  const themesDir = join(root, 'themes');
  const own = join(themesDir, themeId, 'components', id);
  if (existsSync(join(own, 'component.json'))) return own;
  for (const theme of readdirSync(themesDir, { withFileTypes: true }).filter((d) => d.isDirectory())) {
    const dir = join(themesDir, theme.name, 'components', id);
    if (!existsSync(join(dir, 'component.json'))) continue;
    const svelte = readdirSync(dir).find((f) => f.endsWith('.svelte'));
    if (svelte && def.source !== undefined && readFileSync(join(dir, svelte), 'utf8') === def.source) return dir;
  }
  return undefined;
}

/** A component's review fixtures by name, or none. */
export function loadFixtures<T = Record<string, unknown>>(root: string, themeId: string, def: { componentId?: string; source?: string }): Record<string, T> {
  const dir = componentFolder(root, themeId, def);
  const file = dir && join(dir, 'fixtures.json');
  return file && existsSync(file) ? (JSON.parse(readFileSync(file, 'utf8')) as Record<string, T>) : {};
}
