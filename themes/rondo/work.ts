/** Sample work for Rondo's page layouts and patterns. A layout and its matching Insert choice use the same material. */
import { pageLink, sampleImage, type ContentBuilder } from '@catalogue/content-dsl';
import { toRichText } from '@shared/richtext';
import { defaultItems } from './defaults';

export const enquiryNotice = toRichText('We use your details to reply to this enquiry. Please leave private documents out of your message.');
export const signupNotice = toRichText('We use your email address to send the studio letter. You can unsubscribe from any issue.');

export function markStair(b: ContentBuilder) {
  return b.place('hero.marks', {
    heading: 'Identities you can hold in your hands.',
    marks: [
      { label: 'Orchard Row', image: sampleImage('fs-orchard-mark') },
      { label: 'Lowtide Cycles', image: sampleImage('fs-lowtide-mark') },
      { label: 'Marrow Health Co-op', image: sampleImage('fs-marrow-mark') },
      { label: 'Kettle & Fold', image: sampleImage('fs-kettle-mark') }
    ],
    image: sampleImage('fs-kettle-bag'),
    note: 'Strategy, lettering and packaging',
    actionLabel: 'Talk to the studio',
    actionLink: pageLink('contact')
  }, { variant: { layout: 'standing' }, overrides: { container: { base: { 'var:pictureShare': 5 } } } });
}

export function campaign(b: ContentBuilder, heading: string, anchor?: string) {
  return b.place('hero.cutout', {
    eyebrow: 'Campaigns',
    heading,
    lead: 'From the screen in your hand to the bus on the other side of the road. One pear, drawn to work at both sizes.',
    image: sampleImage('gm-pears'),
    primaryLabel: 'Plan a campaign',
    primaryLink: anchor ? { type: 'anchor', target: anchor } : pageLink('contact')
  }, { variant: { tone: 'brand', framing: 'whole' } });
}

export function foldedPrint(b: ContentBuilder, heading: string) {
  return b.place('hero.fold', {
    heading,
    lead: 'I design books from the first pencil line to the moment the last sheet comes off the press.',
    primaryLabel: 'Discuss a book',
    primaryLink: pageLink('contact'),
    image: sampleImage('ar-book')
  }, { overrides: { media: { base: { objectPosition: '50% 94%' } } } });
}

export function dance(b: ContentBuilder, heading: string) {
  return b.place('hero.turn', {
    heading,
    lead: 'We plan weddings, suppers and elopements. You choose how much of the work to put in our hands.',
    primaryLabel: 'Ask about a date',
    primaryLink: pageLink('contact'),
    image: sampleImage('gd-dance')
  });
}

export function register(b: ContentBuilder, heading: string, headingLevel = 'h2', initialItem = 1) {
  return b.place('portfolio.index', {
    heading,
    headingLevel,
    initialItem,
    items: [
      { title: 'Kettle & Fold', discipline: 'Packaging and lettering', date: '2026', image: sampleImage('fs-kettle-cover') },
      { title: 'Marrow Health Co-op', discipline: 'Wayfinding', date: '2025', image: sampleImage('fs-marrow-cover') },
      { title: 'Lowtide Cycles', discipline: 'Identity and signs', date: '2025', image: sampleImage('fs-lowtide-cover') },
      { title: 'Orchard Row', discipline: 'Print and signage', date: '2024', image: sampleImage('fs-orchard-cover') }
    ]
  });
}

/** The two inks in the Lowtide drawing. These are artwork references, independent of site styles. */
export function lowtideColours(b: ContentBuilder) {
  return b.place('portfolio.palette', {
    eyebrow: 'Lowtide Cycles', heading: 'Keep a sample of the paint.',
    lead: 'These are the colours for the screen. At the workshop we keep a painted strip of metal inside the door, out of the sun, for the next coat.',
    showRgb: true,
    items: [
      { name: 'Deep water', hex: '#172240', note: 'The shutter and the back of each repair tag' },
      { name: 'Buoy orange', hex: '#E1662A', note: 'The wheel and the two waves' }
    ]
  }, { variant: { layout: 'stair', tone: 'muted' } });
}

export function tins(b: ContentBuilder) {
  return b.place('media.compare', {
    eyebrow: 'Tern & Co.',
    heading: 'Two blends, one bird',
    lead: 'The colour changes with the tea. The bird stays in place, right down to the angle of its tail.',
    firstImage: sampleImage('ar-tern-blue'),
    firstLabel: 'The blue tin',
    firstNote: 'A cobalt band on pale blue.',
    secondImage: sampleImage('ar-tern-cream'),
    secondLabel: 'The cream tin',
    secondNote: 'A red band at the same angle.'
  }, { variant: { shape: 'print', tone: 'muted' } });
}

export function covers(b: ContentBuilder) {
  return b.place('media.variants', {
    heading: 'Saltmarsh Press',
    items: [
      { label: 'Essays', image: sampleImage('ar-saltmarsh-essays') },
      { label: 'Field notes', image: sampleImage('ar-saltmarsh-notes') },
      { label: 'Memoir', image: sampleImage('ar-saltmarsh-memoir') }
    ],
    changes: 'A new letter and a new paper colour for each book.',
    stays: 'The cobalt and lime shapes land in the same corners on every cover.',
    tabLabel: 'Choose a cover'
  }, { variant: { layout: 'thumbnails' } });
}

export function ferryFrames(b: ContentBuilder, heading: string, headingLevel = 'h2') {
  return b.place('media.frames', {
    heading,
    headingLevel,
    lead: 'One crossing, filmed for a cinema screen, a square feed and a phone. The yellow coat has to be in every frame.',
    image: sampleImage('fc-ferry'),
    frames: [{ ratio: '1:1', label: 'Square 1:1' }, { ratio: '9:16', label: 'Upright 9:16' }]
  }, { overrides: { shot: { base: { 'var:subject': 41 } } } });
}

