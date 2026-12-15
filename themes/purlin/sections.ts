/** Sections used in both Add page and Insert. Keep the sample business, captions and contact routes together. */
import { tok } from '@catalogue/dsl';
import { pageLink, sampleImage, type ContentBuilder } from '@catalogue/content-dsl';
import type { LinkValue } from '@shared/types';
import { defaultItems } from './defaults';
import { AREA_SHORT, EMAIL, HOURS, PHONE, PLACES, TEL } from './kits/harbour-details';

export const call = { phone: PHONE, phoneLink: TEL, hours: HOURS, area: AREA_SHORT };
export const quote = { primaryLabel: 'Request a quote', primaryLink: pageLink('contact'), secondaryLabel: `Call ${PHONE}`, secondaryLink: TEL };
export const phoneAction = { actionLabel: `Call ${PHONE}`, actionLink: TEL };

export const officeHours = {
  items: defaultItems('content.schedule', 'items', (_, i) =>
    i === 0
      ? { title: `Call ${PHONE}`, link: TEL }
      : { title: 'Email the office', details: 'Leave a number so we can call you back when the office opens.', link: { type: 'email', target: EMAIL } }
  )
};

/** Repair calls have a direct phone link. A planned job can lead to a request page or further down the same page. */
export const repairOrPlan = (target: LinkValue = pageLink('contact'), label = 'Describe the job') =>
  defaultItems('content.routes', 'routes', (_, i) =>
    i === 0
      ? { note: 'Call during office hours to check availability.', linkLabel: `Call ${PHONE}`, link: TEL }
      : { linkLabel: label, link: target }
  );

export const areaIndex = {
  areas: PLACES,
  showLookup: true,
  lookupLabel: 'Town or local name',
  lead: 'Look for your town or a local name, such as the harbour front. If you are close to the edge, call and ask.',
  actionLabel: 'Ask about a visit',
  actionLink: pageLink('contact')
};

/** Two views of one room in Westmere. The adjoining job description also stands on its own without sample media. */
export const kitchenPair = {
  before: sampleImage('oakline-kitchen-before', 'Old timber cabinets, a tiled splashback and a worn kitchen floor'),
  beforeNote: 'The units and floor were worn, but the layout still worked.',
  after: sampleImage('oakline-kitchen-after', 'Oak cabinets and a pale worktop in the same kitchen, seen from the same corner'),
  afterNote: 'Oak units, pale worktops and a new floor in the same space.'
};

export const kitchenRecord = {
  eyebrow: 'Kitchen renovation in Westmere',
  heading: 'A brighter room in the same space',
  body: [
    'The owners liked the view from the sink and the short walk to the hob. We left the walls and the sink in place.',
    'We stripped the room back, levelled the floor and fitted new units. Oak fronts and a pale worktop bring light into the corner by the window.'
  ]
};

export function servicesInPictures(b: ContentBuilder): string {
  const pictures = ['hero', 'heater', 'bathroom'];
  const tabs = defaultItems('tabs.showcase', 'tabs', (_, i) => ({ image: sampleImage(`harbour-${pictures[i]}`) }));
  return b.place('tabs.showcase', { tabs }, { variant: { layout: 'media-first' } });
}

export const gardenJobs = (links: LinkValue[] = []) => {
  const pictures = ['patio', 'planting', 'lawn', 'wall'];
  const labels = ['See the patio', 'See the border', 'See the lawn', 'See the wall'];
  return defaultItems('media.jobs', 'items', (_, i) => ({
    image: sampleImage(`fieldline-${pictures[i]}`),
    ...(links[i] ? { link: links[i], linkLabel: labels[i] } : {})
  }));
};

/** The note positions refer to the full view from the back door. */
export const gardenWalk = { image: sampleImage('fieldline-hero') };

export const gardenVisit = (b: ContentBuilder, heading: string) => [
  b.place('media.annotated', { ...gardenWalk, heading, headingLevel: 'h1' }),
  b.place('content.steps', {
    eyebrow: 'Taking a brief', heading: 'From the gate to a quote',
    lead: 'We measure the garden when we get there. A few observations about the way you use it are more useful than a drawing.',
    steps: [
      { icon: 'calendar-check', title: 'Before we come', description: 'Tell us how to get in and who will be there. We’ll agree a time and tell you about any visit charge.' },
      { icon: 'sprout', title: 'As we walk', description: 'Show us where water collects after rain. We’ll note the light, the soil, the levels and what you want to keep.' },
      { icon: 'file-text', title: 'After the visit', description: 'You get the work in writing. A new design, the cost of building it and regular upkeep are quoted separately.' }
    ]
  }, { variant: { layout: 'list', tone: 'muted' } })
];

export const visitTasks = [
  { title: 'Make a note of the problem', detail: 'When did you first notice it? Does it come and go?' },
  { title: 'Leave room to work', detail: 'Move anything stored under the sink or in front of the pipework.' },
  { title: 'Plan access', detail: 'Arrange for someone to let us in. Let us know about parking or a shared entrance.' },
  { title: 'Check your time', detail: 'If the time we agreed no longer suits, call the office.', linkLabel: `Call ${PHONE}`, link: TEL }
];

