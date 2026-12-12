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
import { entry, factRow, nextStep, READING, WIDTH } from './parts';

/** How one look of the page differs: its opening's layout, and whether the portrait is in the opening or beside the words. */
interface Look {
  id: string;
  name: string;
  opening: 'default' | 'media-start' | 'split' | 'centered';
  portrait: 'opening' | 'beside' | 'round';
  /** Whether it shows languages and where they work as well as areas of focus and qualifications. */
  full?: boolean;
}

const personEntry = (look: Look) => collectionLayout(
  {
    id: look.id,
    name: look.name,
    description: 'One person on their own page: their role, name and introduction in the soft inner-page panel with a way back to the index, then a 4:5 portrait beside their areas of focus, any supplied qualifications, biography and one next step.',
    tags: ['person', 'practitioner', 'team', 'instructor', 'stylist', 'trainer', 'profile', 'biography'],
    target: 'entry',
    kind: 'structured'
  },
  (b) => {
    const centred = look.portrait === 'round';
    const portrait = look.portrait === 'opening' ? '' : centred ? b.image('portrait-image', entry('featuredImage'), { name: 'Portrait picture', when: entry('featuredImage'), styles: { base: { width: '18rem', aspectRatio: '1/1', objectFit: 'cover', radius: tok('radius.pill'), marginInline: 'auto', customCss: 'object-position: 50% 18%; max-width: 100%; border-width: 6px; border-style: solid; border-color: var(--so-color-background); margin-block-start: calc(-1 * var(--so-space-3xl))' }, phone: { width: '13rem' } } }) : b.el('portrait', 'figure', { name: 'Portrait', when: entry('featuredImage'), styles: { base: { width: 'fill', maxWidth: '24rem', marginInline: '0', flexShrink: 0 }, phone: { maxWidth: 'none' }, desktop: { width: '38%', maxWidth: '26rem' } } }, [
      // On a phone the portrait runs the column's width in a landscape 4:3 crop held to the face, so it neither strands a
      // narrow frame at the start of the screen nor pushes the details a whole screen down.
      b.image('portrait-image', entry('featuredImage'), { name: 'Portrait picture', styles: { base: { width: 'fill', aspectRatio: '4/5', objectFit: 'cover', radius: tok('radius.lg') }, phone: { aspectRatio: '4/3', customCss: 'object-position: 50% 25%' } } })
    ]);

    const details = b.el('details', 'ul', { name: 'Details', collapseEmpty: true, styles: { base: { layout: 'stack', gap: tok('space.md'), paddingBlock: tok('space.md'), borderBlockStart: tok('border.default'), borderBlockEnd: tok('border.default'), customCss: 'list-style-type: none; margin: 0; padding-inline: 0' } } }, [
      factRow(b, 'focus', 'Areas of focus', 'sparkles', 'field.specialisms', { prose: true }),
      factRow(b, 'credentials', 'Qualifications', 'badge-check', 'field.credentials', { prose: true }),
      // Only where the collections it is made for have them: a layout shows only fields its entries carry.
      ...(look.full ? [
        factRow(b, 'languages', 'Languages', 'message-circle', 'field.languages', { prose: true }),
        factRow(b, 'where', 'Where they work', 'map-pin', 'field.location', { prose: true })
      ] : [])
    ]);

    const text = b.el('text', 'div', { name: 'Details and biography', styles: { base: { layout: 'stack', gap: tok('space.lg'), flexGrow: 1, minWidth: '0', ...READING, ...(look.portrait === 'beside' ? {} : { marginInline: 'auto' }) } } }, [
      details,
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

    const page = b.el('page', 'div', { name: 'Person', styles: { base: { paddingBlockStart: tok('space.xl'), paddingBlockEnd: tok('space.2xl'), paddingInline: tok('container.gutter') } } }, [
      b.el('row', 'div', { name: 'Portrait and text', styles: { base: { layout: 'stack', gap: tok('space.xl'), ...WIDTH }, ...(centred ? {} : { desktop: { layout: 'row', align: 'start', gap: tok('space.2xl') } }) } }, [portrait, text].filter(Boolean))
    ]);
    return [b.el('person', 'article', { name: 'Person' }, [...opening, page])];
  }
);

/** The theme's own: the opening's words, then the portrait beside the biography. */
export const PERSON_ENTRY_LAYOUT = personEntry({ id: 'person-entry', name: 'Person', opening: 'default', portrait: 'beside', full: true });
/** The portrait first in the opening, running off the page's edge. */
export const PERSON_ENTRY_MEDIA_LAYOUT = personEntry({ id: 'person-entry-picture-first', name: 'Person, portrait first', opening: 'media-start', portrait: 'opening' });
/** The portrait framed by the opening ground, the words on the page's own. */
export const PERSON_ENTRY_SPLIT_LAYOUT = personEntry({ id: 'person-entry-framed', name: 'Person, framed portrait', opening: 'split', portrait: 'opening' });
/** Centred, a round portrait crossing the opening's foot. */
export const PERSON_ENTRY_CENTERED_LAYOUT = personEntry({ id: 'person-entry-centered', name: 'Person, centred', opening: 'centered', portrait: 'round' });
