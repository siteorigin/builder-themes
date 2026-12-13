/** Whole pages and smaller arrangements of Mullion's studio tools. A pattern can also stand on its own. */
import { tok } from '@catalogue/dsl';
import type { PageLayout } from '@catalogue/content';
import { pageLayout, pageLink, sampleImage, type ContentBuilder } from '@catalogue/content-dsl';
import { finishes } from '../kits/common';
import { invitation, muted, questions } from './sections';

export function testStrip(b: ContentBuilder, heading = 'At the harbour wall') {
  return b.place('hero.strip', {
    heading, image: sampleImage('ph-shore-1'), steps: 7, rightStep: 4, exposure: 3,
    caption: 'Off Season, test strip, three seconds at a time',
    lead: 'I printed the same frame seven times on one sheet. At twelve seconds you can still see the stitching in the blue jackets.'
  }, { overrides: { picture: { phone: { aspectRatio: '3/2' } } } });
}

export function twoFrames(b: ContentBuilder) {
  const pair = b.place('media.sequel', {
    image: sampleImage('ph-sheet-12'), firstNote: 'Leaning into the wind.',
    nextImage: sampleImage('ph-sheet-04'), nextNote: 'A second later.',
    heading: 'The picture after the portrait', note: 'Off Season, harbour wall'
  });
  return b.place('layout.section', {}, { name: 'Two moments', slots: { content: [pair] }, variant: { spacing: 'compact' } });
}

export const roomBand = (b: ContentBuilder) => b.place('media.room', {
  heading: 'Red Galley', note: 'Concept kitchen, 2026', image: sampleImage('in-galley-1'),
  mainFinish: sampleImage('in-finish-lacquer'), secondFinish: sampleImage('in-finish-terrazzo'),
  accentFinish: sampleImage('in-finish-cobalt'), link: pageLink('project')
});

export const finishesBoard = (b: ContentBuilder) => b.place('media.finishes', {
  heading: 'Three colours for one wall', headingLevel: 'h2',
  lead: 'Blue across the whole wall, red on the shelf and the old chair left in the light.',
  finishes: finishes([
    ['cobalt', 'Cobalt limewash on plaster', 76],
    ['red', 'Oxblood paint on the shelf', 14],
    ['oak', 'Oiled oak on the floor', 10]
  ]),
  note: 'A study for a reading corner'
});

export function beforeAndAfter(b: ContentBuilder) {
  const pair = b.place('media.sequel', {
    image: sampleImage('in-wall-1'), firstNote: 'Paper, a low chair and a lamp.',
    nextImage: sampleImage('in-wall-4'), nextNote: 'One shelf and a chair in the sun.',
    heading: 'Before and after', note: 'A reading corner, concept interior'
  }, { variant: { layout: 'match' } });
  return b.place('layout.section', {}, { name: 'One wall', slots: { content: [pair] }, variant: { spacing: 'compact' } });
}

export const plan = (b: ContentBuilder, page = false) => b.place('media.detail', {
  heading: page ? '{pageTitle}' : 'Reading a plan', headingLevel: page ? 'h1' : 'h2',
  lead: 'A drawing is a good place to try an ordinary day. Start at the door and follow the route to the kitchen.',
  image: sampleImage('ar-plan'), caption: 'A two-bedroom house, concept study', selector: 'titles',
  details: [
    { title: 'Front door', x: 49, y: 79, zoom: 3, note: 'The curved line shows how far the door needs to swing. Try putting down a bag of shopping just clear of it.' },
    { title: 'Table', x: 71, y: 38, zoom: 2.5, note: 'There are six places set. Can you still get through to the kitchen when everyone is sitting down?' },
    { title: 'Window', x: 28, y: 16, zoom: 4, note: 'Two slim lines cross a break in the wall. What can you see through that window from the bed?' }
  ]
});

export const walkThrough = (b: ContentBuilder) => b.place('content.checklist', {
  heading: 'Try the plan at home', lead: 'Take a tape measure and a roll of paper tape to the biggest room in the house.',
  items: [
    { title: 'Mark out a doorway', detail: 'Use tape on the floor to show where the door swings. Try walking through with a full laundry basket.' },
    { title: 'Pull out a chair', detail: 'Measure from the back of the chair to the wall. Have someone walk behind you while you sit.' },
    { title: 'Find a sill', detail: 'Mark its height on a wall and sit down. See how the view would change if it were lower.' },
    { title: 'Circle one change', detail: 'Bring a marked copy to the next conversation. A question in the margin is often enough.' }
  ],
  printLabel: 'Print the walk-through', note: 'The ticks stay on this page. The printed copy starts blank.'
}, muted);

export const onTheWall = (b: ContentBuilder, page = false) => b.place('media.wall', {
  heading: page ? '{pageTitle}' : 'Long Shore', headingLevel: page ? 'h1' : 'h2',
  image: sampleImage('ac-tide-3'), width: 90, height: 30, year: '2026', availability: 'Available',
  facts: [{ label: 'Medium', value: 'Gouache and linocut on paper' }, { label: 'Unframed', value: '£240' }],
  furniture: sampleImage('ac-table'), furnitureWidth: 140, showFurnitureWidth: true, scaleNote: 'Table shown at the same scale',
  linkLabel: 'Ask about this print', link: pageLink('contact')
});

