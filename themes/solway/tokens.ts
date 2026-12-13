/** Solway's tokens: Sage Practice, its default look. Clear Clinic and Warm Studio are variations (variations/). */
import type { TokenDef } from '@shared/types';

const display = { token: 'font.display' };
const body = { token: 'font.body' };

export const SOLWAY_TOKENS: TokenDef[] = [
  // Colors
  { id: 'color.background', label: 'Background', group: 'color', value: '#fbf9f3' },
  { id: 'color.surface', label: 'Cards and panels', group: 'color', value: '#ffffff' },
  { id: 'color.surface-alt', label: 'Alternate background', group: 'color', value: '#ebf1e5' },
  { id: 'color.text', label: 'Primary text', group: 'color', value: '#1f372f' },
  { id: 'color.muted', label: 'Muted text', group: 'color', value: '#4c5f56' },
  { id: 'color.brand', label: 'Brand', group: 'color', value: '#205444' },
  { id: 'color.brand-strong', label: 'Brand (strong)', group: 'color', value: '#163e32' },
  { id: 'color.on-brand', label: 'Text on brand color', group: 'color', value: '#ffffff' },
  { id: 'color.accent', label: 'Accent', group: 'color', value: '#f0c9b4' },
  { id: 'color.inverse', label: 'Dark sections', group: 'color', value: '#173a2f' },
  { id: 'color.on-inverse', label: 'Text on dark sections', group: 'color', value: '#f1f4ec' },
  { id: 'color.border', label: 'Border', group: 'color', value: '#d2dccd' },
  { id: 'color.focus', label: 'Keyboard focus outline', group: 'color', value: '#2b55c9' },
  { id: 'color.error', label: 'Errors', group: 'color', value: '#a8231b' },
  { id: 'color.error-on-inverse', label: 'Errors on dark sections', group: 'color', value: '#ff8a80' },
  // The opening: the ground a page begins on (hero.split, intro.page) and its appointment panel ends on (cta.banner),
  // with the ink, quieter ink and label colour that sit on it, and the visit card's own paper. Solway's own tokens, so
  // components read them with a fallback; each look sets its own.
  { id: 'color.opening', label: 'Opening ground', group: 'color', value: '#d1e0c9', description: 'The coloured ground a page opens on, and the closing appointment panel.' },
  { id: 'color.on-opening', label: 'Text on the opening', group: 'color', value: '#1b3a30' },
  { id: 'color.on-opening-muted', label: 'Quiet text on the opening', group: 'color', value: '#38534a' },
  { id: 'color.opening-label', label: 'Labels on the opening', group: 'color', value: '#205444' },
  // The drawn faces run into a band behind the words on a phone, so each drawing needs its own legible ink.
  { id: 'color.opening-figure', label: 'Drawings on the opening', group: 'color', value: { token: 'color.brand' }, description: 'The raised hands, faces and other drawings on the opening ground. On a phone the faces extend behind the words.' },
  { id: 'color.on-opening-figure', label: 'Text on the drawings', group: 'color', value: { token: 'color.on-brand' }, description: 'Fine detail on the hands, and text on the band that joins the faces on a phone.' },
  { id: 'color.inverse-highlight', label: 'Invitation on dark sections', group: 'color', value: { token: 'color.opening' }, description: 'The full-width appointment link. On a dark opening, use the light accent here.' },
  { id: 'color.card', label: 'Visit card', group: 'color', value: '#ffffff', description: 'The paper of the visit card: where, how long, how, and the appointment action.' },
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
  { id: 'font.body', label: 'Body font', group: 'font', value: "'Source Sans 3 Variable', 'Source Sans 3', system-ui, -apple-system, 'Segoe UI', sans-serif" },
  { id: 'font.display', label: 'Display font', group: 'font', value: "'Lora Variable', 'Lora', Georgia, 'Times New Roman', serif" },

  // Text styles. Lora carries the headings at a medium weight, largest where a page opens; Source Sans 3 carries everything a
  // visitor acts on or reads closely. Body is 18px, a step above most sites, because the readers are often unwell, anxious or
  // older. The eyebrow is sentence case in the brand colour: a quiet label, never a shout.
  { id: 'text.display', label: 'Display', group: 'text', value: { family: display, size: 'clamp(2.2rem, 1.55rem + 2.75vw, 3.75rem)', lineHeight: '1.12', weight: 500, tracking: '-0.012em' } },
  { id: 'text.h1', label: 'Heading 1', group: 'text', value: { family: display, size: 'clamp(2.1rem, 1.6rem + 2vw, 3.2rem)', lineHeight: '1.14', weight: 500, tracking: '-0.01em' } },
  { id: 'text.h2', label: 'Heading 2', group: 'text', value: { family: display, size: 'clamp(1.8rem, 1.4rem + 1.5vw, 2.65rem)', lineHeight: '1.18', weight: 500, tracking: '-0.008em' } },
  { id: 'text.h3', label: 'Heading 3', group: 'text', value: { family: display, size: 'clamp(1.35rem, 1.22rem + 0.5vw, 1.625rem)', lineHeight: '1.25', weight: 500, tracking: '-0.003em' } },
  // A subheading inside text (posts, text blocks): a step above the text around it, so its size is in em, and its
  // font, leading, spacing and case are the surrounding text's until a site sets its own.
  {
    id: 'text.h4',
    label: 'Heading 4',
    group: 'text',
    value: { family: 'inherit', size: '1.05em', lineHeight: 'inherit', weight: 600, tracking: 'inherit', transform: 'inherit' }
  },
  { id: 'text.lead', label: 'Lead', group: 'text', value: { family: body, size: 'clamp(1.1875rem, 1.1rem + 0.4vw, 1.375rem)', lineHeight: '1.5', weight: 400, tracking: '0em' } },
  { id: 'text.body', label: 'Body', group: 'text', value: { family: body, size: 'clamp(1.0625rem, 1.02rem + 0.18vw, 1.125rem)', lineHeight: '1.65', weight: 400, tracking: '0em' } },
  { id: 'text.small', label: 'Small', group: 'text', value: { family: body, size: '1rem', lineHeight: '1.5', weight: 400, tracking: '0em' } },
  { id: 'text.eyebrow', label: 'Eyebrow', group: 'text', value: { family: body, size: '1.0625rem', lineHeight: '1.4', weight: 600, tracking: '0em', transform: 'none' } },
  { id: 'text.stat', label: 'Statistic', group: 'text', value: { family: display, size: 'clamp(2.1rem, 1.7rem + 1.6vw, 3rem)', lineHeight: '1.05', weight: 500, tracking: '-0.015em' } },
  {
    id: 'text.button',
    label: 'Button label',
    group: 'text',
    value: { family: body, size: '1.0625rem', lineHeight: '1.2', weight: 600, tracking: '0em', transform: 'none' },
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
  { id: 'space.section', label: 'Section', group: 'space', value: 'clamp(3.5rem, 2.4rem + 4.6vw, 7rem)' },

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
  { id: 'space.picture-slant', label: 'Picture slant', group: 'space', value: '0px', description: 'How far the leading edge of the picture under a full-width headline leans. Nothing for an upright edge.' },
  { id: 'space.card-inset', label: 'Visit card inset', group: 'space', value: 'clamp(1.25rem, 0.75rem + 1.6vw, 2rem)', description: 'The room inside the visit card, from its edge to its words.' },
  {
    id: 'grid.gutter',
    label: 'Grid gutter',
    group: 'space',
    value: { token: 'space.lg' },
    description: 'The space between grid columns. Follows Large spacing until it is given a value of its own.'
  },

  // Radii
  { id: 'radius.sm', label: 'Small', group: 'radius', value: '8px' },
  { id: 'radius.md', label: 'Medium', group: 'radius', value: '16px' },
  { id: 'radius.lg', label: 'Large', group: 'radius', value: '20px' },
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
  { id: 'border.card', label: 'Visit card border', group: 'border', value: '1px solid rgb(32 84 68 / 0.2)' },
  { id: 'shadow.card', label: 'Visit card', group: 'shadow', value: '0 1px 2px rgb(27 58 48 / 0.05), 0 8px 20px -10px rgb(27 58 48 / 0.13), 0 24px 44px -24px rgb(27 58 48 / 0.22)' },
  { id: 'border.default', label: 'Standard border', group: 'border', value: '1px solid var(--so-color-border)' },
  { id: 'border.strong', label: 'Strong border', group: 'border', value: '1px solid var(--so-color-text)' },
  { id: 'shadow.sm', label: 'Small', group: 'shadow', value: '0 1px 2px rgb(27 58 48 / 0.06), 0 1px 1px rgb(27 58 48 / 0.04)' },
  { id: 'shadow.md', label: 'Medium', group: 'shadow', value: '0 10px 30px -12px rgb(27 58 48 / 0.18), 0 2px 6px rgb(27 58 48 / 0.05)' },
  { id: 'shadow.lg', label: 'Large', group: 'shadow', value: '0 30px 60px -20px rgb(27 58 48 / 0.28), 0 8px 20px -8px rgb(27 58 48 / 0.12)' }
];
