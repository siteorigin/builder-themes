/**
 * Waypost's layouts for a collection's entries. Each reads the fields of a listing collection (kits/shared.ts) and
 * stacks Waypost's own components in the order a visitor decides in: a panorama and the place's name, the facts band,
 * the description, what is shown (plans, pictures), and the way to ask. Nothing is shown for a field the entry leaves
 * empty: the components drop an empty fact, picture or list themselves.
 *
 * Every layout sends its action to the kit's page with the key `book` (a request, a viewing or an enquiry: each kit
 * words it), so a kit that uses one gives its enquiry page that key.
 */
import type { CollectionLayout } from '@catalogue/content';
import { collectionLayout, pageLink, type ContentBuilder } from '@catalogue/content-dsl';

const e = (field: string, fields?: Record<string, string>) => ({ $entry: field, ...(fields ? { fields } : {}) });
const FACTS = e('field.facts', { label: 'label', value: 'value' });
const PICTURES = e('field.gallery', { image: 'image', caption: 'caption' });
const PLANS = e('field.plans', { image: 'image', label: 'caption' });

interface Cues {
  action: string;
  note: string;
  about: string;
  bookHeading: string;
  bookLead: string;
  caption?: string;
}

function opening(b: ContentBuilder, c: Cues, status?: 'owner' | 'illustrative'): string[] {
  const hero = b.place(
    'hero.panorama',
    {
      eyebrow: e('field.kicker'),
      heading: e('title'),
      headingLevel: 'h1',
      lead: e('excerpt'),
      image: e('featuredImage'),
      primaryLabel: c.action,
      primaryLink: pageLink('book'),
      caption: c.caption ?? '',
      note: c.note
    },
    { variant: { layout: 'panel-overlap' } }
  );
  const facts = b.place('facts.band', { label: 'At a glance', items: FACTS, note: '' }, { variant: { layout: 'overlap' } });
  const out = [hero, facts];
  if (status)
    out.push(b.place('notice.status', { kind: status, label: e('field.status'), text: e('field.priceNote'), updated: '', linkLabel: '', link: { type: 'none', target: '' } }));
  return out;
}

function closing(b: ContentBuilder, c: Cues): string[] {
  return [
    b.place('booking.panel', {
      eyebrow: '',
      heading: c.bookHeading,
      lead: c.bookLead,
      primaryLabel: c.action,
      primaryLink: pageLink('book'),
      secondaryLabel: '',
      details: [],
      phone: '',
      email: '',
      note: c.note
    })
  ];
}

const layout = (id: string, name: string, description: string, tags: string[], build: (b: ContentBuilder) => string[], kind: 'structured' | 'editorial' = 'structured'): CollectionLayout =>
  collectionLayout({ id, name, description, tags, target: 'entry', kind }, build);

export const STAY_LAYOUT = layout(
  'stay',
  'Room or home to stay in',
  'A panorama and the name, the fact band (guests, beds, size), the description, what is in the room and its pictures, then a request for availability.',
  ['room', 'suite', 'cottage', 'stay', 'hotel', 'rental'],
  (b) => {
    const c: Cues = {
      action: 'Request availability',
      note: 'A request is not a confirmed booking.',
      about: 'About this stay',
      bookHeading: 'Ask about these dates',
      bookLead: 'Tell us when you would like to stay and we will reply with what is available.'
    };
    return [
      ...opening(b, c),
      b.place('content.text', { eyebrow: '', heading: c.about, headingLevel: 'h2', body: e('body') }),
      b.place('content.text', { eyebrow: '', heading: 'What is included', headingLevel: 'h2', body: e('field.details') }, { variant: { tone: 'muted' } }),
      b.place('media.gallery', { eyebrow: '', heading: 'Pictures', lead: '', images: PICTURES }),
      ...closing(b, c)
    ];
  }
);

