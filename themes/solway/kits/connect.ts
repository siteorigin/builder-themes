import type { ContentBuilder } from '@catalogue/content-dsl';
import type { ListConnection } from '@shared/types';

/** Read a list from a kit collection. Keep the placement’s own rows for someone disconnecting it later. */
export function connect(b: ContentBuilder, id: string, prop: string, connection: ListConnection): string {
  const placement = b.nodes[id];
  if (placement?.kind !== 'instance') throw new Error(`Expected a placed component for ${id}.${prop}`);
  placement.listSources = { ...placement.listSources, [prop]: connection };
  return id;
}
