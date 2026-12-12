/**
 * The page of one person: a practitioner, instructor, stylist or trainer. The inner-page opening (their role, name
 * and a short introduction in the soft inset panel, under a breadcrumb back to the index), then a 4:5 portrait in a
 * rounded frame beside the supplied details (focus, qualifications, languages, where they work), their biography and
 * one next step. A person with no portrait, or none of the details, still reads as a whole page:
 * the text takes the width the portrait leaves, and an unfilled detail has no label. Qualifications appear only when
 * the owner has supplied them.
 */
import { tok } from '@catalogue/dsl';
import { collectionLayout, pageLink } from '@catalogue/content-dsl';
import { entry, nextStep, plainFact, READING, WIDTH } from './parts';

/** How one look of the page differs: its opening's layout, and whether the portrait is in the opening or beside the words. */
interface Look {
  id: string;
  name: string;
  description: string;
  opening: 'default' | 'media-start' | 'split' | 'centered';
  portrait: 'opening' | 'beside' | 'round';
  /** Whether it shows languages and where they work as well as areas of focus and qualifications. */
  full?: boolean;
  /** The people after this one: the heading over them and how the team section sets them. */
  others: { heading: string; layout: 'default' | 'roster' | 'open' | 'centered' };
}

const personEntry = (look: Look) => collectionLayout(
  {
    id: look.id,
    name: look.name,
    description: look.description,
    tags: ['person', 'practitioner', 'team', 'instructor', 'stylist', 'trainer', 'profile', 'biography'],
    target: 'entry',
    kind: 'structured'
  },
  (b) => {
    const centred = look.portrait === 'round';
    const portrait = look.portrait === 'opening' ? '' : centred ? b.image('portrait-image', entry('featuredImage'), { name: 'Portrait picture', when: entry('featuredImage'), styles: { base: { width: '18rem', aspectRatio: '1/1', objectFit: 'cover', radius: tok('radius.pill'), marginInline: 'auto', customCss: 'object-position: 50% 18%; max-width: 100%; border-width: 6px; border-style: solid; border-color: var(--so-color-background); margin-block-start: calc(-1 * var(--so-space-3xl))' }, phone: { width: '13rem', customCss: 'margin-block-start: calc(-1 * var(--so-space-2xl))' } } }) : b.el('portrait', 'figure', { name: 'Portrait', when: entry('featuredImage'), styles: { base: { width: 'fill', maxWidth: '24rem', marginInline: '0', flexShrink: 0 }, phone: { maxWidth: 'none' }, desktop: { width: '38%', maxWidth: '26rem' } } }, [
      // On a phone the portrait runs the column's width in a landscape 4:3 crop held to the face, so it neither strands a
      // narrow frame at the start of the screen nor pushes the details a whole screen down.
      b.image('portrait-image', entry('featuredImage'), { name: 'Portrait picture', styles: { base: { width: 'fill', aspectRatio: '4/5', objectFit: 'cover', radius: tok('radius.lg') }, phone: { aspectRatio: '4/3', customCss: 'object-position: 50% 25%' } } })
    ]);

    // Beside a portrait the details run two across over the biography; where the portrait is in the opening they stand in
    // a column of their own at the page's start, and the biography starts level with them.
    const rail = look.portrait === 'opening';
    const details = b.el('details', 'ul', { name: 'Details', collapseEmpty: true, styles: {
      base: { width: 'fill', flexShrink: 0, customCss: 'list-style-type: none; margin: 0; padding-inline: 0; display: grid; grid-template-columns: repeat(auto-fit, minmax(min(100%, 13rem), 1fr)); gap: var(--so-space-md) var(--so-space-xl)', paddingBlock: tok('space.md'), borderBlockStart: tok('border.default'), borderBlockEnd: tok('border.default') },
      ...(rail ? { desktop: { width: '22rem', customCss: 'list-style-type: none; margin: 0; padding-inline: 0; display: grid; grid-template-columns: minmax(0, 1fr); gap: var(--so-space-lg)' } } : {})
    } }, [
      plainFact(b, 'focus', 'Areas of focus', 'field.specialisms'),
      plainFact(b, 'days', 'Days', 'field.days'),
      plainFact(b, 'credentials', 'Qualifications', 'field.credentials'),
      // Only where the collections it is made for have them: a layout shows only fields its entries carry.
      ...(look.full ? [
        plainFact(b, 'languages', 'Languages', 'field.languages'),
        plainFact(b, 'where', 'Where they work', 'field.location')
      ] : [])
    ]);

    const text = b.el('text', 'div', { name: 'Details and biography', styles: { base: { layout: 'stack', gap: tok('space.lg'), flexGrow: 1, minWidth: '0', ...READING, ...(centred ? { marginInline: 'auto' } : {}) } } }, [
      ...(rail ? [] : [details]),
      b.rich('biography', entry('body'), { name: 'Biography', when: entry('body') }),
      // The one next step closes the biography under a hairline, as the service page's explanation closes, so the page
      // ends on the action rather than running from the last paragraph into the footer.
      b.el('action', 'div', { name: 'Next step', styles: { base: { layout: 'row', wrap: true, gap: tok('space.md'), paddingBlockStart: tok('space.lg'), borderBlockStart: tok('border.default') } } }, nextStep(b, 'next', pageLink('contact'), 'Request an appointment'))
    ]);

    // The opening is the theme's inner-page opening (intro.page), as on every static inner page: the soft rounded panel
    // inset from the page's edges with their role, name and short introduction, under a breadcrumb that leads back to
    // the people's index (Home / Team / Dr Helen Park).
    const openingFor = (id: string, layout: Look['opening'], pictured: boolean) => b.place('intro.page', { eyebrow: entry('field.role'), heading: entry('title'), lead: entry('excerpt'), ...(pictured ? { image: entry('featuredImage') } : {}), showBreadcrumbs: true }, { id, name: 'Opening', variant: { layout }, overrides: pictured ? { media: { base: { customCss: 'object-position: 50% 12%' } } } : undefined });
    // A framed portrait's coloured half is nothing without the portrait, so a person without one opens on the plain ground.
    const opening = look.portrait !== 'opening' || look.opening !== 'split'
      ? [openingFor('opening', look.opening, look.portrait === 'opening')]
      : [
          b.el('opening-framed', 'div', { name: 'Opening with the portrait', when: entry('featuredImage') }, [openingFor('opening', 'split', true)]),
          b.el('opening-plain', 'div', { name: 'Opening without a portrait', unless: entry('featuredImage') }, [openingFor('opening-words', 'default', false)])
        ];

    const page = b.el('page', 'div', { name: 'Person', styles: { base: { paddingBlockStart: rail ? tok('space.2xl') : tok('space.xl'), paddingBlockEnd: tok('space.3xl'), paddingInline: tok('container.gutter') } } }, [
      b.el('row', 'div', { name: 'Portrait and text', styles: { base: { layout: 'stack', gap: tok('space.xl'), ...WIDTH }, ...(centred ? {} : { desktop: { layout: 'row', align: 'start', gap: tok('space.2xl') } }) } }, [rail ? details : portrait, text])
    ]);
    // The rest of the team close the page: who else a visitor might see. With no one else there is no section.
    const others = b.place('team.grid', { eyebrow: '', heading: look.others.heading, lead: '' }, { id: 'others', name: 'The others', variant: { tone: 'muted', layout: look.others.layout } });
    (b.nodes[others] as unknown as { listSources: unknown }).listSources = {
      people: {
        query: { collectionId: '$current', excludeCurrent: true },
        fields: { name: 'title', role: 'field.role', bio: 'excerpt', portrait: 'featuredImage', link: 'entryLink' }
      }
    };
    return [b.el('person', 'article', { name: 'Person' }, [...opening, page]), others];
  }
);