export const TOUR_LAYOUT = layout(
  'tour',
  'Tour or experience',
  'A panorama, the trip summary band, the story of the day, an itinerary on a time rail, what is and is not included, who it suits, then an enquiry.',
  ['tour', 'trip', 'walk', 'experience', 'itinerary'],
  (b) => {
    const c: Cues = {
      action: 'Ask about this tour',
      note: 'An enquiry is not a booking. We reply with dates and what happens next.',
      about: 'About this tour',
      bookHeading: 'Ask about this tour',
      bookLead: 'Tell us who is coming and when. We will reply with the dates we run it and what happens next.'
    };
    return [
      ...opening(b, c),
      b.place('content.text', { eyebrow: '', heading: c.about, headingLevel: 'h2', body: e('body') }),
      b.place('trip.itinerary', { eyebrow: '', heading: 'The day, step by step', headingLevel: 'h2', lead: '', items: e('field.itinerary', { time: 'time', title: 'title', place: 'place', text: 'text' }), note: '' }, { variant: { tone: 'muted' } }),
      b.place('content.text', { eyebrow: '', heading: 'Included', headingLevel: 'h2', body: e('field.included') }),
      b.place('content.text', { eyebrow: '', heading: 'Not included, and what to bring', headingLevel: 'h2', body: e('field.notIncluded') }, { variant: { tone: 'muted' } }),
      b.place('content.text', { eyebrow: '', heading: 'Who it suits', headingLevel: 'h2', body: e('field.suitability') }),
      b.place('media.gallery', { eyebrow: '', heading: 'On the trail', lead: '', images: PICTURES }),
      ...closing(b, c)
    ];
  }
);

export const PROPERTY_LAYOUT = layout(
  'property',
  'Property for sale',
  'A panorama and the address, the status and the facts, the description, floorplans at their natural ratio and pictures, then a viewing request.',
  ['property', 'house', 'for sale', 'agent', 'listing'],
  (b) => {
    const c: Cues = {
      action: 'Book a viewing',
      note: 'A viewing request is not an offer. We confirm a time by phone or email.',
      about: 'About the property',
      bookHeading: 'Book a viewing',
      bookLead: 'Tell us which property and when suits. An agent will confirm a time with you.'
    };
    return [
      ...opening(b, c, 'owner'),
      b.place('content.text', { eyebrow: '', heading: c.about, headingLevel: 'h2', body: e('body') }),
      b.place('floorplan.sheet', { eyebrow: '', heading: 'Floorplans', headingLevel: 'h2', lead: '', items: PLANS, note: 'Plans are for guidance only and are not to scale.' }, { variant: { tone: 'muted' } }),
      b.place('media.gallery', { eyebrow: '', heading: 'Pictures', lead: '', images: PICTURES }),
      ...closing(b, c)
    ];
  }
);

export const UNIT_LAYOUT = layout(
  'unit',
  'Home in a development',
  'A panorama, the facts and the status, the description, floorplans at their natural ratio and illustrative pictures, then an enquiry.',
  ['unit', 'apartment', 'home', 'development', 'floorplan'],
  (b) => {
    const c: Cues = {
      action: 'Enquire about this home',
      note: 'An enquiry is not a reservation. Pictures are illustrative renderings.',
      about: 'About this home',
      caption: 'Illustrative rendering',
      bookHeading: 'Enquire about this home',
      bookLead: 'Tell us what you would like to know and we will reply with the current details.'
    };
    return [
      ...opening(b, c, 'illustrative'),
      b.place('content.text', { eyebrow: '', heading: c.about, headingLevel: 'h2', body: e('body') }),
      b.place('floorplan.sheet', { eyebrow: '', heading: 'Floorplans', headingLevel: 'h2', lead: '', items: PLANS, note: 'Plans are illustrative, not to scale, and may change.' }, { variant: { tone: 'muted' } }),
      b.place('media.gallery', { eyebrow: '', heading: 'Illustrative renderings', lead: '', images: PICTURES }),
      ...closing(b, c)
    ];
  }
);

export const UPDATE_LAYOUT = layout(
  'update',
  'Dated progress update',
  'A dated update: its title and date, the text in a reading column, and the pictures taken that month.',
  ['progress', 'update', 'news', 'construction'],
  (b) => [
    b.place('intro.page', { eyebrow: e('publishedAt'), heading: e('title'), headingLevel: 'h1', lead: e('excerpt'), showBreadcrumbs: false }),
    b.place('content.text', { eyebrow: '', heading: '', headingLevel: 'h2', body: e('body') }),
    b.place('media.gallery', { eyebrow: '', heading: 'Photographs', lead: '', images: PICTURES }, { variant: { tone: 'muted' } })
  ],
  'editorial'
);

export const WAYPOST_COLLECTION_LAYOUTS: CollectionLayout[] = [STAY_LAYOUT, TOUR_LAYOUT, PROPERTY_LAYOUT, UNIT_LAYOUT, UPDATE_LAYOUT];
