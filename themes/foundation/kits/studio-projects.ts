/** The Studio kit's sample projects, in the order its Work page shows them. Each is planned around an hour of somebody's day. */

/** The one Home leads to, by the ID its entry is made under. */
export const ASHFORD = 'en_ashford01';

interface Project {
  entryId?: string;
  title: string;
  slug: string;
  publishedAt: string;
  /** What it is, where it is and how much of it was done. */
  detail: string;
  excerpt: string;
  /** Beside the first picture, after the summary. */
  beside: string;
  picture: string;
  rooms: Array<{ picture: string; title: string; text: string }>;
  last: { picture: string; title: string; text: string };
  more?: { label: string; page: string };
}

export const PROJECTS: Project[] = [
  {
    entryId: ASHFORD,
    title: 'Ashford',
    slug: 'ashford',
    publishedAt: '2026-11-12',
    detail: 'Family house in Millbrook, every room',
    excerpt: 'We planned it by the hour: where the sun is when they get up, and which lamp they turn on when they come home.',
    beside: 'At seven the light comes in over the garden. The stair is plastered as one curve, so the light follows it up.',
    picture: 'staircase',
    rooms: [
      { picture: 'midday', title: 'At noon, the window seat', text: 'The sun comes straight down and nobody wants to face it. So the seat runs along the wall beneath the window, and the bright patch is left on the floor.' },
      { picture: 'hero', title: 'At four, the living room', text: 'The children are home and the sun is low. The sofa stands side-on to the window, so nobody has to squint.' }
    ],
    last: { picture: 'dining-dusk', title: 'After dark, one lamp', text: 'It hangs low enough to light the faces round the table, and nothing past the chairs. We left the walls in shadow on purpose.' },
    more: { label: 'How we chose the light', page: 'light-study' }
  },
  {
    title: 'Ferry Street',
    slug: 'ferry-street',
    publishedAt: '2026-09-24',
    detail: 'Apartment for a night nurse, three rooms',
    excerpt: 'Her day starts at six in the evening, so we planned the apartment from there.',
    beside: 'At ten in the morning the bedroom has to be dark. The shutters are solid, and the walls and ceiling are one deep plum, so the little light that gets in doesn’t spread.',
    picture: 'ferry-bedroom',
    rooms: [{ picture: 'ferry-hall', title: 'A curtain across the hall', text: 'It is thick felt, from the rail to the floor. Drawn at noon, it keeps the living room’s light and noise away from the bedroom door.' }],
    last: { picture: 'ferry-kitchen', title: 'Breakfast at six in the evening', text: 'The kitchen has no ceiling light. One lamp over the worktop is enough to pour the coffee by.' }
  },
  {
    title: 'Quarry Barn',
    slug: 'quarry-barn',
    publishedAt: '2026-07-16',
    detail: 'Stone barn outside Millbrook, three rooms',
    excerpt: 'Its owners come up on winter weekends and arrive after dark. The first thing they want is the fire.',
    beside: 'So the sofa faces the hearth, and the logs are stacked beside it. One lamp in the corner lights the way in.',
    picture: 'quarry-hearth',
    rooms: [{ picture: 'quarry-bath', title: 'A bath under the roof', text: 'In the morning the light comes straight down through the roof window and lands on the water. The stone behind it is the barn’s own.' }],
    last: { picture: 'quarry-window', title: 'A seat inside the wall', text: 'The walls are deep enough to sit in. Snow throws light back through the window, so this is where the book gets read.' }
  },
  {
    title: 'Alder Lake',
    slug: 'alder-lake',
    publishedAt: '2026-05-28',
    detail: 'Summer cottage on the water, every room',
    excerpt: 'It is lived in from June to September, and the day starts on the porch at five.',
    beside: 'We kept the old windows and hung no curtains. The beds stand right under them, so the first light passes over your head.',
    picture: 'alder-porch',
    rooms: [{ picture: 'alder-door', title: 'A door for wet things', text: 'You come up from the lake to pegs, a bench and bare boards. The sand is swept straight back out.' }],
    last: { picture: 'alder-table', title: 'Lunch with the doors open', text: 'The table runs toward the lake and seats whoever comes up from the water. Their towels dry on the chairs.' }
  },
  {
    title: 'Harbor Yard',
    slug: 'harbor-yard',
    publishedAt: '2026-03-19',
    detail: 'Workroom for six in a former boat shed',
    excerpt: 'Six people share one long desk, and they match colors at it until four in the afternoon.',
    beside: 'So the desk runs under the north windows, where the sun never reaches it. Everyone gets the same light.',
    picture: 'harbor-desk',
    rooms: [{ picture: 'harbor-lunch', title: 'Lunch away from the desk', text: 'The counter is on the sunny side, by the yard door. At one o’clock it is the warmest spot in the building.' }],
    last: { picture: 'harbor-meeting', title: 'A meeting room made of linen', text: 'The blue curtain closes when a client comes and opens again when they leave. The lamp hangs low over the table for meetings that run past four.' }
  },
  {
    title: 'Mill Row',
    slug: 'mill-row',
    publishedAt: '2026-01-22',
    detail: 'Kitchen in a brick row house',
    excerpt: 'The kitchen faces north, and it is busiest at seven in the morning, when the light is flat and gray.',
    beside: 'We limewashed the walls butter yellow and painted the cupboards to match. The room looks warm before the sun is up.',
    picture: 'mill-kitchen',
    rooms: [{ picture: 'mill-pantry', title: 'A pantry with its own light', text: 'Open the door and the bulb comes on. On a winter morning you can find the oats without lighting the whole kitchen.' }],
    last: { picture: 'mill-table', title: 'Breakfast at the window end', text: 'The round table stands at the far end, under the second window. Two people can read the paper there, out of the cook’s way.' }
  }
];
