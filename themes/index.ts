/**
 * The themes authored in this repository. `npm run build` builds them into the release files SiteOrigin Builder
 * loads; tests register them directly.
 */
import type { AuthoredPack } from '@catalogue/pack';
import { FOUNDATION } from './foundation/pack';
import { heroCentered, heroSplit, pageIntro } from './foundation/heroes';
import { heroScreenshot } from './foundation/screenshot-hero';
import { articleHeader, carousel, container, featuresGrid, gallery, mediaSplit, newsList, pageList, splitLayout, stats, stepsMedia, tabsShowcase, textSection } from './foundation/content';
import { blogFeatured, blogGrid, blogList } from './foundation/blog';
import { logoStrip, team, testimonials } from './foundation/people';
import { contact, cta, faq, pricing, pricingToggle } from './foundation/conversion';
import { footer, header } from './foundation/shell';
import { contactForm, signupForm } from './foundation/form';
import { dataTable } from './foundation/table';
import { pricingCompare } from './foundation/pricing-compare';
import { siteSearch } from './foundation/search';
import { video, videoBlock } from './foundation/video';
import { calloutBox, featureCard, statCard, testimonialCard } from './foundation/blocks';
import { makeAltPack } from './foundation-alt';
import { makeEditorialPack } from './editorial';
import { makeSignalPack } from './signal/pack';
import { makeMeadowPack } from './meadow/pack';

export const FOUNDATION_PACK: AuthoredPack = FOUNDATION.define([
  header,
  footer,
  heroCentered,
  heroSplit,
  heroScreenshot,
  pageIntro,
  articleHeader,
  logoStrip,
  featuresGrid,
  mediaSplit,
  tabsShowcase,
  stepsMedia,
  textSection,
  stats,
  testimonials,
  team,
  pricing,
  pricingToggle,
  pricingCompare,
  dataTable,
  faq,
  pageList,
  newsList,
  blogFeatured,
  blogGrid,
  blogList,
  gallery,
  carousel,
  video,
  cta,
  contact,
  contactForm,
  siteSearch,
  container,
  splitLayout,
  // Blocks: compact components that go inside a column, a grid cell or a component's slot.
  featureCard,
  statCard,
  testimonialCard,
  calloutBox,
  signupForm,
  videoBlock
]);

/** Editorial: the same contracts with magazine typography, hairline rules and asymmetric layouts. */
export const EDITORIAL_PACK: AuthoredPack = makeEditorialPack(FOUNDATION_PACK);

/** Signal: Foundation's contracts in a contemporary geometric design (see ./signal). */
export const SIGNAL_PACK: AuthoredPack = makeSignalPack(FOUNDATION_PACK);

/** Meadow: Foundation's contracts, warm and calm for small local businesses (see ./meadow). */
export const MEADOW_PACK: AuthoredPack = makeMeadowPack(FOUNDATION_PACK);

/** Development-only: an alternate implementation of the same contracts, for exercising theme switches. */
export const FOUNDATION_ALT_PACK: AuthoredPack = makeAltPack(FOUNDATION_PACK);

/** Shipped themes, then development fixtures. */
export const THEMES: AuthoredPack[] = [FOUNDATION_PACK, EDITORIAL_PACK, SIGNAL_PACK, MEADOW_PACK, FOUNDATION_ALT_PACK];
