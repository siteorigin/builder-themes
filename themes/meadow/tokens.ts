/**
 * Meadow's site styles. The IDs are Foundation's, one for one, so a site's own choices (an element's colour, a text
 * style it picked) keep meaning the same thing whichever theme it switches to; only the values differ.
 * A warm linen page with oat-coloured soft sections, espresso text, a terracotta brand, a deep moss for dark bands with
 * a honey accent on them, Lora for headings and section labels, Plus Jakarta Sans for reading, and soft corners.
 */
import type { TokenDef } from '@shared/types';
import { builtinFontStack } from '@catalogue/builtin-fonts';

const display = { token: 'font.display' };
const body = { token: 'font.body' };

/** Warm brown, the colour of the shadows' light: a shadow on linen is never grey. */
const shade = (alpha: number) => `rgb(66 44 26 / ${alpha})`;

export const MEADOW_TOKENS: TokenDef[] = [
  // Colors: one warm neutral family (linen, oat, espresso), terracotta for actions, moss for dark bands.
  { id: 'color.background', label: 'Background', group: 'color', value: '#fbf6ee' },
  { id: 'color.surface', label: 'Cards and panels', group: 'color', value: '#fffdf9' },
  { id: 'color.surface-alt', label: 'Alternate background', group: 'color', value: '#f3eadc' },
  { id: 'color.text', label: 'Primary text', group: 'color', value: '#2b231d' },
  { id: 'color.muted', label: 'Muted text', group: 'color', value: '#665a4f' },
  { id: 'color.brand', label: 'Brand', group: 'color', value: '#a8452a' },
  { id: 'color.brand-strong', label: 'Brand (strong)', group: 'color', value: '#86351f' },
  { id: 'color.on-brand', label: 'Text on brand color', group: 'color', value: '#fffaf3' },
  { id: 'color.accent', label: 'Accent', group: 'color', value: '#e2a84c' },
  { id: 'color.inverse', label: 'Dark sections', group: 'color', value: '#2a3526' },
  { id: 'color.on-inverse', label: 'Text on dark sections', group: 'color', value: '#f6efe3' },
  { id: 'color.border', label: 'Border', group: 'color', value: '#e7dccb' },
  { id: 'color.focus', label: 'Keyboard focus outline', group: 'color', value: '#2b63d9' },

  // Font families
  { id: 'font.body', label: 'Body font', group: 'font', value: builtinFontStack('Plus Jakarta Sans') },
  { id: 'font.display', label: 'Display font', group: 'font', value: builtinFontStack('Lora') },

  // Text styles: Lora at a medium weight for headings, tracking that tightens as they grow, and the section label in
  // Lora too, in sentence case and untracked, so it reads as a written label rather than a stamped one.
  { id: 'text.display', label: 'Display', group: 'text', value: { family: display, size: 'clamp(2.5rem, 1.45rem + 4.1vw, 4.375rem)', lineHeight: '1.06', weight: 500, tracking: '-0.025em' } },
  { id: 'text.h1', label: 'Heading 1', group: 'text', value: { family: display, size: 'clamp(2.2rem, 1.5rem + 2.6vw, 3.5rem)', lineHeight: '1.1', weight: 500, tracking: '-0.02em' } },
  { id: 'text.h2', label: 'Heading 2', group: 'text', value: { family: display, size: 'clamp(1.85rem, 1.4rem + 1.6vw, 2.625rem)', lineHeight: '1.15', weight: 500, tracking: '-0.015em' } },
  { id: 'text.h3', label: 'Heading 3', group: 'text', value: { family: display, size: '1.25rem', lineHeight: '1.3', weight: 600, tracking: '-0.01em' } },
  { id: 'text.lead', label: 'Lead', group: 'text', value: { family: body, size: 'clamp(1.06rem, 1rem + 0.3vw, 1.2rem)', lineHeight: '1.6', weight: 400, tracking: '-0.005em' } },
  { id: 'text.body', label: 'Body', group: 'text', value: { family: body, size: '1rem', lineHeight: '1.65', weight: 400, tracking: '0em' } },
  { id: 'text.small', label: 'Small', group: 'text', value: { family: body, size: '0.875rem', lineHeight: '1.5', weight: 400, tracking: '0em' } },
  { id: 'text.eyebrow', label: 'Eyebrow', group: 'text', value: { family: display, size: '1.0625rem', lineHeight: '1.35', weight: 600, tracking: '0em', transform: 'none' } },
  { id: 'text.stat', label: 'Statistic', group: 'text', value: { family: display, size: 'clamp(2.4rem, 1.8rem + 2vw, 3.4rem)', lineHeight: '1', weight: 500, tracking: '-0.03em' } },

  // Spacing
  { id: 'space.2xs', label: '2XS', group: 'space', value: '4px' },
  { id: 'space.xs', label: 'XS', group: 'space', value: '8px' },
  { id: 'space.sm', label: 'Small', group: 'space', value: '12px' },
  { id: 'space.md', label: 'Medium', group: 'space', value: '16px' },
  { id: 'space.lg', label: 'Large', group: 'space', value: '24px' },
  { id: 'space.xl', label: 'XL', group: 'space', value: '32px' },
  { id: 'space.2xl', label: '2XL', group: 'space', value: '48px' },
  { id: 'space.3xl', label: '3XL', group: 'space', value: '72px' },
  { id: 'space.section', label: 'Section', group: 'space', value: 'clamp(4rem, 2.8rem + 5vw, 7.5rem)' },

  // Containers
  { id: 'container.reading', label: 'Reading width', group: 'container', value: '720px' },
  { id: 'container.content', label: 'Content width', group: 'container', value: '1200px' },
  { id: 'container.gutter', label: 'Page gutter', group: 'container', value: 'clamp(1.25rem, 0.8rem + 2.4vw, 2.5rem)' },

  // Radii: soft, as a set. Pictures and featured panels take the large one.
  { id: 'radius.sm', label: 'Small', group: 'radius', value: '8px' },
  { id: 'radius.md', label: 'Medium', group: 'radius', value: '16px' },
  { id: 'radius.lg', label: 'Large', group: 'radius', value: '24px' },
  { id: 'radius.pill', label: 'Pill', group: 'radius', value: '999px' },

  // Borders and shadows: warm hairlines, and elevation in two layers lit from above, tinted brown rather than grey.
  { id: 'border.default', label: 'Standard border', group: 'border', value: '1px solid var(--so-color-border)' },
  { id: 'border.strong', label: 'Strong border', group: 'border', value: '1px solid var(--so-color-text)' },
  { id: 'shadow.sm', label: 'Small', group: 'shadow', value: `0 1px 2px ${shade(0.06)}, 0 2px 6px -2px ${shade(0.05)}` },
  { id: 'shadow.md', label: 'Medium', group: 'shadow', value: `0 14px 32px -14px ${shade(0.22)}, 0 3px 8px -3px ${shade(0.07)}` },
  { id: 'shadow.lg', label: 'Large', group: 'shadow', value: `0 32px 64px -24px ${shade(0.3)}, 0 10px 24px -10px ${shade(0.12)}` }
];
