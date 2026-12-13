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

/** A table prop from plain rows: the first column heads each row. */
export function table(columns: string[], rows: string[][], alignEnd: number[] = []) {
  const ids = columns.map((_, i) => `col_${i + 1}`);
  return {
    columns: columns.map((label, i) => ({ id: ids[i], label, ...(alignEnd.includes(i) ? { align: 'end' } : {}) })),
    rows: rows.map((cells, r) => ({ id: `row_${r + 1}`, cells: Object.fromEntries(cells.map((c, i) => [ids[i], [{ text: c }]])) }))
  };
}

/** The size chart in Insert, the size page and Alder Thread all measure the garment laid flat. */
export const sizeChart = () => ({
  eyebrow: '',
  heading: 'Find your size',
  lead: 'Overshirts and shirts, measured flat across the garment.',
  caption: 'Chest, length and sleeve by size',
  units: 'cm',
  rowHeaders: true,
  table: table(['Size', 'XS', 'S', 'M', 'L', 'XL'], [
    ['Chest', '56', '58', '61', '64', '67'],
    ['Length', '70', '71', '73', '75', '77'],
    ['Sleeve', '60', '61', '62', '63', '64']
  ])
});

/** Give the recipe guide a scale to read beside the steps. */
export const brewSheet = () => ({
  eyebrow: 'Filter coffee',
  heading: 'One part coffee to sixteen parts water',
  lead: 'Weigh the water before brewing. Some stays in the grounds.',
  caption: 'Coffee and water by weight',
  rowHeaders: true,
  table: table(['Servings', 'Ground coffee', 'Water'], [
    ['One', '15 g', '240 g'],
    ['Two', '30 g', '480 g'],
    ['Four', '60 g', '960 g']
  ], [1, 2])
});
