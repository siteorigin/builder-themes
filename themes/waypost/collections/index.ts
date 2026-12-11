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
const PLANS = e('field.plans', { image: 'image', label: 'caption', caption: 'description' });

type Bound = ReturnType<typeof e>;

interface Cues {
  /** The action's words, or a binding to the entry's own (so a sold property can ask about similar homes instead). */
  action: string | Bound;
  note: string;
  about: string;
  bookHeading: string | Bound;
  bookLead: string;
  /** What happens after the visitor asks, as label and value rows beside the closing action. */
  next: Array<[string, string]>;
  caption?: string;
}

function opening(b: ContentBuilder, c: Cues): string[] {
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
  // The price the card showed comes with the visitor, set as a figure with its basis beside it, under the status where
  // there is one. With no price the basis goes too; with no price and no status the line is not drawn.
  const price = b.place(
    'notice.status',
    { kind: 'owner', label: e('field.status'), text: e('field.price'), updated: e('field.priceNote'), linkLabel: '', link: { type: 'none', target: '' } },
    { variant: { emphasis: 'figure' } }
  );
  return [hero, facts, price];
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
      details: c.next.map(([label, value], i) => ({ id: `n${i + 1}`, label, value })),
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
      bookLead: 'Tell us when you would like to stay and we will reply with what is available.',
      next: [['You send', 'Your dates and who is coming'], ['We reply', 'With what is free and the rate, within a day'], ['Then', 'Nothing is booked until you confirm']]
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

export const RENTAL_LAYOUT = layout(
  'rental',
  'Holiday home',
  'One whole place to stay: a panorama and the name, the fact band (guests, bedrooms, bathrooms), the description, what is in it and its pictures, then an enquiry about dates that the owner answers.',
  ['cottage', 'holiday home', 'rental', 'villa', 'self-catering'],
  (b) => {
    const c: Cues = {
      action: 'Ask about dates',
      note: 'An enquiry is not a reservation.',
      about: 'About the cottage',
      bookHeading: 'Ask the owner about your dates',
      bookLead: 'Write with the dates you have in mind and who is coming. The owner replies with what is free and the price.',
      next: [['You send', 'Your dates and who is coming'], ['The owner replies', 'With what is free and the price'], ['Then', 'Nothing is reserved until you agree']]
    };
    return [
      ...opening(b, c),
      b.place('content.text', { eyebrow: '', heading: c.about, headingLevel: 'h2', body: e('body') }),
      b.place('content.text', { eyebrow: '', heading: 'What is in it', headingLevel: 'h2', body: e('field.details') }, { variant: { tone: 'muted' } }),
      b.place('media.gallery', { eyebrow: '', heading: 'Pictures', lead: '', images: PICTURES }),
      ...closing(b, c)
    ];
  }
);

export const TOUR_LAYOUT = layout(
  'tour',
  'Tour or experience',
  'A panorama, the trip summary band and the price, the itinerary on a time rail, the story of the day, what is and is not included, who it suits, then an enquiry.',
  ['tour', 'trip', 'walk', 'experience', 'itinerary'],
  (b) => {
    const c: Cues = {
      action: 'Ask about this tour',
      note: 'An enquiry is not a booking. We reply with dates and what happens next.',
      about: 'About this tour',
      bookHeading: 'Plan your day out',
      bookLead: 'Tell us who is coming and when. We will reply with the dates we run it and what happens next.',
      next: [['You send', 'The tour, your dates and who is coming'], ['We reply', 'With the dates we run it and the price'], ['Then', 'Your place is held once you confirm']]
    };
    return [
      ...opening(b, c),
      b.place('trip.itinerary', { eyebrow: '', heading: 'The day, step by step', headingLevel: 'h2', lead: '', items: e('field.itinerary', { time: 'time', title: 'title', place: 'place', text: 'text' }), note: '' }, { variant: { tone: 'muted' } }),
      b.place('content.text', { eyebrow: '', heading: c.about, headingLevel: 'h2', body: e('body') }),
      b.place('content.text', { eyebrow: '', heading: 'Included', headingLevel: 'h2', body: e('field.included') }, { variant: { tone: 'muted' } }),
      b.place('content.text', { eyebrow: '', heading: 'Not included, and what to bring', headingLevel: 'h2', body: e('field.notIncluded') }),
      b.place('content.text', { eyebrow: '', heading: 'Who it suits', headingLevel: 'h2', body: e('field.suitability') }, { variant: { tone: 'muted' } }),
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
      action: e('field.action'),
      note: 'A request is not an offer. We reply by phone or email.',
      about: 'About the property',
      bookHeading: 'Talk to an agent',
      bookLead: 'Tell us which property, and whether you would like to see it or hear about homes like it. An agent replies to arrange it.',
      next: [['You send', 'The property and the times that suit'], ['We reply', 'By phone or email, within a working day'], ['Then', 'A viewing, or homes like it if it has sold']]
    };
    return [
      ...opening(b, c),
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
      bookHeading: 'Ask the sales team',
      bookLead: 'Tell us what you would like to know and we will reply with the current details.',
      next: [['You send', 'The home and what you would like to know'], ['We reply', 'With the current price and plans'], ['Then', 'A visit to the sales suite, if you would like one']]
    };
    return [
      ...opening(b, c),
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

export const WAYPOST_COLLECTION_LAYOUTS: CollectionLayout[] = [STAY_LAYOUT, RENTAL_LAYOUT, TOUR_LAYOUT, PROPERTY_LAYOUT, UNIT_LAYOUT, UPDATE_LAYOUT];
