/**
 * Rondo's patterns: one or a few of its sections arranged for a purpose, offered in Insert beside its components,
 * grouped by component category. Each gives only what differs from the components' own defaults. Their buttons carry a
 * label with a natural page, or the portfolio's `projects` collection (a site without it gets neither). All names and projects are fictional.
 */
import type { Pattern } from '@catalogue/content';
import { collectionLink, pageLink, pattern, sampleImage } from '@catalogue/content-dsl';
import { defaultItems } from '../defaults';
import { enquiryNotice, signupNotice } from '../work';
import { OPENINGS, WORK_PATTERNS } from './studio';

const muted = { variant: { tone: 'muted' } };
const dark = { variant: { tone: 'inverse' } };
const brand = { variant: { tone: 'brand' } };

const ctaLinks = { primaryLink: pageLink('contact'), secondaryLabel: '', secondaryLink: null };
/** The portfolio, where the site keeps one: the work patterns list it rather than a blog beside it. */
const PROJECTS = '@collection:projects';
const heroLinks = { primaryLabel: 'Start a project', primaryLink: pageLink('contact'), secondaryLabel: 'See the work', secondaryLink: collectionLink('projects') };
const mediaLinks = { actionLabel: 'Start a project', actionLink: pageLink('contact'), linkLabel: 'More about the studio', link: pageLink('about') };

