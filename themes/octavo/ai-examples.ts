/**
 * Octavo's examples for the site assistant: one of its components filled in for one kind of request, found by the
 * words in it. Each names a component of this theme, its props as the inspector would hold them, and the variant
 * options it suits. Every example is a publication, newsletter, author or podcast, uses fictional names, and invents
 * no proof: no ratings, quotes, awards or audience figures.
 */
import type { AiExample } from '@catalogue/pack';

export const OCTAVO_EXAMPLES: AiExample[] = [
  {
    id: 'lead-stories-magazine',
    componentId: 'blog.posts',
    keywords: ['home', 'homepage', 'opening', 'hero', 'magazine', 'news', 'latest', 'stories', 'articles', 'publication', 'blog'],
    description: 'A publication’s home page opening: the newest story as its cover and Heading 1, two supporting and a rail of more',
    variants: { layout: 'lead' },
    props: { eyebrow: '', heading: '', headingLevel: 'h1', railLabel: 'More stories', count: 7 }
  },
  {
    id: 'story-rows-no-images',
    componentId: 'blog.posts',
    keywords: ['essays', 'rows', 'list', 'no images', 'text', 'journal', 'writing', 'recent', 'posts'],
    description: 'Compact story rows with kicker, title, deck and byline: a list that needs no pictures',
    variants: { layout: 'rows' },
    props: { eyebrow: '', heading: 'Recent writing', count: 5, showExcerpt: true, showDate: true, showAuthor: true }
  },
  {
    id: 'edition-archive',
    componentId: 'blog.posts',
    keywords: ['archive', 'editions', 'issues', 'newsletter', 'back issues', 'past', 'dated'],
    description: 'A dated archive of newsletter editions or issues, newest first',
    variants: { layout: 'ledger' },
    props: { eyebrow: '', heading: 'Recent editions', count: 12, showExcerpt: true }
  },
  {
    id: 'topic-strip',
    componentId: 'nav.topics',
    keywords: ['topics', 'categories', 'browse', 'navigation', 'sections', 'tags', 'filter'],
    description: 'A wrapping strip of topic links, with a link to every story',
    props: { label: 'Browse by topic', allLabel: 'All stories', allLink: '/articles/' }
  },
  {
    id: 'contributors',
    componentId: 'team.grid',
    keywords: ['contributors', 'writers', 'authors', 'guests', 'people', 'masthead', 'about', 'team'],
    description: 'The people who write or speak on a site: a square portrait, a name, a role and a line of biography',
    variants: { tone: 'muted' },
    props: { eyebrow: 'Contributors', heading: 'Who writes here', lead: 'Each writer works on their own beat.' }
  },
  {
    id: 'sample-edition',
    componentId: 'edition.preview',
    keywords: ['newsletter', 'sample', 'edition', 'preview', 'issue', 'subscribe', 'email', 'read first'],
    description: 'A sample edition of a newsletter shown before asking for an email address, set open on the page with its folio in the start rail',
    variants: { tone: 'muted' },
    props: { eyebrow: 'A sample edition', issue: 'No. 12', date: '14 November 2026', heading: 'Six questions before you sign a contract', lead: 'What to ask, and in what order.', actionLabel: 'Read the full edition', actionLink: '/editions/' }
  },
  {
    id: 'newsletter-opening',
    componentId: 'hero.split',
    keywords: ['newsletter', 'email', 'weekly', 'opening', 'hero', 'home', 'promise'],
    description: 'A newsletter’s home page opening: its promise very large, one action and room for a cut-out picture across the page under it',
    variants: { layout: 'scene', tone: 'cover-3' },
    props: { eyebrow: 'An email newsletter', heading: 'Useful letters about everyday things', lead: 'What to buy, what to keep and what to read before you sign.', primaryLabel: 'Subscribe', primaryLink: '/subscribe/' }
  },
  {
    id: 'newsletter-signup',
    componentId: 'block.signup',
    keywords: ['newsletter', 'subscribe', 'signup', 'email', 'list', 'updates', 'join'],
    description: 'A one-field email signup with an honest button label and the privacy line visible',
    props: { eyebrow: 'Fridays', heading: 'Get the next edition', lead: 'One email a week. Leave whenever you like.', submitLabel: 'Subscribe' }
  },
  {
    id: 'book-feature',
    componentId: 'book.feature',
    keywords: ['book', 'novel', 'author', 'cover', 'publication', 'new book'],
    description: 'An author’s home page opening: the title set over a wide cover picture without lettering, or on its own',
    variants: { layout: 'landscape' },
    props: { eyebrow: 'A new novel', heading: 'The Salt Ledger', headingLevel: 'h1', subtitle: 'A family keeps the tide tables for a small harbour.', body: [], facts: [], actionLabel: 'Browse the books', actionLink: '/books/' }
  },
  {
    id: 'appearances',
    componentId: 'content.schedule',
    keywords: ['events', 'appearances', 'readings', 'talks', 'signings', 'calendar', 'dates', 'tour'],
    description: 'A dated list of readings and appearances with their places and status',
    props: { heading: 'Appearances', lead: 'Readings and talks.' }
  },
  {
    id: 'listen-to-show',
    componentId: 'media.audio',
    keywords: ['podcast', 'episode', 'audio', 'listen', 'player', 'show', 'transcript'],
    description: 'An episode player with its transcript kept beside it',
    props: { heading: 'Listen', title: 'Episode title', transcriptLabel: 'Transcript' }
  },
  {
    id: 'opening-statement',
    componentId: 'blog.posts',
    keywords: ['hero', 'opening', 'home', 'podcast', 'show', 'episodes', 'latest episode'],
    description: 'A podcast’s home page opening: the newest episode with its number, waveform and artwork, earlier ones in a row under it',
    variants: { layout: 'feature', side: 'end', rail: 'under', numbers: 'title' },
    props: { eyebrow: '', heading: '', headingLevel: 'h1', leadLabel: 'New episode', railLabel: 'Earlier episodes', count: 4, showAuthor: false }
  },
  {
    id: 'long-article',
    componentId: 'content.text',
    keywords: ['article', 'essay', 'long read', 'story', 'text', 'body', 'reading', 'post'],
    description: 'A long article in one reading column with subheadings, lists and links',
    props: { eyebrow: 'Essay', heading: 'The quiet argument for benches' }
  },
  {
    id: 'questions',
    componentId: 'faq.list',
    keywords: ['faq', 'questions', 'answers', 'help', 'subscribe', 'membership', 'support'],
    description: 'A ruled list of questions and answers, for subscription or membership questions',
    props: { eyebrow: '', heading: 'Before you subscribe' }
  },
  {
    id: 'closing-action',
    componentId: 'cta.banner',
    keywords: ['contact', 'closing', 'call to action', 'get in touch', 'invite', 'submit', 'pitch'],
    description: 'A ruled closing panel with one action',
    variants: { layout: 'start' },
    props: { heading: 'Pitch us a story', lead: 'Send a few lines about what you would write.', primaryLabel: 'Get in touch', primaryLink: '/contact/' }
  }
];
