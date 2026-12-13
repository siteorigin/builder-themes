/**
 * Tenure's tokens: the theme as designed. One oxblood, deep enough to be a material: it is the plaque, the nameplates,
 * the closing panel and the footer. Around it, ivory and linen grounds and a warm dark ink. EB Garamond, a little above
 * regular weight, carries every heading, figure, name and quotation; Source Sans 3 carries reading and the interface.
 * Edges are square (2px) and nothing floats but a menu or a dialog. BRIEF.md has the reasons; variations/ holds the
 * other looks.
 */
import type { TokenDef } from '@shared/types';

const display = { token: 'font.display' };
const body = { token: 'font.body' };

export const TENURE_TOKENS: TokenDef[] = [
  // Colours. One warm neutral family and one oxblood: the deep grounds, actions, links, labels and figures.
  { id: 'color.background', label: 'Background (ivory)', group: 'color', value: '#fbf7f0' },
  { id: 'color.surface', label: 'Fields and menus', group: 'color', value: '#fffdf9' },
  { id: 'color.surface-alt', label: 'Alternate background (linen)', group: 'color', value: '#efe5d8' },
  { id: 'color.text', label: 'Primary text (ink)', group: 'color', value: '#2a1c1a' },
  { id: 'color.muted', label: 'Muted text (stone)', group: 'color', value: '#695650' },
  { id: 'color.brand', label: 'Brand (oxblood)', group: 'color', value: '#6a222c' },
  { id: 'color.brand-strong', label: 'Brand (deep oxblood)', group: 'color', value: '#511c24' },
  { id: 'color.on-brand', label: 'Text on brand color', group: 'color', value: '#fbf1e7' },
  { id: 'color.accent', label: 'Accent (on deep grounds)', group: 'color', value: '#e5c5a6' },
  { id: 'color.inverse', label: 'Deep grounds (plaque, footer)', group: 'color', value: '#511c24' },
  { id: 'color.on-inverse', label: 'Text on deep grounds', group: 'color', value: '#fbf1e7' },
  { id: 'color.border', label: 'Hairline', group: 'color', value: '#ddcfbf' },
  { id: 'color.focus', label: 'Keyboard focus outline', group: 'color', value: '#2a1c1a' },
  { id: 'color.error', label: 'Errors', group: 'color', value: '#a4261d' },
  { id: 'color.error-on-inverse', label: 'Errors on deep grounds', group: 'color', value: '#ffb8ad' },
  // Site styles follows token references when checking contrast. Its colour reader cannot follow var() inside a mix,
  // so each look supplies its hover swatch (88% light ink on the deep ground, or the lighter brass in Graphite).
  { id: 'color.button-inverse', label: 'Button on deep grounds', group: 'color', value: { token: 'color.on-inverse' } },
  { id: 'color.on-button-inverse', label: 'Button text on deep grounds', group: 'color', value: { token: 'color.inverse' } },
  { id: 'color.button-inverse-hover', label: 'Button hover on deep grounds', group: 'color', value: '#e7d7d0' },
  {
    id: 'color.button-secondary',
    label: 'Secondary button',
    group: 'color',
    value: 'currentColor',
    description: 'The text of every secondary (outlined) button. Follows the text around it until it is given a color.'
  },
  {
    // Tenure's control edge: the "line" colour, a warm stone that clears 3:1 on ivory and linen, where the decorative
    // hairline (color.border) would not.
    id: 'color.button-secondary-edge',
    label: 'Secondary button edge',
    group: 'color',
    value: 'color-mix(in srgb, currentColor 58%, transparent)',
    description: "The edge of every secondary button. A softer shade of the button's text until it is given a color."
  },

  // Font families
  { id: 'font.body', label: 'Body font', group: 'font', value: "'Source Sans 3 Variable', 'Source Sans 3', system-ui, -apple-system, 'Segoe UI', sans-serif" },
  { id: 'font.display', label: 'Display font', group: 'font', value: "'EB Garamond Variable', 'EB Garamond', Garamond, 'Iowan Old Style', Georgia, serif" },

  // Text styles. Garamond is small on the body, so its sizes run larger than another serif's would for the same
  // presence, with tight leading and a weight a little above regular. Labels are sentence case, never tracked capitals.
  { id: 'text.display', label: 'Display', group: 'text', value: { family: display, size: 'clamp(2.375rem, 1.6rem + 3.5vw, 4.5rem)', lineHeight: '1.02', weight: 470, tracking: '-0.016em' } },
  { id: 'text.h1', label: 'Heading 1', group: 'text', value: { family: display, size: 'clamp(2.375rem, 1.65rem + 3.1vw, 4.25rem)', lineHeight: '1.04', weight: 470, tracking: '-0.016em' } },
  { id: 'text.h2', label: 'Heading 2', group: 'text', value: { family: display, size: 'clamp(2.125rem, 1.6rem + 2.15vw, 3.5rem)', lineHeight: '1.06', weight: 470, tracking: '-0.012em' } },
  { id: 'text.h3', label: 'Heading 3', group: 'text', value: { family: display, size: 'clamp(1.5rem, 1.38rem + 0.5vw, 1.8125rem)', lineHeight: '1.18', weight: 470, tracking: '-0.004em' } },
  {
    id: 'text.h4',
    label: 'Heading 4',
    group: 'text',
    value: { family: display, size: '1.4375rem', lineHeight: '1.25', weight: 500, tracking: '0em', transform: 'none' }
  },
  { id: 'text.lead', label: 'Lead', group: 'text', value: { family: body, size: 'clamp(1.1875rem, 1.12rem + 0.28vw, 1.3125rem)', lineHeight: '1.5', weight: 400, tracking: '0em' } },
  // 18px reading text: the audience is mostly 40 to 70.
  { id: 'text.body', label: 'Body', group: 'text', value: { family: body, size: '1.125rem', lineHeight: '1.6', weight: 400, tracking: '0em' } },
  // 16px: ledgers, captions, attributions and disclosures, never smaller (disclosures must read, not hide).
  { id: 'text.small', label: 'Small', group: 'text', value: { family: body, size: '1rem', lineHeight: '1.45', weight: 400, tracking: '0em' } },
  { id: 'text.eyebrow', label: 'Eyebrow', group: 'text', value: { family: body, size: '1.0625rem', lineHeight: '1.35', weight: 600, tracking: '0em', transform: 'none' } },
  // The figure: a serif number over its caption, in the figures strip and the ledgers.
  { id: 'text.stat', label: 'Statistic', group: 'text', value: { family: display, size: 'clamp(3.75rem, 2.9rem + 3.4vw, 5.75rem)', lineHeight: '0.9', weight: 470, tracking: '-0.025em' } },
  {
    id: 'text.button',
    label: 'Button label',
    group: 'text',
    value: { family: body, size: '1.0625rem', lineHeight: '1.2', weight: 600, tracking: '0em', transform: 'none' },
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
  // 60px on phones to 120px wide.
  { id: 'space.section', label: 'Section', group: 'space', value: 'clamp(3.75rem, 2.5rem + 5.5vw, 7.5rem)' },

  // The plaque's own material: how far its words stand from its edge, and the line engraved just inside it. A variation
  // sets both, so each look cuts its plaque differently. Components read them with a fallback.
  { id: 'space.plaque', label: 'Plaque inset', group: 'space', value: 'clamp(1.5rem, 0.95rem + 2.4vw, 2.75rem)', description: 'The room between a plaque\u2019s edge and its words.' },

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
  { id: 'border.plaque', label: 'Plaque line', group: 'border', value: '0 solid transparent', description: 'A fine line engraved just inside the edge of a plaque. None until it is given a width.' },
  { id: 'shadow.sm', label: 'Small', group: 'shadow', value: '0 1px 2px rgb(42 28 26 / 0.06), 0 1px 1px rgb(42 28 26 / 0.04)' },
  { id: 'shadow.md', label: 'Medium', group: 'shadow', value: '0 12px 28px -14px rgb(42 28 26 / 0.2), 0 2px 6px rgb(42 28 26 / 0.06)' },
  { id: 'shadow.lg', label: 'Large', group: 'shadow', value: '0 28px 56px -22px rgb(42 28 26 / 0.3), 0 8px 18px -8px rgb(42 28 26 / 0.12)' }
];
