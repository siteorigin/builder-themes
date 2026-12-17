/**
 * The Studio kit's page for one project: the window split down the middle, with each room's picture on the side its row
 * asks for and the words on the other, then the last picture across the whole window, the way to get in touch and the
 * next project. Its collection declares the fields it reads (PROJECT_FIELDS); what a project leaves empty is not there.
 */
import type { GraphNode, ResponsiveStyles } from '@shared/types';
import { tok } from '@catalogue/dsl';
import type { ContentBuilder } from '@catalogue/content-dsl';
import { collectionLayout, pageLink } from '@catalogue/content-dsl';
import { ACROSS } from '../content-styles';

const words = (label: string, more: Record<string, unknown> = {}) => ({ type: 'string' as const, label, default: '', ...more });
const NO_PICTURE = { assetId: null, alt: '' };

/** What a project keeps besides its title, its first picture and its summary. */
export const PROJECT_FIELDS = {
  detail: words('What and where', { description: '“Family house, Millbrook”. Under the title on the Work page and on the project’s own.' }),
  beside: words('Text beside the first picture', { multiline: true }),
  rooms: {
    type: 'list' as const,
    label: 'Rooms',
    itemLabel: 'Room',
    titleField: 'title',
    default: [],
    fields: {
      image: { type: 'image' as const, label: 'Picture', default: NO_PICTURE },
      title: words('Heading'),
      text: words('Text', { multiline: true }),
      pictureAfter: { type: 'boolean' as const, label: 'Picture on the right', default: false }
    }
  },
  lastPicture: { type: 'image' as const, label: 'Last picture', default: NO_PICTURE, description: 'A wide one: it fills the window from side to side.' },
  lastTitle: words('Heading under the last picture'),
  lastText: words('Text under the last picture', { multiline: true }),
  moreLabel: words('Link under the last picture'),
  moreLink: { type: 'link' as const, label: 'Where that link goes', default: { type: 'none' as const, target: '' } }
};

/** Daylight grounds, mixed from the look's own colors so they warm toward evening in every look. */
export const DAYLIGHT = {
  cool: 'color-mix(in srgb, var(--so-color-on-inverse) 45%, white)',
  warm: 'color-mix(in srgb, var(--so-color-on-inverse) 84%, var(--so-color-accent))'
};
export const PHOTO = { width: 'fill', objectFit: 'cover', radius: '0px' } as const;
/** From the window's edge to the page's, so words in half a window still start or stop where the header does. */
const PAGE_EDGE = 'max(var(--so-container-gutter), calc((100vw - var(--so-container-content)) / 2))';
const LEAD = { base: { textStyle: tok('text.lead'), maxWidth: '26em', customCss: 'text-wrap: balance' } } as const;

/** The way to get in touch, across the whole window: the last thing on the Work page and after every project. */
const ASK = { title: 'Have a project in mind?', lead: 'Tell us which rooms you want to change and when you hope to start. We reply within two working days.' };
export const invitation = (b: ContentBuilder, { title, lead } = ASK) =>
  b.el('start', 'section', { name: 'Invitation', styles: { base: { background: DAYLIGHT.warm, color: tok('color.inverse') } } }, [
    b.el('start-inner', 'div', { name: 'Content', styles: { base: { ...ACROSS, layout: 'stack', align: 'center', textAlign: 'center', gap: tok('space.md'), paddingBlock: tok('space.section') } } }, [
      b.text('start-title', 'h2', title, { name: 'Heading', styles: { base: { textStyle: tok('text.h2') } } }),
      b.text('start-lead', 'p', lead, { name: 'Lead', styles: { base: { textStyle: tok('text.lead'), maxWidth: '26em', customCss: 'text-wrap: balance' } } }),
      b.link('start-link', pageLink('contact'), 'Start a project', 'primary', { name: 'Button', styles: { base: { marginBlockStart: tok('space.xs'), background: tok('color.inverse'), color: tok('color.on-inverse') } } })
    ])
  ]);

