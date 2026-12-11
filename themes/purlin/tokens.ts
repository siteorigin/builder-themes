/* Purlin's tokens: a chalk canvas, evergreen brand, amber highlight, bold grotesque headings and squared geometry. */
import type { TokenDef } from '@shared/types';

const display = { token: 'font.display' };
const body = { token: 'font.body' };

export const PURLIN_TOKENS: TokenDef[] = [
  // Colors
  { id: 'color.background', label: 'Background', group: 'color', value: '#f4f5f2' },
  { id: 'color.surface', label: 'Cards and panels', group: 'color', value: '#ffffff' },
  { id: 'color.surface-alt', label: 'Alternate background', group: 'color', value: '#e8ebe6' },
  { id: 'color.text', label: 'Primary text', group: 'color', value: '#172326' },
  { id: 'color.muted', label: 'Muted text', group: 'color', value: '#4d5c61' },
  { id: 'color.brand', label: 'Brand', group: 'color', value: '#24554a' },
  { id: 'color.brand-strong', label: 'Brand (strong)', group: 'color', value: '#1a4037' },
  { id: 'color.on-brand', label: 'Text on brand color', group: 'color', value: '#ffffff' },
  { id: 'color.accent', label: 'Accent', group: 'color', value: '#f0b845' },
  { id: 'color.inverse', label: 'Dark sections', group: 'color', value: '#14201f' },
  { id: 'color.on-inverse', label: 'Text on dark sections', group: 'color', value: '#f4f5f2' },
  { id: 'color.border', label: 'Border', group: 'color', value: '#cdd4cf' },
  { id: 'color.focus', label: 'Keyboard focus outline', group: 'color', value: '#1d5fd0' },
  { id: 'color.error', label: 'Errors', group: 'color', value: '#b3261e' },
  { id: 'color.error-on-inverse', label: 'Errors on dark sections', group: 'color', value: '#ff9a90' },
  // The secondary (outlined) button: its text follows the text around it, and its edge is a softer shade of that text,
  // until a site gives them colours of their own. On dark and brand grounds it always follows the text there.
  {
    id: 'color.button-secondary',
    label: 'Secondary button',
    group: 'color',
    value: 'currentColor',
    description: 'The text of every secondary (outlined) button. Follows the text around it until it is given a color.'
  },
  {
    id: 'color.button-secondary-edge',
    label: 'Secondary button edge',
    group: 'color',
    value: 'color-mix(in srgb, currentColor 52%, transparent)',
    description: "The edge of every secondary button. A softer shade of the button's text until it is given a color."
  },

  // Font families
  { id: 'font.body', label: 'Body font', group: 'font', value: "'Inter Variable', 'Inter', system-ui, -apple-system, 'Segoe UI', sans-serif" },
  { id: 'font.display', label: 'Display font', group: 'font', value: "'Space Grotesk Variable', 'Space Grotesk', system-ui, -apple-system, 'Segoe UI', sans-serif" },

  // Text styles
  { id: 'text.display', label: 'Display', group: 'text', value: { family: display, size: 'clamp(2.4rem, 1.2rem + 4.8vw, 4.25rem)', lineHeight: '1.03', weight: 700, tracking: '-0.032em' } },
  { id: 'text.h1', label: 'Heading 1', group: 'text', value: { family: display, size: 'clamp(2.15rem, 1.45rem + 2.7vw, 3.4rem)', lineHeight: '1.06', weight: 700, tracking: '-0.028em' } },
  { id: 'text.h2', label: 'Heading 2', group: 'text', value: { family: display, size: 'clamp(1.75rem, 1.3rem + 1.7vw, 2.5rem)', lineHeight: '1.1', weight: 700, tracking: '-0.024em' } },
  { id: 'text.h3', label: 'Heading 3', group: 'text', value: { family: display, size: 'clamp(1.22rem, 1.1rem + 0.5vw, 1.5rem)', lineHeight: '1.2', weight: 600, tracking: '-0.015em' } },
  // A subheading inside text (posts, text blocks): a step above the text around it, so its size is in em, and its
  // font, leading, spacing and case are the surrounding text's until a site sets its own.
  {
    id: 'text.h4',
    label: 'Heading 4',
    group: 'text',
    value: { family: 'inherit', size: '1.05em', lineHeight: 'inherit', weight: 600, tracking: 'inherit', transform: 'inherit' }
  },
  { id: 'text.lead', label: 'Lead', group: 'text', value: { family: body, size: 'clamp(1.1rem, 1.04rem + 0.3vw, 1.25rem)', lineHeight: '1.5', weight: 400, tracking: '-0.008em' } },
  { id: 'text.body', label: 'Body', group: 'text', value: { family: body, size: 'clamp(1rem, 0.97rem + 0.15vw, 1.0625rem)', lineHeight: '1.55', weight: 400, tracking: '-0.006em' } },
  { id: 'text.small', label: 'Small', group: 'text', value: { family: body, size: '0.9rem', lineHeight: '1.45', weight: 400, tracking: '0em' } },
  { id: 'text.eyebrow', label: 'Eyebrow', group: 'text', value: { family: display, size: '0.78rem', lineHeight: '1.3', weight: 600, tracking: '0.09em', transform: 'uppercase' } },
  { id: 'text.stat', label: 'Statistic', group: 'text', value: { family: display, size: 'clamp(2.4rem, 1.8rem + 2.2vw, 3.5rem)', lineHeight: '1', weight: 700, tracking: '-0.035em' } },
  {
    id: 'text.button',
    label: 'Button label',
    group: 'text',
    value: { family: display, size: '0.98rem', lineHeight: '1.2', weight: 600, tracking: '-0.005em', transform: 'none' },
    description: "The label of every button the theme draws. Its size sets the button's size too: the padding is in em."
  },

  // Spacing
  { id: 'space.2xs', label: '2XS', group: 'space', value: '4px' },
  { id: 'space.xs', label: 'XS', group: 'space', value: '8px' },
  { id: 'space.sm', label: 'Small', group: 'space', value: '12px' },
  { id: 'space.md', label: 'Medium', group: 'space', value: '16px' },
  { id: 'space.lg', label: 'Large', group: 'space', value: '24px' },
  { id: 'space.xl', label: 'XL', group: 'space', value: '32px' },
  { id: 'space.2xl', label: '2XL', group: 'space', value: '48px' },
  { id: 'space.3xl', label: '3XL', group: 'space', value: '72px' },
  { id: 'space.section', label: 'Section', group: 'space', value: 'clamp(2.75rem, 1.7rem + 3.6vw, 5rem)' },

  // Containers
  { id: 'container.reading', label: 'Reading width', group: 'container', value: '720px' },
  { id: 'container.content', label: 'Content width', group: 'container', value: '1200px' },
  { id: 'container.gutter', label: 'Page gutter', group: 'container', value: 'clamp(1rem, 0.55rem + 2vw, 2.5rem)' },

  // The site grid: the columns and the space between them that sections lay out on and the Builder's column grid
  // shows. The Builder has no group of its own for them yet, so the count sits with the page widths and the gutter
  // with the spacing sizes (docs/builder-gaps.md). The count is the desktop one: a section that lays out on it narrows
  // it on tablet and phone itself, so no breakpoint rule ever overrides a site's own count.
  {
    id: 'grid.columns',
    label: 'Grid columns',
    group: 'container',
    value: '12',
    description: 'How many columns sections lay out on at desktop width. Sections use fewer on tablets and phones.'
  },
  {
    id: 'grid.gutter',
    label: 'Grid gutter',
    group: 'space',
    value: { token: 'space.lg' },
    description: 'The space between grid columns. Follows Large spacing until it is given a value of its own.'
  },

  // Radii
  { id: 'radius.sm', label: 'Small', group: 'radius', value: '2px' },
  { id: 'radius.md', label: 'Medium', group: 'radius', value: '3px' },
  { id: 'radius.lg', label: 'Large', group: 'radius', value: '4px' },
  { id: 'radius.pill', label: 'Pill', group: 'radius', value: '999px' },
  {
    id: 'radius.button',
    label: 'Button corners',
    group: 'radius',
    value: { token: 'radius.md' },
    description: 'The corners of every button the theme draws. Follows Medium until it is given a value of its own.'
  },
  {
    id: 'space.button-secondary-edge',
    label: 'Secondary button edge width',
    group: 'space',
    value: '1.5px',
    description: 'How thick the edge of every secondary button is. The button keeps its size: its padding gives way.'
  },

  // Borders and shadows
  { id: 'border.default', label: 'Standard border', group: 'border', value: '1px solid var(--so-color-border)' },
  { id: 'border.strong', label: 'Strong border', group: 'border', value: '1px solid var(--so-color-text)' },
  { id: 'shadow.sm', label: 'Small', group: 'shadow', value: '0 1px 2px rgb(23 35 38 / 0.08), 0 1px 1px rgb(23 35 38 / 0.05)' },
  { id: 'shadow.md', label: 'Medium', group: 'shadow', value: '0 12px 28px -14px rgb(23 35 38 / 0.28), 0 2px 5px rgb(23 35 38 / 0.07)' },
  { id: 'shadow.lg', label: 'Large', group: 'shadow', value: '0 28px 56px -22px rgb(23 35 38 / 0.36), 0 8px 18px -8px rgb(23 35 38 / 0.14)' }
];
