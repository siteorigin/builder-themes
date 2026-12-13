/** Sections shared by Add page and Insert. The sample projects belong to Mullion’s four studios. */
import { pageLink, sampleImage, type ContentBuilder } from '@catalogue/content-dsl';
import { defaultItems } from '../defaults';
import { NO_LINK, paragraph } from '../kits/common';

export const muted = { variant: { tone: 'muted' } };

export function invitation(b: ContentBuilder, heading: string, lead: string, primaryLabel: string, tone = 'muted') {
  return b.place('cta.banner', {
    eyebrow: '', heading, lead, primaryLabel, primaryLink: pageLink('contact'), showRule: tone === 'default'
  }, { variant: { tone } });
}

export const askAboutSite = (b: ContentBuilder, tone = 'muted') =>
  invitation(b, 'What would you like to change?', 'Tell us where the site is and what you hope to do there. A sketch or a few words will do.', 'Discuss a project', tone);

export const questions = (rows: Array<[string, string]>) =>
  rows.map(([question, answer]) => ({ question, answer: paragraph(answer) }));

export function contact(b: ContentBuilder) {
  const ways = b.place('contact.details', { eyebrow: '', heading: 'Write directly', lead: '', actionLabel: '', actionLink: NO_LINK });
  const sheet = b.place('contact.form', {
    eyebrow: '', heading: 'Tell us what you have in mind', lead: '', formName: 'studio-enquiry', endpoint: '', accessKey: '',
    fields: [
      { label: 'Name', name: 'name', type: 'text', required: true },
      { label: 'Email', name: 'email', type: 'email', required: true },
      { label: 'Where is the project?', name: 'place', type: 'text', required: false },
      { label: 'What do you need, and when?', name: 'message', type: 'textarea', required: true }
    ],
    privacyNotice: paragraph('We’ll use your name, email and project details to answer this enquiry.')
  });
  return b.place('layout.split', {}, {
    name: 'Enquiry', slots: { primary: [ways], secondary: [sheet] }, variant: { side: 'start', divider: 'none' },
    overrides: { container: { base: { 'var:primaryShare': 5 } } }
  });
}

export const gallery = (rows: Array<[string, string]>) =>
  rows.map(([id, caption]) => ({ image: sampleImage(id), caption, action: 'image' }));

export const estuary = gallery([
  ['ph-estuary-1', 'First light over the mudflats.'],
  ['ph-mud-prints', 'A line of prints back to the tripod.'],
  ['ph-estuary-2', 'The boat at low tide.'],
  ['ph-boat-high', 'The same boat six hours later.']
]);

export const featuredProject = (b: ContentBuilder) => b.place('hero.split', {
  eyebrow: 'Houses and extensions',
  heading: 'A room around a tree',
  lead: 'We left a square of garden open to the sky and wrapped the kitchen and dining room around it.',
  image: sampleImage('ar-court-rain'),
  captionTitle: 'Courtyard Extension',
  caption: 'Unbuilt study, 2026',
  captionLink: pageLink('work'),
  primaryLabel: 'Discuss a project',
  primaryLink: pageLink('contact')
}, { variant: { width: 'full' } });

/** Rate links follow the site's Contact page. Services leads with pictures, Pricing uses ruled rows. */
export function rates(b: ContentBuilder, pictures: boolean) {
  const picturesByService = ['ph-hall-portrait', 'ph-hall-day', 'ph-hall-place'];
  const plans = defaultItems('pricing.plans', 'plans', (_, i) => ({
    ...(pictures ? { image: sampleImage(picturesByService[i]) } : {}),
    actionLink: pageLink('contact')
  }));
  return b.place('pricing.plans', { heading: '', headingLevel: 'h1', lead: '', imageFit: 'contain', plans },
    { variant: { layout: pictures ? 'pictures' : 'default' } });
}

export const projectList = (b: ContentBuilder, heading: string, layout = 'masonry') => b.place('blog.posts', {
  heading, headingLevel: heading ? 'h2' : 'h1', collection: '@collection:projects', count: heading ? 6 : 12,
  columns: '3', imageShape: 'auto', showDate: false, showAuthor: false,
  emptyNote: 'The studio is preparing a selection of projects. Write to us for examples of a particular kind of work.'
}, { variant: { layout } });

export const meadow = gallery([
  ['ar-long-1', 'Meadow House, unbuilt study, 2026.'],
  ['ar-long-2', 'The long room and its west window.'],
  ['ar-weather-long', 'Low sun under the eaves.']
]);

export function projectNotes(b: ContentBuilder) {
  const text = b.place('content.text', {
    eyebrow: '', heading: '',
    body: [
      'The meadow slopes gently down to the west. We kept the house low along the hedge so the view from the lane is still grass and trees.',
      'One roof covers a single line of rooms. The sun crosses the narrow plan from the kitchen in the east to the long window in the west. In summer the eaves keep it off the table.'
    ].join('\n\n')
  }, { variant: { layout: 'stacked' } });
  const facts = b.place('block.facts', { headingLevel: 'h2', items: [
    { label: 'Status', value: 'Concept study, unbuilt', link: NO_LINK },
    { label: 'Year', value: '2026', link: NO_LINK },
    { label: 'Site', value: 'Sloping meadow, edge of a village', link: NO_LINK },
    { label: 'Materials', value: 'Larch cladding, timber frame, zinc roof', link: NO_LINK }
  ] });
  return b.place('layout.split', {}, {
    name: 'Meadow House notes', slots: { primary: [text], secondary: [facts] }, variant: { side: 'start', divider: 'line' }
  });
}

export const proofs = (b: ContentBuilder) => b.place('features.grid', {
  eyebrow: '', heading: 'Four passes over one sheet', lead: '', showIcons: false,
  items: [
    { image: sampleImage('ac-proof-1'), title: 'The paper', description: 'We choose the size together. I send a price and a date before we start.' },
    { image: sampleImage('ac-proof-2'), title: 'The drawing', description: 'I send a pencil sketch. There’s time to move the tree or change the view over the wall.' },
    { image: sampleImage('ac-proof-3'), title: 'The first proof', description: 'I cut the block, ink it and pull the first print. We look at the colours together.' },
    { image: sampleImage('ac-proof-4'), title: 'The last colour', description: 'I paint in the light by hand, then sign the dry sheet and pack it flat.' }
  ]
}, { variant: { layout: 'line', fit: 'contain' } });
