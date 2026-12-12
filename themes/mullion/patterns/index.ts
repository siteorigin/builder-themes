/**
 * Mullion's patterns: one or a few of its sections arranged and filled for a purpose, offered in Insert beside its
 * components, grouped by component category. Each gives only what differs from the components' own defaults.
 */
import type { Pattern } from '@catalogue/content';
import { pageLink, pattern, sampleImage } from '@catalogue/content-dsl';
import { enquiry, OPENING } from '../kits/common';

const muted = { variant: { tone: 'muted' } };

const enquire = { primaryLabel: 'Enquire', primaryLink: pageLink('contact'), secondaryLabel: '' };

const PICTURES = [
  { image: sampleImage('ph-estuary-1'), caption: 'First light, low tide.', action: 'image' },
  { image: sampleImage('ar-long-1'), caption: 'A long house in a meadow.', action: 'image' },
  { image: sampleImage('in-kitchen-1'), caption: 'A kitchen in oak and stone.', action: 'image' },
  { image: sampleImage('ac-tide-1'), caption: 'Gouache and linocut on paper.', action: 'image' }
];

const ARTWORKS = [
  { image: sampleImage('ac-tide-1'), caption: 'Wading Birds, Low Tide.', action: 'image' },
  { image: sampleImage('ac-garden-1'), caption: 'Night Garden I.', action: 'image' },
  { image: sampleImage('ac-weather-2'), caption: 'Wind in the Grass.', action: 'image' }
];

export const MULLION_PATTERNS: Pattern[] = [
  // Openings.
  pattern({ id: 'featured-project', name: 'Featured project', description: 'A large picture of your best project with its title and one line beside it, and a way to enquire.', category: 'hero', tags: ['hero', 'opening', 'featured', 'project', 'portfolio'] }, (b) => [
    b.place('hero.split', { ...OPENING, primaryLabel: 'Enquire', primaryLink: pageLink('contact'), secondaryLabel: 'See the work', secondaryLink: pageLink('work') })
  ]),
  pattern({ id: 'statement-opener', name: 'Statement', description: 'A type-only opening: what you do and where, set at the start of the page with one action.', category: 'hero', tags: ['hero', 'statement', 'text only'] }, (b) => [
    b.place('hero.centered', { primaryLabel: 'Enquire', primaryLink: pageLink('contact'), secondaryLabel: '' }, { variant: { layout: 'start' } })
  ]),

  // Work.
  pattern({ id: 'selected-work', name: 'Selected work', description: 'The latest projects from a collection in rows of one height, every picture whole.', category: 'blog', tags: ['work', 'projects', 'portfolio', 'grid'] }, (b) => [
    b.place('blog.posts', { eyebrow: '', heading: 'Selected work', lead: '', collection: '@collection:projects', count: 6, columns: '3', imageShape: 'auto', showExcerpt: false, showDate: false, showAuthor: false }, { variant: { layout: 'masonry' } })
  ]),
  pattern({ id: 'project-sequence', name: 'Project sequence', description: 'One large picture to a row, each with its caption, for a project told in order.', category: 'media', tags: ['gallery', 'sequence', 'project', 'photography'] }, (b) => [
    b.place('media.gallery', { eyebrow: '', heading: '', lead: '', images: PICTURES.slice(0, 3) }, { variant: { layout: 'sequence' } })
  ]),
  pattern({ id: 'staggered-gallery', name: 'Staggered gallery', description: 'Pictures of different sizes placed on the grid, each with its caption.', category: 'media', tags: ['gallery', 'staggered', 'photography', 'portfolio'] }, (b) => [
    b.place('media.gallery', { eyebrow: '', heading: '', lead: '', images: PICTURES }, { variant: { layout: 'staggered' } })
  ]),
  pattern({ id: 'artwork-gallery', name: 'Artwork gallery', description: 'Pictures shown whole on a quiet ground, never cropped, for paintings, prints and drawings.', category: 'media', tags: ['gallery', 'artwork', 'contain', 'illustration'] }, (b) => [
    b.place('media.gallery', { eyebrow: '', heading: '', lead: '', images: ARTWORKS }, { variant: { layout: 'grid', fit: 'contain', tone: 'muted' } })
  ]),

  // Content.
  pattern({ id: 'text-with-facts', name: 'Text beside facts', description: 'The story of a project beside its place, year, status and role.', category: 'content', tags: ['project', 'facts', 'details'] }, (b) => {
    const text = b.place('content.text', { eyebrow: '', heading: '' }, { variant: { layout: 'stacked' } });
    const facts = b.place('block.facts', {});
    return [b.place('layout.split', {}, { slots: { primary: [text], secondary: [facts] }, variant: { side: 'end', divider: 'line' } })];
  }),
  pattern({ id: 'process-steps', name: 'Process', description: 'The steps of the work, in order, then a way to begin.', category: 'content', tags: ['process', 'steps', 'how we work'] }, (b) => [
    b.place('content.steps', {}),
    b.place('cta.banner', enquire, muted)
  ]),

  // Conversion.
  pattern({ id: 'enquiry-band', name: 'Enquiry band', description: 'One line, one sentence and one action to close a page.', category: 'conversion', tags: ['cta', 'enquiry', 'contact'] }, (b) => [b.place('cta.banner', enquire)]),
  pattern({ id: 'contact-and-form', name: 'Contact details and form', description: 'The ways to write directly beside an enquiry form that asks what is wanted and when.', category: 'conversion', tags: ['contact', 'form', 'enquiry'] }, (b) => [
    enquiry(b, { heading: 'Write directly' }, { heading: 'Tell us what you have in mind' })
  ])
];
