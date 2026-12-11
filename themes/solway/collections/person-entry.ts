/**
 * The page of one person: a practitioner, instructor, stylist or trainer. A 4:5 portrait in a rounded frame beside
 * their role, name, a short introduction, the supplied details (focus, qualifications, languages, where they work),
 * their biography and one next step. A person with no portrait, or none of the details, still reads as a whole page:
 * the text takes the width the portrait leaves, and an unfilled detail has no label. Qualifications appear only when
 * the owner has supplied them.
 */
import { tok } from '@catalogue/dsl';
import { collectionLayout, pageLink } from '@catalogue/content-dsl';
import { entry, factRow, nextStep, READING, WIDTH } from './parts';

export const PERSON_ENTRY_LAYOUT = collectionLayout(
  {
    id: 'person-entry',
    name: 'Person',
    description: 'One person on their own page: a 4:5 portrait beside their role, name, introduction, areas of focus, any supplied qualifications, biography and one next step.',
    tags: ['person', 'practitioner', 'team', 'instructor', 'stylist', 'trainer', 'profile', 'biography'],
    target: 'entry',
    kind: 'structured'
  },
  (b) => {
    const portrait = b.el('portrait', 'figure', { name: 'Portrait', when: entry('featuredImage'), styles: { base: { width: 'fill', maxWidth: '24rem', marginInline: '0', flexShrink: 0 }, phone: { maxWidth: '13rem' }, desktop: { width: '38%', maxWidth: '26rem' } } }, [
      // On a phone the portrait is a modest 13rem, so the name and role still share the first screen with it.
      b.image('portrait-image', entry('featuredImage'), { name: 'Portrait picture', styles: { base: { width: 'fill', aspectRatio: '4/5', objectFit: 'cover', radius: tok('radius.lg') } } })
    ]);

    const details = b.el('details', 'ul', { name: 'Details', collapseEmpty: true, styles: { base: { layout: 'stack', gap: tok('space.md'), paddingBlock: tok('space.md'), borderBlockStart: tok('border.default'), borderBlockEnd: tok('border.default'), customCss: 'list-style-type: none; margin: 0; padding-inline: 0' } } }, [
      factRow(b, 'focus', 'Areas of focus', 'sparkles', 'field.specialisms', { prose: true }),
      factRow(b, 'credentials', 'Qualifications', 'badge-check', 'field.credentials', { prose: true }),
      factRow(b, 'languages', 'Languages', 'message-circle', 'field.languages', { prose: true }),
      factRow(b, 'where', 'Where they work', 'map-pin', 'field.location', { prose: true })
    ]);

    const text = b.el('text', 'div', { name: 'Introduction and biography', styles: { base: { layout: 'stack', gap: tok('space.lg'), flexGrow: 1, minWidth: '0', ...READING } } }, [
      b.el('heading-group', 'header', { name: 'Name and role', styles: { base: { layout: 'stack', gap: tok('space.sm') } } }, [
        b.text('role', 'p', entry('field.role'), { name: 'Role', when: entry('field.role'), styles: { base: { textStyle: tok('text.eyebrow'), color: tok('color.brand') } } }),
        b.text('name', 'h1', entry('title'), { name: 'Name', styles: { base: { textStyle: tok('text.h1') } } }),
        b.text('intro', 'p', entry('excerpt'), { name: 'Introduction', when: entry('excerpt'), styles: { base: { textStyle: tok('text.lead'), color: tok('color.muted') } } })
      ]),
      details,
      b.rich('biography', entry('body'), { name: 'Biography', when: entry('body') }),
      b.el('action', 'div', { name: 'Next step', styles: { base: { layout: 'row', wrap: true, gap: tok('space.md') } } }, nextStep(b, 'next', pageLink('contact'), 'Request an appointment'))
    ]);

    const page = b.el('page', 'div', { name: 'Person', styles: { base: { paddingBlock: tok('space.2xl'), paddingInline: tok('container.gutter') } } }, [
      b.el('row', 'div', { name: 'Portrait and text', styles: { base: { layout: 'stack', gap: tok('space.xl'), ...WIDTH }, desktop: { layout: 'row', align: 'start', gap: tok('space.2xl') } } }, [portrait, text])
    ]);
    return [b.el('person', 'article', { name: 'Person' }, [page])];
  }
);
