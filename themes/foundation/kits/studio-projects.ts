/** The Studio kit's sample projects, in the order its Work page shows them. Each says what the place is, who uses it and what was done. */

/** The one Home leads to, by the ID its entry is made under. */
export const ASHFORD = 'en_ashford01';

interface Project {
  entryId?: string;
  title: string;
  slug: string;
  publishedAt: string;
  /** The kind of place, and where it is. */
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
    detail: 'Family house, Millbrook',
    excerpt: 'A full redesign for a family with two children. We planned each room for the time of day they use it.',
    beside: 'The staircase is plaster and oak. We set it beside the arched window, where it gets the morning sun.',
    picture: 'staircase',
    rooms: [
      { picture: 'midday', title: 'The window seat', text: 'A curved plaster bench runs under the window in the garden room. It sits below the sill, so you can read there at noon without the sun in your eyes.' },
      { picture: 'hero', title: 'The living room', text: 'The sofa stands side-on to the window, so nobody has the afternoon sun in their face. The coffee table is solid oak.' }
    ],
    last: { picture: 'dining-dusk', title: 'The dining room', text: 'One wide lamp hangs low over the oak table. It lights the table and leaves the dark green walls in shadow.' },
    more: { label: 'Read our light study', page: 'light-study' }
  },
  {
    title: 'Ferry Street',
    slug: 'ferry-street',
    publishedAt: '2026-09-24',
    detail: 'One-bedroom apartment, Millbrook',
    excerpt: 'An apartment for a nurse who works nights and sleeps during the day.',
    beside: 'The bedroom has solid shutters, and the walls and ceiling are painted one dark plum. At ten in the morning it is still dark enough to sleep.',
    picture: 'ferry-bedroom',
    rooms: [
      { picture: 'ferry-hall', title: 'The hall', text: 'A thick felt curtain closes off the bedroom end of the hall. It keeps out light and noise from the living room.' }
    ],
    last: { picture: 'ferry-kitchen', title: 'The kitchen', text: 'The cupboards are the same plum, with a walnut worktop. The kitchen is used mostly after dark, so a brass wall lamp lights the counter.' }
  },
  {
    title: 'Quarry Barn',
    slug: 'quarry-barn',
    publishedAt: '2026-07-16',
    detail: 'Barn conversion, near Millbrook',
    excerpt: 'A stone barn turned into a weekend house for the winter.',
    beside: 'We kept the roof timbers and the stone walls. The sofa faces the hearth, with log storage built in beside it.',
    picture: 'quarry-hearth',
    rooms: [
      { picture: 'quarry-bath', title: 'The bathroom', text: 'The bath stands under a roof window, so it has daylight and nobody can see in. We left the stone wall bare.' }
    ],
    last: { picture: 'quarry-window', title: 'The window seat', text: 'The walls are thick enough to sit in. We fitted a cushioned seat in the deepest window, facing the field.' }
  },
  {
    title: 'Alder Lake',
    slug: 'alder-lake',
    publishedAt: '2026-05-28',
    detail: 'Lake cottage, near Millbrook',
    excerpt: 'A wooden cottage on the lake, used from June to September.',
    beside: 'We repaired the old windows on the sleeping porch and painted the boards a soft green. It sleeps two guests.',
    picture: 'alder-porch',
    rooms: [
      { picture: 'alder-door', title: 'The entrance', text: 'By the lake door there are pegs, a bench and bare floorboards, for wet towels, boots and sand.' }
    ],
    last: { picture: 'alder-table', title: 'The dining room', text: 'The pine table and its benches seat eight. The double doors open straight onto the deck.' }
  },
  {
    title: 'Harbor Yard',
    slug: 'harbor-yard',
    publishedAt: '2026-03-19',
    detail: 'Shared workroom, Millbrook',
    excerpt: 'A workroom for a design practice of six, in a former boat shed.',
    beside: 'Everyone works at one long birch desk under the north-facing roof windows. The light is even all day, with no glare on the desk.',
    picture: 'harbor-desk',
    rooms: [
      { picture: 'harbor-lunch', title: 'The kitchen', text: 'A birch counter with open shelves for cups, plates and bread, next to the yard door.' }
    ],
    last: { picture: 'harbor-meeting', title: 'The meeting room', text: 'A blue linen curtain closes off the end of the workroom for client meetings. It slides back when they need the space.' }
  },
  {
    title: 'Mill Row',
    slug: 'mill-row',
    publishedAt: '2026-01-22',
    detail: 'Kitchen, Millbrook',
    excerpt: 'A new kitchen for a brick row house.',
    beside: 'The room faces north, so the daylight is cool and gray. We painted the walls and cupboards butter yellow to warm it up.',
    picture: 'mill-kitchen',
    rooms: [
      { picture: 'mill-pantry', title: 'The pantry', text: 'It has shelves from floor to ceiling, behind a door that matches the cupboards. The light comes on when you open it.' }
    ],
    last: { picture: 'mill-table', title: 'The breakfast table', text: 'A round walnut table fits at the window end, clear of the cooking. It seats two, or four at a squeeze.' }
  }
];
