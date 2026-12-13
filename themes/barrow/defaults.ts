/**
 * A list's own default items, read from one of Barrow's component manifests and changed where content needs them to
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

/** The size page and the shorter guide in Insert share the same three care notes. */
export const careNotes = () => ({
  eyebrow: 'Care',
  heading: 'Looking after it',
  lead: 'Check the label first. Keep the fabric and its finish in mind when you wash or dry it.',
  items: [
    { image: sampleImage('alder-twill'), icon: 'shirt', title: 'Cotton twill', description: 'Turn the shirt inside out and wash with similar colours. Smooth the seams before hanging it up.' },
    { image: sampleImage('alder-knit'), icon: 'layers', title: 'Merino', description: 'Air between wears. After washing, reshape the knit and dry it flat.' },
    { image: sampleImage('alder-leather'), icon: 'sun', title: 'Leather', description: 'Wipe the belt with a soft cloth. If it gets wet, leave it to dry away from direct heat.' }
  ]
});