export const RONDO_PATTERNS: Pattern[] = [
  // Openings.
  ...OPENINGS,
  pattern({ id: 'statement-hero', name: 'Statement hero', description: 'A large heading with a standfirst stepped in beneath it and a picture offset on a solid field.', category: 'hero', tags: ['hero', 'statement', 'opening', 'studio'] }, (b) => [
    b.place('hero.split', { ...heroLinks, image: sampleImage('fs-kettle-cover') })
  ]),
  pattern({ id: 'type-hero', name: 'Type-only hero', description: 'A heading set across the page on the brand colour, for a site that has no picture yet.', category: 'hero', tags: ['hero', 'type', 'statement', 'personal'] }, (b) => [
    b.place('hero.centered', heroLinks, brand)
  ]),
  pattern({ id: 'work-first-hero', name: 'Work-first hero', description: 'A wide photograph with a stepped title and the story behind the work, followed by a ruled list of services.', category: 'hero', tags: ['hero', 'work', 'project', 'portfolio'] }, (b) => [
    b.place('hero.screenshot', {
      ...heroLinks, eyebrow: 'In the studio', heading: 'Read it from the pavement.',
      lead: 'We pin every poster to this wall and walk outside. If we can’t read the date from the other side of the street, we set it again.',
      image: sampleImage('fs-wall'), frameTitle: 'Studio wall', caption: 'Poster studies in violet, lime and black.'
    }, { variant: { frame: 'full', panel: 'field' }, overrides: { content: { base: { 'var:headingShare': 7 } } } }),
    b.place('features.grid')
  ]),

  // Content.
  pattern({ id: 'services-ruled-call', name: 'Services and a call to action', description: 'The services as a ruled, numbered list, then a solid call to action.', category: 'content', tags: ['services', 'features', 'cta', 'offer'] }, (b) => [
    b.place('features.grid'),
    b.place('cta.banner', ctaLinks)
  ]),
  pattern({ id: 'story-statement', name: 'Studio story', description: 'The studio story beside a picture on a solid field, with the people behind it.', category: 'content', tags: ['story', 'about', 'studio', 'team'] }, (b) => [
    b.place('content.media', { image: sampleImage('fs-wall'), ...mediaLinks }, { variant: { layout: 'media-end' } }),
    b.place('team.grid', {}, muted)
  ]),
  pattern({ id: 'process-and-call', name: 'Process and a call to action', description: 'The stages of the work as a stepped line with icons, then a dark band to start.', category: 'content', tags: ['process', 'steps', 'how it works', 'cta'] }, (b) => [
    b.place('content.steps', { actionLabel: 'Start a project', actionLink: pageLink('contact') }),
    b.place('cta.banner', ctaLinks, dark)
  ]),
  pattern({ id: 'selected-work-index', name: 'Selected work index', description: 'The latest projects as a numbered, ruled index with no pictures, then a call to action.', category: 'content', tags: ['work', 'projects', 'portfolio', 'index'] }, (b) => [
    b.place('blog.posts', { collection: PROJECTS, heading: 'Selected work', eyebrow: 'Work', count: 6 }, { variant: { layout: 'text' } }),
    b.place('cta.banner', ctaLinks, muted)
  ]),
  pattern({ id: 'selected-work-grid', name: 'Selected work grid', description: 'A live project list with stepped covers. Choose a collection with published entries, or use Project register to enter the work by hand.', category: 'content', tags: ['work', 'projects', 'portfolio', 'grid', 'covers'] }, (b) => [
    b.place('blog.posts', { collection: PROJECTS, heading: 'Selected work', eyebrow: 'Work', count: 4 }, { variant: { layout: 'grid' } })
  ]),
  pattern({ id: 'questions-and-call', name: 'Questions and a call to action', description: 'The questions people ask, then a band for the ones that are left.', category: 'content', tags: ['faq', 'questions', 'cta'] }, (b) => [
    b.place('faq.list'),
    b.place('cta.banner', ctaLinks, dark)
  ]),

  // Proof the owner supplies.
  pattern({ id: 'quotes-band', name: 'Quotes band', description: "What clients say, set large on a dark band. Replace the sample quotes with your clients' own words.", category: 'social-proof', tags: ['testimonials', 'quotes', 'clients'] }, (b) => [b.place('testimonials.grid', {}, dark)]),
  pattern({ id: 'facts-and-names', name: 'Facts and names', description: 'Plain facts about how the studio works, then the names you have worked with once you add them.', category: 'social-proof', tags: ['stats', 'logos', 'facts'] }, (b) => [b.place('stats.row', {}, muted), b.place('logos.strip')]),

  // Conversion.
  pattern({ id: 'packages-and-questions', name: 'Packages and questions', description: 'The packages side by side, then the questions people ask about them.', category: 'conversion', tags: ['pricing', 'packages', 'plans', 'faq'] }, (b) => [
    b.place('pricing.plans', { plans: defaultItems('pricing.plans', 'plans', () => ({ actionLink: pageLink('contact') })) }),
    b.place('faq.list', { heading: 'Questions about pricing' }, muted)
  ]),
  pattern({ id: 'brief-and-form', name: 'Brief form with the direct route', description: 'A brief form, with the email, reply time and next step on a solid field beside it.', category: 'conversion', tags: ['contact', 'form', 'brief', 'enquiry'] }, (b) => [
    // Not connected to any form service until the author connects it; the email beside it is the way in until then.
    b.place('contact.form', { endpoint: '', accessKey: '', privacyNotice: enquiryNotice })
  ]),
  pattern({ id: 'contact-close', name: 'Contact close', description: 'The ways to reach you set large on a dark band, to end a page.', category: 'conversion', tags: ['contact', 'email', 'phone', 'closing'] }, (b) => [b.place('contact.details', { actionLabel: '' }, dark)]),
  pattern({ id: 'closing-call', name: 'Closing call to action', description: 'A solid brand-colour call to action, to end a page.', category: 'conversion', tags: ['cta', 'banner', 'closing'] }, (b) => [b.place('cta.banner', ctaLinks)]),

  ...WORK_PATTERNS,

  // Media.
  pattern({ id: 'gallery-and-index', name: 'Gallery and project index', description: 'A mixed-ratio gallery of work, then the projects as a ruled index.', category: 'media', tags: ['gallery', 'portfolio', 'work'] }, (b) => [
    b.place('media.gallery', {
      images: [
        { image: sampleImage('fs-kettle-cover'), caption: 'Bread bags and a cake box', action: 'image' },
        { image: sampleImage('fs-marrow-detail'), caption: 'Wayfinding signs', action: 'image' },
        { image: sampleImage('fs-lowtide-detail'), caption: 'A bicycle workshop shutter', action: 'image' },
        { image: sampleImage('fs-process'), caption: 'Sketches and colour tests', action: 'image' }
      ]
    }),
    b.place('blog.posts', { collection: PROJECTS, heading: 'All projects', eyebrow: '', count: 6 }, { variant: { layout: 'text' } })
  ]),

  // Layouts with blocks in them.
  pattern({ id: 'facts-and-callout', name: 'Facts beside a callout', description: 'Two columns: the key facts on one side, a callout with a button on the other.', category: 'layout', tags: ['split', 'facts', 'callout', 'columns'] }, (b) => {
    const facts = b.place('block.facts');
    const callout = b.place('block.callout', { actionLabel: 'Start a project', actionLink: pageLink('contact') });
    return [b.place('layout.split', {}, { slots: { primary: [facts], secondary: [callout] } })];
  }),
  pattern({ id: 'signup-section', name: 'Newsletter sign-up', description: 'A sign-up form in a section of its own, at reading width.', category: 'layout', tags: ['newsletter', 'signup', 'email', 'subscribe'] }, (b) => {
    // Not connected to any form service until the author connects it.
    const signup = b.place('block.signup', { headingLevel: 'h2', endpoint: '', accessKey: '', privacyNotice: signupNotice });
    return [b.place('layout.section', {}, { variant: { tone: 'muted', width: 'reading' }, slots: { content: [signup] } })];
  })
];
