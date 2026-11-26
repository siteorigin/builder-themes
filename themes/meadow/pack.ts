/**
 * Meadow: a warm, calm theme for small local businesses (cafés, bakeries, florists, clinics, trades and studios), for
 * the places people walk into, and for the owner who wants the site to feel like the shop: friendly and grown-up,
 * never cute. The Soft mood (DESIGN §2) on a linen page: Lora headings over Plus Jakarta Sans, a terracotta brand, oat
 * soft sections, a deep moss for the one dark band, soft corners and warm-tinted shadows.
 *
 * Its signature moves, beside Foundation's restrained serif studio, Editorial's magazine hairlines and Signal's
 * geometric bento: the split hero's picture stands in an arch (a shop window, a doorway), and every section label is
 * written rather than stamped, set in the heading face in sentence case instead of small tracked capitals. Secondary
 * actions are a soft tint, never a second outline beside the filled one.
 *
 * It implements Foundation's component contracts (see ./components) with its own tokens, fonts, stylesheet and
 * assistant guidance, so a site can switch between the themes and keep everything it holds.
 */
import { createPack } from '@catalogue/dsl';
import type { AuthoredPack } from '@catalogue/pack';
import { foundationArticleTemplate } from '../foundation/article';
import { MEADOW_TOKENS } from './tokens';
import { MEADOW_BASE_CSS } from './base.css';
import { MEADOW_CONTRAST_PAIRS } from './contrast';
import { MEADOW_FONTS } from './fonts';
import { MEADOW_EXAMPLES, MEADOW_GUIDANCE } from './ai-profile';
import { meadowRestyle } from './components';

/** Meadow, built over the authored Foundation pack whose contracts it implements. */
export function makeMeadowPack(foundation: AuthoredPack): AuthoredPack {
  const meadow = createPack({
    id: 'meadow',
    name: 'Meadow',
    version: '0.1.0',
    license: 'MIT-0',
    description: 'Warm and calm, for cafés, bakeries, florists, clinics and trades: Lora headings, a terracotta brand and arched pictures.',
    tokens: MEADOW_TOKENS,
    contrastPairs: MEADOW_CONTRAST_PAIRS,
    baseCss: MEADOW_BASE_CSS,
    fonts: MEADOW_FONTS,
    // Built from the site's tokens, so it reads as Meadow without a layout of its own.
    articleTemplate: foundationArticleTemplate(),
    aiProfile: { guidance: MEADOW_GUIDANCE, examples: MEADOW_EXAMPLES }
  });
  return meadow.define(foundation.components.map((d) => meadowRestyle(meadow.adopt(d))));
}
