/**
 * The Kindred Salon's facts, written once: the service menu (every price, duration and qualifier), the opening hours and
 * the contact details. The kit's pages and shared footer read them from here, so a price or an hour changed in this file
 * changes every place the kit shows it. All of it is fictional and illustrative: the prices are sample fees an owner
 * replaces, the numbers are in the UK's drama range and the address does not exist.
 */

export const SALON_PHONE = '01632 960 418';
export const SALON_PHONE_LINK = '01632960418';
export const SALON_EMAIL = 'hello@example.com';
export const SALON_ADDRESS = '4 Fenwick Yard, Quay Street, Little Harbour';

/** Opening hours, as the contact details and the footer both list them. */
export const SALON_HOURS: Array<{ days: string; times: string }> = [
  { days: 'Tuesday, Wednesday and Friday', times: '9:00 am – 6:00 pm' },
  { days: 'Thursday', times: '10:00 am – 8:00 pm' },
  { days: 'Saturday', times: '9:00 am – 4:00 pm' },
  { days: 'Sunday and Monday', times: 'Closed' }
];

export interface SalonService {
  category: string;
  name: string;
  description: string;
  duration: string;
  /** Words before the price: 'from' wherever the fee depends on the hair, empty for a fixed fee. */
  qualifier: string;
  price: string;
}

export const CATEGORY_CUTTING = 'Cutting and styling';
export const CATEGORY_COLOUR = 'Colour';
export const CATEGORY_OCCASION = 'Blow-dries and occasion hair';

/** Ten services in three categories, in the order the menu lists them. */
export const SALON_SERVICES: SalonService[] = [
  {
    category: CATEGORY_CUTTING,
    name: 'Cut and finish',
    description: 'A consultation, a wash, a cut and a blow-dry. The price depends on hair length and thickness.',
    duration: '60 min',
    qualifier: 'from',
    price: '£56'
  },
  {
    category: CATEGORY_CUTTING,
    name: 'Restyle cut',
    description: 'For a new shape or a big change. Longer, so there is time to talk it through before the first snip.',
    duration: '90 min',
    qualifier: 'from',
    price: '£68'
  },
  {
    category: CATEGORY_CUTTING,
    name: 'Short crop or taper',
    description: 'Clippers and scissors for short styles and neat necklines, with a quick wash and style.',
    duration: '40 min',
    qualifier: '',
    price: '£34'
  },
  {
    category: CATEGORY_CUTTING,
    name: 'Children’s cut',
    description: 'For under-12s: a cut and a quick dry. A grown-up stays with them.',
    duration: '30 min',
    qualifier: '',
    price: '£22'
  },
  {
    category: CATEGORY_COLOUR,
    name: 'Root colour',
    description: 'Colour on the regrowth only, to match what you already have.',
    duration: '90 min',
    qualifier: 'from',
    price: '£64'
  },
  {
    category: CATEGORY_COLOUR,
    name: 'Full colour',
    description: 'One shade from root to end. We mix it with you at the consultation.',
    duration: '120 min',
    qualifier: 'from',
    price: '£88'
  },
  {
    category: CATEGORY_COLOUR,
    name: 'Balayage or highlights',
    description: 'Lighter strands painted in by hand or foiled. The most variable fee: it depends on length, thickness and where you are starting.',
    duration: '3 hours',
    qualifier: 'from',
    price: '£130'
  },
  {
    category: CATEGORY_COLOUR,
    name: 'Gloss and toner',
    description: 'A short add-on that refreshes the tone of coloured hair. Booked with a cut or on its own.',
    duration: '30 min',
    qualifier: '',
    price: '£38'
  },
  {
    category: CATEGORY_OCCASION,
    name: 'Blow-dry and style',
    description: 'A wash, a blow-dry and a finish, from sleek to soft waves.',
    duration: '45 min',
    qualifier: '',
    price: '£32'
  },
  {
    category: CATEGORY_OCCASION,
    name: 'Occasion hair',
    description: 'Plaits, twists and pinned-up styles for a wedding, a party or a photograph. Bring a picture if you have one.',
    duration: '60 min',
    qualifier: 'from',
    price: '£48'
  }
];

/** The shortest and longest appointment in a category, as "30 to 90 minutes", read from the menu itself. */
export function durationRange(category: string): string {
  const minutes = SALON_SERVICES.filter((s) => s.category === category).map((s) => (s.duration.includes('hour') ? parseInt(s.duration, 10) * 60 : parseInt(s.duration, 10)));
  const lo = Math.min(...minutes);
  const hi = Math.max(...minutes);
  const unit = (m: number) => (m >= 120 ? 'hours' : 'minutes');
  const num = (m: number) => (m >= 120 ? m / 60 : m);
  if (lo === hi) return `${num(hi)} ${unit(hi)}`;
  return unit(lo) === unit(hi) ? `${num(lo)} to ${num(hi)} ${unit(hi)}` : `${num(lo)} ${unit(lo)} to ${num(hi)} ${unit(hi)}`;
}

/** The menu rows the Pricing menu takes, for the services whose name is given (all of them when none is). */
export function menuItems(only?: string[]) {
  return SALON_SERVICES.filter((s) => !only || only.includes(s.name)).map((s) => ({ ...s, tags: '', linkLabel: '', link: { type: 'none', target: '' } }));
}

/** A rich-text value of plain paragraphs, for the props that take blocks. */
export const paragraphs = (...texts: string[]) => texts.map((text) => ({ type: 'p', spans: [{ text }] }));
