/**
 * A list's own default items, read from a Foundation component's manifest and changed where content needs them to
 * be: content gives a list whole, so a layout that only links the plans' buttons restates the plans this way rather
 * than copying their sample text. (Read from the manifest file, not the loaded components, which import the pack.)
 */
import { fileURLToPath } from 'node:url';
import { sampleImage } from '@catalogue/content-dsl';
import { readJson } from '../../shared/components';

type Item = Record<string, unknown>;

export function defaultItems(componentId: string, prop: string, change: (item: Item, index: number) => Item): Item[] {
  const manifest = readJson(fileURLToPath(new URL(`./components/${componentId}/component.json`, import.meta.url))) as { properties?: Record<string, { default?: unknown }> } | null;
  const items = manifest?.properties?.[prop]?.default;
  if (!Array.isArray(items)) throw new Error(`${componentId} has no list "${prop}" with default items.`);
  // Placed lists get new item IDs.
  return (items as Item[]).map(({ id: _id, ...item }, i) => ({ ...item, ...change(item, i) }));
}

/** The sample portraits there are (`person-1` …), given to the team's people in order: a fourth person has none. */
const PORTRAITS = 3;

/** The team's own people, each with a sample portrait named for them. */
export const teamWithPortraits = (): Item[] =>
  defaultItems('team.grid', 'people', (person, i) => (i < PORTRAITS ? { portrait: sampleImage(`person-${i + 1}`, `Portrait of ${String(person.name)}`) } : {}));
