/** Octavo's tokens: ivory paper, charcoal ink, a clear vermilion and three cover inks, with Source Sans 3 for headlines and navigation and Source Serif 4 for reading. */
import type { TokenDef } from '@shared/types';

const display = { token: 'font.display' };
const body = { token: 'font.body' };

export const OCTAVO_TOKENS: TokenDef[] = [
  // Colors: ivory paper, charcoal ink, one vermilion for links, subscription actions and the selected topic.
  { id: 'color.background', label: 'Background', group: 'color', value: '#fff9eb' },
  { id: 'color.surface', label: 'Cards and panels', group: 'color', value: '#fffdf6' },
  { id: 'color.surface-alt', label: 'Alternate background', group: 'color', value: '#f5ebd5' },
  { id: 'color.text', label: 'Primary text', group: 'color', value: '#1d1b1a' },
  { id: 'color.muted', label: 'Muted text', group: 'color', value: '#5f574d' },
  { id: 'color.brand', label: 'Brand', group: 'color', value: '#b5361b' },
  { id: 'color.brand-strong', label: 'Brand (strong)', group: 'color', value: '#872511' },
  { id: 'color.on-brand', label: 'Text on brand color', group: 'color', value: '#fffaf0' },
  { id: 'color.accent', label: 'Accent', group: 'color', value: '#f2b04b' },
  { id: 'color.inverse', label: 'Dark sections', group: 'color', value: '#1d1b1a' },
  { id: 'color.on-inverse', label: 'Text on dark sections', group: 'color', value: '#fff9eb' },
  { id: 'color.border', label: 'Border', group: 'color', value: '#dccfb5' },
  { id: 'color.focus', label: 'Keyboard focus outline', group: 'color', value: '#1b5fd1' },
  { id: 'color.error', label: 'Errors', group: 'color', value: '#b3261e' },
  { id: 'color.error-on-inverse', label: 'Errors on dark sections', group: 'color', value: '#ff8a80' },
  // Cover inks: the flat fields an opening is printed on, each with the ink set on it. They belong to the illustrations
  // (a lead story's headline panel, the ground behind a book, a newsletter's promise), never to ordinary sections.
  { id: 'color.cover', label: 'Cover ink 1', group: 'color', value: '#b5361b', description: 'The field under a lead story’s headline, and the first of the three cover inks.' },
  { id: 'color.on-cover', label: 'Text on cover ink 1', group: 'color', value: '#fff9eb' },
  { id: 'color.cover-2', label: 'Cover ink 2', group: 'color', value: '#12454b', description: 'The field behind a book, and the second of the three cover inks.' },
  { id: 'color.on-cover-2', label: 'Text on cover ink 2', group: 'color', value: '#fff9eb' },
  { id: 'color.cover-3', label: 'Cover ink 3', group: 'color', value: '#f2ab32', description: 'The third of the three cover inks, for any section set to it.' },
  { id: 'color.on-cover-3', label: 'Text on cover ink 3', group: 'color', value: '#1d1b1a' },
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

  // Font families: Source Sans 3 sets headlines, navigation, labels and metadata; Source Serif 4 sets everything that is read at length.
  { id: 'font.body', label: 'Reading font', group: 'font', value: "'Source Serif 4 Variable', 'Source Serif 4', Georgia, 'Times New Roman', serif" },
  { id: 'font.display', label: 'Heading font', group: 'font', value: "'Source Sans 3 Variable', 'Source Sans 3', system-ui, -apple-system, 'Segoe UI', sans-serif" },

  // Text styles. Headlines are heavy, tight and sans, cut to stand beside an illustration; reading text is a serif at 19px.
  { id: 'text.display', label: 'Lead headline', group: 'text', value: { family: display, size: 'clamp(2.375rem, 1.74rem + 2.75vw, 4.125rem)', lineHeight: '1', weight: 800, tracking: '-0.03em' } },
  // A title set in the reading face on a book jacket or in the sky of a landscape.
  { id: 'text.book', label: 'Book title', group: 'text', value: { family: body, size: 'clamp(4rem, 3rem + 4.75vw, 7.125rem)', lineHeight: '0.9', weight: 500, tracking: '-0.03em' } },
  { id: 'text.h1', label: 'Heading 1', group: 'text', value: { family: display, size: 'clamp(2.25rem, 1.72rem + 2.35vw, 3.75rem)', lineHeight: '1.02', weight: 800, tracking: '-0.028em' } },
  { id: 'text.h2', label: 'Heading 2', group: 'text', value: { family: display, size: 'clamp(1.7rem, 1.46rem + 1.05vw, 2.375rem)', lineHeight: '1.08', weight: 800, tracking: '-0.022em' } },
  { id: 'text.h3', label: 'Heading 3', group: 'text', value: { family: display, size: 'clamp(1.3rem, 1.24rem + 0.28vw, 1.5rem)', lineHeight: '1.16', weight: 700, tracking: '-0.012em' } },
  // A subheading inside text: a step above the text around it, in the sans family so it restores scanning structure.
  { id: 'text.h4', label: 'Heading 4', group: 'text', value: { family: display, size: '1.06em', lineHeight: '1.3', weight: 700, tracking: '-0.005em', transform: 'none' } },
  { id: 'text.lead', label: 'Deck', group: 'text', value: { family: body, size: 'clamp(1.1875rem, 1.12rem + 0.32vw, 1.4rem)', lineHeight: '1.42', weight: 400, tracking: '-0.005em' } },
  { id: 'text.body', label: 'Body', group: 'text', value: { family: body, size: 'clamp(1.0625rem, 0.98rem + 0.42vw, 1.1875rem)', lineHeight: '1.65', weight: 400, tracking: '0em' } },
  { id: 'text.small', label: 'Metadata', group: 'text', value: { family: display, size: '0.9375rem', lineHeight: '1.45', weight: 400, tracking: '0em' } },
  // Topics and labels are set as words, not as tracked capitals: bold, in the vermilion, close to the headline they name.
  { id: 'text.eyebrow', label: 'Kicker', group: 'text', value: { family: display, size: '0.9375rem', lineHeight: '1.3', weight: 700, tracking: '0em', transform: 'none' } },
  { id: 'text.stat', label: 'Statistic', group: 'text', value: { family: display, size: 'clamp(2.5rem, 1.9rem + 2.2vw, 3.75rem)', lineHeight: '1', weight: 800, tracking: '-0.03em' } },
  {
    id: 'text.button',
    label: 'Button label',
    group: 'text',
    value: { family: display, size: '1rem', lineHeight: '1.2', weight: 700, tracking: '0em', transform: 'none' },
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
  { id: 'space.section', label: 'Section', group: 'space', value: 'clamp(2.5rem, 2.1rem + 1.75vw, 3.5rem)' },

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

  // Radii: square, pictures and panels alike. Rules and space do the separating, not rounded cards.
  { id: 'radius.sm', label: 'Small', group: 'radius', value: '0px' },
  { id: 'radius.md', label: 'Medium', group: 'radius', value: '0px' },
  { id: 'radius.lg', label: 'Large', group: 'radius', value: '0px' },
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
  { id: 'border.masthead', label: 'Masthead rule', group: 'border', value: '4px solid var(--so-color-text)', description: 'The heavy line that closes the masthead: the strongest edge on the page.' },
  { id: 'shadow.sm', label: 'Small', group: 'shadow', value: '0 1px 0 rgb(36 34 30 / 0.05)' },
  { id: 'shadow.md', label: 'Medium', group: 'shadow', value: '0 6px 16px -10px rgb(36 34 30 / 0.22), 0 1px 3px rgb(36 34 30 / 0.07)' },
  { id: 'shadow.lg', label: 'Large', group: 'shadow', value: '0 22px 44px -22px rgb(36 34 30 / 0.34), 0 6px 14px -8px rgb(36 34 30 / 0.14)' }
];
