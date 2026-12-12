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
  description: "For local trades and home services: plumbers, electricians, builders, gardeners, cleaners, garages and groomers. Each page opens like a shop sign: a full-width board of color, heavy Archivo lettering and a photograph of the work, closed by a row of services, under a dark line with the area, the hours and a large phone number. Square marks, ruled rows and eight looks from evergreen to signal red.",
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
      'Open a home page by how the trade is bought. Reactive work (a leak, a fault): hero.split with a Call action and three or four linked services, then the jobs as features.grid. Project work (building, gardens, cleaning): the Wide photo or Photo first hero, then the work before the services. Appointment work (a garage, a groomer): hero.split, then where and when in block.facts, then the services. Then content.steps, faq.list and a closing cta.banner.',
      'Inner pages open the way the Home does, not all alike: intro.page with a layout that answers the hero, its choices as a job sheet or practical details; or the section that is the page (contact.areas, content.steps, team.grid, pricing.plans, blog.posts) as the h1 in the Sign, Highlight panel or Dark tone. Contact leads with what that trade needs first: the Phone sign for urgent work, a wide form for a brief, the address for a visit.',
      'Where customers arrive with two kinds of job (broken or planned, a home or a business, install or repair), put content.routes straight after the hero: a route each, with signs a visitor can match and what happens first. Lead first when one route is urgent or the main job, Equal weight when neither is. One action per route, each saying where it goes.',
      'Copy is short, plain and concrete: headings of three to eight words, one-sentence descriptions, labels that say what happens ("Request a quote", "Call the workshop"). Eyebrows are one to three words (a service name, an area, a step).',
      'Pictures are real work, never decoration: a hero or a project shows the actual job, in 3:2 or 4:3. Leave a picture out rather than use a vague one. Every page works without pictures.',
      'Never invent proof or facts the owner has not given: no reviews, ratings, review counts, awards, licences, insurance, guarantees, years in business, customer counts, response times, prices or urgent-service claims. Leave the field out or ask the owner. Use testimonials, stats and badges only with the owner\'s own words and numbers.',
      'A quote or booking form is a request, not a confirmation: say "we will reply" and never promise a slot. Put the phone number, hours and service area beside the form.',
      'Every kit has a look of its own, and the opening sign carries its colour. Leave the sign to the opening and the page title, and the highlight to markers, the phone tab and one action. Headings start at the start edge; only the Services in pictures and Centred openings are centred.'
    ]
  }
});
