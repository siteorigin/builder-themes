/** Kit pages that point to a particular service or person can link directly to that entry, even after a slug change. */
import type { KitCollection } from '@catalogue/content';
import type { ContentBuilder } from '@catalogue/content-dsl';
import type { LinkValue, ListConnection } from '@shared/types';

type KitEntry = KitCollection['entries'][number];

export const entry = (target: string): LinkValue => ({ type: 'entry', target });

/** The starter can assign IDs itself. Give only the entries named by the kit a stable ID. */
export const known = (entryId: string, fields: KitEntry): KitEntry & { entryId: string } => ({ ...fields, entryId });

/** Connect a list of items to the collection's published entries. The section keeps its manual rows for later edits. */
export function connect(b: ContentBuilder, id: string, query: ListConnection['query'], fields: ListConnection['fields']): string {
  const section = b.nodes[id];
  if (section.kind !== 'instance') throw new Error(`Expected a section for the list on ${id}`);
  section.listSources = { ...section.listSources, items: { query, fields } };
  return id;
}
