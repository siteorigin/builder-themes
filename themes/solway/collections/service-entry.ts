/**
 * The page of one service: an area of support, a treatment, a class or a programme. A quiet header band (the category,
 * the title and its one-line summary), then the explanation beside an appointment panel that holds the practical facts
 * and the one next step, so the details sit next to the action. On a phone the panel comes first (first in the source
 * too, so reading and focus follow what is seen), so the duration, format and fee are not a long scroll away, and the
 * explanation ends with the same next step again, where a reader who has finished it is ready to ask. Fields an entry leaves empty leave nothing behind; the fee is only what
 * the owner supplied.
 */
import { tok } from '@catalogue/dsl';
import { collectionLayout, pageLink } from '@catalogue/content-dsl';
import { entry, factRow, nextStep, READING, TAP_TARGET, WIDTH } from './parts';

export const SERVICE_ENTRY_LAYOUT = collectionLayout(
  {
    id: 'service-entry',
    name: 'Service',
    description: 'One service on its own page: the title and summary in a quiet band, the explanation beside a panel of practical facts (duration, format, who it suits, practitioner, owner-supplied fee) and one next step.',
    tags: ['service', 'treatment', 'class', 'programme', 'support', 'appointment'],
    target: 'entry',
    kind: 'structured'
  },
  (b) => {
    const band = b.el('band', 'header', { name: 'Header band', styles: { base: { paddingBlock: tok('space.2xl'), paddingInline: tok('container.gutter'), background: tok('color.surface-alt'), color: tok('color.text') } } }, [
      b.el('band-column', 'div', { name: 'Header column', styles: { base: { layout: 'stack', gap: tok('space.md'), ...WIDTH } } }, [
        b.text('category', 'p', entry('categories'), { name: 'Category', when: entry('categories'), styles: { base: { textStyle: tok('text.eyebrow'), color: tok('color.brand') } } }),
        b.text('title', 'h1', entry('title'), { name: 'Title', styles: { base: { textStyle: tok('text.h1'), ...READING } } }),
        b.text('summary', 'p', entry('excerpt'), { name: 'Summary', when: entry('excerpt'), styles: { base: { textStyle: tok('text.lead'), color: tok('color.muted'), ...READING } } })
      ])
    ]);

    const picture = b.image('picture', entry('featuredImage'), { name: 'Picture', when: entry('featuredImage'), styles: { base: { width: 'fill', aspectRatio: '3/2', objectFit: 'cover', radius: tok('radius.lg') }, phone: { order: 1 } } });
    const body = b.rich('body', entry('body'), { name: 'Explanation', when: entry('body'), styles: { base: { ...READING } } });
    // Under the explanation: the next step again, outlined, so a long explanation never ends at the footer and the
    // panel's filled button stays the page's one main action. (The panel is not pinned: a panel of six facts is taller
    // than many laptop screens, and pinned it would hold its own action out of view.)
    const close = b.el('close', 'div', { name: 'Next step after the explanation', when: entry('body'), styles: {
      base: { layout: 'stack', gap: tok('space.sm'), paddingBlockStart: tok('space.lg'), borderBlockStart: tok('border.default'), ...READING },
      phone: { order: 2 }
    } }, nextStep(b, 'close', pageLink('contact'), 'Request an appointment', 'secondary'));
    // On a phone the explanation follows the facts directly and the picture comes after it, so what happens in an
    // appointment is not held behind a full-width photograph.
    const main = b.el('main', 'div', { name: 'Explanation', collapseEmpty: true, styles: { base: { layout: 'stack', gap: tok('space.xl'), flexGrow: 1, minWidth: '0' } } }, [picture, body, close]);

    const facts = b.el('facts', 'ul', { name: 'Practical facts', collapseEmpty: true, styles: { base: { layout: 'stack', gap: tok('space.md'), customCss: 'list-style-type: none; margin: 0; padding: 0' } } }, [
      factRow(b, 'with', 'With', 'user', 'field.practitioner.links', { rich: true, gate: 'field.practitioner' }),
      factRow(b, 'duration', 'How long', 'clock', 'field.duration'),
      factRow(b, 'format', 'Format', 'layers', 'field.format'),
      factRow(b, 'where', 'Where', 'map-pin', 'field.location'),
      factRow(b, 'level', 'Level', 'users', 'field.level'),
      factRow(b, 'suits', 'Who it suits', 'heart', 'field.suits', { prose: true })
    ]);
    const fee = b.el('fee', 'div', { name: 'Fee', when: entry('field.fee'), styles: { base: { layout: 'stack', gap: tok('space.2xs'), paddingBlockStart: tok('space.md'), borderBlockStart: tok('border.default') } } }, [
      b.text('fee-label', 'span', 'Fee', { name: 'Fee label', styles: { base: { textStyle: tok('text.small'), color: tok('color.muted') } } }),
      b.text('fee-value', 'span', entry('field.fee'), { name: 'Fee', styles: { base: { textStyle: tok('text.h3') } } }),
      b.text('fee-note', 'span', entry('field.feeNote'), { name: 'Fee note', when: entry('field.feeNote'), styles: { base: { textStyle: tok('text.small'), color: tok('color.muted') } } }),
      // Where the fees are listed, when they live on another page: one tap from the fee to the figures.
      b.link('fee-link', entry('field.feeLink'), entry('field.feeLinkLabel'), 'text', { name: 'Fees link', when: entry('field.feeLinkLabel'), styles: { base: { customCss: TAP_TARGET + '; justify-content: flex-start' } } })
    ]);
    const action = b.el('action', 'div', { name: 'Next step', styles: { base: { layout: 'stack', gap: tok('space.sm') } } }, nextStep(b, 'next', pageLink('contact'), 'Request an appointment'));
    const panel = b.el('panel', 'aside', { name: 'Appointment panel', ariaLabel: 'Practical details', styles: {
      base: { layout: 'stack', gap: tok('space.lg'), paddingBlock: tok('space.lg'), paddingInline: tok('space.lg'), background: tok('color.surface'), border: tok('border.default'), radius: tok('radius.lg'), width: 'fill', flexShrink: 0 },
      desktop: { order: 1, width: '22.5rem' }
    } }, [b.text('panel-title', 'h2', 'At a glance', { name: 'Panel heading', styles: { base: { textStyle: tok('text.h3') } } }), facts, fee, action]);

    const content = b.el('content', 'div', { name: 'Content', styles: { base: { paddingBlock: tok('space.2xl'), paddingInline: tok('container.gutter') } } }, [
      b.el('content-row', 'div', { name: 'Explanation and panel', styles: { base: { layout: 'stack', gap: tok('space.xl'), ...WIDTH }, desktop: { layout: 'row', align: 'start', gap: tok('space.2xl') } } }, [panel, main])
    ]);
    return [b.el('service', 'article', { name: 'Service' }, [band, content])];
  }
);
