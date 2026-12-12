/*
 * Broadsheet's tokens: ink on a cool off-white paper with one masthead red, Newsreader for headlines and reading text,
 * Libre Franklin for every label (the added `font.label`), square corners, and one faint shadow for the surface that floats.
 */
import type { TokenDef } from '@shared/types';

const display = { token: 'font.display' };
const body = { token: 'font.body' };
const label = { token: 'font.label' };

export const BROADSHEET_TOKENS: TokenDef[] = [
  // Colors: ink on paper, one red for kickers, the active section and links in prose; the accent is that red lightened
  // for labels on the dark ground.
  { id: 'color.background', label: 'Background', group: 'color', value: '#f4f4f1' },
  { id: 'color.surface', label: 'Cards and panels', group: 'color', value: '#fafaf8' },
  { id: 'color.surface-alt', label: 'Alternate background', group: 'color', value: '#e8e8e4' },
  { id: 'color.text', label: 'Primary text', group: 'color', value: '#17181a' },
  { id: 'color.muted', label: 'Muted text', group: 'color', value: '#54575b' },
  { id: 'color.brand', label: 'Brand', group: 'color', value: '#b4231a' },
  { id: 'color.brand-strong', label: 'Brand (strong)', group: 'color', value: '#8e1b14' },
  { id: 'color.on-brand', label: 'Text on brand color', group: 'color', value: '#fbfbf9' },
  { id: 'color.accent', label: 'Accent', group: 'color', value: '#e2695e' },
  { id: 'color.inverse', label: 'Dark sections', group: 'color', value: '#141518' },
  { id: 'color.on-inverse', label: 'Text on dark sections', group: 'color', value: '#ededea' },
  { id: 'color.border', label: 'Border', group: 'color', value: '#c8c8c4' },
  { id: 'color.focus', label: 'Keyboard focus outline', group: 'color', value: { token: 'color.brand' } },
  // A headline or a plain link under the pointer. Ink only, whose brand color is its ink, answers in a softer ink.
  { id: 'color.link-hover', label: 'Plain link under the pointer', group: 'color', value: { token: 'color.brand' } },
  { id: 'color.error', label: 'Errors', group: 'color', value: '#a3160f' },
  { id: 'color.error-on-inverse', label: 'Errors on dark sections', group: 'color', value: '#ff8f85' },

  // Font families: Newsreader carries headlines and reading text; Libre Franklin labels.
  { id: 'font.body', label: 'Body font', group: 'font', value: "'Newsreader Variable', 'Newsreader', Georgia, 'Times New Roman', serif" },
  { id: 'font.display', label: 'Display font', group: 'font', value: "'Newsreader Variable', 'Newsreader', Georgia, 'Times New Roman', serif" },
  {
    id: 'font.label',
    label: 'Label font',
    group: 'font',
    value: "'Libre Franklin Variable', 'Libre Franklin', system-ui, -apple-system, 'Segoe UI', sans-serif",
    description: 'Kickers, bylines, datelines, navigation, buttons, captions and form labels.'
  },

  // Text styles
  { id: 'text.display', label: 'Display', group: 'text', value: { family: display, size: 'clamp(2.75rem, 1.2rem + 5.6vw, 4.5rem)', lineHeight: '1', weight: 620, tracking: '-0.022em' } },
  // The front page's lead story (blog.featured set all in type): between Display and Heading 1, as large as it can stand
  // over a 14 px label (REVIEW.md D7's check), in two or three lines beside the editor's note.
  { id: 'text.headline', label: 'Lead headline', group: 'text', value: { family: display, size: 'clamp(2.6rem, 1.35rem + 4.6vw, 4.25rem)', lineHeight: '1.03', weight: 620, tracking: '-0.021em' } },
  { id: 'text.h1', label: 'Heading 1', group: 'text', value: { family: display, size: 'clamp(2.3rem, 1.4rem + 3.2vw, 3.75rem)', lineHeight: '1.04', weight: 620, tracking: '-0.017em' } },
  { id: 'text.h2', label: 'Heading 2', group: 'text', value: { family: display, size: 'clamp(2.05rem, 1.3rem + 1.8vw, 2.6rem)', lineHeight: '1.1', weight: 620, tracking: '-0.012em' } },
  // The headline of a story set two across: between the section's heading and an index's titles.
  { id: 'text.story', label: 'Story headline', group: 'text', value: { family: display, size: 'clamp(1.6rem, 1.3rem + 0.9vw, 2.05rem)', lineHeight: '1.14', weight: 620, tracking: '-0.01em' } },
  { id: 'text.h3', label: 'Heading 3', group: 'text', value: { family: display, size: 'clamp(1.25rem, 1.15rem + 0.4vw, 1.45rem)', lineHeight: '1.28', weight: 600, tracking: '-0.004em' } },
  { id: 'text.lead', label: 'Lead', group: 'text', value: { family: body, size: 'clamp(1.2rem, 1.08rem + 0.5vw, 1.45rem)', lineHeight: '1.45', weight: 400, tracking: '0em' } },
  { id: 'text.body', label: 'Body', group: 'text', value: { family: body, size: 'clamp(1.125rem, 1.07rem + 0.25vw, 1.25rem)', lineHeight: '1.6', weight: 400, tracking: '0em' } },
  { id: 'text.small', label: 'Small', group: 'text', value: { family: label, size: '0.875rem', lineHeight: '1.45', weight: 400, tracking: '0.005em' } },
  // A form's field label (REVIEW.md D20): the label face at 16 px, whose x-height matches the reading face's 20 px
  // in the field beneath it, so the question reads at the size of the answer; a step between small print and body.
  { id: 'text.label', label: 'Form label', group: 'text', value: { family: label, size: '1rem', lineHeight: '1.45', weight: 600, tracking: '0.005em' } },
  { id: 'text.eyebrow', label: 'Eyebrow', group: 'text', value: { family: label, size: '0.875rem', lineHeight: '1.3', weight: 650, tracking: '0.09em', transform: 'uppercase' } },
  { id: 'text.stat', label: 'Statistic', group: 'text', value: { family: display, size: 'clamp(2rem, 1.55rem + 1.6vw, 2.9rem)', lineHeight: '1.04', weight: 600, tracking: '-0.012em' } },
  {
    id: 'text.button',
    label: 'Button label',
    group: 'text',
    value: { family: label, size: '0.8rem', lineHeight: '1.2', weight: 650, tracking: '0.07em', transform: 'uppercase' },
    description: "The label of every button the theme draws. Its size sets the button's size too: the padding is in em."
  },

  // Spacing
  { id: 'space.2xs', label: '2XS', group: 'space', value: '4px' },
  { id: 'space.xs', label: 'XS', group: 'space', value: '8px' },
  { id: 'space.sm', label: 'Small', group: 'space', value: '12px' },
  { id: 'space.md', label: 'Medium', group: 'space', value: '16px' },
  { id: 'space.lg', label: 'Large', group: 'space', value: '24px' },
  { id: 'space.xl', label: 'XL', group: 'space', value: '36px' },
  { id: 'space.2xl', label: '2XL', group: 'space', value: '56px' },
  { id: 'space.3xl', label: '3XL', group: 'space', value: '88px' },
  { id: 'space.section', label: 'Section', group: 'space', value: 'clamp(5.5rem, 2.3rem + 4.8vw, 7rem)' },

  // Containers: a reading measure of about 76 characters of Newsreader at 20 px (REVIEW.md D4), a wide front page.
  { id: 'container.reading', label: 'Reading width', group: 'container', value: '40rem' },
  { id: 'container.content', label: 'Content width', group: 'container', value: '1240px' },
  { id: 'container.gutter', label: 'Page gutter', group: 'container', value: 'clamp(1.25rem, 0.8rem + 2.4vw, 2.75rem)' },

  // The site grid sections lay out on (REVIEW.md D18): twelve columns, which every Broadsheet grid divides, and a gutter
  // at the item tier, so entries sit as far apart side by side as one above another.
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
    value: { token: 'space.2xl' },
    description: 'The space between grid columns. Follows 2XL spacing, the gap between items, until it is given a value of its own.'
  },

  // Radii: square. Pill stays a true pill so other themes' components still draw.
  { id: 'radius.sm', label: 'Small', group: 'radius', value: '0px' },
  { id: 'radius.md', label: 'Medium', group: 'radius', value: '0px' },
  { id: 'radius.lg', label: 'Large', group: 'radius', value: '0px' },
  { id: 'radius.pill', label: 'Pill', group: 'radius', value: '999px' },
  {
    id: 'radius.button',
    label: 'Button corners',
    group: 'radius',
    value: '0px',
    description: 'The corners of every button the theme draws: square, like the rest of the page.'
  },

  // Borders and shadows: hairlines; one faint shadow, for the surface that floats.
  { id: 'border.default', label: 'Standard border', group: 'border', value: '1px solid var(--so-color-border)' },
  { id: 'border.strong', label: 'Strong border', group: 'border', value: '1px solid var(--so-color-text)' },
  // The theme's identifying edge: the vertical rule between two columns of type, and the masthead's hairline. A style
  // variation draws it firmer or fainter.
  { id: 'border.column', label: 'Column rule', group: 'border', value: '1px solid color-mix(in srgb, currentColor 20%, transparent)' },
  // A rule across the page between one section and the next: none in the theme, whose sections part by space and ground.
  // Ink only, which has no second ground to part them by, draws one.
  { id: 'space.join', label: 'Space under a section rule', group: 'space', value: '0px' },
  { id: 'border.section', label: 'Rule between sections', group: 'border', value: '0px solid transparent' },
  { id: 'shadow.sm', label: 'Small', group: 'shadow', value: 'none' },
  { id: 'shadow.md', label: 'Medium', group: 'shadow', value: '0 14px 30px -18px rgb(23 24 26 / 0.2), 0 1px 3px rgb(23 24 26 / 0.06)' },
  { id: 'shadow.lg', label: 'Large', group: 'shadow', value: { token: 'shadow.md' }, description: 'The same faint shadow as Medium: Broadsheet has one elevation.' }
];
