/** Mullion's tokens: warm grey gallery paper, charcoal-green ink, one humanist sans and square pictures, so the work leads. */
import type { TokenDef } from '@shared/types';

const display = { token: 'font.display' };
const body = { token: 'font.body' };

export const MULLION_TOKENS: TokenDef[] = [
  // Colors
  { id: 'color.background', label: 'Background', group: 'color', value: '#f3f1ec' },
  { id: 'color.surface', label: 'Cards and panels', group: 'color', value: '#fbfaf7' },
  { id: 'color.surface-alt', label: 'Alternate background', group: 'color', value: '#e8e5dc' },
  { id: 'color.text', label: 'Primary text', group: 'color', value: '#23271f' },
  { id: 'color.muted', label: 'Muted text', group: 'color', value: '#5b6056' },
  { id: 'color.brand', label: 'Brand', group: 'color', value: '#3c4338' },
  { id: 'color.brand-strong', label: 'Brand (strong)', group: 'color', value: '#282e25' },
  { id: 'color.on-brand', label: 'Text on brand color', group: 'color', value: '#fbfaf7' },
  { id: 'color.accent', label: 'Accent', group: 'color', value: '#9b8b70' },
  { id: 'color.inverse', label: 'Dark sections', group: 'color', value: '#23281f' },
  { id: 'color.on-inverse', label: 'Text on dark sections', group: 'color', value: '#f3f1ec' },
  { id: 'color.border', label: 'Border', group: 'color', value: '#d3d0c5' },
  {
    id: 'color.mat',
    label: 'Picture mat',
    group: 'color',
    value: '#2f352c',
    description: 'The field a work sits in when it is shown whole, on a mat.'
  },
  {
    id: 'color.mount',
    label: 'Picture mount',
    group: 'color',
    value: '#00000000',
    description: 'The board a picture is mounted on, where a look gives its pictures a mount margin.'
  },
  {
    id: 'color.sheet',
    label: 'Reading sheet',
    group: 'color',
    value: '#f3f1ec',
    description: 'The ground sections of words stand on (text, steps, prices, questions). The same as the background until a look with a strong wall gives them a paler one.'
  },
  { id: 'color.focus', label: 'Keyboard focus outline', group: 'color', value: '#2558c2' },
  { id: 'color.error', label: 'Errors', group: 'color', value: '#ad3237' },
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
    value: 'color-mix(in srgb, currentColor 52%, transparent)',
    description: "The edge of every secondary button. A softer shade of the button's text until it is given a color."
  },

  // Font families
  { id: 'font.body', label: 'Body font', group: 'font', value: "'Plus Jakarta Sans Variable', 'Plus Jakarta Sans', system-ui, -apple-system, 'Segoe UI', sans-serif" },
  { id: 'font.display', label: 'Display font', group: 'font', value: "'Plus Jakarta Sans Variable', 'Plus Jakarta Sans', system-ui, -apple-system, 'Segoe UI', sans-serif" },

  // Text styles
  { id: 'text.display', label: 'Display', group: 'text', value: { family: display, size: 'clamp(2rem, 1.55rem + 1.8vw, 3.25rem)', lineHeight: '1.1', weight: 500, tracking: '-0.028em' } },
  { id: 'text.h1', label: 'Heading 1', group: 'text', value: { family: display, size: 'clamp(1.9375rem, 1.45rem + 1.35vw, 2.75rem)', lineHeight: '1.12', weight: 500, tracking: '-0.025em' } },
  { id: 'text.h2', label: 'Heading 2', group: 'text', value: { family: display, size: 'clamp(1.5rem, 1.25rem + 0.95vw, 2.125rem)', lineHeight: '1.2', weight: 500, tracking: '-0.02em' } },
  { id: 'text.h3', label: 'Heading 3', group: 'text', value: { family: body, size: 'clamp(1.3125rem, 1.2rem + 0.4vw, 1.5rem)', lineHeight: '1.3', weight: 500, tracking: '-0.01em' } },
  // A subheading inside text (posts, text blocks): a step above the text around it, so its size is in em, and its
  // font, leading, spacing and case are the surrounding text's until a site sets its own.
  {
    id: 'text.h4',
    label: 'Heading 4',
    group: 'text',
    value: { family: 'inherit', size: '1.05em', lineHeight: 'inherit', weight: 500, tracking: 'inherit', transform: 'inherit' }
  },
  { id: 'text.lead', label: 'Lead', group: 'text', value: { family: body, size: 'clamp(1.0625rem, 1rem + 0.2vw, 1.25rem)', lineHeight: '1.55', weight: 400, tracking: '-0.005em' } },
  { id: 'text.body', label: 'Body', group: 'text', value: { family: body, size: '1.0625rem', lineHeight: '1.65', weight: 400, tracking: '0em' } },
  { id: 'text.small', label: 'Small', group: 'text', value: { family: body, size: '0.875rem', lineHeight: '1.45', weight: 400, tracking: '0.003em' } },
  { id: 'text.eyebrow', label: 'Eyebrow', group: 'text', value: { family: body, size: '0.875rem', lineHeight: '1.4', weight: 500, tracking: '0.01em', transform: 'none' } },
  { id: 'text.stat', label: 'Statistic', group: 'text', value: { family: display, size: 'clamp(2rem, 1.5rem + 1.6vw, 2.75rem)', lineHeight: '1.05', weight: 500, tracking: '-0.02em' } },
  {
    id: 'text.button',
    label: 'Button label',
    group: 'text',
    value: { family: body, size: '0.9375rem', lineHeight: '1.2', weight: 500, tracking: '0.003em', transform: 'none' },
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
  { id: 'space.section', label: 'Section', group: 'space', value: 'clamp(4rem, 2rem + 7.2vw, 8rem)' },
  {
    id: 'space.opening',
    label: 'Above the opening picture',
    group: 'space',
    value: 'clamp(0.75rem, 0.35rem + 1.1vw, 1.5rem)',
    description: 'The space between the header and the picture a page opens on.'
  },
  {
    id: 'space.picture',
    label: 'Between pictures',
    group: 'space',
    value: '20px',
    description: 'The space between two pictures hung together.'
  },
  {
    id: 'space.mount',
    label: 'Picture mount margin',
    group: 'space',
    value: '0%',
    description: 'The margin of board round every picture, as a share of its width. At 0% pictures hang bare.'
  },
  {
    id: 'space.sheet',
    label: 'Inside a reading sheet',
    group: 'space',
    value: '0px',
    description: 'The space kept at the top of a section of words, and of the section after it, where their grounds differ.'
  },
  {
    id: 'space.mat',
    label: 'Mat margin',
    group: 'space',
    value: '64px',
    description: 'How far a work shown on a mat stands in from its edge.'
  },
  {
    id: 'space.field-edge',
    label: 'Field side edges',
    group: 'space',
    value: '1px',
    description: 'The edges round a form field other than the one under it. At 0 a field is a single line to write on.'
  },

  // Containers
  { id: 'container.reading', label: 'Reading width', group: 'container', value: '704px' },
  { id: 'container.content', label: 'Content width', group: 'container', value: '1320px' },
  { id: 'container.gutter', label: 'Page gutter', group: 'container', value: 'clamp(1.25rem, 0.9rem + 1.6vw, 2.5rem)' },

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
    value: 'clamp(1rem, 0.7rem + 1.2vw, 1.75rem)',
    description: 'The space between grid columns: 16px on a phone, 28px on a wide screen.'
  },

  // Radii
  { id: 'radius.sm', label: 'Small', group: 'radius', value: '2px' },
  { id: 'radius.md', label: 'Medium', group: 'radius', value: '2px' },
  { id: 'radius.lg', label: 'Large', group: 'radius', value: '4px' },
  {
    id: 'radius.picture',
    label: 'Picture corners',
    group: 'radius',
    value: '0px',
    description: 'The corners of every picture. Square, so a photograph is never trimmed.'
  },
  { id: 'radius.pill', label: 'Pill', group: 'radius', value: '999px' },
  {
    id: 'radius.button',
    label: 'Button corners',
    group: 'radius',
    value: { token: 'radius.sm' },
    description: 'The corners of every button the theme draws. Follows Small until it is given a value of its own.'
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
  { id: 'shadow.sm', label: 'Small', group: 'shadow', value: '0 1px 2px rgb(28 33 28 / 0.06), 0 1px 1px rgb(28 33 28 / 0.04)' },
  { id: 'shadow.md', label: 'Medium', group: 'shadow', value: '0 8px 24px -12px rgb(28 33 28 / 0.2), 0 2px 4px rgb(28 33 28 / 0.05)' },
  { id: 'shadow.lg', label: 'Large', group: 'shadow', value: '0 28px 56px -24px rgb(28 33 28 / 0.3), 0 8px 16px -8px rgb(28 33 28 / 0.12)' }
];
