/**
 * Vantage's tokens: white page, mist bands, a charcoal navigation band and footer, one action blue. Libre Franklin
 * sets the headings in a light weight that turns bold for the words that matter (`text.turn`); DM Sans sets
 * everything read and pressed. The detail circle that crosses the edge between two grounds has its own sizes and
 * ring, which components read with fallbacks (shared/core-contract.ts).
 */
import type { TokenDef } from '@shared/types';

const display = { token: 'font.display' };
const body = { token: 'font.body' };

export const VANTAGE_TOKENS: TokenDef[] = [
  // Colors
  { id: 'color.background', label: 'Background', group: 'color', value: '#ffffff' },
  { id: 'color.surface', label: 'Cards and panels', group: 'color', value: '#ffffff' },
  {
    id: 'color.surface-alt',
    label: 'Mist',
    group: 'color',
    value: '#e8eff4',
    description: 'The tinted bands, the name column of a directory and the ground a detail circle crosses into.'
  },
  { id: 'color.text', label: 'Primary text', group: 'color', value: '#1f262d' },
  { id: 'color.muted', label: 'Muted text', group: 'color', value: '#55626d' },
  { id: 'color.brand', label: 'Action blue', group: 'color', value: '#0a5fad' },
  { id: 'color.brand-strong', label: 'Action blue (strong)', group: 'color', value: '#084c8b' },
  { id: 'color.on-brand', label: 'Text on action blue', group: 'color', value: '#ffffff' },
  {
    id: 'color.accent',
    label: 'Light blue',
    group: 'color',
    value: '#7fd0ff',
    description: 'Links, focus rings and small marks on the charcoal navigation band and dark sections. The current page is a white tab joining the page, not this colour.'
  },
  {
    id: 'color.inverse',
    label: 'Charcoal',
    group: 'color',
    value: '#262d34',
    description: 'The navigation band, the footer and dark sections.'
  },
  { id: 'color.on-inverse', label: 'Text on charcoal', group: 'color', value: '#f2f5f7' },
  { id: 'color.border', label: 'Border', group: 'color', value: '#cfd9e1' },
  { id: 'color.focus', label: 'Keyboard focus outline', group: 'color', value: '#0a5fad' },
  { id: 'color.error', label: 'Errors', group: 'color', value: '#b3261e' },
  { id: 'color.error-on-inverse', label: 'Errors on dark sections', group: 'color', value: '#ff9b8f' },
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

  // The detail: the circle that sits on the edge between two grounds, half on each. With a picture it shows a
  // close-up; without one it is an ink disc carrying a short fact or the way on.
  {
    id: 'color.disc',
    label: 'Detail disc',
    group: 'color',
    value: { token: 'color.inverse' },
    description: 'The ground of a detail circle that carries a fact instead of a picture. Follows Charcoal until it is given a color.'
  },
  {
    id: 'color.on-disc',
    label: 'Text on the detail disc',
    group: 'color',
    value: { token: 'color.on-inverse' },
    description: 'The fact written in a detail disc.'
  },
  {
    id: 'color.menubar',
    label: 'Navigation band',
    group: 'color',
    value: { token: 'color.inverse' },
    description: 'The band under the name that holds the menu. Follows Charcoal until it is given a color.'
  },
  {
    id: 'color.on-menubar',
    label: 'Text on the navigation band',
    group: 'color',
    value: { token: 'color.on-inverse' },
    description: 'The menu links on the navigation band.'
  },

  // Font families
  {
    id: 'font.body',
    label: 'Body font',
    group: 'font',
    value: "'DM Sans Variable', 'DM Sans', system-ui, -apple-system, 'Segoe UI', sans-serif"
  },
  {
    id: 'font.figures',
    label: 'Figures font',
    group: 'font',
    value: "'Inter Variable', 'Inter', system-ui, -apple-system, 'Segoe UI', sans-serif",
    description: 'Prices, times and dates set in columns to be compared: a face with tabular figures, which DM Sans lacks.'
  },
  {
    id: 'font.display',
    label: 'Display font',
    group: 'font',
    value: "'Libre Franklin Variable', 'Libre Franklin', 'Helvetica Neue', Arial, sans-serif"
  },

  // Text styles. Headings are light; the words a heading turns on (a <strong> in it, or a component's second line)
  // take the Turn weight, as the old Vantage slide set "Vantage is responsive / to the very last pixel".
  { id: 'text.display', label: 'Display', group: 'text', value: { family: display, size: 'clamp(2.5rem, 1.7rem + 3.5vw, 4.5rem)', lineHeight: '1.04', weight: 350, tracking: '-0.032em' } },
  { id: 'text.h1', label: 'Heading 1', group: 'text', value: { family: display, size: 'clamp(2.25rem, 1.7rem + 2.4vw, 3.75rem)', lineHeight: '1.06', weight: 360, tracking: '-0.028em' } },
  { id: 'text.h2', label: 'Heading 2', group: 'text', value: { family: display, size: 'clamp(1.875rem, 1.5rem + 1.6vw, 2.875rem)', lineHeight: '1.1', weight: 400, tracking: '-0.022em' } },
  { id: 'text.h3', label: 'Heading 3', group: 'text', value: { family: display, size: 'clamp(1.25rem, 1.15rem + 0.4vw, 1.4375rem)', lineHeight: '1.25', weight: 620, tracking: '-0.012em' } },
  {
    id: 'text.h4',
    label: 'Heading 4',
    group: 'text',
    value: { family: 'inherit', size: '1.05em', lineHeight: 'inherit', weight: 650, tracking: 'inherit', transform: 'inherit' }
  },
  { id: 'text.lead', label: 'Lead', group: 'text', value: { family: body, size: 'clamp(1.125rem, 1.07rem + 0.25vw, 1.3rem)', lineHeight: '1.5', weight: 400, tracking: '-0.008em' } },
  { id: 'text.body', label: 'Body', group: 'text', value: { family: body, size: '1.0625rem', lineHeight: '1.6', weight: 400, tracking: '-0.006em' } },
  { id: 'text.small', label: 'Small', group: 'text', value: { family: body, size: '0.9375rem', lineHeight: '1.5', weight: 400, tracking: '0em' } },
  { id: 'text.eyebrow', label: 'Eyebrow', group: 'text', value: { family: body, size: '0.875rem', lineHeight: '1.35', weight: 650, tracking: '0.01em', transform: 'none' } },
  { id: 'text.stat', label: 'Statistic', group: 'text', value: { family: display, size: 'clamp(2.5rem, 1.9rem + 2.4vw, 3.75rem)', lineHeight: '1', weight: 720, tracking: '-0.035em' } },
  {
    id: 'text.button',
    label: 'Button label',
    group: 'text',
    value: { family: body, size: '1rem', lineHeight: '1.2', weight: 600, tracking: '-0.004em', transform: 'none' },
    description: "The label of every button the theme draws. Its size sets the button's size too: the padding is in em."
  },
  {
    id: 'text.turn',
    label: 'Turn weight',
    group: 'text',
    value: { family: display, size: 'inherit', lineHeight: 'inherit', weight: 750, tracking: 'inherit' },
    description: 'The weight of the words a heading turns on: its second line, or anything made bold in it.'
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
  { id: 'space.section', label: 'Section', group: 'space', value: 'clamp(3.75rem, 2.6rem + 4.8vw, 6.5rem)' },
  {
    id: 'space.detail',
    label: 'Detail circle',
    group: 'space',
    value: 'clamp(8.25rem, 4.15rem + 18.25vw, 18.75rem)',
    description: 'The width of the large detail circle that crosses the foot of an opening picture.'
  },
  {
    id: 'space.detail-sm',
    label: 'Small detail circle',
    group: 'space',
    value: 'clamp(4.5rem, 3.7rem + 3.4vw, 5.5rem)',
    description: 'The width of the detail circles on the edge of a list: services, people, plans and dates.'
  },
  {
    id: 'space.detail-ring',
    label: 'Detail ring',
    group: 'space',
    value: '6px',
    description: 'The ring of page colour round a detail circle, which parts it from both grounds it crosses.'
  },

  // Containers
  { id: 'container.reading', label: 'Reading width', group: 'container', value: '640px' },
  { id: 'container.content', label: 'Content width', group: 'container', value: '1200px' },
  { id: 'container.gutter', label: 'Page gutter', group: 'container', value: 'clamp(1.25rem, 0.8rem + 2.2vw, 2.5rem)' },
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
  {
    id: 'ratio.horizon',
    label: 'Opening picture shape',
    group: 'container',
    value: '21 / 9',
    description: 'Width to height of the wide picture a page opens with, from tablet up.'
  },

  // Radii: square pictures and panels, a small corner on controls, true circles for the detail.
  { id: 'radius.sm', label: 'Small', group: 'radius', value: '3px' },
  { id: 'radius.md', label: 'Medium', group: 'radius', value: '4px' },
  { id: 'radius.lg', label: 'Large', group: 'radius', value: '6px' },
  { id: 'radius.picture', label: 'Picture corners', group: 'radius', value: '0px', description: 'The corners of photographs.' },
  { id: 'radius.pill', label: 'Pill', group: 'radius', value: '999px' },
  {
    id: 'radius.button',
    label: 'Button corners',
    group: 'radius',
    value: '4px',
    description: 'The corners of every button the theme draws.'
  },
  {
    id: 'space.button-secondary-edge',
    label: 'Secondary button edge width',
    group: 'space',
    value: '1.5px',
    description: 'How thick the edge of every secondary button is. The button keeps its size: its padding gives way.'
  },

  // Borders and shadows: hairlines first; the only shadow is on what floats (an open menu, a dialog).
  { id: 'border.default', label: 'Standard border', group: 'border', value: '1px solid var(--so-color-border)' },
  { id: 'border.strong', label: 'Strong border', group: 'border', value: '1px solid var(--so-color-text)' },
  { id: 'shadow.sm', label: 'Small', group: 'shadow', value: '0 1px 2px rgb(20 28 36 / 0.06), 0 2px 4px -2px rgb(20 28 36 / 0.05)' },
  { id: 'shadow.md', label: 'Medium', group: 'shadow', value: '0 12px 28px -14px rgb(20 28 36 / 0.28), 0 2px 6px rgb(20 28 36 / 0.06)' },
  { id: 'shadow.lg', label: 'Large', group: 'shadow', value: '0 28px 56px -20px rgb(20 28 36 / 0.34), 0 8px 18px -8px rgb(20 28 36 / 0.12)' }
];
