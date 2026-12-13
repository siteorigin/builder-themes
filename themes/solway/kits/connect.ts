import type { ContentBuilder } from '@catalogue/content-dsl';
import type { ListConnection } from '@shared/types';

/** Read a list from a kit collection. Keep the placement’s own rows for someone disconnecting it later. */
export function connect(b: ContentBuilder, id: string, prop: string, connection: ListConnection): string {
  const placement = b.nodes[id];
  if (placement?.kind !== 'instance') throw new Error(`Expected a placed component for ${id}.${prop}`);
  placement.listSources = { ...placement.listSources, [prop]: connection };
  return id;
}

/** Share the profile with its Home card, including the days and qualifications the owner fills in later. */
export function teamSource(collectionId: string, order = 'entryOrder'): ListConnection {
  return {
    query: { collectionId, sort: [{ field: order }] },
    fields: {
      name: 'title',
      role: 'field.role',
      bio: 'excerpt',
      focus: 'field.specialisms',
      days: 'field.days',
      credentials: 'field.credentials',
      linkLabel: 'field.linkText',
      portrait: 'featuredImage',
      link: 'entryLink'
    }
  };
}
