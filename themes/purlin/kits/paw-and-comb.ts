/**
 * Paw & Comb: a Purlin site kit for an independent dog groomer. Home, Grooming services, Prices and packages,
 * Gallery, FAQs, and Contact and booking.
 *
 * Every fact here (the address, the telephone number, the hours, the packages) is the fictional business's sample data
 * for the owner to replace. Prices are never invented: a package says its price is set by size and coat, for the owner
 * to fill in. An appointment is only ever a request, and nothing here promises how a dog will behave or what a groom
 * will do for its health.
 */
import type { SiteKit } from '@catalogue/content';
import { kitPage, pageLink, sampleImage, siteKit } from '@catalogue/content-dsl';
import { requestPage } from './request-page';

const NO_LINK = { type: 'none', target: '' };
const NO_IMAGE = { assetId: null, alt: '' };
const PHONE = '(555) 010-0178';
const PHONE_LINK = { type: 'tel', target: '+15550100178' };
const EMAIL = 'hello@paw-and-comb.example';
const EMAIL_LINK = { type: 'email', target: EMAIL };
const DESCRIPTION = '{siteName} is an independent dog groomer in Birchfield: baths, trims and tidy-ups for every coat, booked by request.';

const card = (icon: string, title: string, description: string, linkLabel = '', link: unknown = NO_LINK) => ({ icon, image: NO_IMAGE, title, description, linkLabel, link });
const fact = (label: string, value: string, link: unknown = NO_LINK) => ({
  label,
  value,
  link
});
const step = (icon: string, title: string, description: string) => ({
  icon,
  title,
  description
});
const question = (q: string, a: string) => ({ question: q, answer: a });
const detail = (icon: string, label: string, value: string, link: unknown = NO_LINK) => ({ icon, label, value, link });
const choices = (...labels: string[]) => labels.map((label) => ({ label, value: label }));
const photo = (id: string, caption: string) => ({
  image: sampleImage(id),
  caption,
  action: 'image',
  link: NO_LINK
});

/** A table cell. */
const cell = (text: string) => [{ text }];
const SIZE_TABLE = {
  columns: [
    { id: 'col_size', label: 'Size' },
    { id: 'col_dogs', label: 'Typical dogs' },
    { id: 'col_weight', label: 'Weight' }
  ],
  rows: [
    {
      id: 'row_small',
      cells: {
        col_size: cell('Small'),
        col_dogs: cell('Terriers, shih tzus, bichons'),
        col_weight: cell('Up to about 10 kg')
      }
    },
    {
      id: 'row_medium',
      cells: {
        col_size: cell('Medium'),
        col_dogs: cell('Spaniels, border collies, poodles'),
        col_weight: cell('About 10 to 25 kg')
      }
    },
    {
      id: 'row_large',
      cells: {
        col_size: cell('Large'),
        col_dogs: cell('Retrievers, setters, large doodles'),
        col_weight: cell('Over about 25 kg')
      }
    }
  ]
};