export function ferrySequence(b: ContentBuilder) {
  return b.place('media.sequence', {
    eyebrow: 'The edit',
    heading: 'From ramp to wake',
    frames: [
      { time: '00:01', title: 'Boarding', caption: 'Keep the sound of shoes on the wet ramp.', image: sampleImage('fc-ferry-ramp') },
      { time: '00:14', title: 'Casting off', caption: 'Cut close to the rope slipping off the cleat.', image: sampleImage('fc-ferry-rope') },
      { time: '00:28', title: 'Open water', caption: 'Hold the empty rail until the shore lights fade.', image: sampleImage('fc-ferry-wake') }
    ]
  }, { variant: { tone: 'inverse', mobile: 'wide' } });
}

/** Spoken words and significant sounds set against the timecodes on the film's project page. */
export function kilnTranscript(b: ContentBuilder, headingLevel = 'h2') {
  return b.place('content.schedule', {
    eyebrow: 'Descriptive transcript', heading: 'Kiln Season', headingLevel,
    lead: 'Three minutes at Cinderhill Pottery. A sample film with one line of speech, no narration and no music.',
    items: [
      { time: '0:00', title: 'Title card', details: 'White lettering on black reads “Kiln Season”. A low hum rises under the title.' },
      { time: '0:08', title: 'The shelf', details: 'Rows of pale bowls in a dim workshop. A murmur of voices comes from a radio two rooms away. A hand lifts one bowl, leaving an empty circle in the dust.' },
      { time: '0:32', title: 'The bowl', details: 'The potter turns the bowl in both hands. A fingernail catches on the foot. Cut to the closed kiln.' },
      { time: '0:52', title: 'Waiting', details: 'Across the room, the potter sits on a low stool. A breath in, then out. The kiln hums. The light moves slowly across the floor.' },
      { time: '1:47', title: 'The lid', details: 'Metal grates. A bright line of orange opens in the dark. The potter says, “There she is.”' },
      { time: '2:05', title: 'In the light', details: 'The orange fills the frame. The bowl rises between two gloved hands. The hum falls away.' },
      { time: '2:41', title: 'Cooling', details: 'The bowl sits beside the gloves on a wooden bench. The glaze makes a series of sharp pings, further and further apart.' },
      { time: '2:56', title: 'End card', details: '“Cinderhill Pottery. A film by {siteName}.” One last ping. The screen goes black at 3:00.' }
    ]
  }, { variant: { layout: 'compact' } });
}

export function crew(b: ContentBuilder) {
  return b.place('team.focus', {
    heading: 'Behind the camera',
    people: defaultItems('team.focus', 'people', (_, i) => {
      const portrait = ['fc-focus-ines', 'fc-focus-kofi', 'fc-focus-lena'][i];
      return { image: sampleImage(portrait), phoneImage: sampleImage(`${portrait}-tall`) };
    })
  });
}

/** Works on a phone at the viewing, or on a printed copy. */
export function venueQuestions(b: ContentBuilder) {
  return b.place('content.checklist', {
    eyebrow: 'At the viewing', heading: 'Take these questions with you.',
    lead: 'Ask the person who will be there on the day. Tick each question as you go.',
    countLabel: 'Covered', resetLabel: 'Start again',
    items: [
      { title: 'How will people get in?', detail: 'Walk the step-free route from the drop-off point to the seats, the loos and the table.' },
      { title: 'Where do the guests go between rooms?', detail: 'Find somewhere to sit, leave coats and have a quiet drink.' },
      { title: 'What moves if it rains?', detail: 'See the indoor layout with the same number of places.' },
      { title: 'When can the kitchen start?', detail: 'Check the delivery door, the prep space and who lets the caterer in.' },
      { title: 'What comes with the room?', detail: 'Ask about chairs, tables, glassware, lighting and the people who put it all away.' },
      { title: 'Who locks up?', detail: 'Agree a last song, a last car and a time to collect anything left overnight.' }
    ],
    note: 'Ticks stay on this page. Print a copy before you leave if you want to keep them.'
  }, { variant: { layout: 'table', tone: 'muted' } });
}

export function planning(b: ContentBuilder) {
  return b.place('pricing.tiers', {
    heading: 'From the last month to the whole year',
    tiers: [
      {
        name: 'On the day', pricePrefix: 'From', price: '£1,400', colour: 'field',
        description: 'We join in the last month and run the day.',
        features: toRichText('A walk through the venue\nA running order for your suppliers\nA planner on site from the first delivery', 'check'),
        actionLabel: 'Ask about coordination', actionLink: pageLink('contact')
      },
      {
        name: 'From the venue', pricePrefix: 'From', price: '£3,800', colour: 'accent',
        description: 'You have the keys and a date. We plan the rest together.',
        features: toRichText('Everything in On the day\nSupplier quotes and a running budget\nA table plan for the room you’ve chosen', 'check'),
        actionLabel: 'Ask about part planning', actionLink: pageLink('contact')
      },
      {
        name: 'From the start', pricePrefix: 'From', price: '£7,500', colour: 'ink',
        description: 'We find the place, plan the day and see you through to the morning after.',
        features: toRichText('Everything in From the venue\nA venue shortlist and visits\nThe rehearsal and the morning after', 'check'),
        actionLabel: 'Ask about full planning', actionLink: pageLink('contact')
      }
    ],
    note: 'Sample planning fees for one wedding. Your venue and suppliers quote separately.'
  }, { variant: { display: 'first' } });
}
