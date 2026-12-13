/** Short, self-contained ways to show the work, from the first screen to a project credit. */
import type { Pattern } from '@catalogue/content';
import { pageLink, pattern, sampleImage } from '@catalogue/content-dsl';
import { toRichText } from '@shared/richtext';
import { campaign, covers, crew, dance, ferryFrames, ferrySequence, foldedPrint, kilnTranscript, lowtideColours, markStair, planning, register, signupNotice, tins, venueQuestions } from '../work';

export const OPENINGS: Pattern[] = [
  pattern({
    id: 'marks-and-bag',
    name: 'Marks on a stair',
    description: 'Four marks climb towards the bag printed with the last one. Replace them with your own drawings and a photograph of the finished piece.',
    category: 'hero', tags: ['brand', 'identity', 'logo', 'packaging', 'stair']
  }, (b) => [markStair(b)]),
  pattern({
    id: 'poster-and-phone',
    name: 'One campaign at two sizes',
    description: 'A cut-out at the edge of a solid field. Keep the tallest piece in view, from a poster down to a phone.',
    category: 'hero', tags: ['campaign', 'cutout', 'advertising', 'marketing']
  }, (b) => [campaign(b, 'A pear you can spot across the street')]),
  pattern({
    id: 'folded-cover',
    name: 'Folded cover',
    description: 'The corner of a print folds back towards the title. A first screen for a designer, a book launch or a publisher.',
    category: 'hero', tags: ['cover', 'book', 'paper', 'fold', 'design']
  }, (b) => [foldedPrint(b, 'Books drawn from the inside out')]),
  pattern({
    id: 'turning-picture',
    name: 'First dance',
    description: 'An overhead picture turns into place beside a short invitation. Use a round cut-out or set a photograph in a circle.',
    category: 'hero', tags: ['wedding', 'event', 'invitation', 'dance', 'round']
  }, (b) => [dance(b, 'From the first call to the last dance')])
];

