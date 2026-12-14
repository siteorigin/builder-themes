/** Small parts Vantage's collection layouts share. */
import type { ContentBuilder } from '@catalogue/content-dsl';
import { tok } from '@catalogue/dsl';

/** A link that fills a 44px tap target (WCAG 2.5.5), its words centred in it, however short its text. */
export const TAP_TARGET = 'display: inline-flex; align-items: center; min-height: 44px; min-width: 44px; max-width: 100%; overflow-wrap: anywhere';

/** Match the reading column. A single link keeps its side, even at the end of the collection. */
export function neighbours(b: ContentBuilder): string {
  const link = (id: string, field: 'prevEntry' | 'nextEntry', name: string) =>
    b.link(id, { $entry: field }, { $entry: `${field}.label` }, 'link', {
      name,
      when: { $entry: field },
      styles: { customCss: field === 'nextEntry' ? `${TAP_TARGET}; margin-inline-start: auto; text-align: end` : TAP_TARGET }
    });
  return b.el('more', 'nav', {
    name: 'Previous and next',
    ariaLabel: { $entry: 'entryNavLabel' },
    collapseEmpty: true,
    styles: { base: { paddingBlockEnd: tok('space.xl'), paddingInline: tok('container.gutter') } }
  }, [
    // At the start of the content width, as the reading column above is, so a lone Previous stands under the text.
    b.el('more-measure', 'div', { name: 'Content width', collapseEmpty: true, styles: { base: { width: 'fill', maxWidth: tok('container.content'), marginInline: 'auto' } } }, [
      b.el('more-row', 'div', {
        name: 'Links',
        collapseEmpty: true,
        styles: { base: {
          layout: 'row', wrap: true, width: 'fill', maxWidth: tok('container.reading'),
          columnGap: tok('space.lg'), rowGap: tok('space.xs'), paddingBlockStart: tok('space.sm'), borderBlockStart: tok('border.default')
        } }
      }, [link('prev', 'prevEntry', 'Previous entry'), link('next', 'nextEntry', 'Next entry')])
    ])
  ]);
}

/** The entries the index page lists, one after another: `children` draws each through `{ $item: field }`. */
export function archiveLoop(b: ContentBuilder, id: string, name: string, children: string[]): string {
  (b.nodes as Record<string, unknown>)[id] = { id, kind: 'repeat', name, list: { $archive: true }, children };
  return id;
}
