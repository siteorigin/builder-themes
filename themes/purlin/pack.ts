/** Purlin's identity, tokens, base CSS, fonts, content and assistant profile. Its component modules are written with these helpers. */
import { createPack } from '@catalogue/dsl';
import { PURLIN_TOKENS } from './tokens';
import { PURLIN_BASE_CSS } from './base.css';
import { PURLIN_CONTRAST_PAIRS } from './contrast';
import { PURLIN_FONTS } from './fonts';
import { PURLIN_EXAMPLES } from './ai-examples';
import { PURLIN_CONTENT } from './content';

export const PURLIN = createPack({
  id: "purlin",
  name: "Purlin",
  version: '0.1.0',
  license: "MIT-0",
  description: "A practical theme for local trades and service businesses: plumbers, electricians, heating and cooling, builders, landscapers, cleaners, garages and groomers. Chalk grounds, evergreen and amber, bold grotesque headings, hairline rules and squared corners, with a utility line for area, hours and phone.",
  tokens: PURLIN_TOKENS,
  contrastPairs: PURLIN_CONTRAST_PAIRS,
  baseCss: PURLIN_BASE_CSS,
  fonts: PURLIN_FONTS,
  ...PURLIN_CONTENT,
  aiProfile: {
    examples: PURLIN_EXAMPLES,
    // How the site assistant should use the theme: its rhythm of tones, how pages begin and end, how long copy runs.
    guidance: [
      'Purlin is for local service businesses. A page answers, in order: what you do, where you work, how to reach you, what happens next. Lead with the service and the area, not with a slogan.',
      'Rhythm: the default (chalk) ground for most sections, one muted ground to separate a band, one inverse (dark) section or the brand-coloured call to action near the end. Never two dark sections together.',
      'Open a home page by how the trade is bought, so two businesses do not share one page. Reactive work (a leak, a fault, no heating): hero.split with the phone as an action, a short block.facts of area, hours and how quotes work, then the problems it fixes as a features.grid. Project and transformation work (building, gardens, cleaning): hero.split with the Wide photo layout or the picture first, then the finished work (media.gallery before and after, blog.posts of projects) before the list of services. Appointment work (a garage, a groomer): hero.split, then where and when (address, hours, drop-off or booking in block.facts or contact.details) and the services. Then content.steps for how a job runs (the Heading beside steps layout suits a short process), faq.list, and end with cta.banner on the brand colour. Inner pages begin with intro.page.',
      'Copy is short, plain and concrete: headings of three to eight words, one-sentence descriptions, labels that say what happens ("Request a quote", "Call the workshop"). Eyebrows are one to three words (a service name, an area, a step).',
      'Pictures are real work, never decoration: a hero or a project shows the actual job, in 3:2 or 4:3. Leave a picture out rather than use a vague one. Every page works without pictures.',
      'Never invent proof or facts the owner has not given: no reviews, ratings, review counts, awards, licences, insurance, guarantees, years in business, customer counts, response times, prices or urgent-service claims. Leave the field out or ask the owner. Use testimonials, stats and badges only with the owner\'s own words and numbers.',
      'A quote or booking form is a request, not a confirmation: say "we will reply" and never promise a slot. Put the phone number, hours and service area beside the form.',
      'Amber is a small highlight (a marker, a tag), never a large fill or text colour on a light ground. Keep headings left-aligned and avoid centred multi-line copy.'
    ]
  }
});
