/**
 * Tenure's tokens: Claret, the theme as designed. Paper and sand grounds, a warm ink, one deep claret for actions and
 * the deep grounds (the plaque, the footer), hairlines in a warm rule colour. Newsreader at regular weight carries
 * every heading, figure and quotation; Inter carries reading and the interface. Corners are 2px and nothing floats
 * but a menu or a dialog. BRIEF.md has the reasons; variations/ holds the other palettes.
 */
import type { TokenDef } from '@shared/types';

const display = { token: 'font.display' };
const body = { token: 'font.body' };

export const TENURE_TOKENS: TokenDef[] = [
  // Colours. One warm neutral family; claret is the only chromatic colour, and it only marks actions, links, eyebrows,
  // figures and the deep grounds.
  { id: 'color.background', label: 'Background (paper)', group: 'color', value: '#fafaf9' },
  { id: 'color.surface', label: 'Fields and menus', group: 'color', value: '#ffffff' },
  { id: 'color.surface-alt', label: 'Alternate background (sand)', group: 'color', value: '#f3eee8' },
  { id: 'color.text', label: 'Primary text (ink)', group: 'color', value: '#2b2322' },
  { id: 'color.muted', label: 'Muted text (stone)', group: 'color', value: '#6d5b5a' },
  { id: 'color.brand', label: 'Brand (claret)', group: 'color', value: '#5f2426' },
  { id: 'color.brand-strong', label: 'Brand (deep claret)', group: 'color', value: '#4a1b1d' },
  { id: 'color.on-brand', label: 'Text on brand color', group: 'color', value: '#faf8f5' },
  { id: 'color.accent', label: 'Accent (on deep grounds)', group: 'color', value: '#dcc9c3' },
  { id: 'color.inverse', label: 'Deep grounds (plaque, footer)', group: 'color', value: '#4a1b1d' },
  { id: 'color.on-inverse', label: 'Text on deep grounds', group: 'color', value: '#faf8f5' },
  { id: 'color.border', label: 'Hairline', group: 'color', value: '#ddd5ce' },
  { id: 'color.focus', label: 'Keyboard focus outline', group: 'color', value: '#2b2322' },
  { id: 'color.error', label: 'Errors', group: 'color', value: '#a4261d' },
  { id: 'color.error-on-inverse', label: 'Errors on deep grounds', group: 'color', value: '#ffb8ad' },
  {
    id: 'color.button-secondary',
    label: 'Secondary button',
    group: 'color',
    value: 'currentColor',
    description: 'The text of every secondary (outlined) button. Follows the text around it until it is given a color.'
  },
  {
    // Tenure's control edge: the "line" colour, a warm stone that clears 3:1 on paper and sand, where the decorative
    // hairline (color.border) would not.
    id: 'color.button-secondary-edge',
    label: 'Secondary button edge',
    group: 'color',
    value: 'color-mix(in srgb, currentColor 58%, transparent)',
    description: "The edge of every secondary button. A softer shade of the button's text until it is given a color."
  },

  // Font families
  { id: 'font.body', label: 'Body font', group: 'font', value: "'Inter Variable', 'Inter', system-ui, -apple-system, 'Segoe UI', sans-serif" },
  { id: 'font.display', label: 'Display font', group: 'font', value: "'Newsreader Variable', 'Newsreader', 'Iowan Old Style', Georgia, serif" },

  // Text styles. Every serif role is regular weight (400): the bookish, unhurried voice is the theme's. Tracking
  // tightens a little as size grows; the serif needs less than a grotesque would.
  { id: 'text.display', label: 'Display', group: 'text', value: { family: display, size: 'clamp(2.25rem, 1.45rem + 2.9vw, 3.5rem)', lineHeight: '1.05', weight: 400, tracking: '-0.015em' } },
  { id: 'text.h1', label: 'Heading 1', group: 'text', value: { family: display, size: 'clamp(2.25rem, 1.4rem + 3vw, 3.75rem)', lineHeight: '1.05', weight: 400, tracking: '-0.015em' } },
  { id: 'text.h2', label: 'Heading 2', group: 'text', value: { family: display, size: 'clamp(1.95rem, 1.5rem + 1.6vw, 2.85rem)', lineHeight: '1.1', weight: 400, tracking: '-0.012em' } },
  { id: 'text.h3', label: 'Heading 3', group: 'text', value: { family: display, size: 'clamp(1.3rem, 1.18rem + 0.4vw, 1.5rem)', lineHeight: '1.25', weight: 400, tracking: '-0.005em' } },
  {
    id: 'text.h4',
    label: 'Heading 4',
    group: 'text',
    value: { family: 'inherit', size: '1.05em', lineHeight: 'inherit', weight: 600, tracking: 'inherit', transform: 'inherit' }
  },
  { id: 'text.lead', label: 'Lead', group: 'text', value: { family: body, size: 'clamp(1.125rem, 1.06rem + 0.25vw, 1.25rem)', lineHeight: '1.55', weight: 400, tracking: '-0.006em' } },
  // 17px reading text: the audience is mostly 40 to 70.
  { id: 'text.body', label: 'Body', group: 'text', value: { family: body, size: '1.0625rem', lineHeight: '1.65', weight: 400, tracking: '-0.008em' } },
  // 15px: ledgers, captions, attributions and disclosures, never smaller (disclosures must read, not hide).
  { id: 'text.small', label: 'Small', group: 'text', value: { family: body, size: '0.9375rem', lineHeight: '1.5', weight: 400, tracking: '0em' } },
  { id: 'text.eyebrow', label: 'Eyebrow', group: 'text', value: { family: body, size: '0.8125rem', lineHeight: '1.35', weight: 600, tracking: '0.1em', transform: 'uppercase' } },
  // The figure: a serif number over its caption, in the figures strip and the ledgers.
  { id: 'text.stat', label: 'Statistic', group: 'text', value: { family: display, size: 'clamp(2.25rem, 1.75rem + 1.7vw, 3rem)', lineHeight: '1.05', weight: 400, tracking: '-0.012em' } },
  {
    id: 'text.button',
    label: 'Button label',
    group: 'text',
    value: { family: body, size: '1rem', lineHeight: '1.2', weight: 600, tracking: '-0.004em', transform: 'none' },
    description: "The label of every button the theme draws. Its size sets the button's size too: the padding is in em."
  },

  // Spacing: a four-pixel grid.
  { id: 'space.2xs', label: '2XS', group: 'space', value: '4px' },
  { id: 'space.xs', label: 'XS', group: 'space', value: '8px' },
  { id: 'space.sm', label: 'Small', group: 'space', value: '12px' },
  { id: 'space.md', label: 'Medium', group: 'space', value: '16px' },
  { id: 'space.lg', label: 'Large', group: 'space', value: '24px' },
  { id: 'space.xl', label: 'XL', group: 'space', value: '32px' },
  { id: 'space.2xl', label: '2XL', group: 'space', value: '48px' },
  { id: 'space.3xl', label: '3XL', group: 'space', value: '72px' },
  // 80px on phones to 112px wide: unhurried, never cramped.
  { id: 'space.section', label: 'Section', group: 'space', value: 'clamp(5rem, 3.9rem + 3.4vw, 7rem)' },

  // Containers
  { id: 'container.reading', label: 'Reading width', group: 'container', value: '700px' },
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
    value: { token: 'space.xl' },
    description: 'The space between grid columns. Follows XL spacing until it is given a value of its own.'
  },

  // Radii: 2px everywhere, a little more only on the largest floating surface. No pills.
  { id: 'radius.sm', label: 'Small', group: 'radius', value: '2px' },
  { id: 'radius.md', label: 'Medium', group: 'radius', value: '2px' },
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

  // Borders and shadows: hairlines everywhere; shadows only on what floats (a menu, a dialog), lit from above and
  // tinted with the warm ink rather than black.
  { id: 'border.default', label: 'Standard border', group: 'border', value: '1px solid var(--so-color-border)' },
  { id: 'border.strong', label: 'Strong border (ledger edge)', group: 'border', value: '1px solid var(--so-color-text)' },
  { id: 'shadow.sm', label: 'Small', group: 'shadow', value: '0 1px 2px rgb(43 35 34 / 0.06), 0 1px 1px rgb(43 35 34 / 0.04)' },
  { id: 'shadow.md', label: 'Medium', group: 'shadow', value: '0 12px 28px -14px rgb(43 35 34 / 0.2), 0 2px 6px rgb(43 35 34 / 0.06)' },
  { id: 'shadow.lg', label: 'Large', group: 'shadow', value: '0 28px 56px -22px rgb(43 35 34 / 0.3), 0 8px 18px -8px rgb(43 35 34 / 0.12)' }
];
