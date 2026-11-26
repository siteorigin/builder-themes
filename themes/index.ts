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
import { processSteps } from './foundation/process-steps';
import { featuresBento } from './foundation/bento';
import { featuresAlternating } from './foundation/alternating-features';
import { logoStrip, team, testimonials } from './foundation/people';
import { contact, cta, faq, pricing, pricingToggle } from './foundation/conversion';
import { footer, header } from './foundation/shell';
import { contactForm, signupForm } from './foundation/form';
import { dataTable } from './foundation/table';
import { pricingCompare } from './foundation/pricing-compare';
import { siteSearch } from './foundation/search';
import { video, videoBlock } from './foundation/video';
import { calloutBox, featureCard, statCard, testimonialCard } from './foundation/blocks';
import { downloadList } from './foundation/download';
import { factList } from './foundation/facts';
import { makeAltPack } from './foundation-alt';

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
  featuresBento,
  mediaSplit,
  featuresAlternating,
  tabsShowcase,
  stepsMedia,
  processSteps,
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
  downloadList,
  factList,
  signupForm,
  videoBlock
]);

/** Development-only: an alternate implementation of the same contracts, for exercising theme switches. */
export const FOUNDATION_ALT_PACK: AuthoredPack = makeAltPack(FOUNDATION_PACK);

/** The shipped theme, then the development fixture that exercises theme switching against it. */
export const THEMES: AuthoredPack[] = [FOUNDATION_PACK, FOUNDATION_ALT_PACK];
