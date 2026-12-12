/**
 * The page of one service: an area of support, a treatment, a class or a programme. The inner-page opening
 * (the category, the title, its one-line summary and its picture, under a breadcrumb back to the index), then the explanation beside the visit card: the practical facts
 * and the one next step on one sheet that crosses the foot of the opening, as it does on Home. Each look crosses it in its own way. On a phone the panel comes first (first in the source
 * too, so reading and focus follow what is seen), so the duration, format and fee are not a long scroll away, and the
 * explanation ends with the same next step again, where a reader who has finished it is ready to ask. Fields an entry leaves empty leave nothing behind; the fee is only what
 * the owner supplied.
 */
import { tok } from '@catalogue/dsl';
import { collectionLayout, pageLink } from '@catalogue/content-dsl';
import { entry, factRow, nextStep, READING, TAP_TARGET, WIDTH } from './parts';

type Fact = 'practitioner' | 'level' | 'feeLink';

/** How one look of the page differs: its opening's layout, and where the practical panel stands from desktop. */
interface Look {
  id: string;
  name: string;
  opening: 'default' | 'media-start' | 'split' | 'centered' | 'headline';
  /** The panel after the explanation (end), before it (start), or lying across the page above it. */
  panel: 'end' | 'start' | 'across';
  /** Facts the collections it is made for do not have: a layout shows only fields its entries carry. */
  without: Fact[];
  /** How far the card crosses the opening from desktop. */
  cross: string;
}

const serviceEntry = (look: Look) => collectionLayout(
  {
    id: look.id,
    name: look.name,
    description: 'One service on its own page: the title and summary in the soft inner-page panel with a way back to the index, the explanation beside a panel of practical facts (duration, format, who it suits, practitioner, owner-supplied fee) and one next step.',
    tags: ['service', 'treatment', 'class', 'programme', 'support', 'appointment'],
    target: 'entry',
    kind: 'structured'
  },
  (b) => {
    // The opening is the theme's inner-page opening (intro.page): the soft rounded panel inset from the page's edges
    // that every static inner page starts with, holding the category, the title and its one-line summary, under a
    // breadcrumb that leads back to the collection's index (Home / Treatments / Fillings) and Home.
    const opening = b.place('intro.page', { eyebrow: entry('categories'), heading: entry('title'), lead: entry('excerpt'), image: entry('featuredImage'), showBreadcrumbs: true }, { id: 'opening', name: 'Opening', variant: { layout: look.opening },
      // Where the picture leads on a phone the words come last, so they keep clear of the card that crosses their ground.
      overrides: look.opening === 'media-start' ? { root: { tablet: { paddingBlockEnd: tok('space.xl') }, phone: { paddingBlockEnd: tok('space.xl') } } } : undefined });

    const across = look.panel === 'across';
    const crossing = `margin-block-start: calc(-1 * ${look.cross})`;
    const body = b.rich('body', entry('body'), { name: 'Explanation', when: entry('body'), styles: { base: { ...READING } } });
    // Under the explanation: the next step again, outlined, so a long explanation never ends at the footer and the
    // panel's filled button stays the page's one main action. (The panel is not pinned: a panel of six facts is taller
    // than many laptop screens, and pinned it would hold its own action out of view.)
    const close = b.el('close', 'div', { name: 'Next step after the explanation', when: entry('body'), styles: {
      base: { layout: 'stack', gap: tok('space.sm'), paddingBlockStart: tok('space.lg'), borderBlockStart: tok('border.default'), ...READING },
      phone: { order: 2 }
    } }, nextStep(b, 'close', pageLink('contact'), 'Request an appointment', 'secondary'));
    const main = b.el('main', 'div', { name: 'Explanation', collapseEmpty: true, styles: { base: { layout: 'stack', gap: tok('space.xl'), flexGrow: 1, minWidth: '0', ...(across ? { ...READING, marginInline: 'auto' } : {}) }, ...(across ? {} : { desktop: { paddingBlockStart: tok('space.2xl') } }) } }, [body, close]);

    const has = (fact: Fact) => !look.without.includes(fact);
    const facts = b.el('facts', 'ul', { name: 'Practical facts', collapseEmpty: true, styles: {
      base: { layout: 'stack', gap: tok('space.md'), customCss: 'list-style-type: none; margin: 0; padding: 0' },
      ...(across ? { tablet: { customCss: 'list-style-type: none; margin: 0; padding: 0; display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: var(--so-space-md) var(--so-space-lg)' }, desktop: { customCss: 'list-style-type: none; margin: 0; padding: 0; display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: var(--so-space-lg)' } } : {})
    } }, [
      ...(has('practitioner') ? [factRow(b, 'with', 'With', 'user', 'field.practitioner.links', { rich: true, gate: 'field.practitioner' })] : []),
      factRow(b, 'duration', 'How long', 'clock', 'field.duration'),
      factRow(b, 'format', 'Format', 'layers', 'field.format'),
      factRow(b, 'where', 'Where', 'map-pin', 'field.location'),
      ...(has('level') ? [factRow(b, 'level', 'Level', 'users', 'field.level')] : []),
      factRow(b, 'suits', 'Who it suits', 'heart', 'field.suits', { prose: true })
    ]);
    const fee = b.el('fee', 'div', { name: 'Fee', when: entry('field.fee'), styles: { base: { layout: 'stack', gap: tok('space.2xs'), ...(across ? { flexGrow: 1 } : { paddingBlockStart: tok('space.md'), borderBlockStart: tok('border.default') }) } } }, [
      b.text('fee-label', 'span', 'Fee', { name: 'Fee label', styles: { base: { textStyle: tok('text.small'), color: tok('color.muted') } } }),
      b.text('fee-value', 'span', entry('field.fee'), { name: 'Fee', styles: { base: { textStyle: tok('text.h3') } } }),
      b.text('fee-note', 'span', entry('field.feeNote'), { name: 'Fee note', when: entry('field.feeNote'), styles: { base: { textStyle: tok('text.small'), color: tok('color.muted') } } }),
      // Where the fees are listed, when they live on another page: one tap from the fee to the figures.
      ...(has('feeLink') ? [b.link('fee-link', entry('field.feeLink'), entry('field.feeLinkLabel'), 'text', { name: 'Fees link', when: entry('field.feeLinkLabel'), styles: { base: { customCss: TAP_TARGET + '; justify-content: flex-start' } } })] : [])
    ]);
    const action = b.el('action', 'div', { name: 'Next step', styles: { base: { layout: 'stack', gap: tok('space.sm') } } }, nextStep(b, 'next', pageLink('contact'), 'Request an appointment'));
    // Across the page the fee and the next step share the card's last line.
    const last = across
      ? [b.el('closing', 'div', { name: 'Fee and next step', styles: { base: { layout: 'stack', gap: tok('space.lg'), paddingBlockStart: tok('space.md'), borderBlockStart: tok('border.default') }, tablet: { layout: 'row', align: 'end' }, desktop: { layout: 'row', align: 'end' } } }, [fee, action])]
      : [fee, action];
    const panel = b.el('panel', 'aside', { name: 'Appointment panel', ariaLabel: 'Practical details', styles: {
      base: { layout: 'stack', gap: tok('space.lg'), paddingBlock: tok('space.lg'), paddingInline: tok('space.lg'), background: tok('color.surface'), border: tok('border.card'), radius: tok('radius.lg'), shadow: tok('shadow.card'), width: 'fill', flexShrink: 0, position: 'relative', customCss: 'margin-block-start: calc(-1 * var(--so-space-xl))' },
      desktop: across ? { customCss: crossing } : { order: look.panel === 'start' ? 0 : 1, width: '24rem', customCss: crossing }
    } }, [b.text('panel-title', 'h2', 'At a glance', { name: 'Panel heading', styles: { base: { textStyle: tok('text.h3') } } }), facts, ...last]);

    const content = b.el('content', 'div', { name: 'Content', styles: { base: { paddingBlockEnd: tok('space.2xl'), paddingInline: tok('container.gutter') } } }, [
      b.el('content-row', 'div', { name: 'Explanation and panel', styles: { base: { layout: 'stack', gap: tok('space.xl'), ...WIDTH }, ...(across ? {} : { desktop: { layout: 'row', align: 'start', gap: tok('space.2xl') } }) } }, [panel, main])
    ]);
    // With no picture to cross, the opening's ground runs on a little, so the card crosses colour and never the words.
    const ground = look.opening === 'split' ? [] : [b.el('ground', 'div', { name: 'Opening ground', unless: entry('featuredImage'), styles: { base: { paddingBlockEnd: tok('space.xl'), background: tok('color.opening') }, desktop: { paddingBlockEnd: look.panel === 'across' ? tok('space.3xl') : tok('space.xl') } } }, [])];
    return [b.el('service', 'article', { name: 'Service' }, [opening, ...ground, content])];
  }
);