export function catalogue(b: ContentBuilder) {
  const works = [
    { image: sampleImage('ac-tide-1'), width: 42, height: 40, heading: 'Wading Birds, Low Tide', price: '£175' },
    { image: sampleImage('ac-garden-1'), width: 40, height: 42, heading: 'Night Garden I', price: '£180' },
    { image: sampleImage('ac-weather-2'), width: 29, height: 40, heading: 'Wind in the Grass', price: '£125' }
  ].map((work) => b.place('media.work', { ...work, series: 'Gouache and linocut on paper' }, { variant: { layout: 'row' } }));
  return b.place('layout.section', {}, {
    name: 'Available prints', slots: { content: works }, overrides: { container: { base: { gap: tok('space.xl') } } }
  });
}

export const papers = (b: ContentBuilder) => b.place('pricing.editions', {
  heading: 'From the print drawer',
  lead: 'Three works from the same press. The measurements are for the sheet, including the margin.',
  editions: [
    { title: 'Small Cloud, Field', width: 25, height: 25, image: sampleImage('ac-weather-1'), price: '£95' },
    { title: 'Wind in the Grass', width: 29, height: 40, image: sampleImage('ac-weather-2'), price: '£125' },
    { title: 'Long Shore', width: 90, height: 30, image: sampleImage('ac-tide-3'), price: '£240' }
  ],
  note: 'Prices are for one signed print, unframed, before postage.'
});

export const mounts = (b: ContentBuilder) => b.place('media.mount', {
  heading: 'How much wall will it take?',
  lead: 'Try a mount on Night Garden I. Add the border and the wooden frame on all four sides.',
  image: sampleImage('ac-garden-1'), width: 40, height: 42, framed: true, frameWidth: 2, start: 2,
  mounts: [
    { title: 'Close', border: 2, note: 'A thin border for a narrow stretch of wall.' },
    { title: 'Even', border: 5, note: 'A little more room around the dark leaves.' },
    { title: 'Wide', border: 9, note: 'A deep margin to hang the print on its own.' }
  ],
  note: 'Use paper tape to mark the outside dimensions on the wall.'
}, muted);

export const STUDIO_LAYOUTS: PageLayout[] = [
  pageLayout({
    id: 'photo-story', name: 'Photo story', category: 'portfolio', tags: ['photography', 'test strip', 'portrait', 'pair'],
    description: 'A printer’s test strip, two moments from one sitting and a note from the photographer.'
  }, (b) => [
    testStrip(b, '{pageTitle}'), twoFrames(b),
    b.place('content.text', {
      eyebrow: '', heading: 'The frame I kept',
      body: 'We had finished the portraits. They asked for one more picture, stepped up on the wall and stretched out their arms. The wind pushed them straight back down.\n\nI was still pressing the shutter when they started to laugh.'
    }, muted)
  ]),
  pageLayout({
    id: 'room-study', name: 'Room study', category: 'portfolio', tags: ['interior design', 'before and after', 'materials', 'finishes'],
    description: 'Show a room before and after a change, then lay out its finishes in the proportions used.'
  }, (b) => [
    b.place('intro.page', { heading: '{pageTitle}', lead: 'A reading corner for the one chair that had to stay.', showRule: false }),
    beforeAndAfter(b), finishesBoard(b),
    invitation(b, 'What would you keep?', 'Send a picture of the room and the thing it needs to make space for.', 'Discuss a room')
  ]),
  pageLayout({
    id: 'plan-review', name: 'Plan review', category: 'services', tags: ['architect', 'floor plan', 'drawing', 'checklist', 'print'],
    description: 'Move between details of a drawing, then try the dimensions at home with a printable checklist.'
  }, (b) => [
    plan(b, true), walkThrough(b),
    invitation(b, 'Bring your own plan', 'Tell us where you get stuck. We can go through the drawing together.', 'Arrange a review', 'default')
  ]),
  pageLayout({
    id: 'artwork', name: 'Single artwork', category: 'portfolio', tags: ['art', 'wall', 'scale', 'availability', 'price', 'catalogue'],
    description: 'One artwork above a table for scale, a studio note and a short list of other prints.'
  }, (b) => [
    onTheWall(b, true),
    b.place('content.text', {
      eyebrow: 'Studio note', heading: 'One line for the tide',
      body: 'The paper had to be wide enough to let the tide run all the way across it. I cut the line of the shore in one pass and printed it in blue. The grey of the waves went on afterwards, with a brush.'
    }, muted),
    catalogue(b)
  ]),
  pageLayout({
    id: 'choosing-prints', name: 'Choosing prints', category: 'pricing', tags: ['prints', 'editions', 'framing', 'mount', 'sizes', 'prices'],
    description: 'Compare paper sizes and prices, try three mounts and find out how to order.'
  }, (b) => [
    b.place('intro.page', { heading: '{pageTitle}', lead: 'Measure the space between the things already on your wall.' }),
    papers(b), mounts(b),
    b.place('faq.list', {
      eyebrow: '', heading: 'Ordering a print', lead: '', items: questions([
        ['Where do I start?', 'Send the title and the town the parcel is going to. I’ll check the edition and confirm postage.'],
        ['Can I use a frame I own?', 'Measure the opening in the mount and the back of the frame. I’ll check the paper size against both.'],
        ['How will it travel?', 'Small works travel flat between stiff boards. I roll the widest sheets around a tube, with a layer of tissue next to the ink.']
      ])
    }),
    invitation(b, 'Found a place for a print?', 'Include the title and any measurements you’ve taken.', 'Ask about a print')
  ])
];
