import type { ContentBuilder } from '@catalogue/content-dsl';

/**
 * Elements (a callout, a facts sheet, a code block, store buttons) are not sections: they take no page gutter of their
 * own. A page places them inside a Section, which supplies the gutter, the width and the rhythm, and this places the
 * Section around the ids of the elements given.
 */
export function inSection(b: ContentBuilder, children: string[], tone: 'default' | 'muted' | 'inverse' = 'default', width: 'default' | 'reading' = 'default'): string {
  return b.place('layout.section', {}, { variant: { tone, width, spacing: 'compact' }, slots: { content: children } });
}
