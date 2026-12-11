/**
 * A list's own default items, read from one of Tenure's component manifests and changed where content needs them to
 * be: content gives a list whole, so a layout that only links the plans' buttons restates the plans this way rather
 * than copying their sample text. (Read from the manifest file, not the loaded components, which import the pack.)
 */
import { fileURLToPath } from 'node:url';
import { readJson } from '../../shared/components';

type Item = Record<string, unknown>;

export function defaultItems(componentId: string, prop: string, change: (item: Item, index: number) => Item): Item[] {
  const manifest = readJson(fileURLToPath(new URL(`./components/${componentId}/component.json`, import.meta.url))) as { properties?: Record<string, { default?: unknown }> } | null;
  const items = manifest?.properties?.[prop]?.default;
  if (!Array.isArray(items)) throw new Error(`${componentId} has no list "${prop}" with default items.`);
  // Placed lists get new item IDs.
  return (items as Item[]).map(({ id: _id, ...item }, i) => ({ ...item, ...change(item, i) }));
}

type Column = { label: string; align?: 'start' | 'end' };

/** A table value from columns and rows of plain text, in the shape data.table and block.table read. */
export function table(columns: Column[], rows: string[][]) {
  const ids = columns.map((_, i) => `col_${i + 1}`);
  return {
    columns: columns.map((c, i) => ({ id: ids[i], label: c.label, ...(c.align ? { align: c.align } : {}) })),
    rows: rows.map((cells, r) => ({ id: `row_${r + 1}`, cells: Object.fromEntries(cells.map((text, i) => [ids[i], [{ text }]])) }))
  };
}

/**
 * Worked examples of a fee, with the owner's own rates to replace: the figures show the arithmetic, never a promise,
 * and every amount is a bracketed placeholder until the firm writes its own.
 */
export const feeTable = () =>
  table(
    [{ label: 'What you ask us to do' }, { label: 'How it is charged' }, { label: 'Example', align: 'end' }],
    [
      ['A first conversation', 'No charge', '[amount]'],
      ['A written financial plan', 'A fixed fee, agreed before we start', '[amount]'],
      ['Putting the plan in place', 'A fixed fee for each recommendation you take up', '[amount]'],
      ['Ongoing advice and yearly review', 'A yearly fee, agreed in writing and shown in every review', '[amount] a year']
    ]
  );

/** Portfolios by level of risk, with no figures: what each is for, how it is built and how much it can move. */
export const investmentTable = () =>
  table(
    // The level of risk stands next to the name, so a phone shows it before the table scrolls.
    [{ label: 'Portfolio' }, { label: 'Level of risk' }, { label: 'Who it is for' }, { label: 'Mostly held in' }],
    [
      ['Preserve', 'Lower', 'Money needed within a few years', 'Cash and high-quality bonds'],
      ['Steady', 'Lower', 'Income in retirement, with some growth', 'Bonds, with a share of shares'],
      ['Balanced', 'Medium', 'Long-term saving with room for ups and downs', 'Shares and bonds in balance'],
      ['Growth', 'Higher', 'Ten years or more, and a steady head', 'Mostly shares, worldwide'],
      ['Long horizon', 'Higher', 'Money for the next generation', 'Shares, worldwide']
    ]
  );
