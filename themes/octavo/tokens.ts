/** Octavo's tokens: warm reading paper, charcoal ink and one rust, with Inter for headings and navigation and Lora for reading. */
import type { TokenDef } from '@shared/types';

const display = { token: 'font.display' };
const body = { token: 'font.body' };

export const OCTAVO_TOKENS: TokenDef[] = [
  // Colors: reading paper, charcoal ink, one rust for links, subscription actions and the selected topic.
  { id: 'color.background', label: 'Background', group: 'color', value: '#fffdf7' },
  { id: 'color.surface', label: 'Cards and panels', group: 'color', value: '#ffffff' },
  { id: 'color.surface-alt', label: 'Alternate background', group: 'color', value: '#f6f2e8' },
  { id: 'color.text', label: 'Primary text', group: 'color', value: '#242424' },
  { id: 'color.muted', label: 'Muted text', group: 'color', value: '#64605c' },
  { id: 'color.brand', label: 'Brand', group: 'color', value: '#913e2d' },
  { id: 'color.brand-strong', label: 'Brand (strong)', group: 'color', value: '#6f2a1d' },
  { id: 'color.on-brand', label: 'Text on brand color', group: 'color', value: '#ffffff' },
  { id: 'color.accent', label: 'Accent', group: 'color', value: '#e9a27e' },
  { id: 'color.inverse', label: 'Dark sections', group: 'color', value: '#272522' },
  { id: 'color.on-inverse', label: 'Text on dark sections', group: 'color', value: '#fffdf7' },
  { id: 'color.border', label: 'Border', group: 'color', value: '#d8d3ca' },
  { id: 'color.focus', label: 'Keyboard focus outline', group: 'color', value: '#1b5fd1' },
  { id: 'color.error', label: 'Errors', group: 'color', value: '#b3261e' },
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

  // Font families: Inter sets headings, navigation, labels and metadata; Lora sets everything that is read at length.
  { id: 'font.body', label: 'Reading font', group: 'font', value: "'Lora Variable', 'Lora', Georgia, 'Times New Roman', serif" },
  { id: 'font.display', label: 'Heading font', group: 'font', value: "'Inter Variable', 'Inter', system-ui, -apple-system, 'Segoe UI', sans-serif" },

  // Text styles. Headlines are plain, sans and restrained (650 to 700); reading text is a serif at about 19px.
  { id: 'text.display', label: 'Lead headline', group: 'text', value: { family: display, size: 'clamp(2.1rem, 1.45rem + 2.6vw, 3.25rem)', lineHeight: '1.1', weight: 700, tracking: '-0.028em' } },
  { id: 'text.h1', label: 'Heading 1', group: 'text', value: { family: display, size: 'clamp(2rem, 1.4rem + 2.4vw, 3.1rem)', lineHeight: '1.13', weight: 680, tracking: '-0.024em' } },
  { id: 'text.h2', label: 'Heading 2', group: 'text', value: { family: display, size: 'clamp(1.5rem, 1.25rem + 1vw, 1.9rem)', lineHeight: '1.2', weight: 660, tracking: '-0.018em' } },
  { id: 'text.h3', label: 'Heading 3', group: 'text', value: { family: display, size: 'clamp(1.1875rem, 1.12rem + 0.3vw, 1.35rem)', lineHeight: '1.28', weight: 650, tracking: '-0.012em' } },
  // A subheading inside text: a step above the text around it, in the sans family so it restores scanning structure.
  { id: 'text.h4', label: 'Heading 4', group: 'text', value: { family: display, size: '1em', lineHeight: '1.3', weight: 650, tracking: '-0.005em', transform: 'none' } },
  { id: 'text.lead', label: 'Deck', group: 'text', value: { family: body, size: 'clamp(1.1875rem, 1.1rem + 0.4vw, 1.3rem)', lineHeight: '1.5', weight: 400, tracking: '0em' } },
  { id: 'text.body', label: 'Body', group: 'text', value: { family: body, size: 'clamp(1.0625rem, 0.98rem + 0.42vw, 1.1875rem)', lineHeight: '1.7', weight: 400, tracking: '0em' } },
  { id: 'text.small', label: 'Metadata', group: 'text', value: { family: display, size: '0.9rem', lineHeight: '1.5', weight: 400, tracking: '0.002em' } },
  { id: 'text.eyebrow', label: 'Kicker', group: 'text', value: { family: display, size: '0.75rem', lineHeight: '1.35', weight: 650, tracking: '0.09em', transform: 'uppercase' } },
  { id: 'text.stat', label: 'Statistic', group: 'text', value: { family: display, size: 'clamp(2.2rem, 1.7rem + 1.8vw, 3rem)', lineHeight: '1', weight: 700, tracking: '-0.03em' } },
  {
    id: 'text.button',
    label: 'Button label',
    group: 'text',
    value: { family: display, size: '0.95rem', lineHeight: '1.2', weight: 600, tracking: '0em', transform: 'none' },
    description: "The label of every button the theme draws. Its size sets the button's size too: the padding is in em."
  },

  // Spacing: tighter than a service site; a publication's home page sections sit 40 to 64 px apart.
  { id: 'space.2xs', label: '2XS', group: 'space', value: '4px' },
  { id: 'space.xs', label: 'XS', group: 'space', value: '8px' },
  { id: 'space.sm', label: 'Small', group: 'space', value: '12px' },
  { id: 'space.md', label: 'Medium', group: 'space', value: '16px' },
  { id: 'space.lg', label: 'Large', group: 'space', value: '24px' },
  { id: 'space.xl', label: 'XL', group: 'space', value: '32px' },
  { id: 'space.2xl', label: '2XL', group: 'space', value: '48px' },
  { id: 'space.3xl', label: '3XL', group: 'space', value: '64px' },
  { id: 'space.section', label: 'Section', group: 'space', value: 'clamp(2.5rem, 1.75rem + 2.6vw, 4rem)' },

  // Containers: a publication's page is about 1240 px wide; a reading column about 720.
  { id: 'container.reading', label: 'Reading width', group: 'container', value: '720px' },
  { id: 'container.content', label: 'Content width', group: 'container', value: '1240px' },
  { id: 'container.gutter', label: 'Page gutter', group: 'container', value: 'clamp(1.125rem, 0.5rem + 2.6vw, 3.5rem)' },

  // The site grid (docs/builder-gaps.md): the count sits with the page widths, the gutter with the spacing sizes.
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

  // Radii: square to almost square. Rules and space do the separating, not rounded cards.
  { id: 'radius.sm', label: 'Small', group: 'radius', value: '1px' },
  { id: 'radius.md', label: 'Medium', group: 'radius', value: '2px' },
  { id: 'radius.lg', label: 'Large', group: 'radius', value: '2px' },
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
    value: '1px',
    description: 'How thick the edge of every secondary button is. The button keeps its size: its padding gives way.'
  },

  // Borders and shadows: thin rules, almost no elevation.
  { id: 'border.default', label: 'Standard border', group: 'border', value: '1px solid var(--so-color-border)' },
  { id: 'border.strong', label: 'Strong border', group: 'border', value: '1px solid var(--so-color-text)' },
  { id: 'shadow.sm', label: 'Small', group: 'shadow', value: '0 1px 0 rgb(36 34 30 / 0.05)' },
  { id: 'shadow.md', label: 'Medium', group: 'shadow', value: '0 6px 16px -10px rgb(36 34 30 / 0.22), 0 1px 3px rgb(36 34 30 / 0.07)' },
  { id: 'shadow.lg', label: 'Large', group: 'shadow', value: '0 22px 44px -22px rgb(36 34 30 / 0.34), 0 6px 14px -8px rgb(36 34 30 / 0.14)' }
];
