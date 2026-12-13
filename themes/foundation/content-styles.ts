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
