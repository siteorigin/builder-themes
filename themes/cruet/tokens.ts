/** Cruet's tokens: warm menu paper, rust actions, near-square corners, a Fraunces masthead over DM Sans reading text. */
import type { TokenDef } from '@shared/types';

const display = { token: 'font.display' };
const body = { token: 'font.body' };

export const CRUET_TOKENS: TokenDef[] = [
  // Colors
  { id: 'color.background', label: 'Background', group: 'color', value: '#FBF3E6' },
  { id: 'color.surface', label: 'Cards and panels', group: 'color', value: '#FFFCF5' },
  { id: 'color.surface-alt', label: 'Alternate background', group: 'color', value: '#EFE1CE' },
  { id: 'color.text', label: 'Primary text', group: 'color', value: '#3E2B23' },
  { id: 'color.muted', label: 'Muted text', group: 'color', value: '#74584A' },
  { id: 'color.brand', label: 'Brand', group: 'color', value: '#9E3D24' },
  { id: 'color.brand-strong', label: 'Brand (strong)', group: 'color', value: '#7F2E19' },
  { id: 'color.on-brand', label: 'Text on brand color', group: 'color', value: '#FFFFFF' },
  { id: 'color.accent', label: 'Accent', group: 'color', value: '#B8C48E' },
  { id: 'color.inverse', label: 'Dark sections', group: 'color', value: '#2B1C16' },
  { id: 'color.on-inverse', label: 'Text on dark sections', group: 'color', value: '#F6EBDB' },
  { id: 'color.border', label: 'Border', group: 'color', value: '#D5BEA3' },
  { id: 'color.focus', label: 'Keyboard focus outline', group: 'color', value: '#1D4FBF' },
  { id: 'color.error', label: 'Errors', group: 'color', value: '#A3231B' },
  { id: 'color.error-on-inverse', label: 'Errors on dark sections', group: 'color', value: '#FF9C8F' },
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
    value: 'color-mix(in srgb, currentColor 62%, transparent)',
    description: "The edge of every secondary button. A softer shade of the button's text until it is given a color."
  },

  // Font families
  { id: 'font.body', label: 'Body font', group: 'font', value: "'DM Sans Variable', 'DM Sans', system-ui, -apple-system, 'Segoe UI', sans-serif" },
  { id: 'font.display', label: 'Display font', group: 'font', value: "'Fraunces Variable', 'Fraunces', Georgia, 'Times New Roman', serif" },

  // Text styles
  { id: 'text.display', label: 'Display', group: 'text', value: { family: display, size: 'clamp(2.35rem, 1.45rem + 3.9vw, 4.25rem)', lineHeight: '1.06', weight: 560, tracking: '-0.02em' } },
  { id: 'text.h1', label: 'Heading 1', group: 'text', value: { family: display, size: 'clamp(2.1rem, 1.5rem + 2.4vw, 3.3rem)', lineHeight: '1.12', weight: 560, tracking: '-0.015em' } },
  { id: 'text.h2', label: 'Heading 2', group: 'text', value: { family: display, size: 'clamp(1.8rem, 1.4rem + 1.4vw, 2.5rem)', lineHeight: '1.2', weight: 560, tracking: '-0.01em' } },
  { id: 'text.h3', label: 'Heading 3', group: 'text', value: { family: display, size: 'clamp(1.3rem, 1.18rem + 0.5vw, 1.55rem)', lineHeight: '1.25', weight: 600, tracking: '-0.005em' } },
  // A subheading inside text (posts, text blocks): a step above the text around it, so its size is in em, and its
  // font, leading, spacing and case are the surrounding text's until a site sets its own.
  {
    id: 'text.h4',
    label: 'Heading 4',
    group: 'text',
    value: { family: 'inherit', size: '1.05em', lineHeight: 'inherit', weight: 600, tracking: 'inherit', transform: 'inherit' }
  },
  { id: 'text.lead', label: 'Lead', group: 'text', value: { family: body, size: 'clamp(1.1rem, 1.04rem + 0.3vw, 1.3rem)', lineHeight: '1.55', weight: 400, tracking: '0em' } },
  { id: 'text.body', label: 'Body', group: 'text', value: { family: body, size: '1.0625rem', lineHeight: '1.6', weight: 400, tracking: '0em' } },
  { id: 'text.small', label: 'Small', group: 'text', value: { family: body, size: '0.9375rem', lineHeight: '1.45', weight: 400, tracking: '0em' } },
  { id: 'text.eyebrow', label: 'Eyebrow', group: 'text', value: { family: body, size: '0.8125rem', lineHeight: '1.4', weight: 600, tracking: '0.12em', transform: 'uppercase' } },
  { id: 'text.stat', label: 'Statistic', group: 'text', value: { family: display, size: 'clamp(2.2rem, 1.7rem + 1.9vw, 3.2rem)', lineHeight: '1.05', weight: 560, tracking: '-0.015em' } },
  {
    id: 'text.button',
    label: 'Button label',
    group: 'text',
    value: { family: body, size: '1rem', lineHeight: '1.2', weight: 600, tracking: '0em', transform: 'none' },
    description: "The label of every button the theme draws. Its size sets the button's size too: the padding is in em."
  },

  // Cruet's own menu type (read with the heading styles as their fallback, so any theme's site still draws a menu):
  // a category heading over its items, and the item name at the head of a menu row.
  { id: 'text.menu-category', label: 'Menu category', group: 'text', value: { family: display, size: 'clamp(1.5rem, 1.3rem + 0.7vw, 1.75rem)', lineHeight: '1.2', weight: 560, tracking: '-0.005em' } },
  { id: 'text.menu-item', label: 'Menu item', group: 'text', value: { family: display, size: 'clamp(1.125rem, 1.08rem + 0.2vw, 1.25rem)', lineHeight: '1.25', weight: 600, tracking: '0em' } },

  // Spacing
  { id: 'space.2xs', label: '2XS', group: 'space', value: '4px' },
  { id: 'space.xs', label: 'XS', group: 'space', value: '8px' },
  { id: 'space.sm', label: 'Small', group: 'space', value: '12px' },
  { id: 'space.md', label: 'Medium', group: 'space', value: '16px' },
  { id: 'space.lg', label: 'Large', group: 'space', value: '24px' },
  { id: 'space.xl', label: 'XL', group: 'space', value: '32px' },
  { id: 'space.2xl', label: '2XL', group: 'space', value: '48px' },
  { id: 'space.3xl', label: '3XL', group: 'space', value: '72px' },
  { id: 'space.section', label: 'Section', group: 'space', value: 'clamp(2.75rem, 1.7rem + 3.6vw, 5.25rem)' },

  // Containers
  { id: 'container.reading', label: 'Reading width', group: 'container', value: '700px' },
  { id: 'container.content', label: 'Content width', group: 'container', value: '1180px' },
  { id: 'container.gutter', label: 'Page gutter', group: 'container', value: 'clamp(1.125rem, 0.7rem + 1.9vw, 2rem)' },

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
  { id: 'radius.md', label: 'Medium', group: 'radius', value: '4px' },
  { id: 'radius.lg', label: 'Large', group: 'radius', value: '6px' },
  { id: 'radius.pill', label: 'Pill', group: 'radius', value: '999px' },
  {
    id: 'radius.button',
    label: 'Button corners',
    group: 'radius',
    value: '3px',
    description: 'The corners of every button the theme draws: a modest rectangle, never a pill.'
  },
  {
    id: 'space.button-secondary-edge',
    label: 'Secondary button edge width',
    group: 'space',
    value: '1px',
    description: 'How thick the edge of every secondary button is. The button keeps its size: its padding gives way.'
  },

  // Cruet's own: the width of a menu, a little narrower than the page, and the olive of its small ornaments, which the
  // accent (a pale olive for dark grounds) cannot be on cream.
  { id: 'container.menu', label: 'Menu width', group: 'container', value: '1040px' },
  { id: 'color.olive', label: 'Olive ornament', group: 'color', value: '#62744B', description: 'Small ingredient marks and seasonal ornaments; never a button colour or the only sign of a state.' },

  // Borders and shadows
  { id: 'border.default', label: 'Standard border', group: 'border', value: '1px solid var(--so-color-border)' },
  { id: 'border.strong', label: 'Strong border', group: 'border', value: '1px solid var(--so-color-text)' },
  { id: 'shadow.sm', label: 'Small', group: 'shadow', value: '0 1px 2px rgb(62 43 35 / 0.1), 0 1px 1px rgb(62 43 35 / 0.06)' },
  { id: 'shadow.md', label: 'Medium', group: 'shadow', value: '0 8px 22px -10px rgb(62 43 35 / 0.28), 0 2px 5px rgb(62 43 35 / 0.08)' },
  { id: 'shadow.lg', label: 'Large', group: 'shadow', value: '0 24px 48px -18px rgb(62 43 35 / 0.38), 0 6px 14px -6px rgb(62 43 35 / 0.14)' }
];
