/**
 * A signup is a block, a ruled panel meant to sit inside a section: placed alone at the top of a page it would have no
 * gutter. This puts it in a plain section, whose width and gutters are the page's, and gives the panel the tone.
 */
import type { ContentBuilder } from '@catalogue/content-dsl';

export const signupSection = (b: ContentBuilder, props: Record<string, unknown> = {}, tone: 'default' | 'muted' | 'inverse' = 'default'): string => {
  const signup = b.place('block.signup', props, tone === 'default' ? {} : { variant: { tone } });
  return b.place('layout.section', {}, { slots: { content: [signup] }, variant: { spacing: 'compact' } });
};
