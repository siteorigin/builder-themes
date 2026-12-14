/**
 * A special is an offer with a service, a price and a unit. A stop or a day is written as the kitchen says it.
 * The board and the slip read the same entry. Neither guesses at availability from the date of publication.
 */
import { tok } from '@catalogue/dsl';
import { collectionLayout, collectionLink } from '@catalogue/content-dsl';
import { archiveLoop, neighbours, TAP_TARGET } from './parts';

export const SPECIAL_FIELDS = {
  service: { type: 'string', label: 'When and where', default: '', description: 'For example, Friday at the brewery yard or Weekend lunch.' },
  price: { type: 'string', label: 'Price', default: '', description: 'Include the currency. Leave blank to hide the price and its unit.' },
  unit: { type: 'string', label: 'Price unit', default: '', description: 'For example, For two or Per box.' }
};

export const SPECIAL_LAYOUT = collectionLayout(
  {
    id: 'special',
    name: 'House special',
    description: 'An order slip with the dish, picture and price, followed by the full story. Reads the service, price and unit fields of a specials board.',
    tags: ['food', 'prices', 'restaurant', 'food truck', 'specials'],
    target: 'entry',
    kind: 'structured'
  },
  (b) => {
    const slip = b.place('pricing.special', {
      eyebrow: '',
      service: { $entry: 'field.service' },
      heading: { $entry: 'title' },
      headingLevel: 'h1',
      lead: { $entry: 'excerpt' },
      image: { $entry: 'featuredImage' },
      price: { $entry: 'field.price' },
      unit: { $entry: 'field.unit' }
    }, { variant: { layout: 'slip' } });
    const details = b.el('details', 'div', {
      name: 'Details',
      styles: { base: { paddingInline: tok('container.gutter'), paddingBlockEnd: tok('space.xl') } }
    }, [
      b.el('column', 'div', {
        name: 'Reading column',
        styles: { base: { layout: 'stack', width: 'fill', maxWidth: tok('container.reading'), marginInline: 'auto', gap: tok('space.md'), align: 'start' } }
      }, [
        b.rich('body', { $entry: 'body' }, { name: 'Description', when: { $entry: 'body' } }),
        b.link('up', collectionLink('specials'), 'All specials', 'link', { name: 'Back to the board', styles: { customCss: TAP_TARGET } })
      ])
    ]);
    return [b.el('article', 'article', { name: 'Special' }, [slip, details, neighbours(b)])];
  }
);

export const SPECIALS_LAYOUT = collectionLayout(
  {
    id: 'specials',
    name: 'Specials board',
    description: 'A row for every special, with the service, serving size and price on the board. Select a dish to see its picture and details.',
    tags: ['menu', 'weekly menu', 'food', 'offers', 'specials', 'archive'],
    target: 'archive',
    kind: 'structured'
  },
  (b) => {
    // The price sits on a tear-off end. On narrow screens it folds under the dish, keeping its unit.
    const entry = b.el('special', 'article', {
      name: 'Special',
      link: { $item: 'entryLink' },
      ariaLabel: { $item: 'title' },
      interactionGroup: true,
      styles: {
        base: {
          layout: 'row', align: 'center', justify: 'space-between', gap: tok('space.lg'), paddingBlock: tok('space.lg'),
          borderBlockStart: '2px solid currentColor', customCss: 'overflow-wrap: anywhere'
        },
        phone: { layout: 'stack', align: 'stretch', gap: tok('space.md') }
      }
    }, [
      b.el('dish', 'div', { name: 'Dish', styles: { base: { layout: 'stack', gap: tok('space.xs'), minWidth: '0px' } } }, [
        b.text('service', 'p', { $item: 'field.service' }, {
          name: 'When and where', when: { $item: 'field.service' },
          styles: { textStyle: tok('text.eyebrow'), color: tok('color.brand') }
        }),
        b.text('title', 'h2', { $item: 'title' }, {
          name: 'Dish name',
          styles: {
            base: { textStyle: tok('text.h2'), textDecorationLine: 'underline', textDecorationColor: tok('color.border'), textDecorationThickness: '1px', customCss: 'text-wrap: balance; text-underline-offset: 0.13em' },
            'base:groupHover': { textDecorationColor: tok('color.brand'), textDecorationThickness: '2px' }
          }
        }),
        b.text('details', 'p', { $item: 'excerpt' }, { name: 'Description', when: { $item: 'excerpt' }, styles: { textStyle: tok('text.body') } })
      ]),
      b.el('stub', 'div', {
        name: 'Price stub', when: { $item: 'field.price' },
        styles: {
          base: {
            layout: 'stack', align: 'stretch', textAlign: 'center',
            borderInlineStart: '1px dashed currentColor', paddingInlineStart: tok('space.lg'), minWidth: '0px', customCss: 'flex: 0 0 26%'
          },
          phone: {
            borderInlineStart: 'none', paddingInlineStart: '0px', borderBlockStart: '1px dashed currentColor', paddingBlockStart: tok('space.sm'),
            customCss: 'flex: auto'
          }
        }
      }, [
        // Plain text, not a Stat card: the whole row is the dish's link, so nothing inside it may place links or controls.
        b.el('reading', 'p', {
          name: 'Price and unit',
          styles: {
            base: {
              layout: 'row', wrap: true, align: 'baseline', justify: 'center', columnGap: tok('space.xs'), rowGap: tok('space.2xs'),
              customCss: 'font-variant-numeric: lining-nums tabular-nums'
            },
            phone: { justify: 'space-between' }
          }
        }, [
          // A range of figures alone (10–12) keeps its order on a right-to-left site: its direction is its own text's.
          b.text('price', 'span', { $item: 'field.price' }, {
            name: 'Price', styles: { textStyle: tok('text.h2'), color: tok('color.brand'), customCss: 'unicode-bidi: plaintext' }
          }),
          b.text('unit', 'span', { $item: 'field.unit' }, {
            name: 'Price unit', when: { $item: 'field.unit' }, styles: { textStyle: tok('text.small'), color: tok('color.muted') }
          })
        ])
      ])
    ]);
    return [
      b.el('board', 'section', { name: 'Specials board', styles: { base: { paddingInline: tok('container.gutter'), paddingBlockEnd: tok('space.2xl') } } }, [
        b.el('rows', 'div', {
          name: 'Specials', styles: { base: { width: 'fill', maxWidth: tok('container.content'), marginInline: 'auto', borderBlockEnd: '2px solid currentColor' } }
        }, [archiveLoop(b, 'specials-loop', 'Specials on this page', [entry])])
      ])
    ];
  }
);
