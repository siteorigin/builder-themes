/** Kit pages that point to a particular service or person can link directly to that entry, even after a slug change. */
import type { KitCollection } from '@catalogue/content';
import type { ContentBuilder } from '@catalogue/content-dsl';
import { compareSameDayEntries } from '@shared/collections';
import type { LinkValue, ListConnection } from '@shared/types';

type KitEntry = KitCollection['entries'][number];

export const entry = (target: string): LinkValue => ({ type: 'entry', target });

/** The starter can assign IDs itself. Give only the entries named by the kit a stable ID. */
export const known = (entryId: string, fields: KitEntry): KitEntry & { entryId: string } => ({ ...fields, entryId });

/**
 * The rows a service list keeps for when an owner disconnects it from its collection, say to send one row somewhere
 * else: the same entries in the same order as the connection sorts them (by date in `direction`, an undated entry last,
 * entries of one date by title, then ID), each leading to its own page by its entry, so a later change of address
 * follows. Without them, a disconnected list shows the section's sample services. A row needs an icon of its own (none
 * is not one), which the grid layouts show once the rows are the section's own.
 */
export function keptRows(entries: ReadonlyArray<KitEntry & { entryId: string }>, direction: 'asc' | 'desc', icons: Record<string, string>) {
  const date = (e: KitEntry) => (typeof e.publishedAt === 'string' ? e.publishedAt : '');
  const title = (e: KitEntry) => (typeof e.title === 'string' && e.title.trim() ? e.title.slice(0, 240) : '');
  const sorted = [...entries].sort((a, b) => {
    const [x, y] = [date(a), date(b)];
    if (x !== y) return !x || !y ? (x ? -1 : 1) : (x < y ? -1 : 1) * (direction === 'asc' ? 1 : -1);
    return compareSameDayEntries(title(a), a.entryId, title(b), b.entryId);
  });
  return sorted.map((e) => {
    const icon = icons[e.entryId];
    if (!icon) throw new Error(`The kept row for ${e.entryId} needs an icon.`);
    return { icon, title: e.title, description: e.excerpt ?? '', linkLabel: '', link: entry(e.entryId) };
  });
}

/** Connect a list of items to the collection's published entries. The section keeps its manual rows for later edits. */
export function connect(b: ContentBuilder, id: string, query: ListConnection['query'], fields: ListConnection['fields']): string {
  const section = b.nodes[id];
  if (section.kind !== 'instance') throw new Error(`Expected a section for the list on ${id}`);
  section.listSources = { ...section.listSources, items: { query, fields } };
  return id;
}
