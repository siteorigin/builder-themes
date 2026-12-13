import { tok } from '@catalogue/dsl';
import type { StyleProps } from '@shared/types';

/** The same measure as a component's container, for the elements a kit, pattern or page draws itself. */
export const ACROSS = {
  width: 'fill',
  maxWidth: 'calc(var(--so-container-content) + 2 * var(--so-container-gutter))',
  marginInline: 'auto',
  paddingInline: tok('container.gutter')
} as const satisfies StyleProps;

/** Keep each colour together with the ink the theme tests against it. */
export const ground = (background: string, color: string): StyleProps => ({ background: tok(background), color: tok(color) });

/** A link set as a line of the text's own colour, tall enough to touch. */
export const inlineLink = (color: string): { base: StyleProps } => ({
  base: {
    textStyle: tok('text.h3'), color: tok(color), textDecorationLine: 'underline', align: 'center',
    minHeight: '44px', alignSelf: 'start', customCss: 'display: inline-flex; text-underline-offset: 0.2em'
  }
});

/** Positioned gradients go over the editable background. Keep the drawing instructions out of the colour field. */
export function layers(...items: { image: string; position: string; size: string; repeat?: 'repeat-x' | 'repeat-y' }[]): string {
  return [
    `background-image: ${items.map((layer) => layer.image).join(', ')}`,
    `background-position: ${items.map((layer) => layer.position).join(', ')}`,
    `background-size: ${items.map((layer) => layer.size).join(', ')}`,
    `background-repeat: ${items.map((layer) => layer.repeat ?? 'no-repeat').join(', ')}`
  ].join('; ');
}
