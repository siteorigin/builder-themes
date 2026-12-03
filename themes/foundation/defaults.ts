/**
 * A list's own default items, read from a Foundation component's manifest and changed where content needs them to
 * be: content gives a list whole, so a layout that only links the plans' buttons restates the plans this way rather
 * than copying their sample text. (Read from the manifest file, not the loaded components, which import the pack.)
 */
import { readFileSync } from 'node:fs';

type Item = Record<string, unknown>;

export function defaultItems(componentId: string, prop: string, change: (item: Item, index: number) => Item): Item[] {
  const manifest = JSON.parse(readFileSync(new URL(`./components/${componentId}/component.json`, import.meta.url), 'utf8')) as { properties: Record<string, { default?: unknown }> };
  const items = manifest.properties[prop]?.default;
  if (!Array.isArray(items)) throw new Error(`${componentId} has no list "${prop}" with default items.`);
  // Placed lists get new item IDs.
  return (items as Item[]).map(({ id: _id, ...item }, i) => ({ ...item, ...change(item, i) }));
}
