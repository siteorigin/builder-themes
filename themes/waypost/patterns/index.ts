/**
 * Waypost's patterns: one or a few of its sections arranged and filled for a purpose, offered in Insert beside its
 * components, grouped by component category. Each gives only what differs from the components' own defaults.
 */
import type { Pattern } from '@catalogue/content';
import { pageLink, pattern } from '@catalogue/content-dsl';
import { FLOORPLANS, HOUSE, REACH, ROOMS, TOUR_DAY, VALLEY } from '../samples';

const muted = { variant: { tone: 'muted' } };

export const WAYPOST_PATTERNS: Pattern[] = [
  pattern({ id: 'panorama-with-facts', name: 'Panorama with facts', description: 'A wide picture of the place with its title panel, and the facts band pulled up under it.', category: 'hero', tags: ['hero', 'panorama', 'facts', 'opening'] }, (b) => [
    b.place('hero.panorama', { image: HOUSE, primaryLabel: 'Make an enquiry', primaryLink: pageLink('contact') }),
    b.place('facts.band', {}, { variant: { layout: 'overlap', tone: 'panel' } })
  ]),
  pattern({ id: 'index-with-ask', name: 'Index and a way to ask', description: 'Cards for rooms, tours or properties with their facts, then the way to ask about one.', category: 'content', tags: ['listing', 'rooms', 'properties', 'tours'] }, (b) => [
    b.place('listing.cards', { items: ROOMS }),
    b.place('booking.panel', { ...REACH, primaryLabel: 'Make an enquiry', primaryLink: pageLink('contact') })
  ]),
  pattern({ id: 'itinerary-and-included', name: 'Itinerary and what is included', description: 'A day on a time rail, then what is included on a soft background.', category: 'content', tags: ['itinerary', 'tour', 'included', 'schedule'] }, (b) => [
    b.place('trip.itinerary', { eyebrow: '', heading: 'The day, step by step', lead: 'Times are a guide: weather and tides decide the rest.', items: TOUR_DAY, note: '' }),
    b.place(
      'features.grid',
      {
        eyebrow: '', heading: 'What is included', lead: '',
        items: [
          ['In the price', 'users', 'A local guide', 'With you from the first step to the last.'],
          ['In the price', 'utensils', 'Lunch', 'Soup and bread, with a choice for every diet.'],
          ['Bring with you', 'mountain', 'Walking boots', 'Ones you have worn before.'],
          ['Bring with you', 'cloud', 'A waterproof', 'Whatever the forecast says.'],
          ['Not included', 'car', 'Travel to the start', 'There is parking at the harbour.'],
          ['Not included', 'shield', 'Travel insurance', 'Yours should cover guided walking.']
        ].map(([group, icon, title, description], i) => ({ id: `i${i + 1}`, icon, image: { assetId: null, alt: '' }, group, title, description, linkLabel: '', link: { type: 'none', target: '' } }))
      },
      muted
    )
  ]),
  pattern({ id: 'arrival-and-area', name: 'Arrival and area', description: 'How to arrive, written out, then the places nearby with their distances.', category: 'content', tags: ['location', 'arrival', 'directions', 'area guide'] }, (b) => [
    b.place('place.arrival', { image: VALLEY, caption: 'The footpath from the village' }),
    b.place('area.guide', {}, muted)
  ]),
  pattern({ id: 'plans-and-status', name: 'Plans and a status note', description: 'Floorplans at their natural ratio with an honest note about what they are.', category: 'media', tags: ['floorplan', 'plans', 'status', 'masterplan'] }, (b) => [
    b.place('floorplan.sheet', { eyebrow: '', heading: 'Floorplans', lead: '', items: FLOORPLANS, note: '' }),
    b.place('notice.status', { kind: 'illustrative', label: 'Plans', text: 'Plans are illustrative, for guidance only and not to scale.', updated: '' })
  ])
];
