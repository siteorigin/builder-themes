/** Service pages start with the same practical questions as a first call. Each stands on its own without photographs. */
import type { ContentBuilder } from '@catalogue/content-dsl';
import { pageLink } from '@catalogue/content-dsl';
import { tok } from '@catalogue/dsl';
import { OPEN_FACTS } from './parts';

/** One page for a single service. The short end of the card tears off with the price on it. */
export function serviceDetail(b: ContentBuilder): string[] {
  return [
    b.place('layout.split', {}, {
      slots: {
        primary: [
          b.text('service-title', 'h1', '{pageTitle}', { name: 'Service', styles: { base: { textStyle: tok('text.display') } } }),
          b.text('service-intro', 'p', 'One room, from a plan you can change with a pair of scissors to a set of drawings a builder can price.', {
            name: 'Introduction', styles: { base: { textStyle: tok('text.lead'), maxWidth: '27em' } }
          }),
          b.link('service-book', pageLink('contact'), 'Ask about your room', 'primary', { name: 'Contact', styles: { base: { alignSelf: 'start' } } })
        ],
        secondary: [
          b.el('estimate', 'div', { name: 'Estimate', styles: {
            base: { layout: 'stack', gap: '0px', background: tok('color.surface'), color: tok('color.text'), border: tok('border.mat'), radius: tok('radius.frame') }
          } }, [
            b.place('block.facts', {
              heading: 'One room', headingLevel: 'h2',
              items: [
                { label: 'Design time', value: 'Three weeks' },
                { label: 'Room plans', value: 'Two to choose from' },
                { label: 'Handover', value: 'Drawings and samples' }
              ]
            }, { overrides: { root: { base: { ...OPEN_FACTS.root.base, paddingBlock: tok('space.xl'), paddingInline: tok('space.lg') } } } }),
            b.el('price-stub', 'div', { name: 'Price', styles: {
              base: {
                layout: 'stack', gap: tok('space.xs'), borderBlockStart: '2px dashed currentColor',
                paddingBlock: tok('space.lg'), paddingInline: tok('space.lg'), color: tok('color.brand')
              }
            } }, [
              b.text('service-price', 'p', 'From $1,900', { name: 'Fee', styles: { base: { textStyle: tok('text.h2') } } }),
              b.text('service-note', 'p', 'We agree a fixed design fee before we start.', { name: 'Terms', styles: { base: { color: tok('color.text') } } })
            ])
          ])
        ]
      },
      overrides: { root: { base: { paddingBlockStart: tok('space.hero') } }, container: { base: { 'var:primaryShare': 7, align: 'center' } } }
    }),
    roomTimetable(b),
    roomQuestions(b)
  ];
}

/** The same timetable and fees belong to the studio and to the individual service layout. */
export const roomTimetable = (b: ContentBuilder) => b.place('data.table', {
  eyebrow: 'From the first visit',
  heading: 'Three weeks, three decisions',
  lead: 'We book the meetings at the start so you have time to try each idea before we draw the next one.',
  caption: '',
  rowHeaders: true,
  shortLabels: true,
  density: 'relaxed',
  highlightLastColumn: true,
  table: {
    columns: ['Week', 'We bring', 'You choose'],
    rows: [
      ['One', 'A card model with two layouts', 'Which way the room works'],
      ['Two', 'Cloth, timber and paint to try at home', 'What looks right in your light'],
      ['Three', 'The final plan and a list of costs', 'What to build now and what can wait']
    ]
  }
}, { variant: { layout: 'split', tone: 'muted' } });

export const roomQuestions = (b: ContentBuilder) => b.place('faq.list', {
  eyebrow: '',
  heading: 'What the fee covers',
  marker: 'chevron',
  startOpen: 'first',
  lead: '',
  items: [
    { question: 'Do we keep the drawings?', answer: 'Yes. We give you the plan, the wall drawings, a list of finishes and a copy of the estimate. You can take them to a builder of your choice.' },
    { question: 'Does that include the building work?', answer: 'The fee pays for the design. You pay separately for furniture, materials and the work on site. We list them separately so you can see where the money goes.' },
    { question: 'Can we do one room at a time?', answer: 'Yes. Tell us what might come next and we’ll mark the places where one room affects another, such as a floor that carries through a doorway.' }
  ]
});

/** A list for a visitor to take with them on paper, or check off on a phone. */
export const visitList = (b: ContentBuilder) => b.place('layout.split', {}, {
  variant: { tone: 'muted' },
  slots: {
    primary: [b.place('block.checklist', {
      heading: 'Before the doorbell rings',
      headingLevel: 'h2',
      lead: 'Bring what you have. We’ll take the measurements.',
      completeLabel: 'Ready for the visit',
      items: [
        { task: 'Choose one place to start', note: 'Where do you have to squeeze past, reach too far or turn on a light?' },
        { task: 'Pick something that stays', note: 'A chair you love tells us more than a folder of pictures.' },
        { task: 'Find an old plan if you have one', note: 'A rough sketch on the back of an envelope works too.' },
        { task: 'Agree a comfortable budget', note: 'A range is enough for the first meeting.' }
      ]
    })],
    secondary: [
      // The two headings share a line: the facts have no card of their own, so they start by the checklist's inset and its border.
      b.place('block.facts', { heading: 'At home with you', headingLevel: 'h2' }, { overrides: { root: { ...OPEN_FACTS.root, base: { ...OPEN_FACTS.root.base, paddingBlockStart: 'calc(var(--so-space-lg) + 1px)' }, phone: { paddingBlockStart: '0px' } } } }),
      b.place('block.callout', {
        heading: 'Start with a call',
        text: 'Tell us about the room. In fifteen minutes we can work out whether a visit would help.',
        actionLabel: 'Arrange a free call',
        actionLink: pageLink('contact')
      }, { variant: { tone: 'inverse' }, overrides: { root: { base: { flexGrow: 1 } } } })
    ]
  },
  overrides: {
    container: { base: { 'var:primaryShare': 6, align: 'stretch', columnGap: tok('space.2xl') }, tablet: { columnGap: tok('space.xl') } },
    secondary: { base: { gap: tok('space.xl') } }
  }
});

export const visitQuestions = (b: ContentBuilder) => b.place('faq.list', {
  eyebrow: '',
  heading: 'Questions about the visit',
  marker: 'chevron',
  lead: '',
  items: [
    { question: 'Should we clear the room?', answer: 'Leave it just as it is. The stack of shoes by the back door is a good clue to where we should put a cupboard.' },
    { question: 'Who should be there?', answer: 'Anyone who uses the room is welcome. If somebody can’t make it, ask them to write down the one thing they would change.' },
    { question: 'What if a visit is difficult?', answer: 'Tell us on the call. We can arrange a video walk-through and agree what you would like us to look at before we meet.' },
    { question: 'Can we stop after the visit?', answer: 'Yes. Once the notes arrive you can make the changes yourself, ask a builder for a quote or come back to us for a design.' }
  ]
}, { variant: { layout: 'columns' } });

export function firstVisit(b: ContentBuilder): string[] {
  return [
    b.place('intro.page', {
      eyebrow: 'Home consultation', heading: '{pageTitle}', titleSize: 'large',
      lead: 'A two-hour visit costs $350. We start with the room you use most and leave you a short list of changes in the order we would make them.'
    }, { variant: { layout: 'split' } }),
    visitList(b),
    visitQuestions(b)
  ];
}
