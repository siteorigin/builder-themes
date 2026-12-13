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

export function crew(b: ContentBuilder) {
  return b.place('team.focus', {
    heading: 'Behind the camera',
    people: defaultItems('team.focus', 'people', (_, i) => {
      const portrait = ['fc-focus-ines', 'fc-focus-kofi', 'fc-focus-lena'][i];
      return { image: sampleImage(portrait), phoneImage: sampleImage(`${portrait}-tall`) };
    })
  });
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
