/** Ready-to-insert arrangements, grouped with their components in the editor. */
import type { Pattern } from '@catalogue/content';
import { beforeAndAfter, catalogue, finishesBoard, mounts, onTheWall, papers, plan, roomBand, testStrip, twoFrames, walkThrough } from '../layouts/studies';
import { pageLink, pattern } from '@catalogue/content-dsl';
import {
  askAboutSite, contact, estuary, featuredProject, gallery, invitation, meadow,
  projectList, projectNotes, proofs
} from '../layouts/sections';

export const MULLION_PATTERNS: Pattern[] = [
  pattern({
    id: 'featured-project', name: 'Featured project', category: 'hero', tags: ['hero', 'opening', 'featured', 'project', 'portfolio'],
    description: 'One project to the window’s edge, a short title and an invitation to enquire.'
  }, (b) => [featuredProject(b)]),
  pattern({
    id: 'test-strip', name: 'Printer’s test strip', category: 'hero', tags: ['photographer', 'darkroom', 'exposures', 'portrait'],
    description: 'The same photograph from pale to dark, with the chosen exposure marked.'
  }, (b) => [testStrip(b)]),
  pattern({
    id: 'statement-opener', name: 'Statement', category: 'hero', tags: ['hero', 'statement', 'text only'],
    description: 'A text opening with the practice name, a short statement and one action.'
  }, (b) => [
    b.place('hero.centered', {
      eyebrow: '{siteName}', heading: 'Houses in brick and timber',
      lead: 'We design new houses and make room in old ones, from a single window seat to a new wing.',
      primaryLabel: 'Discuss a project', primaryLink: pageLink('contact'), note: ''
    }, { variant: { layout: 'start' } })
  ]),

  pattern({
    id: 'selected-work', name: 'Selected work', category: 'content', tags: ['work', 'projects', 'portfolio', 'grid', 'collection'],
    description: 'The latest projects from a collection in rows of one height, every picture whole.'
  }, (b) => [projectList(b, 'Selected work')]),
  pattern({
    id: 'project-sequence', name: 'Project sequence', category: 'media', tags: ['gallery', 'sequence', 'project', 'architecture'],
    description: 'An exterior, a room and a drawing in sequence with a caption below each.'
  }, (b) => [
    b.place('media.gallery', { images: meadow }, { variant: { layout: 'sequence', fit: 'contain' } })
  ]),
  pattern({
    id: 'staggered-gallery', name: 'Staggered gallery', category: 'media', tags: ['gallery', 'staggered', 'photography', 'portfolio'],
    description: 'Four photographs at different sizes on the grid, each with a caption.'
  }, (b) => [
    b.place('media.gallery', { images: estuary }, { variant: { layout: 'staggered' } })
  ]),
  pattern({
    id: 'artwork-gallery', name: 'Artwork gallery', category: 'media', tags: ['gallery', 'artwork', 'contain', 'illustration'],
    description: 'Three prints shown whole on a quiet ground, each opening in the viewer.'
  }, (b) => [
    b.place('media.gallery', { images: gallery([
      ['ac-tide-1', 'Wading Birds, Low Tide'], ['ac-garden-1', 'Night Garden I'], ['ac-weather-2', 'Wind in the Grass']
    ]) }, { variant: { layout: 'grid', fit: 'contain', tone: 'muted' } })
  ]),
  pattern({
    id: 'two-frames', name: 'Two moments', category: 'media', tags: ['photographer', 'pair', 'story', 'diptych'],
    description: 'The pose and the moment afterwards, shown whole at the same height.'
  }, (b) => [twoFrames(b)]),
  pattern({
    id: 'before-after', name: 'Before and after', category: 'media', tags: ['before and after', 'interior', 'renovation', 'pair'],
    description: 'Two views of the same wall, each with its own caption and a shared project label.'
  }, (b) => [beforeAndAfter(b)]),
  pattern({
    id: 'room-band', name: 'A room with its samples', category: 'media', tags: ['interior design', 'room', 'finishes', 'palette'],
    description: 'A kitchen and three close views of the surfaces in it, in one band.'
  }, (b) => [roomBand(b)]),
  pattern({
    id: 'finishes-board', name: 'Finishes board', category: 'media', tags: ['interiors', 'finishes', 'materials', 'paint', 'swatches'],
    description: 'Show how much of a room each colour covers, then name the surface it goes on.'
  }, (b) => [finishesBoard(b)]),
  pattern({
    id: 'annotated-plan', name: 'Annotated floor plan', category: 'media', tags: ['architect', 'plan', 'drawing', 'zoom', 'detail'],
    description: 'Three enlargements with notes. Move the guide on the drawing by choosing a detail.'
  }, (b) => [plan(b)]),
  pattern({
    id: 'work-on-wall', name: 'Artwork above a table', category: 'media', tags: ['print', 'artist', 'wall', 'scale', 'furniture'],
    description: 'A print at scale, with its size, medium, availability, price and enquiry link.'
  }, (b) => [onTheWall(b)]),
  pattern({
    id: 'available-prints', name: 'Available prints', category: 'media', tags: ['artist', 'work', 'catalogue', 'available', 'price'],
    description: 'Three works in a list with dimensions, medium and unframed price beside each.'
  }, (b) => [catalogue(b)]),
  pattern({
    id: 'mounts', name: 'Try a mount', category: 'media', tags: ['framing', 'mount', 'border', 'size', 'print'],
    description: 'Try three borders on a print and see how large the frame will be.'
  }, (b) => [mounts(b)]),
  pattern({
    id: 'paper-sizes', name: 'Sizes and prices', category: 'conversion', tags: ['print', 'edition', 'sizes', 'price', 'compare'],
    description: 'Three prints at the same scale, each with its price, sheet size and title.'
  }, (b) => [papers(b)]),
  pattern({
    id: 'walk-through', name: 'Printable walk-through', category: 'content', tags: ['architect', 'plan', 'checklist', 'prepare', 'print'],
    description: 'Try a floor plan at home. Tick off steps on screen or print a fresh copy.'
  }, (b) => [walkThrough(b)]),
  pattern({
    id: 'text-with-facts', name: 'Text beside facts', category: 'content', tags: ['project', 'facts', 'details', 'notes'],
    description: 'The story of a project beside a record of its status, date, site and materials.'
  }, (b) => [projectNotes(b)]),
  pattern({
    id: 'process-steps', name: 'Process', category: 'content', tags: ['process', 'steps', 'how we work', 'interiors'],
    description: 'Four steps through an interior project, then a way to arrange a visit.'
  }, (b) => [
    b.place('content.steps', {}),
    invitation(b, 'Start with one room', 'Tell us which room, where it is and what you want to keep.', 'Arrange a visit')
  ]),
  pattern({
    id: 'print-process', name: 'A print in four stages', category: 'content', tags: ['artist', 'printmaking', 'proofs', 'process', 'timeline'],
    description: 'Show a commission from blank paper to finished print along a single line.'
  }, (b) => [proofs(b)]),
  pattern({
    id: 'enquiry-band', name: 'Project enquiry', category: 'conversion', tags: ['cta', 'enquiry', 'contact'],
    description: 'One question, a short prompt and a link to Contact.'
  }, (b) => [askAboutSite(b, 'default')]),
  pattern({
    id: 'contact-and-form', name: 'Contact details and form', category: 'conversion', tags: ['contact', 'form', 'enquiry', 'privacy'],
    description: 'Direct contact details beside a project enquiry with a privacy note.'
  }, (b) => [contact(b)])
];