/** The theme's own: the opening's words, then the portrait beside the biography. */
export const PERSON_ENTRY_LAYOUT = personEntry({ id: 'person-entry', name: 'Person', description: 'One person on their own page: their role, name and introduction on the opening colour with a way back to the index, then a 4:5 portrait beside their areas of focus, days, any supplied qualifications, biography and one next step, and the rest of the team.', opening: 'default', portrait: 'beside', full: true, others: { heading: 'Also in the salon', layout: 'roster' } });
/** The portrait first in the opening, running off the page's edge. */
export const PERSON_ENTRY_MEDIA_LAYOUT = personEntry({ id: 'person-entry-picture-first', name: 'Person, portrait first', description: 'One person on their own page: the portrait opens the page beside the name and introduction, then their areas of focus, days and any supplied qualifications beside the biography, one next step and the rest of the team.', opening: 'media-start', portrait: 'opening', others: { heading: 'The rest of the team', layout: 'roster' } });
/** The portrait framed by the opening ground, the words on the page's own. */
export const PERSON_ENTRY_SPLIT_LAYOUT = personEntry({ id: 'person-entry-framed', name: 'Person, framed portrait', description: 'One person on their own page: the name and introduction beside a portrait framed in colour, then their areas of focus, days and any supplied qualifications beside the biography, one next step and the rest of the team.', opening: 'split', portrait: 'opening', others: { heading: 'Who else you may see', layout: 'roster' } });
/** Centred, a round portrait crossing the opening's foot. */
export const PERSON_ENTRY_CENTERED_LAYOUT = personEntry({ id: 'person-entry-centered', name: 'Person, centred', description: 'One person on their own page: a centred name and introduction over a round portrait, then their areas of focus, days and any supplied qualifications above the biography, one next step and the rest of the team.', opening: 'centered', portrait: 'round', others: { heading: 'Also teaching here', layout: 'centered' } });