/** Half the window a picture and half words, with no space round either. `side` is the picture's; a phone puts it first. */
function halves(b: ContentBuilder, id: string, name: string, side: 'start' | 'end', ground: string, picture: unknown, height: ResponsiveStyles, say: string[], only?: Record<string, unknown>): string {
  const [pictureColumn, wordsColumn, inner, outer] = side === 'start' ? [1, 2, 'start', 'end'] : [2, 1, 'end', 'start'];
  return b.el(id, 'section', { name, ...only, styles: { base: { layout: 'grid', gridTemplate: 'minmax(0, 1fr) minmax(0, 1fr)', align: 'stretch', background: ground, color: tok('color.inverse') }, phone: { layout: 'stack', align: 'stretch' } } }, [
    b.image(`${id}-picture`, picture as never, { name: 'Picture', when: picture as never, styles: {
      ...height,
      base: { ...PHOTO, ...height.base, customCss: `grid-row: 1; grid-column: ${pictureColumn}` },
      phone: { height: 'auto', minHeight: '0px', maxHeight: 'none', aspectRatio: '1/1' }
    } }),
    b.el(`${id}-words`, 'div', { name: 'Words', styles: {
      base: { layout: 'stack', align: 'start', justify: 'center', gap: tok('space.md'), paddingBlock: tok('space.2xl'), customCss: `grid-row: 1; grid-column: ${wordsColumn}; padding-inline-${inner}: var(--so-space-3xl); padding-inline-${outer}: ${PAGE_EDGE}` },
      tablet: { customCss: `padding-inline-${inner}: var(--so-space-2xl)` },
      phone: { paddingBlockStart: tok('space.xl'), paddingBlockEnd: tok('space.section'), customCss: 'padding-inline: var(--so-container-gutter)' }
    } }, say)
  ]);
}