export function repairSheet(b: ContentBuilder, pageTitle?: string): string {
  return b.place('layout.job-sheet', {
    eyebrow: 'Example job sheet',
    heading: pageTitle ?? 'A leak under the kitchen sink',
    headingLevel: pageTitle ? 'h1' : 'h2',
    reference: 'Millbrook',
    lead: 'Water collected in the cupboard below the sink. The owner wanted to keep the tap.',
    note: 'Keep the job sheet with your invoice. If you have a question, tell us the address and visit date.'
  }, {
    slots: {
      work: [
        b.place('content.text', {
          eyebrow: '', heading: 'Work carried out', headingLevel: pageTitle ? 'h2' : 'h3',
          body: [
            'The tap was sound. A joint in the cold supply was dripping into the cupboard.',
            'We renewed the connection, ran the tap and checked the cupboard again with the owner. The joint stayed dry.'
          ]
        }, { variant: { layout: 'stacked' }, overrides: { heading: { base: { textStyle: tok('text.h3') } } } })
      ],
      details: [
        b.place('block.facts', {
          heading: 'Visit record', headingLevel: pageTitle ? 'h2' : 'h3',
          items: [
            { label: 'Room', value: 'Kitchen' },
            { label: 'Repair', value: 'Cold supply joint' },
            { label: 'Kept', value: 'Existing tap and sink' },
            { label: 'Questions', value: PHONE, link: TEL }
          ]
        })
      ]
    }
  });
}

export function quoteSteps(b: ContentBuilder, target: LinkValue = pageLink('contact')): string {
  return b.place('content.steps', {
    eyebrow: 'Getting a quote', heading: 'From first call to a price', lead: '',
    steps: [
      { icon: 'phone', title: 'Tell us about the job', description: 'Start with the problem and your suburb. A room or fixture name helps.' },
      { icon: 'search', title: 'Walk us through it', description: 'We agree a visit, check access and look at the parts or materials needed.' },
      { icon: 'file-text', title: 'Read the quote', description: 'Check the work listed, what is left out and the price. Ask about anything unclear.' },
      { icon: 'calendar', title: 'Choose a date', description: 'Once you accept the quote, we agree a day to start.' }
    ],
    actionLabel: 'Request a quote', actionLink: target
  }, { variant: { layout: 'split' } });
}

export const gardenSeasons = [
  { icon: 'sprout', title: 'Spring', description: 'Beds weeded and mulched, edges cut, the first mow.' },
  { icon: 'sun', title: 'Summer', description: 'Regular mowing and edging, deadheading, and hedges cut once the birds have left.' },
  { icon: 'leaf', title: 'Autumn', description: 'Leaves cleared, the lawn fed, bulbs and shrubs planted.' },
  { icon: 'snowflake', title: 'Winter', description: 'Shrubs and fruit pruned, clippings taken away, paths and walls looked over.' }
];

export const extensionStages = [
  { title: 'First conversation', description: 'You describe the project. We ask about the house, the timing and how you live in it.', image: sampleImage('oakline-build-1') },
  { title: 'Site visit and quote', description: 'We measure up, look at what is there and write the scope and cost down.', image: sampleImage('oakline-build-2') },
  { title: 'The build', description: 'We agree a start date, set up the site and keep you updated as each stage finishes.', image: sampleImage('oakline-build-3') },
  { title: 'Handover', description: 'We walk through the finished work with you and put right what needs it.', image: sampleImage('oakline-build-4') }
];

/** The switch label stays short. With no pictures or scripts, each room still has its own heading and example. */
export function lightingTabs(b: ContentBuilder, projects?: [LinkValue, LinkValue, LinkValue]): string {
  const rooms = [
    {
      label: 'Kitchen', icon: 'house', heading: 'Light along the worktop',
      copy: ['Stand where you chop and wash up. We plan the fittings around the cupboards so the light falls on the work in front of you.'],
      image: sampleImage('circuit-lighting')
    },
    {
      label: 'Office', icon: 'briefcase', heading: 'Light above the desks',
      copy: ['A new desk layout can leave people working in their own shadow. We mark the desks and screens on the plan before placing the ceiling panels.'],
      image: sampleImage('circuit-office')
    },
    {
      label: 'Garden', icon: 'leaf', heading: 'A path after dark',
      copy: ['Walk the route from the back door to the gate. We pick out the steps and bends with low lights and leave the rest of the garden dark.'],
      image: sampleImage('circuit-garden')
    }
  ];
  return b.place('tabs.showcase', {
    eyebrow: 'Lighting', heading: 'Where do you need light?', headingLevel: projects ? 'h1' : 'h2',
    lead: 'Choose a space to see how we plan the lighting around the way you use it.',
    tabs: rooms.map((room, i) => projects
      ? { ...room, actionLabel: ['See the Riverside kitchen', 'See the Fernhill office', 'See the Marlow path'][i], actionLink: projects[i] }
      : room)
  }, { variant: { layout: 'switches', tone: 'inverse' } });
}