export const PAW_AND_COMB_KIT: SiteKit = siteKit(
  {
    id: 'paw-and-comb',
    name: 'Paw & Comb',
    description: 'A dog grooming salon’s website: it leads with the salon’s hours and grooms by size and coat, then a services list, packages quoted by size and coat, a photo gallery, preparation FAQs and an appointment request form.',
    siteTypes: ['business'],
    tags: ['dog groomer', 'dog grooming', 'pet grooming', 'grooming salon', 'pets', 'packages', 'price list', 'gallery', 'appointments'],
    siteDescription: DESCRIPTION,
    variation: 'neighbourhood',
    pages: [
      kitPage(
        {
          key: 'home',
          title: 'Home',
          route: '/',
          description: 'Dog grooming in Birchfield at {siteName}. Baths, trims and tidy-ups for every coat, by appointment request.',
          inMenu: false
        },
        (b) => [
          b.place('hero.split', {
            eyebrow: 'Dog groomer · Birchfield',
            heading: 'Dog grooming in Birchfield',
            lead: 'Baths, trims and tidy-ups for long and short coats. Tell us your dog’s size and coat and we will suggest the right groom.',
            primaryLabel: 'Request an appointment',
            primaryLink: pageLink('contact'),
            secondaryLabel: 'See prices and packages',
            secondaryLink: pageLink('prices'),
            services: [
              { label: 'Bath and brush', note: 'Any coat', link: pageLink('services'), image: sampleImage('paw-hero') },
              { label: 'Long coats', note: 'Bath, dry and full trim', link: pageLink('services'), image: sampleImage('paw-large') },
              { label: 'Small dogs', note: 'An unhurried first groom', link: pageLink('services'), image: sampleImage('paw-small') },
              { label: 'Trim and tidy', note: 'Nails, ears and paws', link: pageLink('services'), image: sampleImage('paw-finished') }
            ]
          }, { variant: { layout: 'pictures' } }),
          b.place(
            'block.facts',
            {
              heading: 'Where and when',
              headingLevel: 'h2',
              items: [
                fact('Salon', '6 Alder Row, Birchfield'),
                fact('Hours', 'Tue to Sat 9:00 to 17:00, Mon and Sun closed'),
                fact('Telephone', PHONE, PHONE_LINK),
                fact('Booking', 'Send a request and we reply to agree a time')
              ]
            },
            { variant: { tone: 'muted', layout: 'grid' } }
          ),
          b.place('features.grid', {
            eyebrow: 'Grooming',
            heading: 'Choose the groom your dog needs',
            lead: 'Your dog’s size and coat set the time and the price. Not sure which groom? Choose “Not sure” on the form and describe the coat.',
            items: [
              card('droplet', 'Bath and brush', 'A bath, blow-dry and brush-out for any coat.', 'About a bath and brush', pageLink('services')),
              card('scissors', 'Full groom, long coat', 'Bath, dry, trim and finish for long, curly and double coats.', 'About long-coat grooms', pageLink('services')),
              card('brush', 'Full groom, short coat', 'Bath, dry, a tidy trim and finish for short and smooth coats.', 'About short-coat grooms', pageLink('services')),
              card('wind', 'De-shedding treatment', 'Extra brushing and a de-shedding bath for dogs that shed heavily.', 'About de-shedding', pageLink('services')),
              card('paw-print', 'Nails and tidy-up', 'Nail trim, ear clean and a tidy around the eyes and paws, between full grooms.', 'About tidy-ups', pageLink('services'))
            ]
          }, { variant: { layout: 'sticky-split' } }),
          b.place('media.gallery', {
            eyebrow: 'The salon',
            heading: 'Freshly groomed',
            images: [photo('paw-large', 'A large dog, brushed out'), photo('paw-small', 'A small dog after a groom'), photo('paw-table', 'Tools laid out for a groom'), photo('paw-tub', 'Bath time')]
          }, { variant: { tone: 'muted' } }),
          b.place(
            'content.steps',
            {
              eyebrow: 'Before the visit',
              heading: 'How an appointment works',
              lead: 'Sending the form is a request. It does not reserve a time.',
              steps: [
                step('send', 'Send a request', 'Tell us the dog, its size and coat, and the days that suit you.'),
                step('phone-call', 'We reply', 'We agree a time with you. The appointment is confirmed when we do.'),
                step('dog', 'Bring your dog', 'A short walk beforehand lets your dog use the toilet first.'),
                step('check', 'Collect your dog', 'We tell you when it is ready and how the groom went.')
              ],
              actionLabel: 'Request an appointment',
              actionLink: pageLink('contact')
            },
            { variant: { tone: 'inverse' } }
          ),
          b.place('faq.list', {
            eyebrow: 'Questions',
            heading: 'Before you request',
            lead: '',
            items: [
              question('Is the form a confirmed appointment?', 'No. It is a request. We reply to agree a time, and the appointment is confirmed when we have agreed it with you.'),
              question('What if I am not sure which groom to choose?', 'Choose “Not sure” on the form and tell us about the coat. We suggest a groom when we reply.'),
              question('How is the price set?', 'By your dog’s size and coat, and what the groom involves. We agree it with you before we start.'),
              question('What counts as a small, medium or large dog?', 'Small dogs are up to about 10 kg, medium about 10 to 25 kg and large over about 25 kg. A long, curly coat takes longer than a short, smooth one, whatever the size.'),
              question('Do I need to share health details?', 'No. The form does not ask for them. Tell us only what we need to know to handle your dog.')
            ]
          }),
          b.place('cta.banner', {
            eyebrow: 'Appointments',
            heading: 'Ask for a time for your dog',
            lead: 'Send the details and we will reply to agree a time.',
            primaryLabel: 'Request an appointment',
            primaryLink: pageLink('contact'),
            secondaryLabel: 'Call ' + PHONE,
            secondaryLink: PHONE_LINK
          })
        ]
      ),

      kitPage(
        {
          key: 'services',
          title: 'Grooming services',
          route: '/grooming-services/',
          description: 'The baths, full grooms, de-shedding and tidy-ups {siteName} offers, with size guidance by coat.'
        },
        (b) => [
          b.place('intro.page', {
            eyebrow: 'Grooming',
            heading: 'Grooming services',
            lead: 'Each groom, who it suits and what it includes. Long and short coats are priced separately.'
          }),
          b.place(
            'features.grid',
            {
              eyebrow: '',
              heading: 'What we offer',
              lead: '',
              items: [
                card('droplet', 'Bath and brush', 'Best for dogs that are in good coat and need freshening up. A bath, blow-dry and brush-out.', 'Request a bath and brush', pageLink('contact')),
                card('scissors', 'Full groom, long coat', 'Best for long, curly or double coats. Bath, dry, a trim to the shape you ask for, and a finish.', 'Request a long-coat groom', pageLink('contact')),
                card('brush', 'Full groom, short coat', 'Best for short, smooth coats. Bath, dry, a tidy trim and a finish.', 'Request a short-coat groom', pageLink('contact')),
                card('wind', 'De-shedding treatment', 'Best for dogs that shed heavily in season. Extra brushing and a de-shedding bath.', 'Request a de-shed', pageLink('contact')),
                card('paw-print', 'Nails and tidy-up', 'Best between full grooms. A nail trim, ear clean and a tidy around the eyes and paws.', 'Request a tidy-up', pageLink('contact'))
              ]
            },
            { variant: { layout: 'two-columns' } }
          ),
          b.place(
            'data.table',
            {
              eyebrow: 'Size guide',
              heading: 'Which size is my dog?',
              lead: 'A guide, not a rule. Tell us the weight if you know it and we will place your dog.',
              caption: 'Sizes we use to suggest a groom',
              table: SIZE_TABLE,
              rowHeaders: true
            },
            { variant: { tone: 'muted' } }
          ),
          b.place('content.media', {
            eyebrow: 'Preparing',
            heading: 'Before you bring your dog',
            body: ['A little preparation helps the visit go smoothly. None of it is required, and we will tell you anything else when we reply.'],
            points: [
              { text: 'A short walk first, so your dog can use the toilet.' },
              { text: 'Tell us if your dog’s coat is matted: it changes the groom.' },
              {
                text: 'Tell us anything that matters for handling, such as a sore spot or a dislike of the dryer.'
              }
            ],
            image: sampleImage('paw-tools'),
            actionLabel: 'Read the FAQs',
            actionLink: pageLink('faqs'),
            linkLabel: '',
            link: NO_LINK
          }),
          b.place('cta.banner', {
            eyebrow: '',
            heading: 'Found the right groom?',
            lead: 'Send your dog’s size and coat and we will reply to agree a time.',
            primaryLabel: 'Request an appointment',
            primaryLink: pageLink('contact')
          })
        ]
      ),

      kitPage(
        {
          key: 'prices',
          title: 'Prices and packages',
          route: '/prices-and-packages/',
          description: 'How {siteName} prices a groom by size and coat, and what each package includes.'
        },
        (b) => [
          b.place('intro.page', {
            eyebrow: 'Prices',
            heading: 'Prices and packages',
            lead: 'Price depends on your dog’s size and coat. Here is what each package includes.'
          }),
          b.place('pricing.plans', {
            eyebrow: 'Packages',
            heading: 'Three ways to groom',
            lead: 'Each package is priced by your dog’s size and coat.',
            plans: [
              {
                name: 'Fresh-up',
                pricePrefix: '',
                price: 'By size and coat',
                period: '',
                priceNote: 'Per visit',
                description: 'A bath and brush for a dog in good coat.',
                badge: '',
                features: 'Bath and blow-dry\nBrush-out\nNail trim',
                actionLabel: 'Request a fresh-up',
                actionLink: pageLink('contact')
              },
              {
                name: 'Full groom',
                pricePrefix: '',
                price: 'By size and coat',
                period: '',
                priceNote: 'Per visit. Long and short coats are priced separately.',
                description: 'A bath, a trim and a finish for long or short coats.',
                badge: '',
                features: 'Bath and blow-dry\nTrim to the shape you ask for\nNail trim and ear clean\nFinishing spray',
                actionLabel: 'Request a full groom',
                actionLink: pageLink('contact')
              },
              {
                name: 'Groom and de-shed',
                pricePrefix: '',
                price: 'By size and coat',
                period: '',
                priceNote: 'Per visit',
                description: 'A full groom with extra brushing for heavy shedders.',
                badge: '',
                features: 'Everything in a full groom\nDe-shedding bath\nExtra brushing',
                actionLabel: 'Request a groom and de-shed',
                actionLink: pageLink('contact')
              }
            ]
          }),
          b.place(
            'pricing.menu',
            {
              eyebrow: 'Single services',
              heading: 'Priced one by one',
              lead: 'For a groom that is not one of the packages. Long and short coats are listed separately.',
              items: [
                {
                  category: 'Grooms',
                  name: 'Full groom, long coat',
                  price: 'By size',
                  description: 'Bath, dry, trim and finish for long, curly and double coats.',
                  tags: 'Long coat'
                },
                {
                  category: 'Grooms',
                  name: 'Full groom, short coat',
                  price: 'By size',
                  description: 'Bath, dry, a tidy trim and finish for short and smooth coats.',
                  tags: 'Short coat'
                },
                {
                  category: 'Grooms',
                  name: 'Bath and brush',
                  price: 'By size',
                  description: 'A bath, blow-dry and brush-out for any coat.',
                  tags: 'Any coat'
                },
                {
                  category: 'Extras',
                  name: 'De-shedding treatment',
                  price: 'By size',
                  description: 'Extra brushing and a de-shedding bath.',
                  tags: 'Heavy shedders'
                },
                {
                  category: 'Extras',
                  name: 'Nail trim',
                  price: 'Ask us',
                  description: 'On its own or with any groom.',
                  tags: ''
                },
                {
                  category: 'Extras',
                  name: 'Ear clean',
                  price: 'Ask us',
                  description: 'On its own or with any groom.',
                  tags: ''
                }
              ],
              note: 'We price each groom by your dog’s size and coat. A matted coat or a very large dog can change a price, and we say so before we start.'
            },
            { variant: { tone: 'muted' } }
          ),
          b.place('cta.banner', {
            eyebrow: '',
            heading: 'Want a price for your dog?',
            lead: 'Send the size and coat and we will reply with a price to agree.',
            primaryLabel: 'Request an appointment',
            primaryLink: pageLink('contact')
          })
        ]
      ),

      kitPage(
        {
          key: 'gallery',
          title: 'Gallery',
          route: '/gallery/',
          description: 'The salon and freshly groomed dogs at {siteName}.'
        },
        (b) => [
          b.place('intro.page', {
            eyebrow: 'Gallery',
            heading: 'The salon and the dogs',
            lead: 'A look at the salon and a few finished grooms.'
          }),
          b.place('media.gallery', {
            eyebrow: '',
            heading: '',
            images: [
              photo('paw-hero', 'Brushing a terrier on the table'),
              photo('paw-tub', 'Bath time'),
              photo('paw-small', 'A small dog after a groom'),
              photo('paw-large', 'A large dog, brushed out'),
              photo('paw-finished', 'A curly coat, neatly trimmed'),
              photo('paw-table', 'The grooming table')
            ]
          }),
          b.place(
            'content.media',
            {
              eyebrow: 'The salon',
              heading: 'A small, bright salon',
              body: ['One grooming table, a bath and a front desk, in a small shop in Birchfield. Come in during opening hours and have a look.'],
              points: [],
              image: sampleImage('paw-reception'),
              actionLabel: 'Request an appointment',
              actionLink: pageLink('contact'),
              linkLabel: '',
              link: NO_LINK
            },
            { variant: { tone: 'muted', layout: 'media-end' } }
          ),
          b.place('cta.banner', {
            eyebrow: '',
            heading: 'Book a groom for your dog',
            lead: 'Send the details and we will reply to agree a time.',
            primaryLabel: 'Request an appointment',
            primaryLink: pageLink('contact')
          })
        ]
      ),

      kitPage(
        {
          key: 'faqs',
          title: 'FAQs',
          route: '/faqs/',
          description: 'Answers to what people ask before a first visit to {siteName}.'
        },
        (b) => [
          b.place('intro.page', {
            eyebrow: 'Questions',
            heading: 'Before your first visit',
            lead: 'What to know before you request an appointment.'
          }),
          b.place('faq.list', {
            eyebrow: '',
            heading: 'Common questions',
            lead: '',
            items: [
              question('How do I request an appointment?', 'Use the form on the Contact and booking page, or call us. We reply to agree a time, and the appointment is confirmed when we have agreed it.'),
              question('What should I do before the visit?', 'Take your dog for a short walk so it can use the toilet first, and tell us anything that matters for handling.'),
              question('How long does a groom take?', 'It depends on your dog’s size and coat. We tell you when we agree the appointment.'),
              question('Do you groom matted coats?', 'Tell us when you request. A matted coat can change what the groom involves, and we explain the options before we start.'),
              question(
                'What if my dog is nervous?',
                'Tell us in your request. We work at your dog’s pace and may suggest a shorter visit. We cannot promise how a dog will behave, and some dogs do better in smaller steps.'
              ),
              question('How is the price set?', 'By your dog’s size and coat and what the groom involves, agreed with you before we start. The form does not ask for health details.')
            ]
          }),
          b.place(
            'content.text',
            {
              eyebrow: 'Good to know',
              heading: 'Health and handling',
              body: [
                'Grooming is not a treatment, and we cannot give health advice. If your dog has a skin problem or is in pain, speak to your vet first.',
                'If there is something we should know to handle your dog safely, tell us when we reply to your request.'
              ]
            },
            { variant: { tone: 'muted' } }
          ),
          b.place('cta.banner', {
            eyebrow: '',
            heading: 'Another question?',
            lead: 'Call us, or send the details and we will reply.',
            primaryLabel: 'Request an appointment',
            primaryLink: pageLink('contact'),
            secondaryLabel: 'Call ' + PHONE,
            secondaryLink: PHONE_LINK
          })
        ]
      ),

      kitPage(
        {
          key: 'contact',
          title: 'Contact and booking',
          route: '/contact-and-booking/',
          description: 'Request a grooming appointment at {siteName}, or find the salon and its hours.',
          inMenu: false
        },
        (b) =>
          requestPage(b, {
            intro: {
              eyebrow: 'Appointments',
              heading: 'Contact and booking',
              lead: 'Tell us about your dog and the days that suit you. We reply to agree a time: this form does not reserve one.'
            },
            call: {
            heading: 'Rather call?',
            items: [
              detail('phone', 'Telephone', PHONE, PHONE_LINK),
              detail('clock', 'Hours', 'Tue to Sat 9:00 to 17:00, Mon and Sun closed'),
              detail('map-pin', 'Salon', '6 Alder Row, Birchfield'),
              detail('mail', 'Email', EMAIL, EMAIL_LINK)
            ]
          },
            form: {
              eyebrow: '',
              heading: 'Request an appointment',
              lead: 'Not sure of the size or the groom? Choose “Not sure” and we will help. Questions marked * need an answer.',
              fields: [
                {
                  label: 'Your name',
                  name: 'name',
                  type: 'text',
                  required: true,
                  placeholder: '',
                  hint: ''
                },
                {
                  label: 'Telephone',
                  name: 'phone',
                  type: 'tel',
                  required: true,
                  placeholder: '',
                  hint: ''
                },
                {
                  label: 'Email',
                  name: 'email',
                  type: 'email',
                  required: false,
                  placeholder: '',
                  hint: 'Optional'
                },
                {
                  label: 'Size',
                  name: 'size',
                  type: 'select',
                  required: true,
                  placeholder: 'Choose one',
                  options: choices('Small, up to about 10 kg', 'Medium, about 10 to 25 kg', 'Large, over about 25 kg', 'Not sure'),
                  hint: ''
                },
                {
                  label: 'Coat and groom',
                  name: 'service',
                  type: 'select',
                  required: true,
                  placeholder: 'Choose one',
                  options: choices('Bath and brush', 'Full groom, long coat', 'Full groom, short coat', 'De-shedding treatment', 'Nails and tidy-up', 'Package: Fresh-up', 'Package: Full groom', 'Package: Groom and de-shed', 'Not sure'),
                  hint: ''
                },
                {
                  label: 'Preferred day',
                  name: 'preferred-day',
                  type: 'date',
                  required: false,
                  placeholder: '',
                  minDate: 'today',
                  hint: 'A request, not a confirmed time'
                },
                {
                  label: 'Anything we should know',
                  name: 'message',
                  type: 'textarea',
                  required: false,
                  placeholder: '',
                  hint: 'Your dog’s name, breed and coat. Please do not send health records here.'
                }
              ],
              submitLabel: 'Send request',
              endpoint: '',
              accessKey: ''
            },
            next: {
              heading: 'What happens next',
              steps: [
                { icon: 'inbox', title: 'We read the request', description: 'We look at your dog’s size and coat and the groom you chose.' },
                { icon: 'phone-call', title: 'We reply', description: 'We agree a time with you. The appointment is confirmed then.' },
                { icon: 'dog', title: 'You bring your dog', description: 'Come to the salon at the agreed time.' }
              ]
            }
          })
      )
    ]
  },
  {
    header: (b) => [
      b.place('shell.header', {
        siteName: '{siteName}',
        surface: 'sign',
        ctaLabel: 'Request an appointment',
        ctaLink: pageLink('contact'),
        ctaStyle: 'home-secondary',
        notice: 'Birchfield · Tue to Sat 9:00 to 17:00',
        noticeLabel: 'Call ' + PHONE,
        noticeLink: PHONE_LINK
      })
    ],
    footer: (b) => [
      b.place('shell.footer', {
        siteName: '{siteName}',
        tagline: 'Independent dog groomer in Birchfield. Appointment requests are confirmed by us, never by the form.',
        contactHeading: 'Contact',
        contact: [
          { label: PHONE, link: PHONE_LINK },
          { label: EMAIL, link: EMAIL_LINK },
          { label: '6 Alder Row, Birchfield', link: pageLink('contact') },
          { label: 'Tue to Sat 9:00 to 17:00', link: pageLink('contact') },
          { label: 'Request an appointment', link: pageLink('contact') }
        ],
        copyright: '© {year} {siteName}. All rights reserved.'
      })
    ]
  }
);
