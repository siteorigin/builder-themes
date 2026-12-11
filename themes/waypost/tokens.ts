/**
 * Waypost's tokens: cool stone grounds, deep teal actions and a teal-dark ink, a Playfair Display display face over Inter,
 * square 2 to 4 px corners and almost no shadow. `color.sand` is Waypost's own token (the sand tint of its fact and
 * location surfaces); components read it with a fallback.
 */
import type { TokenDef } from '@shared/types';

const display = { token: 'font.display' };
const body = { token: 'font.body' };

export const WAYPOST_TOKENS: TokenDef[] = [
  // Colors
  { id: 'color.background', label: 'Background', group: 'color', value: '#f4f3ed' },
  { id: 'color.surface', label: 'Cards and panels', group: 'color', value: '#ffffff' },
  { id: 'color.surface-alt', label: 'Alternate background', group: 'color', value: '#eae7dc' },
  { id: 'color.text', label: 'Primary text', group: 'color', value: '#153a43' },
  { id: 'color.muted', label: 'Muted text', group: 'color', value: '#52656a' },
  { id: 'color.brand', label: 'Brand', group: 'color', value: '#1e5a68' },
  { id: 'color.brand-strong', label: 'Brand (strong)', group: 'color', value: '#143f4a' },
  { id: 'color.on-brand', label: 'Text on brand color', group: 'color', value: '#ffffff' },
  { id: 'color.accent', label: 'Accent', group: 'color', value: '#d6b682' },
  { id: 'color.inverse', label: 'Dark sections', group: 'color', value: '#173039' },
  { id: 'color.on-inverse', label: 'Text on dark sections', group: 'color', value: '#f1efe7' },
  { id: 'color.border', label: 'Border', group: 'color', value: '#ccd5d2' },
  { id: 'color.sand', label: 'Sand tint', group: 'color', value: '#dccdb7', description: 'The sand of fact and location surfaces. Waypost\'s own token: components read it with a fallback.' },
  { id: 'color.focus', label: 'Keyboard focus outline', group: 'color', value: '#a85a00' },
  { id: 'color.error', label: 'Errors', group: 'color', value: '#a32a1f' },
  { id: 'color.error-on-inverse', label: 'Errors on dark sections', group: 'color', value: '#ff9e94' },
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
    value: 'color-mix(in srgb, currentColor 64%, transparent)',
    description: "The edge of every secondary button. A softer shade of the button's text until it is given a color."
  },

  // Font families
  { id: 'font.body', label: 'Body font', group: 'font', value: "'Inter Variable', 'Inter', system-ui, -apple-system, 'Segoe UI', sans-serif" },
  { id: 'font.display', label: 'Display font', group: 'font', value: "'Playfair Display Variable', 'Playfair Display', Georgia, 'Times New Roman', serif" },

  // Text styles: Playfair Display at 500 for every title (the face's hairlines never go thinner), Inter for facts, labels
  // and reading text. Sizes follow the brief: display 64 to 84 px, page title 48 to 60, H2 36 to 46, card heading 25 to 30,
  // body 17 px, facts 14 to 16. Tracking only tightens a little: Playfair's own spacing is already close.
  { id: 'text.display', label: 'Display', group: 'text', value: { family: display, size: 'clamp(2.5rem, 1.15rem + 4.7vw, 5.25rem)', lineHeight: '1.05', weight: 500, tracking: '-0.02em' } },
  { id: 'text.h1', label: 'Heading 1', group: 'text', value: { family: display, size: 'clamp(2.125rem, 1.4rem + 2.7vw, 3.75rem)', lineHeight: '1.1', weight: 500, tracking: '-0.018em' } },
  { id: 'text.h2', label: 'Heading 2', group: 'text', value: { family: display, size: 'clamp(1.875rem, 1.35rem + 1.9vw, 2.875rem)', lineHeight: '1.15', weight: 500, tracking: '-0.014em' } },
  { id: 'text.h3', label: 'Heading 3', group: 'text', value: { family: display, size: 'clamp(1.4rem, 1.2rem + 0.62vw, 1.75rem)', lineHeight: '1.2', weight: 500, tracking: '-0.008em' } },
  // A subheading inside text (posts, text blocks): a step above the text around it, so its size is in em, and its
  // font, leading, spacing and case are the surrounding text's until a site sets its own.
  {
    id: 'text.h4',
    label: 'Heading 4',
    group: 'text',
    value: { family: 'inherit', size: '1.05em', lineHeight: 'inherit', weight: 600, tracking: 'inherit', transform: 'inherit' }
  },
  { id: 'text.lead', label: 'Lead', group: 'text', value: { family: body, size: 'clamp(1.125rem, 1.04rem + 0.35vw, 1.3125rem)', lineHeight: '1.55', weight: 400, tracking: '-0.006em' } },
  { id: 'text.body', label: 'Body', group: 'text', value: { family: body, size: '1.0625rem', lineHeight: '1.65', weight: 400, tracking: '-0.008em' } },
  { id: 'text.small', label: 'Small', group: 'text', value: { family: body, size: '0.9375rem', lineHeight: '1.45', weight: 400, tracking: '0em' } },
  { id: 'text.eyebrow', label: 'Eyebrow', group: 'text', value: { family: body, size: '0.75rem', lineHeight: '1.4', weight: 600, tracking: '0.14em', transform: 'uppercase' } },
  { id: 'text.stat', label: 'Statistic', group: 'text', value: { family: display, size: 'clamp(2.25rem, 1.7rem + 1.9vw, 3.25rem)', lineHeight: '1', weight: 500, tracking: '-0.02em' } },
  {
    id: 'text.button',
    label: 'Button label',
    group: 'text',
    value: { family: body, size: '0.9375rem', lineHeight: '1.2', weight: 600, tracking: '0.005em', transform: 'none' },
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
  { id: 'space.section', label: 'Section', group: 'space', value: 'clamp(3.5rem, 2.1rem + 5.6vw, 6.75rem)' },

  // Containers
  { id: 'container.reading', label: 'Reading width', group: 'container', value: '720px' },
  { id: 'container.content', label: 'Content width', group: 'container', value: '1280px' },
  { id: 'container.gutter', label: 'Page gutter', group: 'container', value: 'clamp(1.125rem, 0.6rem + 2.6vw, 3rem)' },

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
  { id: 'shadow.sm', label: 'Small', group: 'shadow', value: '0 1px 2px rgb(21 58 67 / 0.07), 0 1px 1px rgb(21 58 67 / 0.04)' },
  { id: 'shadow.md', label: 'Medium', group: 'shadow', value: '0 14px 28px -18px rgb(21 58 67 / 0.30), 0 1px 3px rgb(21 58 67 / 0.07)' },
  { id: 'shadow.lg', label: 'Large', group: 'shadow', value: '0 34px 60px -30px rgb(21 58 67 / 0.40), 0 8px 18px -10px rgb(21 58 67 / 0.14)' }
];
