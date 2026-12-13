/**
 * Paw & Comb: a Purlin site kit for an independent dog groomer. Home, Grooming services, Prices and packages,
 * Gallery, First visit, FAQs, and Contact and booking.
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
    description: 'A local grooming salon with a half-groomed dog on the sign. Browse packages by size and coat, follow a first visit in pictures and choose a dog’s size on the appointment form.',
    siteTypes: ['business'],
    tags: ['dog groomer', 'dog grooming', 'pet grooming', 'grooming salon', 'pets', 'packages', 'price list', 'gallery', 'appointments'],
    sampleSiteName: 'Paw & Comb',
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
            eyebrow: '',
            heading: 'Dog grooming in Birchfield',
            lead: 'Baths, trims and tidy-ups, matched to your dog’s size and coat.',
            primaryLabel: 'Request an appointment',
            primaryLink: pageLink('contact'),
            secondaryLabel: '',
            image: sampleImage('paw-half'),
            services: [
              { label: 'Grooming services', note: 'Baths, trims and tidy-ups', link: pageLink('services') },
              { label: 'See the gallery', note: 'The salon and finished grooms', link: pageLink('gallery') },
              { label: 'First visit', note: 'From hello to collection', link: pageLink('first-visit') },
              { label: 'Packages', note: 'Three ways to groom', link: pageLink('prices') }
            ]
          }, { variant: { tone: 'reversed', layout: 'portrait' }, overrides: { container: { base: { 'var:copyShare': 6 } }, media: { base: { objectPosition: '100% 50%' } } } }),
          b.place(
            'block.facts',
            {
              heading: 'Where and when',
              headingLevel: 'h2',
              items: [
                fact('Salon', '6 Alder Row, Birchfield', pageLink('contact')),
                fact('Hours', 'Tue to Sat 9:00 to 17:00, Mon and Sun closed', pageLink('contact')),
                fact('Telephone', PHONE, PHONE_LINK),
                fact('Booking', 'Ask for a time and we’ll get back to you', pageLink('contact'))
              ]
            },
            { variant: { tone: 'muted', layout: 'grid' } }
          ),
          b.place('features.grid', {
            eyebrow: 'Grooming',
            heading: 'Choose the groom your dog needs',
            lead: 'Your dog’s size and coat set the time and the price. Not sure which groom? Choose “Not sure” on the form and describe the coat.',
            items: [
              card('droplet', 'Bath and brush', 'Any coat.', 'About a bath and brush', pageLink('services')),
              card('scissors', 'Full groom, long coat', 'Long, curly and double coats.', 'About long-coat grooms', pageLink('services')),
              card('brush', 'Full groom, short coat', 'Short and smooth coats.', 'About short-coat grooms', pageLink('services')),
              card('wind', 'De-shedding treatment', 'Dogs that shed heavily.', 'About de-shedding', pageLink('services')),
              card('paw-print', 'Nails and tidy-up', 'Between full grooms.', 'About tidy-ups', pageLink('services'))
            ]
          }, { variant: { layout: 'sticky-split' } }),
          b.place('media.gallery', {
            eyebrow: 'The salon',
            heading: 'Where the grooming happens',
            images: [photo('paw-tub', 'Bath time'), photo('paw-trim', 'A trim on the table'), photo('paw-reception', 'The front desk'), photo('paw-tools', 'Comb and scissors')]
          }, { variant: { tone: 'muted', layout: 'lead' } }),
          b.place('faq.list', {
            eyebrow: 'Questions',
            heading: 'Before you request',
            actionLabel: 'More questions about grooming',
            actionLink: pageLink('faqs'),
            lead: '',
            items: [
              question('Is the form a confirmed appointment?', 'No. We’ll reply to agree a time with you and confirm the appointment.'),
              question('What if I am not sure which groom to choose?', 'Choose “Not sure” on the form and tell us about the coat. We suggest a groom when we reply.'),
              question('How is the price set?', 'By your dog’s size and coat, and what the groom involves. We agree it with you before the groom.'),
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
            heading: 'Grooming services', image: sampleImage('paw-tub'),
            lead: 'Each groom, who it suits and what it includes. Long and short coats are priced separately.'
          }, { variant: { layout: 'centered' }, overrides: { image: { base: { objectPosition: '50% 22%' } } } }),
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
              lead: 'These sizes help us set aside enough time. A rough weight is fine if you’re unsure.',
              caption: 'Sizes we use to suggest a groom',
              table: SIZE_TABLE,
              rowHeaders: true
            },
            { variant: { tone: 'muted' } }
          ),
          b.place('content.media', {
            eyebrow: 'Preparing',
            heading: 'Before you bring your dog',
            body: ['Let us know what your dog is used to. We’ll talk through the groom and the cost before we start.'],
            points: [
              { text: 'A short walk first, so your dog can use the toilet.' },
              { text: 'Let us know if the coat is matted so we can discuss the options.' },
              {
                text: 'Tell us anything that matters for handling, such as a sore spot or a dislike of the dryer.'
              }
            ],
            image: sampleImage('paw-tools'),
            actionLabel: 'Follow a first visit',
            actionLink: pageLink('first-visit'),
            linkLabel: 'Read the FAQs',
            link: pageLink('faqs')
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
            eyebrow: 'Packages',
            heading: 'Grooming packages', image: sampleImage('paw-finished'),
            lead: 'Your dog’s size, coat and its condition set the price. We agree it with you before the groom.'
          }, { variant: { layout: 'framed' }, overrides: { image: { base: { objectPosition: '50% 18%' } } } }),
          b.place('pricing.plans', {
            eyebrow: '',
            heading: 'Three ways to groom',
            lead: '',
            plans: [
              {
                name: 'Fresh-up',
                pricePrefix: '',
                price: '',
                period: '',
                priceNote: '',
                description: 'A bath and brush for a dog in good coat.',
                badge: '',
                features: 'Bath and blow-dry\nBrush-out\nNail trim',
                actionLabel: 'Request a fresh-up',
                actionLink: pageLink('contact')
              },
              {
                name: 'Full groom',
                pricePrefix: '',
                price: '',
                period: '',
                priceNote: '',
                description: 'A bath, a trim and a finish for long or short coats.',
                badge: '',
                features: 'Bath and blow-dry\nTrim to the shape you ask for\nNail trim and ear clean\nFinishing spray',
                actionLabel: 'Request a full groom',
                actionLink: pageLink('contact')
              },
              {
                name: 'Groom and de-shed',
                pricePrefix: '',
                price: '',
                period: '',
                priceNote: '',
                description: 'A full groom with extra brushing for heavy shedders.',
                badge: '',
                features: 'Everything in a full groom\nDe-shedding bath\nExtra brushing',
                actionLabel: 'Request a de-shed',
                actionLink: pageLink('contact')
              }
            ]
          }),
          b.place(
            'pricing.menu',
            {
              eyebrow: 'Single services',
              heading: 'Or one thing at a time',
              lead: 'For a groom that is not one of the packages.',
              items: [
                {
                  category: 'Grooms',
                  name: 'Full groom, long coat',
                  price: '',
                  description: 'Bath, dry, trim and finish for long, curly and double coats.',
                  tags: 'Long coat'
                },
                {
                  category: 'Grooms',
                  name: 'Full groom, short coat',
                  price: '',
                  description: 'Bath, dry, a tidy trim and finish for short and smooth coats.',
                  tags: 'Short coat'
                },
                {
                  category: 'Grooms',
                  name: 'Bath and brush',
                  price: '',
                  description: 'A bath, blow-dry and brush-out for any coat.',
                  tags: 'Any coat'
                },
                {
                  category: 'Extras',
                  name: 'De-shedding treatment',
                  price: '',
                  description: 'Extra brushing and a de-shedding bath.',
                  tags: 'Heavy shedders'
                },
                {
                  category: 'Extras',
                  name: 'Nail trim',
                  price: '',
                  description: 'On its own or with any groom.',
                  tags: ''
                },
                {
                  category: 'Extras',
                  name: 'Ear clean',
                  price: '',
                  description: 'On its own or with any groom.',
                  tags: ''
                }
              ],
              note: ''
            },
            { variant: { tone: 'muted' } }
          ),
          b.place('cta.banner', {
            eyebrow: '',
            heading: 'Want a price for your dog?',
            lead: 'Send the size and coat and we will reply with a price to agree.',
            primaryLabel: 'Request a price',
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
            lead: 'One table, one bath and a window on the street, for long, curly, double and short coats.'
          }, { variant: { layout: 'centered' } }),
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
          }, { variant: { layout: 'lead' } }),
          b.place(
            'content.media',
            {
              eyebrow: 'The salon',
              heading: 'The shop on Alder Row',
              body: ['A grooming table, a bath and a front desk, with a window on the street. Come in during opening hours and have a look.'],
              points: [],
              image: sampleImage('paw-reception'),
              actionLabel: 'Request an appointment',
              actionLink: pageLink('contact'),
              linkLabel: '',
              link: NO_LINK
            },
            { variant: { tone: 'muted', layout: 'media-end' } }
          ),
          b.place('features.grid', {
            eyebrow: 'Around the salon',
            heading: 'What your dog will meet',
            lead: 'One dog on the table at a time, from the door to the finishing brush.',
            items: [
              card('droplet', 'The bath', 'Waist-high, with a hand shower and warm water.', '', NO_LINK),
              card('scissors', 'The table', 'A steady, non-slip table where the brushing and trimming happen.', '', NO_LINK),
              card('wind', 'The dryer', 'Used by hand. Tell us if your dog dislikes it.', '', NO_LINK)
            ]
          }),
          b.place('cta.banner', {
            eyebrow: '',
            heading: 'Ask about a groom for your dog',
            lead: 'Send the details and we will reply to agree a time.',
            primaryLabel: 'Request an appointment',
            primaryLink: pageLink('contact')
          })
        ]
      ),

      kitPage(
        {
          key: 'first-visit',
          title: 'First visit',
          route: '/first-visit/',
          description: 'See how a first appointment at {siteName} works, from meeting the groomer to collecting your dog on Alder Row.'
        },
        (b) => [
          b.place('content.steps-media', {
            eyebrow: 'First visit',
            heading: 'A first groom on Alder Row',
            headingLevel: 'h1',
            lead: 'Every dog has a different routine. Tell us about yours and we’ll agree what to do together.',
            steps: [
              { title: 'Say hello', description: 'Meet us at the front desk with your dog on a lead. Tell us which parts of a groom are familiar and which are new.', image: sampleImage('paw-reception') },
              { title: 'Talk through the coat', description: 'We look at the length and condition together. Show us what you’d like to keep, especially around the face and feet.', image: sampleImage('paw-hero') },
              { title: 'Agree the groom', description: 'We explain the options, price and timing before we start. If a shorter first visit makes sense, we’ll talk that through too.', image: sampleImage('paw-trim') },
              { title: 'Come back for collection', description: 'We agree a time with you. When you collect your dog, we can show you the brush we used and talk about the next trim.', image: sampleImage('paw-finished') }
            ]
          }),
          b.place('content.checklist', {
            eyebrow: 'Getting ready',
            heading: 'Before you come in',
            lead: 'A few things to think about once we’ve confirmed your appointment.',
            progressStyle: 'comb',
            items: [
              { title: 'Pick a picture', detail: 'If there’s a length or a shape you like, bring a photo to show us.', linkLabel: 'Look through the gallery', link: pageLink('gallery') },
              { title: 'Think about your usual routine', detail: 'What brush do you use? How does your dog feel about the bath and dryer?' },
              { title: 'Allow time for a short walk', detail: 'Come to the front desk with your dog on a lead.' },
              { title: 'Check your collection number', detail: 'Leave a phone number you can answer while your dog is here.' }
            ],
            actionLabel: 'Questions about the visit?',
            actionLink: pageLink('faqs')
          }, { variant: { tone: 'muted' } }),
          b.place('cta.banner', {
            eyebrow: '6 Alder Row, Birchfield',
            heading: 'Tell us about your dog',
            lead: 'Call the salon Tuesday to Saturday, 9:00 to 17:00, or ask for a time online.',
            primaryLabel: 'Request an appointment',
            primaryLink: pageLink('contact'),
            secondaryLabel: 'Call ' + PHONE,
            secondaryLink: PHONE_LINK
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
            heading: 'Grooming questions',
            lead: 'Choosing a groom, agreeing the price and getting ready for a visit.',
            actionLabel: 'See a first visit',
            actionLink: pageLink('first-visit')
          }, { variant: { layout: 'centered' } }),
          b.place('faq.list', {
            eyebrow: '',
            heading: 'On the day',
            lead: 'Come on a lead, after a short walk. Bring a favourite treat, and tell us about sore spots or worries when you arrive.',
            items: [
              question('How do I request an appointment?', 'Use the form on the Contact and booking page, or call us. We’ll reply to agree a time and confirm the appointment.'),
              question('What should I do before the visit?', 'Take your dog for a short walk so it can use the toilet first, and tell us anything that matters for handling.'),
              question('How long does a groom take?', 'It depends on your dog’s size and coat. We tell you when we agree the appointment.'),
              question('Do you groom matted coats?', 'Tell us when you request. A matted coat can change what the groom involves, and we explain the options first.'),
              question(
                'What if my dog is nervous?',
                'Tell us in your request. We work at your dog’s pace and may suggest a shorter visit. We cannot promise how a dog will behave, and some dogs do better in smaller steps.'
              ),
              question('How is the price set?', 'By your dog’s size and coat and what the groom involves, agreed with you first. The form does not ask for health details.')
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
              lead: 'Tell us about your dog and the days that suit you. We’ll reply to suggest a time and agree the groom before confirming.'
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
            object: { frame: 'dogs' },
            form: {
              fields: [
                {
                  label: 'How big is your dog?',
                  name: 'size',
                  type: 'choice',
                  required: true,
                  options: [
                    { id: 'dog-small', label: 'Small, up to about 10 kg', value: 'Small, up to about 10 kg' },
                    { id: 'dog-medium', label: 'Medium, about 10 to 25 kg', value: 'Medium, about 10 to 25 kg' },
                    { id: 'dog-large', label: 'Large, over about 25 kg', value: 'Large, over about 25 kg' },
                    { id: 'dog-unsure', label: 'Not sure', value: 'Not sure' }
                  ],
                  hint: 'A guess is fine. Questions marked * need an answer.'
                },
                {
                  label: 'Dog’s name',
                  name: 'dog_name',
                  type: 'text',
                  required: false,
                  placeholder: '',
                  hint: ''
                },
                {
                  label: 'Coat and groom',
                  name: 'service',
                  type: 'select',
                  required: true,
                  placeholder: 'Choose one',
                  options: choices('Bath and brush', 'Full groom, long coat', 'Full groom, short coat', 'De-shedding treatment', 'Nails and tidy-up', 'Nail trim', 'Ear clean', 'Package: Fresh-up', 'Package: Full groom', 'Package: Groom and de-shed', 'Not sure'),
                  hint: ''
                },
                {
                  label: 'First time here?',
                  name: 'first_visit',
                  type: 'select',
                  required: false,
                  placeholder: 'Choose one',
                  options: choices('First groom', 'New to this salon', 'Returning dog')
                },
                {
                  label: 'About your dog',
                  name: 'message',
                  type: 'textarea',
                  required: false,
                  placeholder: '',
                  hint: 'Tell us about the coat and the cut you have in mind. Leave out health records.'
                },
                {
                  label: 'Preferred day',
                  name: 'preferred-day',
                  type: 'date',
                  required: false,
                  placeholder: '',
                  minDate: 'today',
                  hint: 'We’ll agree the appointment with you.'
                },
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
                }
              ],
              submitLabel: 'Send request',
              endpoint: '',
              accessKey: ''
            }
        })
      )
    ]
  },
  {
    header: (b) => [
      b.place('shell.header', {
        siteName: '{siteName}',
        arrangement: 'centered',
        links: [
          { label: 'Grooms', link: pageLink('services') },
          { label: 'Packages', link: pageLink('prices') },
          { label: 'Gallery', link: pageLink('gallery') },
          { label: 'First visit', link: pageLink('first-visit') },
          { label: 'FAQs', link: pageLink('faqs') }
        ],
        surface: 'sign',
        ctaLabel: 'Request an appointment',
        ctaLink: pageLink('contact'),
        ctaStyle: 'home-secondary',
        noticeLabel: 'Call ' + PHONE,
        noticeLink: PHONE_LINK
      })
    ],
    footer: (b) => [
      b.place('shell.footer', {
        siteName: '{siteName}',
        tagline: 'Baths, brushes and trims on Alder Row in Birchfield. We’ll agree the time with you when you ask.',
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
