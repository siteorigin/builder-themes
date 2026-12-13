/**
 * Bramwell's style variations: the same prospectus for a different firm. Each sets only Bramwell's own tokens, keeps IBM
 * Plex Sans, and changes the ground, the evidence field, the weight and size of the display type and how closely the
 * page is set; every pair in contrast.ts still reads in each. Each of the theme's site kits ships in a look of its own.
 *
 * Applying a variation sets its tokens over the site's current values, so one chosen after another would keep what
 * the first set and the second leaves out. Each variation is therefore completed below with Bramwell's own value for
 * every token any of them sets.
 */
import type { StyleVariation } from '@catalogue/content';
import { styleVariation } from '@catalogue/content-dsl';
import { BRAMWELL_TOKENS } from '../tokens';

const display = { token: 'font.display' };
const body = { token: 'font.body' };

/** The four heading styles at one weight, each at its own size: what sets a look's type apart from the next. */
const headings = (weight: number, tracking: string, displaySize: string, h1: string, h2: string, h3: string, leading = '1.02') => ({
  'text.display': { family: display, size: displaySize, lineHeight: leading, weight, tracking },
  'text.h1': { family: display, size: h1, lineHeight: '1.06', weight, tracking },
  'text.h2': { family: display, size: h2, lineHeight: '1.12', weight, tracking },
  'text.h3': { family: body, size: h3, lineHeight: '1.2', weight, tracking: '-0.012em' }
});

