/**
 * The Kindred Salon's facts, written once: the service menu (every price, duration and qualifier), the opening hours and
 * the contact details. The kit's pages and shared footer read them from here, so a price or an hour changed in this file
 * changes every place the kit shows it. All of it is fictional and illustrative: the prices are sample fees an owner
 * replaces, the numbers are in the UK's drama range and the address does not exist.
 */
import { samplePhone } from './phone';

export const { text: SALON_PHONE, link: PHONE_LINK, international: FORM_PHONE } = samplePhone('418');
export const SALON_EMAIL = 'hello@kindred.example';
export const SALON_ADDRESS = '4 Fenwick Yard, Quay Street, Little Harbour';

/** Opening hours, as the contact details and the footer both list them. */
export const SALON_HOURS: Array<{ days: string; times: string }> = [
  { days: 'Tuesday, Wednesday and Friday', times: '9:00 am – 6:00 pm' },
  { days: 'Thursday', times: '10:00 am – 8:00 pm' },
  { days: 'Saturday', times: '9:00 am – 4:00 pm' },
  { days: 'Sunday and Monday', times: 'Closed' }
];

interface SalonService {
  category: string;
  name: string;
  description: string;
  minutes: number;
  /** Words before the price: 'from' wherever the fee depends on the hair, empty for a fixed fee. */
  qualifier: string;
  price: string;
}

export const CATEGORY_CUTTING = 'Cutting and styling';
export const CATEGORY_COLOUR = 'Colour';
export const CATEGORY_OCCASION = 'Blow-dries and occasion hair';

/** Ten services in three categories, in the order the menu lists them. */
const SALON_SERVICES = [
  {
    category: CATEGORY_CUTTING,
    name: 'Cut and finish',
    description: 'A consultation, a wash, a cut and a blow-dry. The price depends on hair length and thickness.',
    minutes: 60,
    qualifier: 'from',
    price: '£56'
  },
  {
    category: CATEGORY_CUTTING,
    name: 'Restyle cut',
    description: 'For a new shape or a big change. Longer, so there is time to talk it through before the first snip.',
    minutes: 90,
    qualifier: 'from',
    price: '£68'
  },
  {
    category: CATEGORY_CUTTING,
    name: 'Short crop or taper',
    description: 'Clippers and scissors for short styles and neat necklines, with a quick wash and style.',
    minutes: 40,
    qualifier: '',
    price: '£34'
  },
  {
    category: CATEGORY_CUTTING,
    name: 'Children’s cut',
    description: 'For under-12s: a cut and a quick dry. A grown-up stays with them.',
    minutes: 30,
    qualifier: '',
    price: '£22'
  },
  {
    category: CATEGORY_COLOUR,
    name: 'Root colour',
    description: 'Colour on the regrowth only, to match what you already have.',
    minutes: 90,
    qualifier: 'from',
    price: '£64'
  },
  {
    category: CATEGORY_COLOUR,
    name: 'Full colour',
    description: 'One shade from root to end. We mix it with you at the consultation.',
    minutes: 120,
    qualifier: 'from',
    price: '£88'
  },
  {
    category: CATEGORY_COLOUR,
    name: 'Balayage or highlights',
    description: 'Lighter strands painted in by hand or foiled. The most variable fee: it depends on length, thickness and where you are starting.',
    minutes: 180,
    qualifier: 'from',
    price: '£130'
  },
  {
    category: CATEGORY_COLOUR,
    name: 'Gloss and toner',
    description: 'A short add-on that refreshes the tone of coloured hair. Booked with a cut or on its own.',
    minutes: 30,
    qualifier: '',
    price: '£38'
  },
  {
    category: CATEGORY_OCCASION,
    name: 'Blow-dry and style',
    description: 'A wash, a blow-dry and a finish, from sleek to soft waves.',
    minutes: 45,
    qualifier: '',
    price: '£32'
  },
  {
    category: CATEGORY_OCCASION,
    name: 'Occasion hair',
    description: 'Plaits, twists and pinned-up styles for a wedding, a party or a photograph. Bring a picture if you have one.',
    minutes: 60,
    qualifier: 'from',
    price: '£48'
  }
] as const satisfies readonly SalonService[];

type Service = (typeof SALON_SERVICES)[number];

export function priceFor(name: Service['name']): string {
  const service = SALON_SERVICES.find((s) => s.name === name)!;
  return [service.qualifier, service.price].filter(Boolean).join(' ');
}

/** Keep the category guide and menu in step even when a service's length changes. */
export function durationRange(category: Service['category']): string {
  const times = SALON_SERVICES.filter((s) => s.category === category).map((s) => s.minutes);
  const lo = Math.min(...times);
  const hi = Math.max(...times);
  if (lo === hi) return `${hi} minutes`;
  return hi >= 120 && hi % 60 === 0 ? `${lo} minutes to ${hi / 60} hours` : `${lo} to ${hi} minutes`;
}

export function menuItems(only?: Service['name'][]) {
  return SALON_SERVICES.filter((s) => !only || only.includes(s.name)).map(({ minutes, ...service }) => ({
    ...service,
    duration: minutes >= 120 && minutes % 60 === 0 ? `${minutes / 60} hours` : `${minutes} min`,
    tags: '',
    linkLabel: '',
    link: { type: 'none', target: '' }
  }));
}

/** A rich-text value of plain paragraphs, for the props that take blocks. */
export const paragraphs = (...texts: string[]) => texts.map((text) => ({ type: 'p', spans: [{ text }] }));
