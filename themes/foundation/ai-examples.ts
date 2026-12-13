import type { AiExample } from '@catalogue/pack';

export type { AiExample };

const NO_IMAGE = { assetId: null, alt: '' };

export const FOUNDATION_EXAMPLES: AiExample[] = [
  {
    id: 'hero-centered-trade',
    componentId: 'hero.centered',
    keywords: ['home', 'homepage', 'hero', 'landing', 'banner', 'headline', 'site', 'website'],
    description: 'Home page opening for a local trade business: one question, and one way to answer it',
    props: { eyebrow: '', heading: 'What is dripping?', lead: 'Tell us which room, and whether it keeps you awake. We mend taps, pipes and boilers.', primaryLabel: 'Tell us about it', primaryLink: '/contact/', note: '' }
  },
  {
    id: 'hero-split-studio',
    componentId: 'hero.split',
    keywords: ['hero', 'image', 'photo', 'studio', 'portfolio', 'landing'],
    description: 'Opening section with one telling picture first and the headline on a dark ground beside it',
    variants: { layout: 'media-start', tone: 'inverse' },
    props: { eyebrow: '', heading: 'Open the drawer before you buy it', lead: 'We make kitchen cupboards. One drawer comes to your house first, to fill and slam.', primaryLabel: 'Ask for a drawer', primaryLink: '/contact/', image: NO_IMAGE }
  },
  {
    id: 'hero-screenshot-booking',
    componentId: 'hero.screenshot',
    keywords: ['hero', 'screenshot', 'product', 'app', 'software', 'booking', 'online', 'dashboard', 'tool', 'demo', 'landing'],
    description: 'Opening section with a large framed screenshot of an online tool under the headline',
    props: {
      eyebrow: 'Online booking',
      heading: 'Book a class, change it or cancel it, all from your phone',
      lead: 'See every class for the week, how many places are left and who is teaching, then book in two taps.',
      primaryLabel: 'See this week’s classes',
      primaryLink: '/timetable/',
      secondaryLabel: 'How booking works',
      secondaryLink: '/booking/',
      image: NO_IMAGE,
      frameTitle: 'Timetable · This week',
      caption: 'The timetable as members see it.'
    }
  },
  {
    id: 'intro-page-services',
    componentId: 'intro.page',
    keywords: ['intro', 'about', 'services', 'pricing', 'inner', 'contact'],
    description: 'Opening section for an inner page',
    props: { eyebrow: 'Services', heading: 'Everything your garden needs, all year', lead: 'From a one-off tidy to full landscape design.' }
  },
  {
    id: 'logos-clients',
    componentId: 'logos.strip',
    keywords: ['logos', 'clients', 'partners', 'trusted', 'brands'],
    description: 'A row of client names',
    props: { heading: 'Trusted by local businesses', logos: [{ name: 'Northwind' }, { name: 'Alder & Co' }, { name: 'Tidewater' }, { name: 'Fernhill' }] }
  },
  {
    id: 'features-services',
    componentId: 'features.grid',
    keywords: ['services', 'features', 'benefits', 'offer', 'what', 'grid', 'cards', 'site', 'website'],
    description: 'Three service cards with icons',
    props: {
      eyebrow: 'What we do',
      heading: 'Three ways we can help',
      lead: 'Pick one service or combine them into a yearly plan.',
      items: [
        { icon: 'leaf', title: 'Garden care', description: 'Weekly or monthly visits to keep beds, lawns and hedges in shape.' },
        { icon: 'compass', title: 'Landscape design', description: 'A clear plan and planting scheme drawn for your site.' },
        { icon: 'sparkles', title: 'Seasonal refresh', description: 'A one-day reset before spring or after a long winter.' }
      ]
    }
  },
  {
    id: 'features-bento-cafe',
    componentId: 'features.bento',
    keywords: ['bento', 'features', 'highlights', 'services', 'facilities', 'offer', 'menu', 'mosaic', 'picture', 'photo'],
    description: 'One offer leading with a large picture, the rest in smaller cards around it',
    props: {
      eyebrow: 'Fernhill Garden Centre',
      heading: 'More than plants, and open every day',
      lead: 'Free parking, a café and help from people who grow what they sell.',
      featured: { title: 'The glasshouse café', description: 'Breakfast from 9, lunch until 3, and cakes baked in our own kitchen each morning.', image: NO_IMAGE },
      items: [
        { title: 'Plant clinic', description: 'Bring a sick plant to the help desk on Saturday mornings.' },
        { title: 'Local delivery', description: 'Most days of the week, within eight miles.' },
        { title: 'Workshops', description: 'Pruning, potting and seed sowing, all tools provided.', linkLabel: 'See dates', link: '/workshops/' },
        { title: 'Children’s corner', description: 'A covered play area beside the café, in sight of the tables.' },
        { title: 'Parking', description: 'Free, with spaces by the door for blue badge holders.' }
      ]
    }
  },
  {
    id: 'content-media-story',
    componentId: 'content.media',
    keywords: ['about', 'story', 'history', 'mission', 'image', 'photo', 'approach'],
    description: 'A short story beside an image, with check-marked points and up to two actions (a button and a text link)',
    variant: 'media-end',
    props: {
      eyebrow: 'Our story',
      heading: 'Started with one van and a good reputation',
      body: 'We began in 2009 fixing boilers for neighbors. Today a team of **twelve** looks after homes across the county.',
      points: [{ text: 'Our own engineers, never subcontracted' }, { text: 'Same-day call-outs before noon' }],
      image: NO_IMAGE,
      actionLabel: 'Book a service',
      actionLink: '/contact/',
      linkLabel: 'Meet the team',
      link: '/about/'
    }
  },
  {
    id: 'features-alternating-garden',
    componentId: 'features.alternating',
    keywords: ['features', 'services', 'tour', 'alternating', 'zigzag', 'rows', 'image', 'photo', 'what', 'offer', 'how', 'works'],
    description: 'A tour of two to six services or features, each a title and text beside a large picture; each row says which side its picture takes ("end" or "start"), alternating from row to row',
    props: {
      eyebrow: 'Garden care',
      heading: 'A garden looked after through the year',
      lead: 'One team visits every fortnight from March to October and once a month through winter.',
      items: [
        { eyebrow: 'Spring', title: 'Beds cleared and fed', text: 'We cut back last year’s growth, mulch every bed and plant out anything you have started indoors.', image: NO_IMAGE, side: 'end' },
        { eyebrow: 'Summer', title: 'Lawns, hedges and watering', text: 'Mowing on every visit, hedges cut twice and a watering plan for the weeks you are away.', image: NO_IMAGE, side: 'start' },
        { eyebrow: 'Autumn and winter', title: 'Ready for next year', text: 'Leaves cleared, tender plants lifted and a short list of what we would change in spring.', image: NO_IMAGE, side: 'end', linkLabel: 'Ask for a quote', link: '/contact/' }
      ]
    }
  },
  {
    id: 'steps-media-process',
    componentId: 'content.steps-media',
    keywords: ['process', 'steps', 'how', 'works', 'stages', 'tour', 'journey', 'approach'],
    description: 'A numbered garden project with an optional photograph at each stage',
    props: {
      eyebrow: 'How it works',
      heading: 'Three steps to a finished garden',
      lead: 'Start with a site visit, then review the plan before planting begins.',
      numbered: true,
      steps: [
        { title: 'Survey and ideas', description: 'We visit, measure and talk through how you want to use the space.', image: NO_IMAGE },
        { title: 'Design and quote', description: 'A drawn plan, planting list and fixed quote, revised until it is right.', image: NO_IMAGE },
        { title: 'Build and planting', description: 'Our own team builds it, then plants in the right season so it thrives.', image: NO_IMAGE }
      ]
    }
  },
  {
    id: 'content-steps-clinic',
    componentId: 'content.steps',
    keywords: ['process', 'steps', 'how', 'works', 'first', 'visit', 'next', 'booking', 'stages', 'timeline', 'sequence'],
    description: 'How it works: numbered steps a visitor takes in at a glance, no pictures needed',
    props: {
      eyebrow: 'New patients',
      heading: 'Your first visit, step by step',
      lead: 'No referral needed. Most first visits are booked within the week.',
      steps: [
        { icon: 'calendar', title: 'Book online or call', description: 'Choose a time that suits you. Early and evening slots on weekdays.' },
        { icon: 'mail', title: 'Fill in a short form', description: 'We email it the day before, so your appointment starts with you, not paperwork.' },
        { icon: 'stethoscope', title: 'Assessment and treatment', description: 'Forty-five minutes: we find the cause, start treatment and agree a plan.' }
      ],
      actionLabel: 'Book a first visit',
      actionLink: '/contact/'
    }
  },
  {
    id: 'content-schedule-conference',
    componentId: 'content.schedule',
    keywords: ['schedule', 'agenda', 'itinerary', 'programme', 'program', 'timetable', 'running', 'order', 'event', 'conference', 'wedding', 'times', 'day'],
    description: 'An event schedule: each item a time or time range with a title, optional details and place; give items a day to list them under day headings',
    props: {
      eyebrow: 'Programme',
      heading: 'Two days at the museum',
      lead: 'All talks are in the lecture theatre unless a room is named.',
      items: [
        { day: 'Friday', time: '9:00', title: 'Registration and coffee', place: 'Main entrance' },
        { day: 'Friday', time: '9:30–10:15', title: 'What a small museum learned from its visitors' },
        { day: 'Friday', time: '10:30–12:00', title: 'Workshops', details: 'Choose one when you register.', place: 'Rooms 1 to 3' },
        { day: 'Friday', time: '12:00–13:00', title: 'Lunch', place: 'Courtyard café' },
        { day: 'Saturday', time: '10:00–11:00', title: 'Behind the scenes in the stores', details: 'Book a place when you register.', place: 'Meet at the main entrance' },
        { day: 'Saturday', time: '11:30–12:30', title: 'Panel: running events on a small budget' },
        { day: 'Saturday', time: '13:00', title: 'Close' }
      ],
      actionLabel: 'Register',
      actionLink: '/contact/'
    }
  },
  {
    id: 'tabs-showcase-services',
    componentId: 'tabs.showcase',
    keywords: ['tabs', 'tabbed', 'showcase', 'services', 'process', 'stages', 'steps', 'compare', 'options', 'features', 'tour'],
    description: 'Two to six tabs that each open an image beside a heading, text and an optional action. Each tab: label, icon, heading, copy, actionLabel, actionLink, image',
    props: {
      eyebrow: 'What we offer',
      heading: 'One studio, three ways to work with us',
      tabs: [
        { label: 'Consult', icon: 'compass', heading: 'A clear plan in one visit', copy: 'We walk the space with you and talk through what matters.\n\nYou leave with a **written plan** and a budget range.', actionLabel: 'Book a consultation', actionLink: '/contact/', image: NO_IMAGE },
        { label: 'Design', icon: 'pen-tool', heading: 'Drawings you can build from', copy: 'Layouts, finishes and lighting, refined over three reviews.', actionLabel: '', actionLink: '', image: NO_IMAGE },
        { label: 'Build', icon: 'hammer', heading: 'One team on site', copy: 'Our own trades work to one schedule, with weekly updates.', actionLabel: 'See our projects', actionLink: '/about/', image: NO_IMAGE }
      ]
    }
  },
  {
    id: 'content-text-policy',
    componentId: 'content.text',
    keywords: ['text', 'article', 'policy', 'privacy', 'terms', 'legal', 'paragraphs'],
    description: 'A heading with plain paragraphs',
    props: { heading: 'How we handle your details', body: 'We only keep the details needed to answer your inquiry.\n\nAsk us at any time and we will delete them.' }
  },
  {
    id: 'stats-results',
    componentId: 'stats.row',
    keywords: ['stats', 'numbers', 'results', 'figures', 'metrics', 'achievements'],
    description: 'A row of proof points',
    variant: 'inverse',
    props: { heading: 'A track record you can check', items: [{ value: '1,200+', label: 'Homes served' }, { value: '25 yrs', label: 'In business' }, { value: '4.9/5', label: 'Average review' }] }
  },
  {
    id: 'testimonials-clients',
    componentId: 'testimonials.grid',
    keywords: ['testimonials', 'reviews', 'quotes', 'customers', 'feedback', 'social'],
    description: 'Client quotes',
    props: {
      eyebrow: 'Kind words',
      heading: 'What our clients say',
      lead: 'A few notes from recent projects.',
      items: [
        { quote: 'They arrived on time, explained everything and left the place spotless.', name: 'Priya Nair', role: 'Homeowner', portrait: NO_IMAGE },
        { quote: 'The clearest quote we received, and the final bill matched it.', name: 'Tom Becker', role: 'Cafe owner', portrait: NO_IMAGE }
      ]
    }
  },
  {
    id: 'team-people',
    componentId: 'team.grid',
    keywords: ['team', 'people', 'staff', 'about', 'founders', 'who'],
    description: 'Team members',
    props: {
      eyebrow: 'The team',
      heading: 'The people behind the work',
      lead: 'Small on purpose, so you always know who you are talking to.',
      people: [
        { portrait: NO_IMAGE, name: 'Sara Lindqvist', role: 'Founder', bio: 'Twenty years in residential architecture.' },
        { portrait: NO_IMAGE, name: 'Marcus Hale', role: 'Project lead', bio: 'Keeps every build on schedule.' }
      ]
    }
  },
  {
    id: 'pricing-three-plans',
    componentId: 'pricing.plans',
    keywords: ['pricing', 'prices', 'plans', 'packages', 'cost', 'rates', 'fees', 'tiers'],
    description: 'Three priced packages',
    props: {
      eyebrow: 'Pricing',
      heading: 'Simple packages, fixed fees',
      lead: 'Every package starts with a free first call.',
      plans: [
        { name: 'Essential', price: '$490', period: 'per project', description: 'For a single room.', features: 'One design concept\nShopping list', actionLabel: 'Choose Essential', actionLink: '/contact/' },
        { name: 'Complete', price: '$1,450', period: 'per project', description: 'For a whole floor.', badge: 'Most popular', features: 'Three design concepts\nSourcing and orders\nTwo site visits', actionLabel: 'Choose Complete', actionLink: '/contact/' },
        { name: 'Managed', price: '$3,200', period: 'per project', description: 'We run the whole job.', features: 'Everything in Complete\nContractor management', actionLabel: 'Talk to us', actionLink: '/contact/' }
      ]
    }
  },
  {
    id: 'pricing-billing-switch',
    componentId: 'pricing.toggle',
    keywords: ['monthly', 'annual', 'yearly', 'subscription', 'subscriptions', 'membership', 'memberships', 'billing', 'saas', 'toggle'],
    description: 'Plans whose prices change with a Monthly / Annual switch. Each plan has monthlyPrice and monthlyNote, shown at first, and annualPrice and annualNote, shown when a visitor picks Annual; monthlyLabel and annualLabel are the switch buttons',
    variant: 'muted',
    props: {
      eyebrow: 'Pricing',
      heading: 'Plans that grow with your team',
      lead: 'Pay monthly, or pay yearly and get two months free.',
      monthlyLabel: 'Monthly',
      annualLabel: 'Yearly, 2 months free',
      plans: [
        { name: 'Starter', description: 'For one person getting organized.', monthlyPrice: '$12', monthlyNote: 'per month', annualPrice: '$120', annualNote: 'per year, billed once', features: 'Unlimited projects\nEmail support', actionLabel: 'Start free trial', actionLink: '/contact/' },
        { name: 'Team', description: 'For teams of up to twenty.', badge: 'Most popular', monthlyPrice: '$39', monthlyNote: 'per month', annualPrice: '$390', annualNote: 'per year, billed once', features: 'Everything in Starter\nShared workspaces\nPriority support', actionLabel: 'Start free trial', actionLink: '/contact/' }
      ]
    }
  },
  {
    id: 'pricing-compare-cleaning',
    componentId: 'pricing.compare',
    keywords: ['compare', 'comparison', 'pricing', 'plans', 'packages', 'features', 'included', 'table', 'matrix', 'tiers'],
    description: 'Three cleaning packages compared feature by feature, the middle one recommended',
    variants: { highlight: 'two' },
    props: {
      eyebrow: 'Home cleaning',
      heading: 'What each visit includes',
      lead: 'Every visit is the same two cleaners, with our own products and equipment.',
      planOne: { name: 'Regular', price: '$95', period: 'Per visit, fortnightly', actionLabel: 'Book regular cleans', actionLink: '/book/' },
      planTwo: { name: 'Deep clean', price: '$240', period: 'One visit, about five hours', actionLabel: 'Book a deep clean', actionLink: '/book/' },
      planThree: { name: 'Moving out', price: '$320', period: 'Empty homes, up to three bedrooms', actionLabel: 'Ask for a quote', actionLink: '/contact/' },
      features: [
        { feature: 'Kitchen and bathrooms', one: 'included', two: 'included', three: 'included' },
        { feature: 'Inside the oven and fridge', one: 'excluded', two: 'included', three: 'included' },
        { feature: 'Windows', one: 'text', oneNote: 'Inside only', two: 'text', twoNote: 'Inside and sills', three: 'included' },
        { feature: 'Carpets steam-cleaned', one: 'excluded', two: 'excluded', twoNote: 'Add $60', three: 'included' }
      ]
    }
  },
  {
    id: 'pricing-compare-coworking',
    componentId: 'pricing.compare',
    keywords: ['compare', 'comparison', 'pricing', 'plans', 'packages', 'features', 'included', 'table', 'matrix', 'tiers', 'four', '4'],
    description: 'Four coworking memberships compared feature by feature, the fourth recommended: a fourth plan shows once planFour has a name',
    variants: { highlight: 'four' },
    props: {
      eyebrow: 'Memberships',
      heading: 'Find the desk that fits how you work',
      lead: 'Every membership includes Wi-Fi, coffee and the kitchen.',
      planOne: { name: 'Day pass', price: '$25', period: 'Per day', actionLabel: 'Buy a day pass', actionLink: '/contact/' },
      planTwo: { name: 'Hot desk', price: '$190', period: 'Per month', actionLabel: 'Join as a hot desk', actionLink: '/contact/' },
      planThree: { name: 'Dedicated desk', price: '$320', period: 'Per month', actionLabel: 'Reserve a desk', actionLink: '/contact/' },
      planFour: { name: 'Private office', price: '$1,150', period: 'Per month, two people', actionLabel: 'Book a tour', actionLink: '/contact/' },
      highlightLabel: 'Room for a team',
      features: [
        { feature: 'Opening hours', one: 'text', oneNote: '8am to 6pm', two: 'text', twoNote: '8am to 8pm', three: 'text', threeNote: 'Any time', four: 'text', fourNote: 'Any time' },
        { feature: 'Your own desk', one: 'excluded', two: 'excluded', three: 'included', four: 'included' },
        { feature: 'Meeting room hours', one: 'excluded', two: 'text', twoNote: '2 a month', three: 'text', threeNote: '6 a month', four: 'text', fourNote: '12 a month' },
        { feature: 'Mail and packages', one: 'excluded', two: 'excluded', three: 'included', four: 'included' }
      ]
    }
  },
  {
    id: 'price-list-salon',
    componentId: 'pricing.menu',
    keywords: ['menu', 'price', 'prices', 'list', 'dishes', 'food', 'drinks', 'services', 'treatments', 'restaurant', 'cafe', 'bakery', 'salon', 'spa', 'clinic'],
    description: 'A salon’s services and prices in two columns by category. A restaurant’s menu works the same way: each item names its course in category, and tags holds its badges, separated by commas',
    variants: { layout: 'columns' },
    props: {
      eyebrow: 'Services',
      heading: 'Cuts, colour and care',
      lead: 'Colour appointments need a patch test two days before.',
      items: [
        { category: 'Cuts', name: 'Wash and cut', price: '$65', description: 'Includes a short consultation.', tags: '45 min' },
        { category: 'Cuts', name: 'Fringe trim', price: '$15', tags: '10 min' },
        { category: 'Colour', name: 'Root tint', price: 'From $85', description: 'Price depends on length.', tags: '90 min, Patch test' },
        { category: 'Colour', name: 'Full head highlights', price: 'From $160', description: 'Includes a toner and blow-dry.', tags: '2 hr 30 min, Patch test' },
        { category: 'Treatments', name: 'Deep conditioning', price: '$30', tags: '15 min' }
      ]
    }
  },
  {
    id: 'faq-common',
    componentId: 'faq.list',
    keywords: ['faq', 'faqs', 'questions', 'answers', 'help'],
    description: 'Frequently asked questions',
    props: {
      eyebrow: 'Questions',
      heading: 'Good to know',
      lead: 'Still unsure? Send us a message.',
      items: [
        { question: 'How soon can you start?', answer: 'Most jobs start within two weeks of your approval.' },
        { question: 'Do you offer a guarantee?', answer: 'All work is guaranteed for twelve months.' }
      ]
    }
  },
  {
    id: 'faq-syllabus',
    componentId: 'faq.list',
    keywords: ['accordion', 'syllabus', 'curriculum', 'course', 'itinerary', 'schedule', 'specifications'],
    description: 'An accordion that is not questions and answers: a course outline, an itinerary or specifications',
    props: {
      eyebrow: 'Course outline',
      heading: 'What you will learn',
      lead: '',
      items: [
        { question: 'Week 1: Hand building', answer: 'You make **pinch pots and coils**.\n\n- Preparing clay\n- Joining with slip' },
        { question: 'Week 2: The wheel', answer: 'Centering first, then your first bowls.' }
      ],
      structuredData: false
    }
  },
  {
    id: 'pages-portfolio',
    componentId: 'content.pages',
    keywords: ['portfolio', 'projects', 'case', 'studies', 'study', 'directory', 'index', 'pages', 'work', 'list'],
    description: "A portfolio index of the site's own project pages: leave a card's title, description and image empty to show the page's own; type them only to override",
    props: { eyebrow: 'Our work', heading: 'Selected projects', items: [{ pageLink: '/about/' }, { pageLink: '/contact/', description: 'Tell us about your project and we will reply within two days.' }] }
  },
  {
    id: 'blog-featured',
    componentId: 'blog.featured',
    keywords: ['featured', 'blog', 'posts', 'lead', 'highlight', 'spotlight'],
    description: "The newest blog post shown large. It fills itself from a collection's published entries: never send items. Choose which with collection, category and tag, or pin a post with entry. Set the layout to image-left, image-right, standard for a picture above or text for just the words",
    props: { heading: 'From the journal' }
  },
  {
    id: 'blog-posts-latest',
    componentId: 'blog.posts',
    keywords: ['blog', 'posts', 'latest', 'related', 'articles', 'journal', 'studies', 'stories', 'grid', 'cards'],
    description: "Cards for the newest blog posts. They fill themselves from a collection's published entries, newest first: never send items. Choose which with collection, category, tag and count, and how with the layout (standard, image-left, image-right, alternating, grid, masonry, featured, index or text). Use index for a dated table of contents. In a collection layout it lists the other posts",
    variants: { layout: 'grid' },
    props: { heading: 'Latest articles', count: 3 }
  },
  {
    id: 'blog-posts-headlines',
    componentId: 'blog.posts',
    keywords: ['blog', 'posts', 'recent', 'headlines', 'archive', 'list', 'text', 'compact', 'announcements', 'notices'],
    description: "A compact list of recent posts without pictures (layout text): title, date and excerpt. It fills itself from a collection's published entries: never send items. Choose which with collection, category (a term ID or name), tag and count",
    variants: { layout: 'text' },
    props: { heading: 'Recent posts', count: 5, showAuthor: false, showCategories: false }
  },
  {
    id: 'gallery-work',
    componentId: 'media.gallery',
    keywords: ['gallery', 'portfolio', 'work', 'photos', 'images', 'projects'],
    description: 'A gallery of recent work: an image can open full size (action "image") or lead to its project page (action "link")',
    props: {
      eyebrow: 'Recent work',
      heading: 'A few favorite projects',
      lead: 'Each one shaped around how the client lives.',
      images: [
        { image: NO_IMAGE, caption: 'Kitchen, Millbrook', action: 'link', link: '/about/' },
        { image: NO_IMAGE, caption: 'Courtyard, Eastside', action: 'image' }
      ]
    }
  },
  {
    id: 'carousel-product-tour',
    componentId: 'media.carousel',
    keywords: ['carousel', 'slider', 'slides', 'slideshow', 'swipe', 'product tour', 'case study', 'portfolio'],
    description: 'Slides that scroll sideways with Previous and Next buttons: an image and caption each, optionally linking to a page. layout one-column, two-columns or default (three) sets how many show at once on a desktop',
    variants: { layout: 'two-columns' },
    props: {
      eyebrow: 'Product tour',
      heading: 'See how it comes together',
      slides: [
        { image: NO_IMAGE, caption: 'Measuring the room', link: '/about/' },
        { image: NO_IMAGE, caption: 'Choosing the finishes' },
        { image: NO_IMAGE, caption: 'Fitting day' }
      ]
    }
  },
  {
    id: 'video-studio-tour',
    componentId: 'media.video',
    keywords: ['video', 'youtube', 'vimeo', 'embed', 'film', 'tour', 'demo', 'watch', 'clip', 'mp4'],
    description: "One video under a heading. The url is the author's own video: leave it empty and ask them for a video from Assets or the address of a single YouTube or Vimeo video or MP4 or WebM file. Never make one up or reuse one from elsewhere",
    props: { heading: 'Take a tour of the studio', lead: 'Two minutes inside the workshop, from the bench to the kiln.', title: 'Tour of our studio', url: { url: '' } }
  },
  {
    id: 'audio-podcast-episode',
    componentId: 'media.audio',
    keywords: ['audio', 'podcast', 'episode', 'music', 'song', 'mp3', 'sermon', 'interview', 'recording', 'listen', 'pronunciation'],
    description: "One recording under a heading, with its title and who made it. The recording is the author's own: choose one search_assets lists as kind audio, or leave it empty and ask them to add one in Assets. Never make up an address. Add a transcript only from words the author gives you",
    props: { heading: 'Listen to the latest episode', lead: 'New conversations from the studio every other Thursday.', title: 'Episode 12: Building with light', artist: 'The Studio Podcast' }
  },
  {
    id: 'map-find-us',
    componentId: 'media.map',
    keywords: ['map', 'location', 'directions', 'find us', 'address', 'visit', 'where'],
    description: 'Where the business is, on a map with its address and a Get directions link. The address and coordinates are the author’s own: leave them empty and ask for them, never make them up. Google Maps needs only the address; OpenStreetMap needs the latitude and longitude',
    props: { heading: 'Find us', lead: 'Two minutes’ walk from the station, with parking behind the building.', provider: 'google', address: '', title: '' }
  },
  {
    id: 'embed-booking',
    componentId: 'media.embed',
    keywords: ['booking', 'book', 'appointment', 'calendar', 'scheduler', 'embed', 'reservation', 'calendly', 'spotify', 'newsletter'],
    description: 'A booking calendar, player or form from another service in a sandboxed frame. The url is the author’s own booking page or embed code: leave it empty and ask for it, never make one up. Booking calendars need size fixed with a height around 650',
    props: { heading: 'Book a consultation', lead: 'Choose a time that suits you. You’ll get a confirmation by email.', title: 'Book a consultation', url: '', size: 'fixed', height: 650 }
  },
  {
    id: 'cta-contact',
    componentId: 'cta.banner',
    keywords: ['cta', 'action', 'call', 'banner', 'closing', 'site', 'website', 'services', 'pricing'],
    description: 'A closing call to action',
    props: { heading: 'Ready when you are', lead: 'Tell us what you need and we will reply within two working days.', primaryLabel: 'Get in touch', primaryLink: '/contact/' }
  },
  {
    id: 'contact-details',
    componentId: 'contact.details',
    keywords: ['contact', 'phone', 'email', 'address', 'hours', 'location'],
    description: 'Ways to get in touch',
    props: {
      eyebrow: 'Contact',
      heading: 'Talk to a real person',
      lead: 'We answer every message within two working days.',
      items: [
        { icon: 'mail', label: 'Email', value: 'hello@example.com', link: { type: 'email', target: 'hello@example.com' } },
        { icon: 'phone', label: 'Phone', value: '+1 555 0134', link: { type: 'tel', target: '+15550134' } },
        { icon: 'map-pin', label: 'Workshop', value: '12 Harbor Lane' }
      ]
    }
  },
  {
    id: 'contact-form-inquiry',
    componentId: 'contact.form',
    keywords: ['form', 'enquiry', 'inquiry', 'message', 'contact', 'booking', 'quote'],
    description: 'An inquiry form',
    props: {
      eyebrow: 'Inquiries',
      heading: 'Tell us about your project',
      lead: 'A few details help us give you a useful first answer.',
      fields: [
        { label: 'Name', name: 'name', type: 'text', required: true },
        { label: 'Email', name: 'email', type: 'email', required: true },
        { label: 'Message', name: 'message', type: 'textarea', required: true }
      ],
      submitLabel: 'Send inquiry'
    }
  },
  {
    id: 'data-table-plans',
    componentId: 'data.table',
    keywords: ['table', 'timetable', 'schedule', 'comparison', 'compare', 'plans', 'hours', 'price list', 'rows', 'columns'],
    description: 'A side-by-side plan comparison, with the first column naming each row',
    props: {
      heading: 'Compare plans',
      caption: 'What each plan includes',
      rowHeaders: true,
      table: {
        columns: ['Feature', 'Starter', 'Studio'],
        rows: [
          ['Monthly sessions', '2', 'Unlimited'],
          ['Materials included', 'No', 'Yes'],
          ['Kiln firings', '4', '12']
        ]
      }
    }
  },
  {
    id: 'site-search-portfolio',
    componentId: 'site.search',
    keywords: ['search', 'find', 'look up', 'lookup', 'portfolio', 'projects', 'archive', 'directory'],
    description: 'A search box visitors use to find a page by its name or the words on it',
    props: { eyebrow: 'Portfolio', heading: 'Find a project', lead: 'Search every project by name, place or material.', label: 'Search projects', placeholder: 'For example: walnut table' }
  },
  {
    id: 'shop-product-grid-new',
    componentId: 'shop.product-grid',
    keywords: ['shop', 'shopify', 'products', 'grid', 'browse', 'catalogue', 'catalog'],
    description: 'A product grid, newest first. Choose a collection from the connected shop in the Inspector.',
    props: { heading: 'Browse the shop', source: 'collection', sort: 'newest', pageSize: 12 }
  },
  {
    id: 'shop-product-card-spotlight',
    componentId: 'shop.product-card',
    keywords: ['shopify', 'product', 'card', 'spotlight', 'featured'],
    description: 'A card for one product. Place the card, then choose the product in the Inspector.',
    props: { showVendor: true }
  },
  {
    id: 'shop-collection-grid-browse',
    componentId: 'shop.collection-grid',
    keywords: ['shop', 'shopify', 'collections', 'categories', 'browse'],
    description: 'Links to collections from the connected shop. Choose collections in the Inspector to show a particular selection.',
    props: { heading: 'Shop by collection', count: 6 }
  },
  {
    id: 'shop-search-products',
    componentId: 'shop.search',
    keywords: ['shop', 'shopify', 'search', 'find', 'products'],
    description: 'A search box for finding products in the connected shop.',
    props: { heading: 'Find a product', label: 'Search products', placeholder: 'Search by name', pageSize: 12 }
  },
  {
    id: 'shop-product-details-buy',
    componentId: 'shop.product-details',
    keywords: ['shopify', 'product', 'details', 'variants', 'buy', 'purchase'],
    description: 'A product gallery, options and a purchase button. Place it on a product layout or choose a product in the Inspector.',
    props: { showThumbnails: true, showQuantity: true, showDescription: true }
  },
  {
    id: 'block-download-menus',
    componentId: 'block.download',
    keywords: ['download', 'downloads', 'file', 'files', 'pdf', 'menu', 'menus', 'brochure', 'price list', 'form', 'document'],
    description: 'A block listing files to download (menus, price lists, forms), each with its format and size; link each to a document',
    props: {
      heading: 'Menus',
      files: [
        { title: 'Lunch, Tuesday to Saturday', format: 'PDF', size: '220 KB', description: '' },
        { title: 'Dinner', format: 'PDF', size: '310 KB', description: 'Changes with the season.' },
        { title: 'Allergens for every dish', format: 'PDF', size: '95 KB', description: '' }
      ]
    }
  },
  {
    id: 'block-facts-hours',
    componentId: 'block.facts',
    keywords: ['hours', 'opening', 'times', 'facts', 'details', 'specification', 'at a glance', 'summary', 'key', 'info'],
    description: 'A block of labels and values, such as opening hours or a course’s details; a value can link (a phone number, a map)',
    props: {
      heading: 'Opening hours',
      items: [
        { label: 'Monday to Friday', value: '8am – 6pm' },
        { label: 'Saturday', value: '9am – 1pm' },
        { label: 'Sunday', value: 'Closed' }
      ]
    }
  }
];
