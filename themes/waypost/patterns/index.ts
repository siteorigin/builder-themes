/**
 * Waypost's patterns: one or a few of its sections arranged and filled for a purpose, offered in Insert beside its
 * components, grouped by component category. Each gives only what differs from the components' own defaults.
 */
import type { Pattern } from '@catalogue/content';
import { pageLink, pattern } from '@catalogue/content-dsl';

const muted = { variant: { tone: 'muted' } };

export const WAYPOST_PATTERNS: Pattern[] = [
  pattern({ id: 'panorama-with-facts', name: 'Panorama with facts', description: 'A wide picture of the place with its title panel, and the facts band pulled up under it.', category: 'hero', tags: ['hero', 'panorama', 'facts', 'opening'] }, (b) => [
    b.place('hero.panorama', { primaryLabel: 'Make an enquiry', primaryLink: pageLink('contact') }),
    b.place('facts.band', {}, { variant: { layout: 'overlap' } })
  ]),
  pattern({ id: 'index-with-ask', name: 'Index and a way to ask', description: 'Cards for rooms, tours or properties with their facts, then the way to ask about one.', category: 'content', tags: ['listing', 'rooms', 'properties', 'tours'] }, (b) => [
    b.place('listing.cards', {}),
    b.place('booking.panel', { primaryLabel: 'Make an enquiry', primaryLink: pageLink('contact') })
  ]),
  pattern({ id: 'itinerary-and-included', name: 'Itinerary and what is included', description: 'A day on a time rail, then what is included on a soft background.', category: 'content', tags: ['itinerary', 'tour', 'included', 'schedule'] }, (b) => [
    b.place('trip.itinerary', {}),
    b.place('content.text', { eyebrow: '', heading: 'What is included' }, muted)
  ]),
  pattern({ id: 'arrival-and-area', name: 'Arrival and area', description: 'How to arrive, written out, then the places nearby with their distances.', category: 'content', tags: ['location', 'arrival', 'directions', 'area guide'] }, (b) => [
    b.place('place.arrival', {}),
    b.place('area.guide', {}, muted)
  ]),
  pattern({ id: 'plans-and-status', name: 'Plans and a status note', description: 'Floorplans at their natural ratio with an honest note about what they are.', category: 'media', tags: ['floorplan', 'plans', 'status', 'masterplan'] }, (b) => [
    b.place('floorplan.sheet', {}),
    b.place('notice.status', { kind: 'illustrative', label: 'Plans', text: 'Plans are illustrative, for guidance only and not to scale.', updated: '' })
  ])
];