/** The theme's own: the opening's words first, the panel after the explanation. */
export const SERVICE_ENTRY_LAYOUT = serviceEntry({ id: 'service-entry', name: 'Service', opening: 'default', panel: 'end', without: ['practitioner', 'level', 'feeLink'], cross: 'var(--so-space-3xl)' });
/** A split ground, the card standing deep in its coloured half: a dental practice's. */
export const SERVICE_ENTRY_SPLIT_LAYOUT = serviceEntry({ id: 'service-entry-framed', name: 'Service, card on colour', opening: 'split', panel: 'end', without: ['level'], cross: '(var(--so-space-3xl) + var(--so-space-3xl) + var(--so-space-3xl))' });
/** Picture first, the panel before the explanation: a clinic's. */
export const SERVICE_ENTRY_MEDIA_LAYOUT = serviceEntry({ id: 'service-entry-picture-first', name: 'Service, picture first', opening: 'media-start', panel: 'start', without: ['level'], cross: 'var(--so-space-3xl)' });
/** Centred, the panel lying across the page: a class's. */
export const SERVICE_ENTRY_CENTERED_LAYOUT = serviceEntry({ id: 'service-entry-centered', name: 'Service, centred', opening: 'centered', panel: 'across', without: [], cross: 'var(--so-space-3xl)' });
/** A full-width headline over the picture: a programme's. */
export const SERVICE_ENTRY_HEADLINE_LAYOUT = serviceEntry({ id: 'service-entry-headline', name: 'Service, headline', opening: 'headline', panel: 'end', without: ['practitioner'], cross: '(var(--so-space-3xl) + var(--so-space-2xl))' });
