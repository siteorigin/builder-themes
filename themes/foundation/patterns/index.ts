/**
 * Foundation's patterns: one or a few of its sections arranged and filled for a purpose, offered in Insert beside its
 * components, grouped by component category. Each gives only what differs from the components' own defaults.
 */
import type { Pattern } from '@catalogue/content';
import { pattern } from '@catalogue/content-dsl';
import { floorPlan } from './floor-plan';
import { bookends, concertina, dovetail, fullStop, intercom, letterSlot, nested, sunrise } from './drawn';
import { awning, bubble, marks, patch, ribbons, shafts, uTurn, weave } from './drawn-people';

export const FOUNDATION_PATTERNS: Pattern[] = [
  // Openings.
  pattern({ id: 'floor-plan', name: 'Floor plan', description: 'An opening beside a house drawn from above. Move the walls, turn a chair or change the color of the quilt.', category: 'hero', tags: ['interiors', 'architecture', 'services', 'plan'] }, floorPlan),
  pattern({ id: 'hero-with-logos', name: 'Hero with logos', description: 'A shopfront: a striped awning, the headline under it, and the names of people you work with.', category: 'hero', tags: ['hero', 'logos', 'opening'] }, awning),
  pattern({ id: 'hero-with-numbers', name: 'Hero with numbers', description: 'An opening over a morning sun, with what it costs set in the ground beneath it.', category: 'hero', tags: ['hero', 'stats', 'numbers'] }, sunrise),

  // Content.
  pattern({ id: 'services-with-call', name: 'Services and a call to action', description: 'What you do in three columns, joined to the invitation below them like a drawer.', category: 'content', tags: ['services', 'features', 'cta'] }, dovetail),
  pattern({ id: 'story-and-numbers', name: 'Story and numbers', description: 'Your story on plain cloth, with two numbers sewn on as a patch.', category: 'content', tags: ['story', 'about', 'stats'] }, patch),
  pattern({ id: 'process-and-call', name: 'Process and a call to action', description: 'The stages of the work on the folds of one long sheet, and a button to start.', category: 'content', tags: ['process', 'steps', 'how it works', 'cta'] }, concertina),
  pattern({ id: 'latest-posts', name: 'Latest posts', description: 'The latest posts from the site’s blog, each on a ribbon with a notched end, like the ones in a book.', category: 'content', tags: ['blog', 'news', 'posts'] }, ribbons),
  pattern({ id: 'questions-and-call', name: 'Questions and a call to action', description: 'The questions people ask in one speech bubble, its tail pointing at the place to ask another.', category: 'content', tags: ['faq', 'questions', 'cta'] }, bubble),

  // Proof.
  pattern({ id: 'testimonial-band', name: 'Testimonial band', description: 'One thing a client said, under a pair of quotation marks as large as a door.', category: 'social-proof', tags: ['testimonials', 'reviews', 'quotes'] }, marks),
  pattern({ id: 'team-and-story', name: 'Team and story', description: 'The people who do the work as lengths of cloth, woven together.', category: 'social-proof', tags: ['team', 'people', 'about'] }, weave),
  pattern({ id: 'numbers-and-logos', name: 'Numbers and logos', description: 'Two milestones on a returning arrow, with space for client names in the bend.', category: 'social-proof', tags: ['stats', 'logos', 'proof'] }, uTurn),

  // Conversion.
  pattern({ id: 'pricing-and-questions', name: 'Pricing and questions', description: 'Each package drawn inside the larger one that contains it, then the questions people ask about them.', category: 'conversion', tags: ['pricing', 'plans', 'faq'] }, nested),
  pattern({ id: 'contact-and-form', name: 'Contact details and form', description: 'The phone number as large as it goes beside a speaker by the door, then a form for a message.', category: 'conversion', tags: ['contact', 'form', 'enquiry'] }, intercom),
  pattern({ id: 'dark-call', name: 'Closing call to action', description: 'A closing line on a dark band whose full stop is the button, to end a page.', category: 'conversion', tags: ['cta', 'banner', 'closing'] }, fullStop),

  // Media.
  pattern({ id: 'gallery-and-quote', name: 'Gallery and a quote', description: 'A gallery with evening light falling across it, then what a client says about living there.', category: 'media', tags: ['gallery', 'portfolio', 'testimonials'] }, shafts),

  // Layouts with blocks in them.
  pattern({ id: 'facts-and-callout', name: 'Facts beside a callout', description: 'The key facts and what to do next, held between two bookends.', category: 'layout', tags: ['split', 'facts', 'callout', 'columns'] }, bookends),
  pattern({ id: 'signup-section', name: 'Newsletter sign-up', description: 'A sign-up with its one field drawn as the letter slot in a front door.', category: 'layout', tags: ['newsletter', 'signup', 'email', 'subscribe'] }, letterSlot)
];
