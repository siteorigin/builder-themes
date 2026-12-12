/** Small parts Cruet's collection layouts share. */
import type { ContentBuilder } from '@catalogue/content-dsl';

/** A link that fills a 44px tap target (WCAG 2.5.5), its words centred in it, however short its text. */
export const TAP_TARGET = 'display: inline-flex; align-items: center; min-height: 44px; min-width: 44px';

/** The entries the index page lists, one after another: `children` draws each through `{ $item: field }`. */
export function archiveLoop(b: ContentBuilder, id: string, name: string, children: string[]): string {
  (b.nodes as Record<string, unknown>)[id] = { id, kind: 'repeat', name, list: { $archive: true }, children };
  return id;
}
