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
    description: 'Warm stationery: a cream ground, umber ink and fine brown rules, medium-weight headings, wide gutters and generous space. The quietest of the looks.',
    tags: ['warm', 'cream', 'brown', 'quiet', 'airy'],
    tokens: {
      'color.background': '#FBF2DE',
      'color.surface': '#FFFCF3',
      'color.surface-alt': '#F3E6C9',
      'color.text': '#2B2318',
      'color.muted': '#63553F',
      'color.brand': '#604720',
      'color.brand-strong': '#432F12',
      'color.accent': '#B8863C',
      'color.inverse': '#33261A',
      'color.on-inverse': '#FBF2DE',
      'color.border': '#CFBC95',
      'color.field': '#604720',
      'color.on-field': '#FBF2DE',
      'color.field-mark': '#EEDDB8',
      'color.plate': '#FBF2DE',
      'color.on-plate': '#2B2318',
      'color.close': '#604720',
      'color.on-close': '#FFFCF3',
      'color.close-mark': '#B8863C',
      'color.intro': '#F3E6C9',
      'color.on-intro': '#2B2318',
      'color.intro-mark': '#B8863C',
      'color.door': '#604720',
      'color.on-door': '#FBF2DE',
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
    description: 'Technical and close-set: a broad blue-grey ground, deep navy evidence and squared dark controls, with heavier headings at a smaller size, tight gutters and shorter sections.',
    tags: ['cool', 'blue', 'navy', 'technical', 'dense'],
    tokens: {
      'color.background': '#C2D6E5',
      'color.surface': '#F2F7FB',
      'color.surface-alt': '#DBE7F0',
      'color.text': '#0B1F37',
      'color.muted': '#2F465D',
      'color.brand': '#153657',
      'color.brand-strong': '#0B223B',
      'color.accent': '#E7A33A',
      'color.inverse': '#0B1F37',
      'color.on-inverse': '#EAF3FA',
      'color.border': '#8AA6BC',
      'color.focus': '#123FA6',
      'color.error': '#8C1B22',
      'color.field': '#153657',
      'color.on-field': '#F0F6FB',
      'color.field-mark': '#9CC6E8',
      'color.plate': '#E9F1F7',
      'color.on-plate': '#0B1F37',
      'color.close': '#153657',
      'color.on-close': '#F0F6FB',
      'color.close-mark': '#E7A33A',
      'color.intro': '#AFC8DB',
      'color.on-intro': '#0B1F37',
      'color.intro-mark': '#153657',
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
    description: 'Dark: a graphite ground with pale lettering set large and light, reversed rules, a brass evidence field and brass actions, with room around everything.',
    tags: ['dark', 'graphite', 'brass', 'industrial'],
    tokens: {
      'color.background': '#24272A',
      'color.surface': '#383E42',
      'color.surface-alt': '#31363A',
      'color.text': '#F4F0E6',
      'color.muted': '#B9B7AE',
      'color.brand': '#E5D2A1',
      'color.brand-strong': '#F3E7C6',
      'color.on-brand': '#1C1F22',
      'color.accent': '#D9A93F',
      'color.inverse': '#16181A',
      'color.on-inverse': '#F4F0E6',
      'color.border': '#50565B',
      'color.focus': '#9CC4FF',
      'color.error': '#FF9C96',
      'color.field': '#E5D2A1',
      'color.on-field': '#1C1F22',
      'color.field-mark': '#5E4710',
      'color.plate': '#E5D2A1',
      'color.on-plate': '#1C1F22',
      'color.close': '#E5D2A1',
      'color.on-close': '#1C1F22',
      'color.close-mark': '#1C1F22',
      'color.intro': '#16181A',
      'color.on-intro': '#F4F0E6',
      'color.intro-mark': '#D9A93F',
      'color.door': '#F4F0E6',
      'color.on-door': '#1C1F22',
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
      'color.close-mark': '#17170F',
      'color.intro': '#FFD23F',
      'color.on-intro': '#17170F',
      'color.intro-mark': '#17170F',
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
    description: 'Loud and direct: persimmon openings and closings under near-black ink, very large condensed headings, black and blush doors, thick button edges and short sections.',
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
      'color.close-mark': '#F4703F',
      'color.intro': '#F4703F',
      'color.on-intro': '#1E110C',
      'color.intro-mark': '#1E110C',
      'color.door': '#FFE1CE',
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
    description: 'Deep and unhurried: olive-green openings with pale straw plates and papers, regular-weight headings with open leading, softened corners and long sections.',
    tags: ['olive', 'green', 'straw', 'calm', 'saturated'],
    tokens: {
      'color.background': '#F5F3E3',
      'color.surface': '#FFFEF7',
      'color.surface-alt': '#E8EBD2',
      'color.text': '#252C14',
      'color.muted': '#535A3D',
      'color.brand': '#3E4F1D',
      'color.brand-strong': '#2A3711',
      'color.accent': '#C4B04A',
      'color.inverse': '#36431B',
      'color.on-inverse': '#F7F6E2',
      'color.border': '#C1C49F',
      'color.field': '#36431B',
      'color.on-field': '#F7F6E2',
      'color.field-mark': '#D9CB6A',
      'color.plate': '#E6DC8E',
      'color.on-plate': '#252C14',
      'color.close': '#E6DC8E',
      'color.on-close': '#252C14',
      'color.close-mark': '#36431B',
      'color.intro': '#36431B',
      'color.on-intro': '#F7F6E2',
      'color.intro-mark': '#C4B04A',
      'color.door': '#D9CB6A',
      'color.on-door': '#252C14',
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
