/**
 * Broadsheet's examples for the site assistant: one of its components filled in for one kind of request, found by the
 * words in it. Each names a component of this theme, its props as the inspector would hold them, and the variant
 * options it suits. Write them as the components are designed, for kinds of site other than the theme's own house
 * business (docs/DESIGN.md, "Other kinds of site"), and with no invented proof.
 */
import type { AiExample } from '@catalogue/pack';

const NO_IMAGE = { assetId: null, alt: '' };

export const BROADSHEET_EXAMPLES: AiExample[] = [
  {
    id: 'hero-centered-architect',
    componentId: 'hero.centered',
    keywords: ['home', 'homepage', 'hero', 'landing', 'banner', 'headline', 'site', 'website', 'practice', 'firm'],
    description: 'Home page opening for a small architecture practice: one headline across the page on the brand color, its words and actions under it, with no kicker, since the masthead already names the practice',
    variants: { tone: 'brand', layout: 'banner' },
    props: {
      heading: 'We repair the buildings a town would miss',
      lead: 'Surveys, repairs and careful additions to chapels, mills and terraced houses.',
      primaryLabel: 'See the projects',
      primaryLink: '/projects/',
      secondaryLabel: 'Ask about a building',
      secondaryLink: '/contact/',
      note: ''
    }
  },
  {
    id: 'hero-split-bakery',
    componentId: 'hero.split',
    keywords: ['hero', 'image', 'photo', 'bakery', 'shop', 'cafe', 'restaurant', 'landing'],
    description: 'Home page opening for a neighborhood bakery: the headline on the dark ground beside one picture, printed in the site’s own two colors',
    variants: { tone: 'inverse' },
    props: {
      heading: 'Bread baked overnight, sold until it runs out',
      lead: 'Sourdough, rye and a few pastries, made in the room behind the counter.',
      primaryLabel: 'What we bake each day',
      primaryLink: '/bread/',
      secondaryLabel: 'Opening hours',
      secondaryLink: '/visit/',
      image: NO_IMAGE,
      printed: true
    }
  },
  {
    id: 'hero-screenshot-library',
    componentId: 'hero.screenshot',
    keywords: ['hero', 'screenshot', 'app', 'online', 'catalogue', 'catalog', 'tool', 'portal', 'demo', 'library'],
    description: 'Opening section with a framed screenshot of an online service under the headline, for a public library’s catalog',
    variants: { layout: 'centered' },
    props: {
      heading: 'Reserve a book from home and collect it on your way past',
      lead: 'Search every branch, place a hold and choose where to pick it up. We send an email when it is on the shelf.',
      primaryLabel: 'Search the catalog',
      primaryLink: '/catalog/',
      secondaryLabel: 'How holds work',
      secondaryLink: '/holds/',
      image: NO_IMAGE,
      frameTitle: 'Your holds',
      caption: 'The holds page, as a library card holder sees it.'
    }
  },
  {
    id: 'intro-page-clinic',
    componentId: 'intro.page',
    keywords: ['intro', 'about', 'services', 'pricing', 'inner', 'contact', 'page', 'title'],
    description: 'Opening section for an inner page, with a kicker and a short standfirst',
    props: {
      eyebrow: 'Treatments',
      heading: 'What we treat, and how long it usually takes',
      lead: 'Most people need between three and six visits. We say so at the first one, and we tell you when to stop coming.'
    }
  },
  {
    id: 'content-text-charity',
    componentId: 'content.text',
    keywords: ['text', 'article', 'story', 'about', 'history', 'mission', 'paragraphs', 'essay', 'letter', 'policy'],
    description: 'An article head (a kicker and a heading) over readable paragraphs, opening with a drop cap; a quoted line stays in the column as an extract, stepped in from the start edge',
    props: {
      eyebrow: 'Our history',
      heading: 'How the food bank started',
      body: 'In the winter of 2012 the church hall on Mercer Street opened two evenings a week with four tables and whatever the congregation had brought.\n\nThe hall is still where we are. The tables now fill the room, the food comes from three supermarkets and two farms, and the people who run it are volunteers from all over the neighborhood.\n\n> The first evening, eleven people came. The second, word had got around.'
    }
  },
  {
    id: 'pullquote-architect',
    componentId: 'content.pullquote',
    keywords: ['quote', 'pullquote', 'pull', 'highlight', 'callout', 'excerpt', 'emphasis', 'line'],
    description: 'One line from the page’s own text, set large between paragraphs, with where it came from. Quote only words the author has written or given you',
    props: {
      quote: 'We kept every beam we could reach, and labeled the ones we could not so the next builder knows why.',
      source: 'From the project notes, Mill Street chapel'
    }
  },
  {
    id: 'content-media-garden',
    componentId: 'content.media',
    keywords: ['about', 'story', 'history', 'mission', 'image', 'photo', 'approach', 'garden'],
    description: 'A short account beside a picture, with check-marked points and up to two actions (a button and a text link)',
    variants: { layout: 'media-end' },
    props: {
      heading: 'One crew for each garden, all year',
      body: 'The same two gardeners come to your garden on every visit, so they learn where the frost settles and which beds stay wet.',
      points: [{ text: 'Visits every two weeks from March to October' }, { text: 'Green waste taken away and composted' }],
      image: NO_IMAGE,
      actionLabel: 'Ask for a visit',
      actionLink: '/contact/',
      linkLabel: 'What a visit includes',
      link: '/services/'
    }
  },
  {
    id: 'features-grid-library',
    componentId: 'features.grid',
    keywords: ['services', 'features', 'benefits', 'offer', 'what', 'grid', 'cards', 'site', 'website', 'library', 'facilities'],
    description: 'Three services in columns, each with its number, a title and a sentence or two; the number is its one mark, with no icon beside it',
    props: {
      heading: 'More than the books on the shelves',
      lead: 'Every branch, every day it is open, with a library card or without one.',
      items: [
        { title: 'Printing and scanning', description: 'Ten pages a day free, then ten cents a page. Staff can help with forms.' },
        { title: 'Rooms to book', description: 'Two meeting rooms for up to twelve people, free for community groups.' },
        { title: 'Story time', description: 'Tuesday and Thursday mornings for children under five and whoever brings them.' }
      ]
    }
  },
  {
    id: 'features-bento-museum',
    componentId: 'features.bento',
    keywords: ['bento', 'features', 'highlights', 'services', 'facilities', 'visit', 'museum', 'mosaic', 'picture', 'photo'],
    description: 'One leading story or offer with a large picture and shorter pieces below',
    props: {
      heading: 'A morning at the river museum',
      lead: 'Free entry, with the boat sheds open every day but Monday.',
      featuredTitle: 'The boat sheds',
      featuredDescription: 'Six working boats under one roof, with the tools that built them laid out on the benches.',
      featuredImage: NO_IMAGE,
      featuredLabel: 'What is in the sheds',
      featuredLink: '/collection/',
      items: [
        { title: 'Guided walks', description: 'Along the towpath at eleven on Saturdays, about an hour.' },
        { title: 'The archive room', description: 'Maps and ledgers to read by appointment.', linkLabel: 'Book a desk', link: '/archive/' },
        { title: 'Café', description: 'Soup, sandwiches and a view of the lock.' },
        { title: 'Getting here', description: 'The number 9 bus stops at the gate.' }
      ]
    }
  },
  {
    id: 'features-alternating-school',
    componentId: 'features.alternating',
    keywords: ['features', 'services', 'tour', 'alternating', 'zigzag', 'rows', 'image', 'photo', 'what', 'offer', 'how', 'school', 'course'],
    description: 'Up to six dispatches or offers with alternating pictures. Use auto for the picture side, or start or end for a deliberate exception.',
    props: {
      heading: 'Three ways to learn an instrument here',
      lead: 'Lessons for children and adults, in the evenings and on Saturdays.',
      items: [
        { eyebrow: 'One to one', title: 'Weekly lessons', text: 'Thirty or forty-five minutes with the same teacher every week, from your first scale onward.', image: NO_IMAGE, side: 'auto' },
        { eyebrow: 'Together', title: 'Ensembles', text: 'A string group, a wind band and a choir, each meeting once a week in term time.', image: NO_IMAGE, side: 'auto' },
        { eyebrow: 'In the holidays', title: 'Summer courses', text: 'A week of playing every morning, ending with a concert for families.', image: NO_IMAGE, side: 'auto', linkLabel: 'See this summer’s dates', link: '/summer/' }
      ]
    }
  },
  {
    id: 'content-steps-repair',
    componentId: 'content.steps',
    keywords: ['process', 'steps', 'how', 'works', 'first', 'visit', 'next', 'booking', 'stages', 'timeline', 'sequence', 'repair'],
    description: 'Numbered steps a visitor takes in at a glance, with no pictures',
    props: {
      heading: 'Bringing in a bicycle for repair',
      lead: 'Most repairs are done within three working days.',
      steps: [
        { showIcon: true, icon: 'calendar', title: 'Book a drop-off', description: 'Choose a morning online, or call the shop.' },
        { showIcon: true, icon: 'hammer', title: 'We look it over', description: 'We check the whole bike and call before doing anything not on the ticket.' },
        { showIcon: true, icon: 'mail', title: 'Collect it', description: 'An email when it is ready. We keep it safe for two weeks.' }
      ],
      actionLabel: 'Book a drop-off',
      actionLink: '/repairs/'
    }
  },
  {
    id: 'steps-media-pottery',
    componentId: 'content.steps-media',
    keywords: ['process', 'steps', 'how', 'works', 'stages', 'tour', 'journey', 'approach', 'made', 'making'],
    description: 'How something is made: steps whose buttons each show their own picture',
    props: {
      heading: 'How a bowl is made',
      lead: 'Choose a step to see it at the bench.',
      steps: [
        { title: 'Throwing', description: 'Each bowl is thrown on the wheel and left to stiffen overnight.', image: NO_IMAGE },
        { title: 'Trimming', description: 'The foot is cut and the walls thinned while the clay is leather hard.', image: NO_IMAGE },
        { title: 'Glazing and firing', description: 'Two firings, the second to 2,300 degrees, a week apart.', image: NO_IMAGE }
      ]
    }
  },
  {
    id: 'tabs-showcase-recycling',
    componentId: 'tabs.showcase',
    keywords: ['tabs', 'tabbed', 'showcase', 'services', 'process', 'stages', 'steps', 'compare', 'options', 'features', 'tour'],
    description: 'A set of departments with short tab names, optional icons, a heading, copy, picture and optional action. The firstTab position starts at one.',
    props: {
      heading: 'What goes in which bin',
      tabs: [
        { label: 'Blue bin', icon: 'file-text', heading: 'Paper, card and cans', copy: 'Flattened boxes, newspapers and rinsed tins.\n\nNo greasy pizza boxes: those go in the **green bin**.', actionLabel: '', actionLink: '', image: NO_IMAGE },
        { label: 'Green bin', icon: 'leaf', heading: 'Food and garden waste', copy: 'Peelings, leftovers, grass and small branches.', actionLabel: '', actionLink: '', image: NO_IMAGE },
        { label: 'Bulky items', icon: 'calendar', heading: 'Furniture and appliances', copy: 'Book a collection and leave them by the curb the night before.', actionLabel: 'Book a collection', actionLink: '/bulky/', image: NO_IMAGE }
      ]
    }
  },
  {
    id: 'stats-row-clinic',
    componentId: 'stats.row',
    keywords: ['stats', 'numbers', 'figures', 'facts', 'terms', 'at a glance', 'key'],
    description: 'Figures that state the terms of an offer, each with its unit and what it means. Use the author’s own facts; never invent counts, ratings or results',
    variants: { layout: 'split' },
    props: {
      heading: 'What to expect when you book',
      lead: '',
      items: [
        { value: '45', unit: 'minutes', label: 'For a first appointment, with time to ask questions', context: '' },
        { value: '30', unit: 'minutes', label: 'For each visit after that', context: '' },
        { value: '7', unit: 'am', label: 'The earliest appointment, on weekdays', context: '' }
      ],
      note: ''
    }
  },
  {
    id: 'testimonials-choir',
    componentId: 'testimonials.grid',
    keywords: ['testimonials', 'reviews', 'quotes', 'feedback', 'letters', 'members', 'said'],
    description: 'Quotes with who said them and where they were first written. Only quotes the author gives you, with their real names and sources; never make them up',
    props: {
      heading: 'Why people join',
      lead: 'From the notes members wrote when the choir turned ten.',
      items: [
        { quote: 'I had not sung since school. Nobody asked me to audition, and by the third week I could find my part.', name: 'Member’s name', role: 'Alto', source: 'Tenth anniversary booklet', portrait: NO_IMAGE },
        { quote: 'It is the one evening in the week I do not look at my phone.', name: 'Member’s name', role: 'Tenor', source: 'Tenth anniversary booklet', portrait: NO_IMAGE }
      ]
    }
  },
  {
    id: 'team-practice',
    componentId: 'team.grid',
    keywords: ['team', 'people', 'staff', 'about', 'founders', 'who', 'masthead', 'partners'],
    description: 'The people who do the work, each with a role and a line about what they do',
    props: {
      heading: 'Who will look after your case',
      lead: 'A small firm, so the lawyer you meet is the one who does the work.',
      people: [
        { portrait: NO_IMAGE, name: 'Grace Okoye', role: 'Partner', bio: 'Wills, estates and powers of attorney.' },
        { portrait: NO_IMAGE, name: 'Daniel Moss', role: 'Associate', bio: 'Buying and selling homes, and leases.' },
        { portrait: NO_IMAGE, name: 'Ines Park', role: 'Paralegal', bio: 'Keeps every file moving, and answers the phone.' }
      ]
    }
  },
  {
    id: 'logos-funders',
    componentId: 'logos.strip',
    keywords: ['logos', 'partners', 'funders', 'supporters', 'sponsors', 'stockists', 'members'],
    description: 'Names or logos, such as funders or stockists. Names without logos are a list in columns, one name a line. Only names the author gives you; never invent clients',
    props: {
      heading: 'Funded by',
      logos: [
        { name: 'Riverside Community Trust', logo: NO_IMAGE },
        { name: 'The Alder Foundation', logo: NO_IMAGE },
        { name: 'Eastgate Arts Council', logo: NO_IMAGE }
      ]
    }
  },
  {
    id: 'pricing-plans-pool',
    componentId: 'pricing.plans',
    keywords: ['pricing', 'prices', 'plans', 'packages', 'cost', 'rates', 'fees', 'tiers', 'membership'],
    description: 'Two to four priced options side by side, one marked with a badge',
    props: {
      heading: 'Join for a month or a year',
      lead: 'Every membership includes the pool and the classes timetable.',
      plans: [
        { name: 'Off-peak', price: '$29', period: 'a month', description: 'Weekdays before four, and weekends.', features: 'Gym and pool\nClasses with space left on the day', actionLabel: 'Join off-peak', actionLink: '/join/' },
        { name: 'Anytime', price: '$45', period: 'a month', description: 'Every hour we are open.', badge: 'Book a week ahead', features: 'Gym and pool\nBook classes a week ahead\nOne guest pass a month', actionLabel: 'Join anytime', actionLink: '/join/' },
        { name: 'Year', price: '$450', period: 'a year', description: 'Anytime, paid once.', features: 'Everything in Anytime\nFreeze for up to two months', actionLabel: 'Join for a year', actionLink: '/join/' }
      ]
    }
  },
  {
    id: 'pricing-toggle-bookkeeping',
    componentId: 'pricing.toggle',
    keywords: ['monthly', 'annual', 'yearly', 'subscription', 'subscriptions', 'membership', 'memberships', 'billing', 'saas', 'toggle'],
    description: 'Plans whose prices change with a Monthly or Annual switch. Each plan has monthlyPrice and monthlyNote, shown at first, and annualPrice and annualNote, shown when a visitor picks Annual',
    props: {
      heading: 'Bookkeeping for a small business',
      lead: 'Pay by the month, or for the year and save two months.',
      monthlyLabel: 'Monthly',
      annualLabel: 'Yearly',
      plans: [
        { name: 'Sole trader', description: 'One person, one bank account.', monthlyPrice: '$15', monthlyNote: 'a month', annualPrice: '$150', annualNote: 'a year, paid once', features: 'Invoices and receipts\nQuarterly tax summary', actionLabel: 'Start a free month', actionLink: '/signup/' },
        { name: 'Small team', description: 'Up to five people.', monthlyPrice: '$35', monthlyNote: 'a month', annualPrice: '$350', annualNote: 'a year, paid once', features: 'Everything in Sole trader\nPayroll for up to five\nTwo bank accounts', actionLabel: 'Start a free month', actionLink: '/signup/' }
      ]
    }
  },
  {
    id: 'pricing-compare-tutoring',
    componentId: 'pricing.compare',
    keywords: ['compare', 'comparison', 'pricing', 'plans', 'packages', 'features', 'included', 'table', 'matrix', 'tiers'],
    description: 'Three packages compared feature by feature, the middle one marked',
    variants: { highlight: 'two' },
    props: {
      heading: 'What each package includes',
      allowFiltering: true,
      lead: 'Lessons are online or at our center, with the same tutor each week.',
      planOne: { name: 'Single lesson', price: '$40', period: 'An hour', actionLabel: 'Book a lesson', actionLink: '/book/' },
      planTwo: { name: 'Term', price: '$380', period: 'Ten weekly lessons', actionLabel: 'Book a term', actionLink: '/book/' },
      planThree: { name: 'Exam course', price: '$520', period: 'Twelve lessons before an exam', actionLabel: 'Ask about dates', actionLink: '/contact/' },
      features: [
        { feature: 'Written notes after each lesson', one: 'included', two: 'included', three: 'included' },
        { feature: 'Practice papers marked', one: 'excluded', two: 'text', twoNote: 'Two a term', three: 'text', threeNote: 'One a week' },
        { feature: 'Report for parents', one: 'excluded', two: 'included', three: 'included' }
      ]
    }
  },
  {
    id: 'price-list-tailor',
    componentId: 'pricing.menu',
    keywords: ['menu', 'price', 'prices', 'list', 'services', 'alterations', 'restaurant', 'cafe', 'salon', 'repairs', 'rates'],
    description: 'A list of services and prices grouped by category; a restaurant’s menu works the same way, with each dish under its course',
    props: {
      heading: 'Prices for common jobs',
      filterByCategory: true, filterLabel: 'Type of alteration',
      lead: 'Most alterations are ready in a week.',
      items: [
        { category: 'Trousers', name: 'Shorten hems', price: '$18', description: 'Plain or cuffed.', tags: '' },
        { category: 'Trousers', name: 'Take in the waist', price: '$25', description: '', tags: '' },
        { category: 'Jackets', name: 'Shorten sleeves', price: '$35', description: 'From the cuff. Working buttons cost more.', tags: '' },
        { category: 'Repairs', name: 'Replace a zipper', price: 'From $20', description: '', tags: 'Same day' }
      ],
      note: 'Bring the shoes you will wear when we pin a hem.'
    }
  },
  {
    id: 'faq-vet',
    componentId: 'faq.list',
    keywords: ['faq', 'faqs', 'questions', 'answers', 'help', 'accordion'],
    description: 'Questions and answers that open one at a time',
    props: {
      heading: 'Before your pet’s first visit',
      lead: 'Anything else, call the front desk.',
      items: [
        { question: 'Do I need to register first?', answer: 'Yes. It takes five minutes online, or we can do it when you arrive.' },
        { question: 'What should I bring?', answer: 'Any past vaccination records, and a list of the food and medicine your pet takes.' },
        { question: 'Can I pay in installments?', answer: 'For bills over $300, yes. Ask at the desk.' }
      ]
    }
  },
  {
    id: 'pages-charity-programs',
    componentId: 'content.pages',
    keywords: ['pages', 'index', 'directory', 'programs', 'projects', 'work', 'list', 'sections', 'contents'],
    description: "An index of the site's own pages: leave a card's title, description and image empty to show the page's own; type them only to override",
    props: { heading: 'Where the money goes', lead: '', items: [{ pageLink: '/about/' }, { pageLink: '/contact/', description: 'Volunteer, give or ask for help.' }] }
  },
  {
    id: 'blog-featured-news',
    componentId: 'blog.featured',
    keywords: ['featured', 'blog', 'news', 'posts', 'lead', 'highlight', 'spotlight', 'story'],
    description: "The newest post set large, as a lead story. It fills itself from a collection's published entries: never send items. Choose which with collection, category and tag, or pin one by its entryId with entry",
    props: { eyebrow: 'News', heading: 'Latest from the school' }
  },
  {
    id: 'blog-featured-quiet',
    componentId: 'blog.featured',
    keywords: ['featured', 'front page', 'lead story', 'quiet', 'minimal', 'plain', 'text only', 'newspaper', 'local news', 'editor’s note'],
    description: "A front page's lead story set in type at a page title's size, with the editor's short note beside it and no picture or drop initial (layout text-brief). It fills itself from a collection's published entries: never send items. Choose which with collection and category",
    variants: { layout: 'text-brief' },
    props: { eyebrow: 'No. 412, Thursday 10 December 2026', heading: 'Also this week', headingLevel: 'h2', titleLevel: 'h1', lead: 'The bridge on Mill Lane closes for two nights, and the planning committee meets again on the 17th.', showCategory: false }
  },
  {
    id: 'blog-featured-cover',
    componentId: 'blog.featured',
    keywords: ['cover', 'issue', 'current issue', 'magazine', 'quarterly', 'lead essay', 'cover story', 'front page', 'masthead'],
    description: "A magazine's current issue as its cover across the first screen (layout cover): the issue line and the issue's title as plain text in the strap across the top (headingLevel p), the newest lead story as the page's title (titleLevel h1) with its byline, and a drawing along the foot. With no lead published the issue's title becomes the page's title. It fills itself from a collection's published entries: never send items. Choose the lead with collection, category and tag",
    variants: { layout: 'cover' },
    props: { eyebrow: 'Issue 9, Autumn 2026', heading: 'Night shifts', headingLevel: 'p', titleLevel: 'h1', lead: '', showCategory: false }
  },
  {
    id: 'blog-posts-headlines',
    componentId: 'blog.posts',
    keywords: ['blog', 'posts', 'recent', 'headlines', 'news', 'archive', 'list', 'text', 'announcements', 'notices'],
    description: "A list of recent posts without pictures (layout text): headline, date and excerpt. It fills itself from a collection's published entries: never send items. Choose which with collection, category, tag and count",
    variants: { layout: 'text' },
    props: { heading: 'From the parish office', count: 5, showAuthor: false, showCategories: false }
  },
  {
    id: 'blog-posts-front',
    componentId: 'blog.posts',
    keywords: ['blog', 'posts', 'latest', 'articles', 'journal', 'stories', 'front', 'lead', 'featured', 'grid'],
    description: "The newest post across the row and the next ones in ruled columns under it, every entry at one size under the section's heading, its category in its meta line (layout featured). It fills itself from a collection's published entries: never send items",
    variants: { layout: 'featured' },
    props: { heading: 'From the workshop', count: 4, showCategories: true }
  },
  {
    id: 'blog-issues-society',
    componentId: 'blog.issues',
    keywords: ['issues', 'back', 'editions', 'journal', 'newsletter', 'magazine', 'bulletin', 'volumes', 'contents', 'archive'],
    description: 'Numbered issues of a journal or newsletter, each with its date, title, a link and its contents as a short list. Use the author’s own issues',
    props: {
      heading: 'Recent issues',
      lead: 'Twice a year, sent to members and kept in the town library.',
      items: [
        { number: '41', date: 'Autumn 2026', title: 'The mills', link: '/journal/', contents: '- The wool mills on the Kell, 1790 to 1930\n- A weaver’s account book\n- Notes and queries' },
        { number: '40', date: 'Spring 2026', title: 'Schools', link: '/journal/', contents: '- The board school on Hill Street\n- Admission registers and what they record' }
      ]
    }
  },
  {
    id: 'gallery-architect',
    componentId: 'media.gallery',
    keywords: ['gallery', 'portfolio', 'work', 'photos', 'images', 'projects', 'pictures'],
    description: 'A set of pictures with captions; a picture can open full size (action "image") or lead to its page (action "link")',
    variants: { layout: 'pairs' },
    props: {
      heading: 'Two buildings under repair',
      lead: 'Open the chapel photograph or follow the terrace to the full project.',
      images: [
        { image: NO_IMAGE, caption: 'Mill Street chapel, the roof trusses', action: 'image' },
        { image: NO_IMAGE, caption: 'A terrace on Quarry Lane, the back extension', action: 'link', link: '/projects/' }
      ]
    }
  },
  {
    id: 'carousel-gardens',
    componentId: 'media.carousel',
    keywords: ['carousel', 'slider', 'slides', 'slideshow', 'swipe', 'portfolio', 'seasons'],
    description: 'Pictures that scroll sideways with Previous and Next buttons, a caption each; layout one-column, two-columns or default (three) sets how many show at once',
    variants: { layout: 'two-columns' },
    props: {
      heading: 'One garden, four seasons',
      lead: '', imageShape: 'square', openImages: true,
      slides: [
        { image: NO_IMAGE, caption: 'March, the beds cleared and mulched' },
        { image: NO_IMAGE, caption: 'June, the borders full' },
        { image: NO_IMAGE, caption: 'October, the hedges cut back' },
        { image: NO_IMAGE, caption: 'January, frost on the seed heads' }
      ]
    }
  },
  {
    id: 'video-boatyard',
    componentId: 'media.video',
    keywords: ['video', 'youtube', 'vimeo', 'embed', 'film', 'tour', 'watch', 'clip', 'mp4'],
    description: "One video under a heading. The url is the author's own video: leave it empty and ask them for a video from Assets or the address of a single YouTube or Vimeo video or MP4 or WebM file. Never make one up",
    props: { heading: 'A day in the boatyard', lead: 'Four minutes, from the first shift to the tide coming in.', title: 'A day in the boatyard', url: { url: '' } }
  },
  {
    id: 'audio-talk',
    componentId: 'media.audio',
    keywords: ['audio', 'podcast', 'episode', 'talk', 'lecture', 'sermon', 'interview', 'recording', 'listen'],
    description: "One recording under a heading, with its title and who made it. The recording is the author's own: choose one from Assets or leave it empty and ask for one. Use only the author’s words for the transcript. Offer playback speed on long recordings. Add chapter titles and start times (m:ss or h:mm:ss) when supplied",
    props: { heading: 'Listen to the October talk', lead: 'Recorded in the library hall, with questions from the floor.', title: 'The river trade before the railway', artist: 'Local history society', showSpeed: true }
  },
  {
    id: 'map-visit',
    componentId: 'media.map',
    keywords: ['map', 'location', 'directions', 'find us', 'address', 'visit', 'where'],
    description: 'Where a place is, on a map with its address and a link for directions. The address and coordinates are the author’s own: leave them empty and ask, never make them up',
    props: { heading: 'Finding the clinic', lead: 'Ground floor, with step-free access from the parking lot.', provider: 'google', address: '', title: '' }
  },
  {
    id: 'embed-booking',
    componentId: 'media.embed',
    keywords: ['booking', 'book', 'appointment', 'calendar', 'scheduler', 'embed', 'reservation', 'form'],
    description: 'A booking calendar, player or form from another service in a sandboxed frame. The url is the author’s own: leave it empty and ask for it. Booking calendars need size fixed with a height around 650',
    props: { heading: 'Book a time to talk', lead: 'Thirty minutes by phone, with no charge for the first call.', title: 'Book a call', url: '', size: 'fixed', height: 650 }
  },
  {
    id: 'cta-volunteer',
    componentId: 'cta.banner',
    keywords: ['cta', 'action', 'call', 'banner', 'closing', 'join', 'volunteer', 'donate', 'subscribe', 'sign'],
    description: 'A closing call to action with one or two buttons',
    props: {
      heading: 'Help keep the library open on Tuesdays',
      lead: 'Meet the evening team and try a two-hour shift before you decide.',
      note: 'No experience needed. We’ll pair you with a regular volunteer.',
      primaryLabel: 'Sign up to volunteer',
      primaryLink: '/volunteer/',
      secondaryLabel: 'Give instead',
      secondaryLink: '/give/'
    }
  },
  {
    id: 'contact-details-office',
    componentId: 'contact.details',
    keywords: ['contact', 'phone', 'email', 'address', 'hours', 'location', 'reach'],
    description: 'Ways to get in touch, each with a label and a link',
    props: {
      heading: 'Who to call',
      lead: 'The office is staffed from nine to five on weekdays.',
      items: [
        { icon: 'mail', label: 'Office', value: 'office@example.com', link: { type: 'email', target: 'office@example.com' } },
        { icon: 'phone', label: 'Phone', value: '+1 555 0172', link: { type: 'tel', target: '+15550172' } },
        { icon: 'map-pin', label: 'Address', value: '8 Mercer Street', note: 'The step-free entrance is on the courtyard side.' }
      ]
    }
  },
  {
    id: 'contact-form-quote',
    componentId: 'contact.form',
    keywords: ['form', 'enquiry', 'inquiry', 'message', 'contact', 'quote', 'request', 'write'],
    description: 'A form for a request, with the fields the business needs',
    props: {
      heading: 'Ask for a quote',
      lead: 'Tell us what needs doing and roughly where. We reply within two working days.',
      fields: [
        { label: 'Name', name: 'name', type: 'text', required: true },
        { label: 'Email', name: 'email', type: 'email', required: true },
        { label: 'Town', name: 'town', type: 'text', required: false },
        { label: 'What needs doing', name: 'message', type: 'textarea', required: true }
      ],
      submitLabel: 'Ask for a quote'
    }
  },
  {
    id: 'data-table-ferry',
    componentId: 'data.table',
    keywords: ['table', 'timetable', 'schedule', 'figures', 'data', 'hours', 'rows', 'columns', 'results'],
    description: 'A table with a caption, the first column naming each row, and a lead that says where the figures came from',
    props: {
      heading: 'Ferry times, winter',
      lead: 'From November to March. Extra crossings run on market days.',
      caption: 'Departures from the town quay',
      rowHeaders: true,
      table: {
        columns: ['Day', 'First', 'Last'],
        rows: [
          ['Monday to Friday', '6:40 am', '9:10 pm'],
          ['Saturday', '7:30 am', '10:00 pm'],
          ['Sunday', '9:00 am', '6:30 pm']
        ]
      }
    }
  },
  {
    id: 'site-search-collection',
    componentId: 'site.search',
    keywords: ['search', 'find', 'look up', 'lookup', 'archive', 'directory', 'pages'],
    description: 'Find a page by name or by the words on it. Suggest short searches drawn from the site’s titles or subjects',
    props: { heading: 'Search the collection', lead: 'Every object page, by name, place or maker.', label: 'Search the collection', placeholder: 'A name, place or maker', suggestions: [{ term: 'Tide clock' }, { term: 'Compass' }] }
  },
  {
    id: 'shop-product-grid-new',
    componentId: 'shop.product-grid',
    keywords: ['shop', 'shopify', 'products', 'grid', 'browse', 'catalogue', 'catalog', 'store'],
    description: 'A product grid from the connected shop. Use the catalogue list for runs of back issues and show printed covers whole. Choose a collection in the Inspector.',
    props: { heading: 'New in the shop', source: 'collection', sort: 'newest', pageSize: 12, pictureFit: 'whole' }
  },
  {
    id: 'shop-product-card-one',
    componentId: 'shop.product-card',
    keywords: ['shopify', 'product', 'card', 'spotlight', 'featured', 'single'],
    description: 'A card for one product from the connected shop. Place the card, then choose the product in the Inspector.',
    props: { showVendor: false }
  },
  {
    id: 'shop-collection-grid-browse',
    componentId: 'shop.collection-grid',
    keywords: ['shop', 'shopify', 'collections', 'categories', 'browse', 'departments'],
    description: 'Links to collections from the connected shop. The index layout uses initials when no pictures are needed.',
    props: { heading: 'Browse by department', count: 4 }
  },
  {
    id: 'shop-search-products',
    componentId: 'shop.search',
    keywords: ['shop', 'shopify', 'search', 'find', 'products'],
    description: 'A search box for products in the connected shop.',
    props: { heading: 'Search the shop', label: 'Search products', placeholder: 'A title, a maker or a word', pageSize: 12 }
  },
  {
    id: 'shop-product-details-buy',
    componentId: 'shop.product-details',
    keywords: ['shopify', 'product', 'details', 'variants', 'buy', 'purchase', 'order'],
    description: 'A product’s pictures, options and a purchase button. Place it on a product layout or choose a product in the Inspector.',
    props: { showThumbnails: true, showQuantity: true, showDescription: true }
  }
];
