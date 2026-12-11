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
/** A row of cells, or a group heading (`{ group }`) over the rows after it, such as "In all" over a bill's totals. */
type Row = string[] | { group: string };

/** A table value from columns and rows of plain text, in the shape data.table and block.table read. */
export function table(columns: Column[], rows: Row[]) {
  const ids = columns.map((_, i) => `col_${i + 1}`);
  return {
    columns: columns.map((c, i) => ({ id: ids[i], label: c.label, ...(c.align ? { align: c.align } : {}) })),
    rows: rows.map((cells, r) =>
      Array.isArray(cells)
        ? { id: `row_${r + 1}`, cells: Object.fromEntries(cells.map((text, i) => [ids[i], [{ text }]])) }
        : { id: `row_${r + 1}`, groupColumnId: ids[0], cells: { [ids[0]]: [{ text: cells.group }] } }
    )
  };
}

/**
 * A worked example of the fees in pricing.plans' own defaults, for one client from the first meeting to the second year:
 * each stage's fee, then what they pay in all, so the arithmetic can be followed. Every amount is a bracketed
 * placeholder until the firm writes its own; the example never contradicts the schedule (a free first conversation
 * stays free here).
 */
export const feeTable = () =>
  table(
    [{ label: 'Stage' }, { label: 'When it is paid' }, { label: 'Fee', align: 'end' }],
    [
      ['First conversation', 'Before anything is agreed', 'No charge'],
      ['Financial plan', 'Once, when the plan is delivered', '[amount]'],
      ['Ongoing advice', 'Each year: [percentage] of [amount] we look after, at least [amount]', '[amount]'],
      { group: 'In all' },
      ['The first year', 'The plan and a year of advice', '[amount]'],
      ['Each year after', 'Ongoing advice alone', '[amount]']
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