const VARIATIONS: StyleVariation[] = [
  styleVariation({
    id: 'paper',
    name: 'Paper',
    description: 'Hushed stationery: a cool stone ground, walnut ink and fine rules, medium-weight headings, wide gutters and generous space. The quietest of the looks.',
    tags: ['stone', 'walnut', 'brown', 'quiet', 'airy'],
    tokens: {
      'color.background': '#EDEBE6',
      'color.surface': '#FBFAF8',
      'color.surface-alt': '#DFDBD4',
      'color.text': '#231B18',
      'color.muted': '#594F49',
      'color.brand': '#4A3028',
      'color.brand-strong': '#301D17',
      'color.accent': '#BB8858',
      'color.inverse': '#2A1E1A',
      'color.on-inverse': '#F5F1EB',
      'color.border': '#BDB5AB',
      'color.field': '#43302A',
      'color.on-field': '#F5F1EB',
      'color.field-mark': '#DFC3A6',
      'color.plate': '#FBFAF8',
      'color.on-plate': '#231B18',
      'color.close': '#2A1E1A',
      'color.on-close': '#F5F1EB',
      'color.intro': '#DFDBD4',
      'color.on-intro': '#231B18',
      'color.door': '#43302A',
      'color.on-door': '#F5F1EB',
      ...headings(500, '-0.03em', 'clamp(2.375rem, 1.65rem + 3.2vw, 4.25rem)', 'clamp(2.125rem, 1.6rem + 2.3vw, 3.5rem)', 'clamp(1.75rem, 1.45rem + 1.3vw, 2.5rem)', 'clamp(1.3125rem, 1.2rem + 0.5vw, 1.625rem)', '1.06'),
      'text.button': { family: body, size: '0.875rem', lineHeight: '1.2', weight: 500, tracking: '0.005em', transform: 'none' },
      'text.eyebrow': { family: body, size: '0.9375rem', lineHeight: '1.4', weight: 500, tracking: '0em', transform: 'none' },
      'grid.gutter': '40px',
      'space.section': 'clamp(4rem, 2.6rem + 5.4vw, 7rem)',
      'radius.sm': '0px',
      'radius.md': '0px',
      'radius.lg': '0px'
    }
  }),
  styleVariation({
    id: 'slate',
    name: 'Slate',
    description: 'Technical and close-set: an ice-blue ground, a white register ruled in navy and squared dark controls, with heavier headings at a smaller size, tight gutters and shorter sections.',
    tags: ['cool', 'ice blue', 'navy', 'technical', 'dense'],
    tokens: {
      'color.background': '#D5E2EC',
      'color.surface': '#F8FBFD',
      'color.surface-alt': '#E8EFF5',
      'color.text': '#0B1F37',
      'color.muted': '#364B5F',
      'color.brand': '#153657',
      'color.brand-strong': '#0B223B',
      'color.accent': '#E7A33A',
      'color.inverse': '#0B1F37',
      'color.on-inverse': '#EAF3FA',
      'color.border': '#9AB0C1',
      'color.focus': '#123FA6',
      'color.error': '#8C1B22',
      'color.field': '#F8FBFD',
      'color.on-field': '#0B1F37',
      'color.field-mark': '#1E5A9C',
      'color.plate': '#F8FBFD',
      'color.on-plate': '#0B1F37',
      'color.close': '#153657',
      'color.on-close': '#F0F6FB',
      'color.intro': '#B9CFDF',
      'color.on-intro': '#0B1F37',
      'color.door': '#E7A33A',
      'color.on-door': '#0B1F37',
      ...headings(650, '-0.03em', 'clamp(2.375rem, 1.7rem + 2.9vw, 4rem)', 'clamp(2.125rem, 1.65rem + 2vw, 3.375rem)', 'clamp(1.625rem, 1.35rem + 1.2vw, 2.25rem)', 'clamp(1.25rem, 1.15rem + 0.45vw, 1.5rem)'),
      'grid.gutter': '24px',
      'space.section': 'clamp(3.25rem, 2.4rem + 3.4vw, 5rem)',
      'radius.sm': '0px',
      'radius.md': '0px',
      'radius.lg': '0px'
    }
  }),
  styleVariation({
    id: 'charcoal',
    name: 'Charcoal',
    description: 'Dark and cold: a graphite ground with pale lettering set large and light, a silver evidence field and silver actions, with no warm colour anywhere and room around everything.',
    tags: ['dark', 'graphite', 'silver', 'industrial'],
    tokens: {
      'color.background': '#25292D',
      'color.surface': '#3A4046',
      'color.surface-alt': '#31363B',
      'color.text': '#F1F4F6',
      'color.muted': '#B6BEC4',
      'color.brand': '#DDE4E8',
      'color.brand-strong': '#F4F7F9',
      'color.on-brand': '#16191C',
      'color.accent': '#8FB6CC',
      'color.inverse': '#16191C',
      'color.on-inverse': '#F1F4F6',
      'color.border': '#535A61',
      'color.focus': '#9CC4FF',
      'color.error': '#FF9C96',
      'color.field': '#D3DBE0',
      'color.on-field': '#16191C',
      'color.field-mark': '#3A5365',
      'color.plate': '#D3DBE0',
      'color.on-plate': '#16191C',
      'color.close': '#D3DBE0',
      'color.on-close': '#16191C',
      'color.intro': '#16191C',
      'color.on-intro': '#F1F4F6',
      'color.door': '#F1F4F6',
      'color.on-door': '#16191C',
      ...headings(500, '-0.022em', 'clamp(2.5rem, 1.6rem + 4vw, 4.875rem)', 'clamp(2.25rem, 1.65rem + 2.7vw, 3.875rem)', 'clamp(1.75rem, 1.4rem + 1.5vw, 2.625rem)', 'clamp(1.3125rem, 1.16rem + 0.7vw, 1.75rem)'),
      'space.section': 'clamp(4rem, 2.7rem + 5vw, 6.75rem)',
      'shadow.sm': '0 1px 2px rgb(0 0 0 / 0.4)',
      'shadow.md': '0 10px 28px -10px rgb(0 0 0 / 0.6)',
      'shadow.lg': '0 26px 56px -18px rgb(0 0 0 / 0.7)'
    }
  }),
  styleVariation({
    id: 'ledger',
    name: 'Ledger',
    description: 'Crisp and bright: a white page, near-black ink and a large field of legal-pad yellow, with bold compact headings, black actions and square edges.',
    tags: ['white', 'yellow', 'black', 'bright', 'bold'],
    tokens: {
      'color.background': '#FFFFFF',
      'color.surface': '#FBFAF4',
      'color.surface-alt': '#F5F1DF',
      'color.text': '#17170F',
      'color.muted': '#55554A',
      'color.brand': '#17170F',
      'color.brand-strong': '#34342A',
      'color.accent': '#F2BF1D',
      'color.inverse': '#17170F',
      'color.on-inverse': '#FFFFFF',
      'color.border': '#CBC8B4',
      'color.field': '#FFD23F',
      'color.on-field': '#17170F',
      'color.field-mark': '#17170F',
      'color.plate': '#FFD23F',
      'color.on-plate': '#17170F',
      'color.close': '#FFD23F',
      'color.on-close': '#17170F',
      'color.intro': '#FFD23F',
      'color.on-intro': '#17170F',
      'color.door': '#17170F',
      'color.on-door': '#FFFFFF',
      ...headings(700, '-0.04em', 'clamp(2.5rem, 1.7rem + 3.5vw, 4.625rem)', 'clamp(2.25rem, 1.65rem + 2.5vw, 3.75rem)', 'clamp(1.75rem, 1.4rem + 1.4vw, 2.5rem)', 'clamp(1.25rem, 1.12rem + 0.6vw, 1.625rem)', '0.98'),
      'radius.sm': '0px',
      'radius.md': '0px',
      'radius.lg': '0px'
    }
  }),
  styleVariation({
    id: 'signal',
    name: 'Signal',
    description: 'Loud and direct: persimmon against near-black, two halves of one opening, very large condensed headings, thick button edges and short sections. Sections set to Dark are persimmon.',
    tags: ['persimmon', 'orange', 'condensed', 'loud', 'saturated'],
    tokens: {
      'color.background': '#FFF3EA',
      'color.surface': '#FFFFFF',
      'color.surface-alt': '#FFE1CE',
      'color.text': '#1E110C',
      'color.muted': '#654A3E',
      'color.brand': '#1E110C',
      'color.brand-strong': '#4A2415',
      'color.accent': '#5C1404',
      'color.inverse': '#F4703F',
      'color.on-inverse': '#1E110C',
      'color.error-on-inverse': '#3D0509',
      'color.border': '#DDB9A5',
      'color.field': '#1E110C',
      'color.on-field': '#FFF3EA',
      'color.field-mark': '#F4703F',
      'color.plate': '#1E110C',
      'color.on-plate': '#FFF3EA',
      'color.close': '#1E110C',
      'color.on-close': '#FFF3EA',
      'color.intro': '#F4703F',
      'color.on-intro': '#1E110C',
      'color.door': '#F4703F',
      'color.on-door': '#1E110C',
      ...headings(700, '-0.03em', 'clamp(3rem, 1.75rem + 5.4vw, 6.375rem)', 'clamp(2.625rem, 1.75rem + 3.9vw, 5rem)', 'clamp(2rem, 1.5rem + 2.1vw, 3.25rem)', 'clamp(1.5rem, 1.35rem + 0.7vw, 1.9375rem)', '0.92'),
      'space.heading-width': '75%',
      'space.button-secondary-edge': '2px',
      'space.section': 'clamp(3.5rem, 2.5rem + 3.6vw, 5.25rem)',
      'radius.sm': '0px',
      'radius.md': '0px',
      'radius.lg': '0px'
    }
  }),
  styleVariation({
    id: 'evergreen',
    name: 'Evergreen',
    description: 'Deep and unhurried: bottle green stepping down to mint on a clean cool page, regular-weight headings with open leading, softened corners and long sections.',
    tags: ['bottle green', 'mint', 'cool', 'calm', 'airy'],
    tokens: {
      'color.background': '#F3F7F4',
      'color.surface': '#FFFFFF',
      'color.surface-alt': '#DDEBE2',
      'color.text': '#10291F',
      'color.muted': '#46604F',
      'color.brand': '#0F5A3D',
      'color.brand-strong': '#0A3F2B',
      'color.accent': '#3DBB80',
      'color.inverse': '#0F3D2C',
      'color.on-inverse': '#EFF8F2',
      'color.border': '#AFC7B8',
      'color.field': '#0F4A34',
      'color.on-field': '#EFF8F2',
      'color.field-mark': '#8FD3AE',
      'color.plate': '#BDE3CC',
      'color.on-plate': '#10291F',
      'color.close': '#BDE3CC',
      'color.on-close': '#10291F',
      'color.intro': '#0F4A34',
      'color.on-intro': '#EFF8F2',
      'color.door': '#8FD3AE',
      'color.on-door': '#10291F',
      ...headings(400, '-0.028em', 'clamp(2.5rem, 1.65rem + 3.8vw, 4.75rem)', 'clamp(2.25rem, 1.65rem + 2.6vw, 3.875rem)', 'clamp(1.75rem, 1.4rem + 1.5vw, 2.625rem)', 'clamp(1.3125rem, 1.16rem + 0.7vw, 1.75rem)', '1.08'),
      'space.section': 'clamp(4rem, 2.7rem + 5.2vw, 7rem)',
      'radius.sm': '6px',
      'radius.md': '6px',
      'radius.lg': '6px'
    }
  })
];

/** Every token any variation sets, at Bramwell's own value: what a variation that leaves one out goes back to. */
const RESET = Object.fromEntries(
  [...new Set(VARIATIONS.flatMap((v) => Object.keys(v.tokens)))].map((id) => [id, BRAMWELL_TOKENS.find((t) => t.id === id)!.value])
);

export const BRAMWELL_VARIATIONS: StyleVariation[] = VARIATIONS.map((v) => ({ ...v, tokens: { ...RESET, ...v.tokens } }));
