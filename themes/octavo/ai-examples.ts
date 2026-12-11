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
    keywords: ['home', 'homepage', 'magazine', 'news', 'latest', 'stories', 'articles', 'publication', 'blog', 'lead story'],
    description: 'The latest stories of a publication as a lead group: one dominant story, two supporting and a ruled latest rail',
    variants: { layout: 'lead', tone: 'default' },
    props: { eyebrow: '', heading: 'Latest stories', railLabel: 'Latest', count: 6, showExcerpt: true, showDate: true, showAuthor: true, showCategories: true }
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
    id: 'newsletter-signup',
    componentId: 'block.signup',
    keywords: ['newsletter', 'subscribe', 'signup', 'email', 'list', 'updates', 'join'],
    description: 'A one-field email signup with an honest button label and the privacy line visible',
    props: { eyebrow: 'Fridays', heading: 'Get the next edition', lead: 'One email a week. Leave whenever you like.', submitLabel: 'Subscribe' }
  },
  {
    id: 'book-feature',
    componentId: 'book.feature',
    keywords: ['book', 'novel', 'author', 'cover', 'buy', 'publication', 'new book', 'featured book'],
    description: 'A book on the page: its cover, subtitle, facts and the places to buy it',
    variants: { layout: 'cover-start' },
    props: { eyebrow: 'New novel', heading: 'The Salt Ledger', subtitle: 'A quiet novel about a family that keeps the tide tables for a small harbour.', actionLabel: 'Read an excerpt', actionLink: '/books/' }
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
    componentId: 'hero.centered',
    keywords: ['hero', 'opening', 'premise', 'about', 'statement', 'podcast', 'newsletter', 'promise'],
    description: 'A start-aligned opening statement: a plain headline, a serif deck and one action',
    variants: { layout: 'start' },
    props: { eyebrow: 'A podcast', heading: 'Conversations about how people keep their notes', lead: 'Each episode, one guest opens a notebook and talks us through it.', primaryLabel: 'Browse the episodes', primaryLink: '/episodes/' }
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
