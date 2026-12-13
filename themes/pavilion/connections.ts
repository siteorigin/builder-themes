import type { PackNode } from '@catalogue/content';
import type { ContentBuilder } from '@catalogue/content-dsl';
import type { ListConnection } from '@shared/types';

/** Keep the example rows for previews. On a site, the entries supply the rows of each connected list. */
export function connectLists(b: ContentBuilder, id: string, sources: Record<string, ListConnection>): string {
  const node = b.nodes[id] as PackNode;
  if (node?.kind !== 'instance') throw new Error(`Expected a component at ${id}`);
  node.listSources = { ...node.listSources, ...sources };
  return id;
}

/** A question is an entry title and its answer is the full, formatted body. */
export function connectQuestions(b: ContentBuilder, id: string, empty: string): string {
  return connectLists(b, id, {
    items: {
      query: { collectionId: 'faqs', sort: [{ field: 'publishedAt', direction: 'asc' }] },
      fields: { question: 'title', answer: 'body' },
      empty
    }
  });
}
