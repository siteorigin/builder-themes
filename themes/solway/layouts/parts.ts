/**
 * What Solway's page layouts and patterns share: the way a section's buttons are given (a label with its natural page,
 * so a site without that page gets neither), the sample facts and the tones. Every label says what the button really
 * does: "Request an appointment" goes to an enquiry (the Contact page), never to a booking the theme cannot make.
 */
import { pageLink } from '@catalogue/content-dsl';
import type { ContentBuilder } from '@catalogue/content-dsl';

/** A page's own title over its introduction, with nothing else said yet. */
export const intro = (b: ContentBuilder, props: Record<string, unknown> = {}) => b.place('intro.page', { eyebrow: '', heading: '{pageTitle}', lead: '', ...props });

export const muted = { variant: { tone: 'muted' } };
export const dark = { variant: { tone: 'inverse' } };

/**
 * The appointment panel (cta.banner): an enquiry, and the page that says what a first visit is like. Its sample words
 * and facts are for any business and say nothing a business has not said: the owner replaces them.
 */
export const enquiryLinks = {
  eyebrow: 'Get in touch',
  heading: 'Ask about an appointment',
  lead: 'Tell us a little about what you are looking for and when suits you. We will reply to arrange a time.',
  primaryLabel: 'Request an appointment',
  primaryLink: pageLink('contact'),
  secondaryLabel: 'What to expect',
  secondaryLink: pageLink('first-visit'),
  facts: [
    { icon: 'mail', label: 'We reply by email or phone' },
    { icon: 'calendar', label: 'Your opening days and times' },
    { icon: 'map-pin', label: 'Your town or neighbourhood' }
  ],
  altNote: '',
  altLabel: ''
};
/** A hero's actions. */
export const heroLinks = { primaryLabel: 'Request an appointment', primaryLink: pageLink('contact'), secondaryLabel: 'What to expect', secondaryLink: pageLink('first-visit') };

/** The hero's practical facts (its visit card) when a business has to say where, how long and how: sample words, replaced by the owner. */
export const clinicFacts = [
  { icon: 'map-pin', label: 'Your town or neighbourhood' },
  { icon: 'clock', label: '45-minute appointments' },
  { icon: 'users', label: 'A team you get to know' }
];
export const soloFacts = [
  { icon: 'map-pin', label: 'Your town or neighbourhood' },
  { icon: 'clock', label: '50-minute sessions' },
  { icon: 'video', label: 'In person or online' }
];
export const studioFacts = [
  { icon: 'map-pin', label: 'Your studio, with a note on parking' },
  { icon: 'clock', label: 'Classes of 45 to 60 minutes' },
  { icon: 'users', label: 'Small groups' }
];
export const salonFacts = [
  { icon: 'map-pin', label: 'Your street and town' },
  { icon: 'clock', label: 'Open six days a week' },
  { icon: 'calendar', label: 'Appointments in person or by phone' }
];