export const WORK_PATTERNS: Pattern[] = [
  pattern({
    id: 'project-register',
    name: 'Project register',
    description: 'Pick the projects and their order. Each numbered line calls up a large print beside the list. A link can open a case study.',
    category: 'content', tags: ['work', 'portfolio', 'preview', 'list', 'index']
  }, (b) => [register(b, 'The work, year by year')]),
  pattern({
    id: 'project-sheet',
    name: 'Brief and credits',
    description: 'Set the brief beside its credits. A close-up sits below the story, with room under the credits for a link or download.',
    category: 'content', tags: ['case study', 'project', 'brief', 'credits', 'detail']
  }, (b) => {
    const print = b.place('block.feature', {
      title: 'The double fold', badge: '', icon: 'layers', headingLevel: 'h3', image: sampleImage('fs-kettle-detail'),
      description: 'The mark clears both folds, even on the smallest bag.', linkLabel: ''
    });
    return [b.place('portfolio.brief', {}, { slots: { story: [print] } })];
  }),
  pattern({
    id: 'colophon',
    name: 'Print colophon',
    description: 'A compact line of facts to close a book project. Credit the designer, the materials, the printer and the binding.',
    category: 'content', tags: ['credits', 'colophon', 'publisher', 'book', 'production']
  }, (b) => [
    b.place('portfolio.brief', {
      eyebrow: '', heading: 'How it was made', body: [],
      items: [
        { label: 'Cover and setting', value: 'Alex Rowan' },
        { label: 'Paper', value: 'Uncoated, warm white' },
        { label: 'Printing', value: 'Two colours on the cover' },
        { label: 'Binding', value: 'Thread sewn' }
      ]
    }, { variant: { layout: 'strip', tone: 'muted' } })
  ]),
  pattern({
    id: 'crop-proof',
    name: 'One shot, three screens',
    description: 'Show a full still with two framing guides. On phones, put the finished crops beside each other.',
    category: 'media', tags: ['film', 'video', 'frames', 'crop', 'aspect ratio']
  }, (b) => [ferryFrames(b, 'One shot, three screens')]),
  pattern({
    id: 'edit-sequence',
    name: 'A cut in three stills',
    description: 'Three edge-to-edge rows of stills with timecodes, shot titles and sound notes. Use the frames to tell a short story in order.',
    category: 'media', tags: ['film', 'sequence', 'timecode', 'storyboard', 'photography']
  }, (b) => [ferrySequence(b)]),
  pattern({
    id: 'film-transcript',
    name: 'Film transcript',
    description: 'A short descriptive transcript with the time, action, speech and sounds of each scene. Place it below a video or on its own page.',
    category: 'content', tags: ['accessibility', 'transcript', 'film', 'video', 'timecode', 'audio', 'captions']
  }, (b) => [kilnTranscript(b)]),
  pattern({
    id: 'cover-series',
    name: 'Editions of a cover',
    description: 'Keep one print in place as the reader chooses different covers. Two short notes say what changes and what holds the series together.',
    category: 'media', tags: ['book', 'series', 'editions', 'variants', 'covers']
  }, (b) => [covers(b)]),
  pattern({
    id: 'compare-packaging',
    name: 'Compare two packages',
    description: 'Draw a sliding cut across two pictures in register. The labels underneath also show each picture in full.',
    category: 'media', tags: ['packaging', 'before and after', 'comparison', 'slider']
  }, (b) => [tins(b)]),
  pattern({
    id: 'colour-reference',
    name: 'Two colours for a sign',
    description: 'Keep the sign painter’s instructions beside swatches for the screen. Each sample shows a name and selectable hex and RGB values.',
    category: 'content', tags: ['brand', 'identity', 'print', 'colour', 'palette', 'sign', 'swatches']
  }, (b) => [lowtideColours(b)]),
  pattern({
    id: 'artwork-in-use',
    name: 'From drawing to shutter',
    description: 'Put the flat mark beside a detail of the painted shopfront, with a caption for each.',
    category: 'media', tags: ['sign', 'identity', 'logo', 'pair', 'comparison']
  }, (b) => [
    b.place('media.compare', {
      eyebrow: 'Lowtide Cycles', heading: 'Painting over the ridges',
      lead: 'The shutter breaks up a straight line. We tried the waves at full size before cutting the stencil.',
      firstImage: sampleImage('fs-lowtide-mark'), firstLabel: 'The drawing', firstNote: 'Half a wheel and two waves.',
      secondImage: sampleImage('fs-lowtide-made'), secondLabel: 'On the shutter', secondNote: 'The spray reaches into the grooves.'
    }, { variant: { layout: 'pair', tone: 'inverse' } })
  ]),
  pattern({
    id: 'crew-in-focus',
    name: 'Meet the film crew',
    description: 'A single group portrait changes focus as the reader reaches each name. Separate crops keep each person in view on a phone.',
    category: 'social-proof', tags: ['team', 'portrait', 'people', 'crew', 'focus']
  }, (b) => [crew(b)]),
  pattern({
    id: 'venue-visit',
    name: 'Questions for a venue visit',
    description: 'Six things to check while you walk through a room. Couples can tick them on a phone or print the list to take along.',
    category: 'content', tags: ['venue', 'wedding', 'questions', 'checklist', 'print']
  }, (b) => [venueQuestions(b)]),
  pattern({
    id: 'planning-tiers',
    name: 'Planning packages',
    description: 'Three levels of help, stacked like a wedding cake. Visitors can open each tier for its price, details and enquiry link.',
    category: 'conversion', tags: ['packages', 'prices', 'tiers', 'wedding', 'service']
  }, (b) => [planning(b)]),
  pattern({
    id: 'journal-call',
    name: 'Latest note and sign-up',
    description: 'Show the latest journal entry above a sign-up form. Until you publish a post, the form stands alone.',
    category: 'content', tags: ['blog', 'journal', 'article', 'latest', 'featured', 'newsletter']
  }, (b) => {
    const letter = b.place('block.signup', { headingLevel: 'h2', privacyNotice: signupNotice, endpoint: '', accessKey: '' });
    return [
      b.place('blog.featured', {
        eyebrow: 'From the journal', showReadMore: true, readMoreLabel: 'Read the note', showDate: true
      }, { variant: { layout: 'image-right', panel: 'paper' } }),
      b.place('layout.section', {}, { variant: { width: 'reading', tone: 'muted' }, slots: { content: [letter] } })
    ];
  }),
  pattern({
    id: 'studio-letter',
    name: 'A letter from the studio',
    description: 'A short, editable letter with a large closing invitation and one link to your contact page.',
    category: 'conversion', tags: ['contact', 'invitation', 'letter', 'closing', 'portfolio']
  }, (b) => [
    b.place('content.text', {
      eyebrow: 'Studio visits', heading: 'Bring a rough idea.',
      body: toRichText('A folded sample, a pencil sketch or the old packet you’ve been carrying around will do. We’ll clear the table, look at it together and decide what to try first.')
    }, { variant: { layout: 'end', sticky: 'flow' } }),
    b.place('cta.banner', {
      eyebrow: '', heading: 'See you at the studio.', lead: '', primaryLabel: 'Arrange a visit', primaryLink: pageLink('contact')
    }, { variant: { layout: 'letter' } })
  ])
];
