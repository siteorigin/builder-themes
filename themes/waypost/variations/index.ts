/**
 * Waypost's style variations: five places, five characters, each the same design (a panorama meeting a solid panel,
 * ruled facts, Playfair Display at one weight over Inter) in its own ground, scale, edges and measures. Countryside is a
 * linen frame with an olive action; Coastal a saturated sea-glass panel; Headland white with a lichen key column; City
 * Residence mineral white under a navy bar, square and tight; Slate a dark page with limestone lettering. The unvaried
 * theme is a look of its own too, in pale limestone. Font roles never change.
 *
 * Applying a variation sets its tokens over the site's current values, so each is completed below with Waypost's own
 * value for every token any of them sets, and every pair in contrast.ts still reads in each of them.
 */
import type { StyleVariation } from '@catalogue/content';
import { styleVariation } from '@catalogue/content-dsl';
import { WAYPOST_TOKENS } from '../tokens';

const display = { token: 'font.display' };
const body = { token: 'font.body' };

/** The three colours a surface needs: its ground, its text and its button's fill and label. */
const header = (ground: string, text: string, action: string, actionText: string) => ({
  'color.header': ground,
  'color.header-text': text,
  'color.header-action': action,
  'color.header-action-text': actionText
});
const panel = (ground: string, text: string, muted: string, accent: string, action: string, actionText: string) => ({
  'color.panel': ground,
  'color.panel-text': text,
  'color.panel-muted': muted,
  'color.panel-accent': accent,
  'color.panel-action': action,
  'color.panel-action-text': actionText
});
const intro = (ground: string, text: string) => ({ 'color.intro': ground, 'color.intro-text': text });
const key = (ground: string, text: string) => ({ 'color.key': ground, 'color.key-text': text });

