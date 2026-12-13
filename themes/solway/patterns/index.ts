/**
 * Solway's patterns: one or a few of its sections arranged and filled for a purpose, offered in Insert beside its
 * components, grouped by component category. Each is good on its own on a page of any kind, gives only what differs from
 * the components' own defaults, and links through `pageLink` so a site without the page gets no button. Their words are
 * plainly samples for an owner to replace: no outcomes, no proof, no prices stated as fact.
 */
import type { Pattern } from '@catalogue/content';
import { pageLink, pattern, sampleImage } from '@catalogue/content-dsl';
import { defaultItems, soloPractitioner, clinicTeam } from '../defaults';
import { clinicFacts, enquiryLinks, heroLinks, muted, soloFacts } from '../layouts/parts';

export const SOLWAY_PATTERNS: Pattern[] = [
  // Openings.
  pattern({ id: 'service-opening', name: 'Service opening with a visit card', description: 'A hero that names the service and who it is for beside a portrait, with where, how long and how and the request in one card across the portrait’s edge.', category: 'hero', tags: ['hero', 'opening', 'service', 'visit card', 'practical facts', 'portrait'] }, (b) => [
    b.place('hero.split', { ...heroLinks, facts: soloFacts, image: sampleImage('therapist-practitioner') })
  ]),
  pattern({ id: 'space-opening', name: 'Opening with the space', description: 'A hero that leads with a picture of the room, the visit card crossing onto it, for a clinic, studio or salon whose place is the reassurance.', category: 'hero', tags: ['hero', 'opening', 'space', 'room', 'clinic', 'studio', 'salon'] }, (b) => [
    b.place('hero.split', { ...heroLinks, facts: clinicFacts, image: sampleImage('physio-reception') }, { variant: { frame: 'space', layout: 'media-start' } })
  ]),

  // Services and the first visit.
  pattern({ id: 'service-guide', name: 'Service guide', description: 'Each service in a framed panel: what it is, who it suits, how long it takes and in what form, with a way to ask.', category: 'content', tags: ['services', 'treatments', 'guide', 'who it suits', 'classes'] }, (b) => [
    b.place('features.grid', {}),
    b.place('cta.banner', { ...enquiryLinks, secondaryLabel: '' }, muted)
  ]),
  pattern({ id: 'first-visit', name: 'First visit', description: 'The steps of a first appointment, each with a note on how to prepare, and the practical facts beside them.', category: 'content', tags: ['first visit', 'first appointment', 'what to expect', 'steps', 'new patients', 'preparation'] }, (b) => [
    b.place('content.steps', { actionLabel: 'Request an appointment', actionLink: pageLink('contact'), actionStyle: 'primary' }),
    b.place('layout.section', {}, { slots: { content: [b.place('block.facts', {}, { variant: { layout: 'grid', tone: 'muted' } })] }, variant: { spacing: 'compact' } })
  ]),
  pattern({ id: 'class-timetable', name: 'Class timetable and passes', description: 'A weekly timetable with a filter by level, followed by passes and prices.', category: 'content', tags: ['timetable', 'schedule', 'classes', 'passes', 'week'] }, (b) => [
    b.place('content.schedule', { filterBy: 'level', allLabel: 'All classes', actionLabel: 'Ask about booking', actionLink: pageLink('contact'), actionStyle: 'primary' }),
    b.place('pricing.plans', { plans: defaultItems('pricing.plans', 'plans', () => ({ actionLabel: 'Ask about this pass', actionLink: pageLink('contact') })) }, muted)
  ]),
  pattern({ id: 'fees-menu', name: 'Fees menu', description: 'Each appointment with its length and fee kept together, then a plain note on what the fee covers and on cancelling.', category: 'content', tags: ['fees', 'prices', 'menu', 'cancellation', 'payment'] }, (b) => [
    b.place('pricing.menu', { eyebrow: '' }),
    b.place('content.text', { eyebrow: 'Practical information', heading: 'Paying and cancelling', body: ['Say what notice you ask for, how you take payment and what happens if someone cannot come. Plain words work best.'] }, muted)
  ]),

  // People.
  pattern({ id: 'practitioner-introduction', name: 'Practitioner introduction', description: 'One practitioner in full: a 4:5 portrait beside their role and biography, for a solo practice that has no team to show.', category: 'social-proof', tags: ['practitioner', 'solo', 'therapist', 'biography', 'about me', 'introduction'] }, (b) => [
    b.place('team.grid', { eyebrow: '', heading: 'Who you will meet', people: soloPractitioner() }, { variant: { layout: 'profile' } })
  ]),
  pattern({ id: 'team-row', name: 'Team row', description: 'The people you will meet in portraits with their roles, then an appointment panel.', category: 'social-proof', tags: ['team', 'practitioners', 'staff', 'people', 'who we are'] }, (b) => [
    b.place('team.grid', { eyebrow: '', people: clinicTeam() }),
    b.place('cta.banner', { ...enquiryLinks, secondaryLabel: '' }, muted)
  ]),

  // Asking.
  pattern({ id: 'appointment-panel', name: 'Appointment panel', description: 'The one soft-shadow panel: a heading, the action, the practical facts and a real alternative to call or email, side by side.', category: 'conversion', tags: ['appointment', 'cta', 'book', 'request', 'panel', 'call'] }, (b) => [
    b.place('cta.banner', { ...enquiryLinks })
  ]),
  pattern({ id: 'enquiry-strip', name: 'Enquiry strip', description: 'A short, centred invitation to ask a question or request an appointment, with nothing else around it.', category: 'conversion', tags: ['enquiry', 'strip', 'cta', 'short', 'ask a question'] }, (b) => [
    b.place('cta.banner', { ...enquiryLinks, secondaryLabel: '', eyebrow: '', heading: 'Have a question first?', lead: 'Send us a message and we will reply. There is no need to book to ask.', facts: [] }, { variant: { layout: 'centered', tone: 'muted' } })
  ]),
  pattern({ id: 'faq-rail', name: 'Questions and an appointment panel', description: 'The questions people ask before booking, in a heading rail beside a hairline list, then the way to ask the rest.', category: 'conversion', tags: ['faq', 'questions', 'answers', 'before you book'] }, (b) => [
    b.place('faq.list', { eyebrow: '', startingState: 'first' }),
    b.place('cta.banner', { ...enquiryLinks, secondaryLabel: '' }, muted)
  ]),
  pattern({ id: 'contact-and-facts', name: 'Enquiry form with practical facts', description: 'The practical facts (where, how long, how to reach us) first, then an enquiry form that asks no medical history.', category: 'conversion', tags: ['contact', 'enquiry', 'form', 'facts', 'location', 'opening hours'] }, (b) => [
    b.place('layout.section', {}, { slots: { content: [b.place('block.facts', { heading: 'Before you ask' }, { variant: { layout: 'grid', tone: 'muted' } })] }, variant: { spacing: 'compact' } }),
    b.place('contact.form', { eyebrow: '', endpoint: '', accessKey: '', privacyNotice: 'We use your details to reply to your enquiry.', submitLabel: 'Send enquiry' })
  ]),

  // The space.
  pattern({ id: 'space-gallery', name: 'The space', description: 'A quiet gallery of the rooms and the space, each picture described, so a visitor knows where they are coming.', category: 'media', tags: ['gallery', 'space', 'rooms', 'photos', 'the practice'] }, (b) => [
    b.place('media.gallery', {
      eyebrow: '',
      heading: 'The space',
      images: [
        { image: sampleImage('therapist-room'), caption: 'A consulting room, with two chairs angled towards each other', action: 'image' },
        { image: sampleImage('dental-reception'), caption: 'The waiting area by the window', action: 'image' },
        { image: sampleImage('studio-space'), caption: 'The studio, with mats and blocks ready', action: 'image' }
      ]
    })
  ])
];