export const ROOMS_LAYOUT = collectionLayout(
  {
    id: 'rooms',
    name: 'Room by room',
    description: 'One project in large pictures: half the window each, changing sides from room to room, then the last one from edge to edge. An invitation and the next project follow.',
    tags: ['project', 'portfolio', 'case study', 'work', 'interior', 'architecture', 'photography'],
    target: 'entry',
    kind: 'structured'
  },
  (b) => {
    const opening = halves(b, 'opening', 'Opening', 'start', DAYLIGHT.cool, { $entry: 'featuredImage' },
      { base: { height: 'calc(100svh - 76px)', minHeight: '30rem', maxHeight: '60rem', objectPosition: '22% 50%' }, tablet: { height: '75vw' } }, [
        b.el('name', 'div', { name: 'Title and place', styles: { base: { layout: 'stack', gap: tok('space.xs') } } }, [
          b.text('title', 'h1', { $entry: 'title' }, { name: 'Title', styles: { base: { textStyle: tok('text.h1') } } }),
          b.text('detail', 'p', { $entry: 'field.detail' }, { name: 'What and where', when: { $entry: 'field.detail' }, styles: { base: { textStyle: tok('text.body'), customCss: 'text-wrap: balance' } } })
        ]),
        b.text('excerpt', 'p', { $entry: 'excerpt' }, { name: 'Summary', when: { $entry: 'excerpt' }, styles: LEAD }),
        b.text('beside', 'p', { $entry: 'field.beside' }, { name: 'Text', when: { $entry: 'field.beside' }, styles: LEAD })
      ]);

    // A row is drawn one way or the other, by the choice on its room.
    const room = (side: 'start' | 'end') => halves(b, `room-${side}`, side === 'end' ? 'Room, picture on the right' : 'Room, picture on the left', side, side === 'end' ? DAYLIGHT.cool : DAYLIGHT.warm, { $item: 'image' },
      { base: { height: '50vw', minHeight: '30rem', maxHeight: '46rem', objectPosition: side === 'end' ? '22% 50%' : '50% 70%' } }, [
        b.text(`room-${side}-title`, 'h2', { $item: 'title' }, { name: 'Heading', when: { $item: 'title' }, styles: { base: { textStyle: tok('text.h2'), customCss: 'text-wrap: balance' } } }),
        b.text(`room-${side}-text`, 'p', { $item: 'text' }, { name: 'Text', when: { $item: 'text' }, styles: LEAD })
      ], side === 'end' ? { when: { $item: 'pictureAfter' } } : { unless: { $item: 'pictureAfter' } });
    (b.nodes as Record<string, GraphNode>).rooms = { id: 'rooms', kind: 'repeat', name: 'Rooms', list: { $entry: 'field.rooms' }, children: [room('start'), room('end')] } as GraphNode;

    const last = b.el('last', 'section', { name: 'Last picture', collapseEmpty: true, styles: { base: { background: tok('color.inverse'), color: tok('color.on-inverse') } } }, [
      b.image('last-picture', { $entry: 'field.lastPicture' }, { name: 'Picture', when: { $entry: 'field.lastPicture' }, styles: { base: { ...PHOTO, aspectRatio: '2/1', maxHeight: 'calc(100svh - 76px)' }, phone: { aspectRatio: '1/1', maxHeight: 'none' } } }),
      // The text starts where the words of a room with its picture on the left do.
      b.el('last-words', 'div', { name: 'Words', when: { $entry: 'field.lastTitle' }, styles: { base: { ...ACROSS, layout: 'grid', gridTemplate: 'minmax(0, 1fr) minmax(0, 1fr)', align: 'baseline', paddingBlock: tok('space.3xl') }, phone: { layout: 'stack', align: 'stretch', gap: tok('space.md'), paddingBlockStart: tok('space.xl'), paddingBlockEnd: tok('space.section') } } }, [
        b.text('last-title', 'h2', { $entry: 'field.lastTitle' }, { name: 'Heading', styles: { base: { textStyle: tok('text.h2'), customCss: 'text-wrap: balance' } } }),
        b.el('last-more', 'div', { name: 'Text and link', styles: { base: { layout: 'stack', align: 'start', gap: tok('space.sm'), paddingInlineStart: tok('space.3xl') }, tablet: { paddingInlineStart: tok('space.2xl') }, phone: { paddingInlineStart: '0px' } } }, [
          b.text('last-text', 'p', { $entry: 'field.lastText' }, { name: 'Text', when: { $entry: 'field.lastText' }, styles: LEAD }),
          b.link('last-link', { $entry: 'field.moreLink' }, { $entry: 'field.moreLabel' }, 'text', { icon: 'arrow-right', iconPosition: 'end', name: 'Link', when: { $entry: 'field.moreLabel' }, styles: { base: { color: tok('color.on-inverse'), minHeight: '44px' } } })
        ])
      ])
    ]);

    const step = { base: { textStyle: tok('text.h3'), minHeight: '44px', align: 'center', color: tok('color.inverse'), customCss: 'display: inline-flex' } } as const;
    const onward = b.el('onward', 'nav', { name: 'More work', ariaLabel: { $entry: 'entryNavLabel' }, styles: { base: { background: DAYLIGHT.cool } } }, [
      b.el('onward-inner', 'div', { name: 'Links', styles: { base: { ...ACROSS, layout: 'row', wrap: true, justify: 'space-between', align: 'center', columnGap: tok('space.xl'), rowGap: tok('space.sm'), paddingBlock: tok('space.xl') } } }, [
        b.link('all-work', pageLink('work'), 'All work', 'plain', { name: 'All work', styles: step }),
        b.link('next', { $entry: 'nextEntry' }, { $entry: 'nextEntry.title' }, 'plain', { name: 'Next project', icon: 'arrow-right', iconPosition: 'end', ariaLabel: { $entry: 'nextEntry.label' }, when: { $entry: 'nextEntry' }, styles: step }),
        // The last project leads back to the one before it.
        b.link('previous', { $entry: 'prevEntry' }, { $entry: 'prevEntry.title' }, 'plain', { name: 'Previous project, after the last', icon: 'arrow-left', iconPosition: 'start', ariaLabel: { $entry: 'prevEntry.label' }, when: { $entry: 'prevEntry' }, unless: { $entry: 'nextEntry' }, styles: step })
      ])
    ]);
    return [opening, 'rooms', last, invitation(b), onward];
  }
);
