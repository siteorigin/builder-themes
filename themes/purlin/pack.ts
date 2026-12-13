/** Purlin’s identity, foundations and guidance for choosing sections. */
import { createPack } from '@catalogue/dsl';
import { PURLIN_TOKENS } from './tokens';
import { PURLIN_BASE_CSS } from './base.css';
import { PURLIN_CONTRAST_PAIRS } from './contrast';
import { PURLIN_FONTS } from './fonts';
import { PURLIN_EXAMPLES } from './ai-examples';
import { PURLIN_CONTENT } from './content';

export const PURLIN = createPack({
  id: 'purlin',
  name: 'Purlin',
  version: '0.2.0',
  license: 'MIT-0',
  description: 'A sign for the local plumber, electrician, heating engineer, builder, gardener, cleaner, mechanic or dog groomer. A pipe, a thermostat or the underside of a car fills the opening. Heavy Archivo lettering, ruled service lists and a phone number in every header. Show finished jobs, help visitors check their area and take quote or booking requests. Eight looks from evergreen to signal red.',
  tokens: PURLIN_TOKENS,
  contrastPairs: PURLIN_CONTRAST_PAIRS,
  baseCss: PURLIN_BASE_CSS,
  fonts: PURLIN_FONTS,
  ...PURLIN_CONTENT,
  aiProfile: {
    examples: PURLIN_EXAMPLES,
    guidance: [
      'Start with the service and the town. Make it easy to see where the business works, who to call and what happens next. Carry the same number, hours and area from the header through the contact page to the footer.',
      'Use the site’s real business details, page links and photos. The examples and starter kits are fictional. Replace their sample fields, including service lists, phone links, addresses, opening hours and captions. Ask for missing facts or leave them out.',
      'Keep headings to three to eight words, eyebrows to one to three. Describe one task per sentence. Write a destination or next step on every action, such as “Request a quote” or “Call the workshop”. Give each label a working link. Leave both fields empty to omit the action.',
      'Use the chalk ground for most sections and a muted band to separate ideas. Save the sign for the opening, the highlight for marks, the phone tab and one action. Keep headings at the start edge. Close with a single inverse section or a cta.banner above the footer. Avoid adjacent dark bands.',
      'Start a home page with hero.split. Use pipes for plumbing, wall for electrics, rise for heating, stacked for building, columns for gardens, swept for cleaning, under for garages or portrait for grooming. For an ordinary photo choose default or plate. Link three or four services. Follow with routes for repairs, projects for building or block.facts for appointments.',
      'Give every page just one h1. For inner pages use intro.page in van (plumbing), panels (electrics), signs (cleaning), ground (gardens) or painted (garage). When a single section such as contact.areas, media.jobs, content.scope or contact.form does the job, set its headingLevel to h1 and skip the extra title.',
      'Use content.routes to separate enquiries such as faults and routine work. Give each route a sign the visitor can recognise, a first step and one action. Set emphasis to equal for peer services. For urgent work use contact.callout with the actual phone link, hours and area. Never assume a 24-hour line or a response time.',
      'For coverage, list towns in contact.areas and mark one base. Use showLookup for a long list, with local names or postcodes supplied by the business in aliases. This searches the list only. Say how to ask about an unlisted address. Show opening days, hours and closures in content.schedule.',
      'Use content.scope for what is included and what costs extra, content.steps for a process and content.checklist for tasks the customer can tick before a visit. Its ticks last only on that page. In layout.job-sheet put the main work in the work slot and short facts or contact details in details, which follows on a phone.',
      'Use media.jobs to group real projects by service, with the job, place and work done. Use media.before-after in pair for different viewpoints and reveal only for aligned views. Write both notes so the comparison works without pictures. Use media.annotated for a diagram or walk-through and place pins against the full image. Describe what the photo shows in its alt text.',
      'Ask for a quote or booking request and say how the business will reply. Only the business can confirm a time. Keep contact.form short. Include a privacyNotice explaining how the details are used and a fallbackLabel and fallbackLink to call while the form is disconnected. Put hours and service area nearby. Leave provider details for the owner.',
      'Choose a contact.form frame to suit the work. Use valves for plumbing, board for electrics, control for heating, drawing for building, plan for gardens, rota for cleaning, ticket for garages, dogs for grooming or sheet for other trades. Match custom choices to the illustration order or switch off answer highlights.',
      'Use only owner-supplied reviews, badges, qualifications, insurance details, guarantees, counts, dates and prices. Leave room for a quote where the cost depends on a survey. Use pricing.estimate only with supplied rates in one currency, and make clear the total is an estimate. It sends no request.'
    ]
  }
});
