import type { TokenDef } from '@shared/types';

const display = { token: 'font.display' };
const body = { token: 'font.body' };

export const FOUNDATION_TOKENS: TokenDef[] = [
  // Colors
  { id: 'color.background', label: 'Background', group: 'color', value: '#f8f3ea' },
  { id: 'color.surface', label: 'Cards and panels', group: 'color', value: '#fffdf8' },
  { id: 'color.surface-alt', label: 'Alternate background', group: 'color', value: '#efe5d4' },
  { id: 'color.text', label: 'Primary text', group: 'color', value: '#1b2420' },
  { id: 'color.muted', label: 'Muted text', group: 'color', value: '#565a50' },
  { id: 'color.brand', label: 'Brand', group: 'color', value: '#174f43' },
  { id: 'color.brand-strong', label: 'Brand (strong)', group: 'color', value: '#0f3a31' },
  { id: 'color.on-brand', label: 'Text on brand color', group: 'color', value: '#fffaf0' },
  { id: 'color.accent', label: 'Accent', group: 'color', value: '#d3a25a' },
  { id: 'color.inverse', label: 'Dark sections', group: 'color', value: '#10332b' },
  { id: 'color.on-inverse', label: 'Text on dark sections', group: 'color', value: '#f6eddd' },
  { id: 'color.border', label: 'Border', group: 'color', value: '#ddd0ba' },
  { id: 'color.focus', label: 'Keyboard focus outline', group: 'color', value: '#2158d0' },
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

  // The picture frame: the coloured surround (a mat, as a framer cuts one) the featured picture of a section sits in, its
  // corners, its hairline and its one soft shadow. Every framed picture reads these, so a site restyles them together.
  {
    id: 'color.mat',
    label: 'Picture surround',
    group: 'color',
    value: '#dfc59d',
    description: 'Frames featured pictures and invitations. Also fills the featured post, the soft opening with an image and the form in the picture surround.'
  },
  {
    id: 'color.mat-soft',
    label: 'Soft picture surround',
    group: 'color',
    value: '#dfc59d',
    description: 'Frames pictures on the alternate background. In Business it also colors the card strips, the invitation and the details on the worktop.'
  },
  {
    id: 'color.mat-strong',
    label: 'Drawing ink',
    group: 'color',
    value: { token: 'color.brand' },
    description: 'The strong color in drawings, including the worktop on the Business contact page. Keep it distinct from the soft picture surround. It follows Brand until you choose a color.'
  },

  // The notebook page a featured post is written on: the rules under its words and the margin they start from, which the
  // picture is pasted across a little askew. A site without them has a plain card.
  {
    id: 'color.sheet-rule',
    label: 'Notebook rules',
    group: 'color',
    value: 'transparent',
    description: 'The lines and margin of the notebook in a featured post. Use a quiet tint behind the writing, or leave transparent for plain paper.'
  },

  // Font families
  { id: 'font.body', label: 'Body font', group: 'font', value: "'Inter Variable', 'Inter', system-ui, -apple-system, 'Segoe UI', sans-serif" },
  { id: 'font.display', label: 'Display font', group: 'font', value: "'Fraunces Variable', 'Fraunces', Georgia, 'Times New Roman', serif" },

  // Text styles
  // REVIEW.md D4: one factor, two thirds, from a page's opening (text.display, 72 px from 1280) to its section headings
  // (text.h2, 48); text.h1 is the step between, for an opening that shares its row or carries a long line.
  { id: 'text.display', label: 'Display', group: 'text', value: { family: display, size: 'clamp(2.5rem, 1.718rem + 3.478vw, 4.5rem)', lineHeight: '1.04', weight: 530, tracking: '-0.03em' } },
  { id: 'text.h1', label: 'Heading 1', group: 'text', value: { family: display, size: 'clamp(2.25rem, 1.712rem + 2.391vw, 3.625rem)', lineHeight: '1.06', weight: 530, tracking: '-0.026em' } },
  { id: 'text.h2', label: 'Heading 2', group: 'text', value: { family: display, size: 'clamp(1.875rem, 1.435rem + 1.957vw, 3rem)', lineHeight: '1.1', weight: 530, tracking: '-0.02em' } },
  { id: 'text.h3', label: 'Heading 3', group: 'text', value: { family: display, size: '1.4375rem', lineHeight: '1.25', weight: 560, tracking: '-0.015em' } },
  // A subheading inside text (posts, text blocks): a step above the text around it, so its size is in em, and its
  // font, leading, spacing and case are the surrounding text's until a site sets its own.
  {
    id: 'text.h4',
    label: 'Heading 4',
    group: 'text',
    value: { family: 'inherit', size: '1.05em', lineHeight: 'inherit', weight: 600, tracking: 'inherit', transform: 'inherit' }
  },
  { id: 'text.lead', label: 'Lead', group: 'text', value: { family: body, size: 'clamp(1.125rem, 1.05rem + 0.3vw, 1.3125rem)', lineHeight: '1.55', weight: 400, tracking: '-0.005em' } },
  { id: 'text.body', label: 'Body', group: 'text', value: { family: body, size: '1.0625rem', lineHeight: '1.6', weight: 400, tracking: '-0.011em' } },
  { id: 'text.small', label: 'Small', group: 'text', value: { family: body, size: '0.875rem', lineHeight: '1.5', weight: 400, tracking: '0em' } },
  { id: 'text.eyebrow', label: 'Eyebrow', group: 'text', value: { family: body, size: '0.875rem', lineHeight: '1.35', weight: 560, tracking: '0.08em', transform: 'uppercase' } },
  { id: 'text.stat', label: 'Statistic', group: 'text', value: { family: display, size: 'clamp(2.75rem, 2rem + 2.6vw, 4.25rem)', lineHeight: '1', weight: 530, tracking: '-0.03em' } },
  {
    id: 'text.button',
    label: 'Button label',
    group: 'text',
    value: { family: body, size: '0.97rem', lineHeight: '1.2', weight: 560, tracking: '-0.005em', transform: 'none' },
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
  { id: 'space.section', label: 'Section', group: 'space', value: 'clamp(4rem, 2.9rem + 4.6vw, 7rem)' },
  {
    id: 'space.mat',
    label: 'Picture surround width',
    group: 'space',
    value: '0px',
    description: 'How much of the surround shows on each side of a featured picture.'
  },
  {
    id: 'space.sheet-margin',
    label: 'Notebook margin',
    group: 'space',
    value: '0px',
    description: 'How far the words of a featured post that opens a page stand in from its margin line. The wider it is, the more its picture tilts.'
  },
  {
    id: 'space.hero',
    label: 'Opening height',
    group: 'space',
    value: 'clamp(2rem, 1rem + 3.9vw, 4.25rem)',
    description: 'The room above and below the words and picture a page opens with.'
  },
  {
    id: 'ratio.hero',
    label: 'Opening picture shape',
    group: 'container',
    value: '8 / 7',
    description: 'Width to height of the picture beside the words a page opens with, from desktop up.'
  },

  // Containers
  { id: 'container.reading', label: 'Reading width', group: 'container', value: '720px' },
  { id: 'container.content', label: 'Content width', group: 'container', value: '1200px' },
  { id: 'container.gutter', label: 'Page gutter', group: 'container', value: 'clamp(1.25rem, 0.8rem + 2.4vw, 2.5rem)' },

  // The site grid: the columns and the space between them that sections lay out on and Studio's column grid
  // shows. Studio has no group of its own for them yet, so the count sits with the page widths and the gutter
  // with the spacing sizes (docs/studio-gaps.md). The count is the desktop one: a section that lays out on it narrows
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
  { id: 'radius.sm', label: 'Small', group: 'radius', value: '6px' },
  { id: 'radius.md', label: 'Medium', group: 'radius', value: '12px' },
  { id: 'radius.lg', label: 'Large', group: 'radius', value: '22px' },
  {
    id: 'radius.frame',
    label: 'Picture surround corners',
    group: 'radius',
    value: '10px',
    description: 'The outer corners of the surround of a featured picture, a featured post and the closing invitation.'
  },
  { id: 'radius.picture', label: 'Picture corners', group: 'radius', value: '10px', description: 'The corners of a picture inside its surround, and of the pictures in a gallery.' },
  { id: 'radius.pill', label: 'Pill', group: 'radius', value: '999px' },
  {
    id: 'radius.button',
    label: 'Button corners',
    group: 'radius',
    value: { token: 'radius.pill' },
    description: 'The corners of every button the theme draws. Follows Pill until it is given a value of its own.'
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
  { id: 'border.mat', label: 'Picture surround edge', group: 'border', value: '1px solid transparent', description: 'The line round the surround of a featured picture. None shows until it is given a color.' },
  { id: 'shadow.frame', label: 'Picture surround', group: 'shadow', value: 'none', description: 'The one soft shadow under a featured picture.' },
  { id: 'shadow.sm', label: 'Small', group: 'shadow', value: '0 1px 2px rgb(20 24 22 / 0.06), 0 1px 1px rgb(20 24 22 / 0.04)' },
  { id: 'shadow.md', label: 'Medium', group: 'shadow', value: '0 10px 30px -12px rgb(20 24 22 / 0.18), 0 2px 6px rgb(20 24 22 / 0.05)' },
  { id: 'shadow.lg', label: 'Large', group: 'shadow', value: '0 30px 60px -20px rgb(20 24 22 / 0.28), 0 8px 20px -8px rgb(20 24 22 / 0.12)' }
];
