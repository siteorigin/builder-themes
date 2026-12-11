/**
 * A signup is a block meant to sit inside a section: placed alone at the top of a page it would have no gutter. This
 * puts it in a section whose width, gutters and rhythm are the page's, paints the tone across that section, and sets the
 * signup on the section's ground, so it sits on the same grid as every other band instead of in an inset panel.
 */
import type { ContentBuilder } from '@catalogue/content-dsl';

export const signupSection = (b: ContentBuilder, props: Record<string, unknown> = {}, tone: 'default' | 'muted' | 'inverse' = 'default', anchor?: string): string => {
  const signup = b.place('block.signup', { headingLevel: 'h2', ...props }, { variant: { tone, frame: 'band' } });
  return b.place('layout.section', {}, { slots: { content: [signup] }, variant: { tone }, ...(anchor ? { anchor } : {}) });
};
