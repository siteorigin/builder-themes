/**
 * Arrangements Foundation's layouts and kits share: a page opening of one wide card beside a ruled index, as a
 * publication's front page is laid out. Each is made of the theme's own components and plain text, so the page it
 * lands on is edited like any other.
 */
import { tok } from '@catalogue/dsl';
import type { ContentBuilder } from '@catalogue/content-dsl';

/** A ruled list of facts standing on the section's own ground, with no card round it. */
export const OPEN_FACTS = { root: { base: { background: 'transparent', border: '0px solid transparent', radius: '0px', paddingBlock: '0px', paddingInline: '0px' } } };

/** A form standing on the ground it is placed on, with no card of its own round it. */
export const OPEN_FORM = { root: { base: { background: 'transparent', border: '0px solid transparent', radius: '0px' } }, inner: { base: { paddingBlock: '0px', paddingInline: '0px' } } };

/** The theme's wide surround on the first column, seven of twelve wide, and the index beside it. */
export function cardAndIndex(b: ContentBuilder, card: string[], index: string[], opts: { tone?: string } = {}): string {
  return b.place('layout.split', {}, {
    ...(opts.tone ? { variant: { tone: opts.tone } } : {}),
    slots: { primary: card, secondary: index },
    overrides: {
      root: { base: { paddingBlockStart: tok('space.hero'), paddingBlockEnd: tok('space.xl') } },
      container: { base: { 'var:primaryShare': 7, align: 'stretch' } },
      primary: {
        base: { background: tok('color.mat'), border: tok('border.mat'), radius: tok('radius.frame'), paddingBlock: tok('space.3xl'), paddingInline: tok('space.2xl'), gap: tok('space.lg') },
        tablet: { paddingBlock: tok('space.2xl'), paddingInline: tok('space.lg') },
        phone: { paddingBlock: tok('space.xl'), paddingInline: tok('space.lg') }
      },
      secondary: { base: { paddingBlock: tok('space.sm'), gap: tok('space.lg') } }
    }
  });
}

/** A heading over an index: a quiet label, so the entries under it lead. */
export const indexHeading = (b: ContentBuilder, id: string, words: string, tag: 'h1' | 'h2' = 'h2') => b.text(id, tag, words, { styles: { base: { textStyle: tok(tag === 'h1' ? 'text.h2' : 'text.eyebrow'), ...(tag === 'h2' ? { color: tok('color.brand') } : {}) } } });

/** A letter to write: name, email and the letter itself, straight on the card it stands in. Not connected to any form service until the author connects it. */
export const letterForm = (b: ContentBuilder, words: { heading: string; lead: string }) =>
  b.place('block.signup', {
    eyebrow: '',
    headingLevel: 'h1',
    ...words,
    fields: [
      { label: 'Name', name: 'name', type: 'text', required: true, placeholder: '' },
      { label: 'Email', name: 'email', type: 'email', required: true, placeholder: '' },
      { label: 'Your letter', name: 'message', type: 'textarea', required: true, placeholder: '' }
    ],
    formName: 'letters',
    submitLabel: 'Send the letter',
    privacyNotice: ['We use your name and email only to answer your letter.'],
    endpoint: '',
    accessKey: ''
  }, { variant: { tone: 'mat' }, overrides: OPEN_FORM });
