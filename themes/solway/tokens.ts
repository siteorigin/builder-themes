/** Solway's tokens: Sage Practice, its default look. Clear Clinic and Warm Studio are variations (variations/). */
import type { TokenDef } from '@shared/types';

const display = { token: 'font.display' };
const body = { token: 'font.body' };

export const SOLWAY_TOKENS: TokenDef[] = [
  // Colors
  { id: 'color.background', label: 'Background', group: 'color', value: '#f5f7f1' },
  { id: 'color.surface', label: 'Cards and panels', group: 'color', value: '#ffffff' },
  { id: 'color.surface-alt', label: 'Alternate background', group: 'color', value: '#e8eee4' },
  { id: 'color.text', label: 'Primary text', group: 'color', value: '#233c36' },
  { id: 'color.muted', label: 'Muted text', group: 'color', value: '#4f6159' },
  { id: 'color.brand', label: 'Brand', group: 'color', value: '#286354' },
  { id: 'color.brand-strong', label: 'Brand (strong)', group: 'color', value: '#1d4a3e' },
  { id: 'color.on-brand', label: 'Text on brand color', group: 'color', value: '#ffffff' },
  { id: 'color.accent', label: 'Accent', group: 'color', value: '#e2b7a8' },
  { id: 'color.inverse', label: 'Dark sections', group: 'color', value: '#1b3a32' },
  { id: 'color.on-inverse', label: 'Text on dark sections', group: 'color', value: '#f1f4ec' },
  { id: 'color.border', label: 'Border', group: 'color', value: '#ccd8cf' },
  { id: 'color.focus', label: 'Keyboard focus outline', group: 'color', value: '#2b55c9' },
  { id: 'color.error', label: 'Errors', group: 'color', value: '#a8231b' },
  { id: 'color.error-on-inverse', label: 'Errors on dark sections', group: 'color', value: '#ff8a80' },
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
    value: 'color-mix(in srgb, currentColor 66%, transparent)',
    description: "The edge of every secondary button. A softer shade of the button's text until it is given a color."
  },

  // Font families
  { id: 'font.body', label: 'Body font', group: 'font', value: "'Inter Variable', 'Inter', system-ui, -apple-system, 'Segoe UI', sans-serif" },
  { id: 'font.display', label: 'Display font', group: 'font', value: "'Lora Variable', 'Lora', Georgia, 'Times New Roman', serif" },

  // Text styles. Lora carries the headings at a modest size and a medium weight; Inter carries everything a visitor
  // acts on or reads closely. Body is 18px, a step above most sites, because the readers are often unwell, anxious or
  // older. The eyebrow is sentence case in the brand colour: a quiet label, never a shout.
  { id: 'text.display', label: 'Display', group: 'text', value: { family: display, size: 'clamp(2.25rem, 1.65rem + 2.4vw, 3.6rem)', lineHeight: '1.12', weight: 500, tracking: '-0.015em' } },
  { id: 'text.h1', label: 'Heading 1', group: 'text', value: { family: display, size: 'clamp(2.1rem, 1.6rem + 1.9vw, 3rem)', lineHeight: '1.15', weight: 500, tracking: '-0.012em' } },
  { id: 'text.h2', label: 'Heading 2', group: 'text', value: { family: display, size: 'clamp(1.75rem, 1.4rem + 1.2vw, 2.4rem)', lineHeight: '1.2', weight: 500, tracking: '-0.01em' } },
  { id: 'text.h3', label: 'Heading 3', group: 'text', value: { family: display, size: 'clamp(1.35rem, 1.2rem + 0.5vw, 1.65rem)', lineHeight: '1.25', weight: 500, tracking: '-0.005em' } },
  // A subheading inside text (posts, text blocks): a step above the text around it, so its size is in em, and its
  // font, leading, spacing and case are the surrounding text's until a site sets its own.
  {
    id: 'text.h4',
    label: 'Heading 4',
    group: 'text',
    value: { family: 'inherit', size: '1.05em', lineHeight: 'inherit', weight: 600, tracking: 'inherit', transform: 'inherit' }
  },
  { id: 'text.lead', label: 'Lead', group: 'text', value: { family: body, size: 'clamp(1.125rem, 1.05rem + 0.35vw, 1.3rem)', lineHeight: '1.6', weight: 400, tracking: '-0.005em' } },
  { id: 'text.body', label: 'Body', group: 'text', value: { family: body, size: 'clamp(1rem, 0.95rem + 0.2vw, 1.125rem)', lineHeight: '1.65', weight: 400, tracking: '0em' } },
  { id: 'text.small', label: 'Small', group: 'text', value: { family: body, size: '0.9375rem', lineHeight: '1.5', weight: 400, tracking: '0em' } },
  { id: 'text.eyebrow', label: 'Eyebrow', group: 'text', value: { family: body, size: '0.9375rem', lineHeight: '1.4', weight: 600, tracking: '0em', transform: 'none' } },
  { id: 'text.stat', label: 'Statistic', group: 'text', value: { family: display, size: 'clamp(2.1rem, 1.7rem + 1.6vw, 3rem)', lineHeight: '1.05', weight: 500, tracking: '-0.015em' } },
  {
    id: 'text.button',
    label: 'Button label',
    group: 'text',
    value: { family: body, size: '1rem', lineHeight: '1.2', weight: 600, tracking: '0em', transform: 'none' },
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
  { id: 'space.section', label: 'Section', group: 'space', value: 'clamp(3rem, 2.1rem + 3.6vw, 6rem)' },

  // Containers
  { id: 'container.reading', label: 'Reading width', group: 'container', value: '680px' },
  { id: 'container.content', label: 'Content width', group: 'container', value: '1160px' },
  { id: 'container.gutter', label: 'Page gutter', group: 'container', value: 'clamp(1.25rem, 0.8rem + 2.2vw, 2.5rem)' },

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
  { id: 'radius.sm', label: 'Small', group: 'radius', value: '8px' },
  { id: 'radius.md', label: 'Medium', group: 'radius', value: '14px' },
  { id: 'radius.lg', label: 'Large', group: 'radius', value: '18px' },
  { id: 'radius.pill', label: 'Pill', group: 'radius', value: '999px' },
  {
    id: 'radius.button',
    label: 'Button corners',
    group: 'radius',
    value: '10px',
    description: 'The corners of every button the theme draws. Solway buttons are softly squared, never pills.'
  },
  {
    id: 'space.button-secondary-edge',
    label: 'Secondary button edge width',
    group: 'space',
    value: '1px',
    description: 'How thick the edge of every secondary button is. The button keeps its size: its padding gives way.'
  },

  // Borders and shadows
  { id: 'border.default', label: 'Standard border', group: 'border', value: '1px solid var(--so-color-border)' },
  { id: 'border.strong', label: 'Strong border', group: 'border', value: '1px solid var(--so-color-text)' },
  { id: 'shadow.sm', label: 'Small', group: 'shadow', value: '0 1px 2px rgb(35 60 54 / 0.06), 0 1px 1px rgb(35 60 54 / 0.04)' },
  { id: 'shadow.md', label: 'Medium', group: 'shadow', value: '0 10px 30px -12px rgb(35 60 54 / 0.18), 0 2px 6px rgb(35 60 54 / 0.05)' },
  { id: 'shadow.lg', label: 'Large', group: 'shadow', value: '0 30px 60px -20px rgb(35 60 54 / 0.28), 0 8px 20px -8px rgb(35 60 54 / 0.12)' }
];
