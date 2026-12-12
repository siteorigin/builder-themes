/**
 * Bramwell's tokens: IBM Plex Sans at 400, 500 and 600, a pale mineral canvas under deep petroleum ink, a dark green
 * action colour and ochre for small marks, 2px corners, hairline borders and nearly flat shadows. Every core token is
 * here, and the theme's own for the evidence field its openings are built on and the numbers of its index.
 */
import type { TokenDef } from '@shared/types';

const display = { token: 'font.display' };
const body = { token: 'font.body' };

export const BRAMWELL_TOKENS: TokenDef[] = [
  // Colors
  { id: 'color.background', label: 'Background', group: 'color', value: '#E4EAE3' },
  { id: 'color.surface', label: 'Cards and panels', group: 'color', value: '#F5F8F3' },
  { id: 'color.surface-alt', label: 'Alternate background', group: 'color', value: '#D3DDD3' },
  { id: 'color.text', label: 'Primary text', group: 'color', value: '#0E2A2D' },
  { id: 'color.muted', label: 'Muted text', group: 'color', value: '#425553' },
  { id: 'color.brand', label: 'Brand', group: 'color', value: '#123F38' },
  { id: 'color.brand-strong', label: 'Brand (strong)', group: 'color', value: '#0A2A25' },
  { id: 'color.on-brand', label: 'Text on brand color', group: 'color', value: '#FFFFFF' },
  { id: 'color.accent', label: 'Accent', group: 'color', value: '#D09A3C' },
  { id: 'color.inverse', label: 'Dark sections', group: 'color', value: '#0D2B2F' },
  { id: 'color.on-inverse', label: 'Text on dark sections', group: 'color', value: '#F3F7F1' },
  { id: 'color.border', label: 'Border', group: 'color', value: '#AEBBB0' },
  { id: 'color.focus', label: 'Keyboard focus outline', group: 'color', value: '#1D4DB5' },
  { id: 'color.error', label: 'Errors', group: 'color', value: '#9B2429' },
  { id: 'color.error-on-inverse', label: 'Errors on dark sections', group: 'color', value: '#FF9C96' },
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

  // The evidence field: the wide ground beside the rail in a page's opening, and the one that takes its place where the
  // opening is itself dark. Bramwell's own; its components fall back to the dark section and card colours.
  { id: 'color.field', label: 'Evidence field', group: 'color', value: '#0D2B2F', description: "The ground of the wide field beside an opening's text: its index, steps or figures." },
  { id: 'color.on-field', label: 'Text on the evidence field', group: 'color', value: '#F3F7F1' },
  { id: 'color.field-mark', label: 'Numbers on the evidence field', group: 'color', value: '#D09A3C' },
  { id: 'color.plate', label: 'Evidence field on dark openings', group: 'color', value: '#F5F8F3', description: 'The ground the field takes when the opening around it is dark.' },
  { id: 'color.on-plate', label: 'Text on that field', group: 'color', value: '#0E2A2D' },
  { id: 'color.door', label: 'Second route', group: 'color', value: '#D09A3C', description: 'The ground of every second door, where an opening sends two kinds of visitor two ways.' },
  { id: 'color.on-door', label: 'Text on the second route', group: 'color', value: '#0D2B2F' },

  // The closing call to action: the last ground of most pages, above the dark footer.
  { id: 'color.close', label: 'Closing band', group: 'color', value: '#123F38' },
  { id: 'color.on-close', label: 'Text on the closing band', group: 'color', value: '#FFFFFF' },
  { id: 'color.close-mark', label: 'Mark on the closing band', group: 'color', value: '#D09A3C' },

  // The introduction at the head of an inner page: a light ground in most looks, the opening's own colour in the loud ones.
  { id: 'color.intro', label: 'Page introduction', group: 'color', value: '#D3DDD3' },
  { id: 'color.on-intro', label: 'Text on the page introduction', group: 'color', value: '#0E2A2D' },
  { id: 'color.intro-mark', label: 'Mark on the page introduction', group: 'color', value: '#D09A3C' },

  // Font families
  { id: 'font.body', label: 'Body font', group: 'font', value: "'IBM Plex Sans Variable', 'IBM Plex Sans', system-ui, -apple-system, 'Segoe UI', sans-serif" },
  { id: 'font.display', label: 'Display font', group: 'font', value: "'IBM Plex Sans Variable', 'IBM Plex Sans', system-ui, -apple-system, 'Segoe UI', sans-serif" },

  // Text styles
  { id: 'text.display', label: 'Display', group: 'text', value: { family: display, size: 'clamp(2.5rem, 1.67rem + 3.7vw, 4.75rem)', lineHeight: '1.02', weight: 600, tracking: '-0.035em' } },
  { id: 'text.h1', label: 'Heading 1', group: 'text', value: { family: display, size: 'clamp(2.25rem, 1.65rem + 2.7vw, 3.875rem)', lineHeight: '1.06', weight: 600, tracking: '-0.032em' } },
  { id: 'text.h2', label: 'Heading 2', group: 'text', value: { family: display, size: 'clamp(1.75rem, 1.4rem + 1.5vw, 2.625rem)', lineHeight: '1.12', weight: 600, tracking: '-0.026em' } },
  { id: 'text.h3', label: 'Heading 3', group: 'text', value: { family: body, size: 'clamp(1.3125rem, 1.16rem + 0.7vw, 1.75rem)', lineHeight: '1.2', weight: 600, tracking: '-0.016em' } },
  // A subheading inside text (posts, text blocks): a step above the text around it, so its size is in em, and its
  // font, leading, spacing and case are the surrounding text's until a site sets its own.
  {
    id: 'text.h4',
    label: 'Heading 4',
    group: 'text',
    value: { family: 'inherit', size: '1.05em', lineHeight: 'inherit', weight: 600, tracking: 'inherit', transform: 'inherit' }
  },
  { id: 'text.lead', label: 'Lead', group: 'text', value: { family: body, size: 'clamp(1.0625rem, 1.02rem + 0.22vw, 1.1875rem)', lineHeight: '1.5', weight: 400, tracking: '-0.005em' } },
  { id: 'text.body', label: 'Body', group: 'text', value: { family: body, size: 'clamp(1rem, 0.97rem + 0.12vw, 1.0625rem)', lineHeight: '1.55', weight: 400, tracking: '0em' } },
  { id: 'text.small', label: 'Small', group: 'text', value: { family: body, size: '0.9375rem', lineHeight: '1.45', weight: 400, tracking: '0em' } },
  { id: 'text.eyebrow', label: 'Eyebrow', group: 'text', value: { family: body, size: '0.9375rem', lineHeight: '1.4', weight: 600, tracking: '-0.002em', transform: 'none' } },
  { id: 'text.stat', label: 'Statistic', group: 'text', value: { family: display, size: 'clamp(2.75rem, 2rem + 2.6vw, 4.25rem)', lineHeight: '1', weight: 600, tracking: '-0.04em' } },
  // Bramwell's own: the numbers of its index, its steps and its openings, in tabular figures.
  { id: 'text.numeral', label: 'Index number', group: 'text', value: { family: display, size: 'clamp(1.125rem, 1.04rem + 0.36vw, 1.375rem)', lineHeight: '1.2', weight: 500, tracking: '-0.01em' }, description: 'The number beside a service, a step or a row of an opening.' },
  {
    id: 'text.button',
    label: 'Button label',
    group: 'text',
    value: { family: body, size: '0.9375rem', lineHeight: '1.2', weight: 600, tracking: '0em', transform: 'none' },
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
  { id: 'space.section', label: 'Section', group: 'space', value: 'clamp(3.75rem, 2.6rem + 4.2vw, 6rem)' },

  // Containers
  { id: 'container.reading', label: 'Reading width', group: 'container', value: '720px' },
  { id: 'container.content', label: 'Content width', group: 'container', value: '1200px' },
  { id: 'container.gutter', label: 'Page gutter', group: 'container', value: 'clamp(1.25rem, 0.8rem + 1.8vw, 2rem)' },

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
    value: { token: 'space.xl' },
    description: 'The space between grid columns. Follows XL spacing until it is given a value of its own.'
  },

  // Radii
  { id: 'radius.sm', label: 'Small', group: 'radius', value: '2px' },
  { id: 'radius.md', label: 'Medium', group: 'radius', value: '2px' },
  { id: 'radius.lg', label: 'Large', group: 'radius', value: '2px' },
  { id: 'radius.pill', label: 'Pill', group: 'radius', value: '999px' },
  {
    id: 'radius.button',
    label: 'Button corners',
    group: 'radius',
    value: { token: 'radius.sm' },
    description: 'The corners of every button the theme draws. Follows Small until it is given a value of its own.'
  },
  {
    id: 'space.heading-width',
    label: 'Heading width',
    group: 'space',
    value: '100%',
    description: 'How wide headings are drawn, from 75% (condensed) to 100%. Works with IBM Plex Sans.'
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
  { id: 'shadow.sm', label: 'Small', group: 'shadow', value: '0 1px 2px rgb(13 43 47 / 0.06), 0 1px 1px rgb(13 43 47 / 0.04)' },
  { id: 'shadow.md', label: 'Medium', group: 'shadow', value: '0 8px 24px -10px rgb(13 43 47 / 0.16), 0 2px 4px rgb(13 43 47 / 0.05)' },
  { id: 'shadow.lg', label: 'Large', group: 'shadow', value: '0 24px 48px -18px rgb(13 43 47 / 0.26), 0 6px 14px -6px rgb(13 43 47 / 0.1)' }
];