const VARIATIONS: StyleVariation[] = [
  styleVariation({
    id: 'coastal',
    name: 'Coastal',
    description: 'Saturated: a deep sea-glass title panel with pale lettering over a very light stone page, full-width panoramas and large headings, with a warm sand label. For cottages, coast and water.',
    tags: ['coastal', 'teal', 'saturated', 'sea', 'sea-glass'],
    tokens: {
      'color.background': '#f6f7f3',
      'color.surface-alt': '#e1ebe7',
      'color.text': '#12333b',
      'color.muted': '#4c6166',
      'color.brand': '#105767',
      'color.brand-strong': '#0b3f4b',
      'color.accent': '#e6c084',
      'color.inverse': '#0b3a45',
      'color.on-inverse': '#e9f7f3',
      'color.border': '#c3d2ce',
      'color.sand': '#d0e3dc',
      ...header('#f6f7f3', '#12333b', '#0b3f4b', '#ffffff'),
      ...panel('#105767', '#f0fbf8', '#cbe5df', '#f0d29b', '#e0faf4', '#0b3f4b'),
      ...intro('#105767', '#f0fbf8'),
      ...key('#e0faf4', '#0b3f4b')
    }
  }),
  styleVariation({
    id: 'countryside',
    name: 'Countryside',
    description: 'Light and warm: a linen frame round the panorama and under the title, ivory content, an olive button and spacious sections. For country houses, inns and rural places.',
    tags: ['countryside', 'linen', 'olive', 'warm', 'rural'],
    tokens: {
      'color.background': '#fcf9ee',
      'color.surface-alt': '#f3ecd6',
      'color.text': '#2a3122',
      'color.muted': '#5a5c46',
      'color.brand': '#384820',
      'color.brand-strong': '#283516',
      'color.accent': '#d3a06c',
      'color.inverse': '#28321c',
      'color.on-inverse': '#f5f0df',
      'color.border': '#d9d1b6',
      'color.sand': '#ebe1bf',
      ...header('#ebe1bf', '#232b18', '#384820', '#fbf7e6'),
      ...panel('#ebe1bf', '#232b18', '#54573d', '#5b4a1e', '#384820', '#fbf7e6'),
      ...intro('#ebe1bf', '#232b18'),
      ...key('#384820', '#f5f0df'),
      'radius.button': '4px',
      'space.panorama-inset': '24px',
      'space.panel-lift': '72px',
      'space.panel-inset': '40px'
    }
  }),
  styleVariation({
    id: 'headland',
    name: 'Headland',
    description: 'Bright and open: a white page, pine-green ink and a tall lichen-green key column, with plain sentence-case labels. For tours, trails and days outdoors.',
    tags: ['headland', 'lichen', 'green', 'white', 'outdoor', 'bright'],
    tokens: {
      'color.background': '#ffffff',
      'color.surface-alt': '#f0f3de',
      'color.text': '#14302a',
      'color.muted': '#4f615a',
      'color.brand': '#17493d',
      'color.brand-strong': '#0f352c',
      'color.accent': '#d3db8e',
      'color.inverse': '#14302a',
      'color.on-inverse': '#f4f7e8',
      'color.border': '#cdd7c9',
      'color.sand': '#e2e9b9',
      ...header('#ffffff', '#14302a', '#17493d', '#ffffff'),
      ...panel('#ffffff', '#14302a', '#4f615a', '#2a6450', '#17493d', '#ffffff'),
      ...intro('#cfd982', '#14302a'),
      ...key('#cfd982', '#14302a'),
      'text.eyebrow': { family: body, size: '0.9375rem', lineHeight: '1.4', weight: 600, tracking: '0em', transform: 'none' }
    }
  }),
  styleVariation({
    id: 'city',
    name: 'City Residence',
    description: 'Crisp and compact: a navy bar over mineral white, square edges, strong ledger rules, a smaller, tighter title and closer sections for dense listings. For agents and town addresses.',
    tags: ['city', 'urban', 'navy', 'white', 'square', 'compact'],
    tokens: {
      'color.background': '#ffffff',
      'color.surface-alt': '#f0f1f4',
      'color.text': '#161c28',
      'color.muted': '#545b69',
      'color.brand': '#1c3564',
      'color.brand-strong': '#122545',
      'color.accent': '#cdb487',
      'color.inverse': '#14213c',
      'color.on-inverse': '#f1f3f8',
      'color.border': '#d0d5de',
      'color.sand': '#e2e6ed',
      ...header('#1c3564', '#ffffff', '#ffffff', '#1c3564'),
      ...panel('#f0f1f4', '#14213c', '#4d5566', '#1c3564', '#1c3564', '#ffffff'),
      ...intro('#1c3564', '#ffffff'),
      ...key('#1c3564', '#ffffff'),
      'text.display': { family: display, size: 'clamp(2.5rem, 1.35rem + 3.6vw, 4.5rem)', lineHeight: '1.04', weight: 500, tracking: '-0.03em' },
      'text.h1': { family: display, size: 'clamp(2.125rem, 1.5rem + 2.1vw, 3.25rem)', lineHeight: '1.08', weight: 500, tracking: '-0.026em' },
      'text.h2': { family: display, size: 'clamp(1.875rem, 1.45rem + 1.4vw, 2.5rem)', lineHeight: '1.14', weight: 500, tracking: '-0.022em' },
      'text.eyebrow': { family: body, size: '0.75rem', lineHeight: '1.4', weight: 600, tracking: '0.08em', transform: 'uppercase' },
      'radius.sm': '0px',
      'radius.md': '0px',
      'radius.lg': '0px',
      'border.ledger': '2px solid var(--so-color-text)',
      'space.section': 'clamp(2.75rem, 2.5rem + 1.25vw, 3.5rem)',
      'space.panel-lift': '48px',
      'space.panel-inset': '24px'
    }
  }),
  styleVariation({
    id: 'slate',
    name: 'Slate',
    description: 'Dark: a blue-grey slate page with limestone lettering and buttons, square edges and fine pale rules, so pictures and plans stand out. For new developments, penthouses and evening places.',
    tags: ['slate', 'dark', 'limestone', 'architectural', 'evening'],
    tokens: {
      'color.background': '#1e2c35',
      'color.surface': '#2a3a44',
      'color.surface-alt': '#263640',
      'color.text': '#f1ede3',
      'color.muted': '#b9c4c6',
      'color.brand': '#e8dabd',
      'color.brand-strong': '#f6ecd6',
      'color.on-brand': '#1e2c35',
      'color.accent': '#dcc193',
      'color.inverse': '#131e25',
      'color.on-inverse': '#f1ede3',
      'color.border': '#4a5b65',
      'color.sand': '#34454f',
      'color.focus': '#f2c879',
      'color.error': '#ffb1a8',
      'color.sky': '#e8dabd',
      'color.sky-light': '#f1ede3',
      'color.sky-text': '#1e2c35',
      'color.sky-action': '#263640',
      'color.sky-action-text': '#f1ede3',
      ...header('#1e2c35', '#f1ede3', '#e8dabd', '#1e2c35'),
      ...panel('#1e2c35', '#f1ede3', '#b9c4c6', '#dcc193', '#e8dabd', '#1e2c35'),
      ...intro('#1e2c35', '#f1ede3'),
      ...key('#e8dabd', '#1e2c35'),
      'text.display': { family: display, size: 'clamp(2.5rem, 1.15rem + 4.7vw, 5.25rem)', lineHeight: '1.05', weight: 500, tracking: '-0.012em' },
      'text.eyebrow': { family: body, size: '0.75rem', lineHeight: '1.4', weight: 500, tracking: '0.16em', transform: 'uppercase' },
      'radius.sm': '0px',
      'radius.md': '0px',
      'radius.lg': '0px',
      'space.section': 'clamp(3rem, 2.2rem + 2.8vw, 4.5rem)'
    }
  })
];

/** Every token any variation sets, at Waypost's own value: what a variation that leaves one out goes back to. */
const RESET = Object.fromEntries(
  [...new Set(VARIATIONS.flatMap((v) => Object.keys(v.tokens)))].map((id) => [id, WAYPOST_TOKENS.find((t) => t.id === id)!.value])
);

export const WAYPOST_VARIATIONS: StyleVariation[] = VARIATIONS.map((v) => ({ ...v, tokens: { ...RESET, ...v.tokens } }));
