/**
 * Review fixtures: the cases a component is captured and reviewed in, kept beside it as
 * `themes/<theme>/components/<componentId>/fixtures.json` (`{ "<name>": { "props": {...}, "variants": {...} } }`;
 * scripts/capture.ts documents every field). Each theme owns its components' fixtures.
 */
import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { readJson } from './components';

/**
 * The folder a theme's component is authored in: the theme's own, or, for a theme that adopts another's components
 * (the development fixture adopts Foundation's: `ADOPTED_COMPONENTS` in themes/index.ts), that theme's.
 */
export function componentFolder(root: string, themeId: string, componentId: string, adoptsFrom?: string): string | undefined {
  for (const theme of [themeId, adoptsFrom]) {
    const dir = theme && join(root, 'themes', theme, 'components', componentId);
    if (dir && existsSync(join(dir, 'component.json'))) return dir;
  }
  return undefined;
}

/** A component's review fixtures by name, or none. */
export function loadFixtures<T = Record<string, unknown>>(root: string, themeId: string, componentId: string, adoptsFrom?: string): Record<string, T> {
  const dir = componentFolder(root, themeId, componentId, adoptsFrom);
  const file = dir && join(dir, 'fixtures.json');
  return file && existsSync(file) ? (readJson(file) as Record<string, T>) : {};
}
