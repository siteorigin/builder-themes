/**
 * The page of one service: an area of support, a treatment, a class or a programme. The inner-page opening
 * (the category, the title, its one-line summary and its picture, under a breadcrumb back to the index), then the practical
 * facts and the one next step, set in the way of the kit it is made for (`facts` below), and the explanation. The facts
 * come first on a phone, so the duration, format and fee are not a long scroll away. The page ends on the collection's
 * other entries. Fields an entry leaves empty leave nothing behind; the fee is only what the owner supplied.
 */
import { tok } from '@catalogue/dsl';
import { collectionLayout, pageLink } from '@catalogue/content-dsl';
import { entry, factRow, item, LINKED_TITLE, linkText, nextStep, othersLoop, plainFact, READING, TAP_TARGET, WIDTH } from './parts';

type Fact = 'practitioner' | 'level' | 'feeLink';

/** How one look of the page differs: its opening's layout, and where the practical panel stands from desktop. */
interface Look {
  id: string;
  name: string;
  /** What the page leads with, down to its practical facts: the middle of the layout's description. */
  leads: string;
  opening: 'default' | 'media-start' | 'split' | 'centered' | 'headline';
  /**
   * How the practical facts are set, each kit its own way, so the visit card is not the one idea on every inner page:
   * `visits` as the appointments drawn to their length (a clinic); `card` on the visit card crossing the opening; `line` along one ruled line, who it suits leading the
   * words (a counsellor); `record` as a ruled record beside the words, then the hand that stops everything (a dental practice); `centred` down the middle
   * (a studio); `band` as a set, the week written large on a dark band (a trainer).
   */
  facts: 'visits' | 'card' | 'line' | 'record' | 'centred' | 'band';
  /** The heading over the collection's other entries. */
  others: string;
  /** Facts the collections it is made for do not have: a layout shows only fields its entries carry. */
  without: Fact[];
}

const serviceEntry = (look: Look) => collectionLayout(
  {
    id: look.id,
    name: look.name,
    description: `One service on its own page: ${look.leads}, the explanation, one next step and the collection’s other entries.`,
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
      overrides: look.opening === 'media-start' ? { root: { tablet: { paddingBlockEnd: tok('space.xl') }, phone: { paddingBlockEnd: tok('space.xl') } } }
        // The picture's coloured ground runs on into the band under it, as one shape.
        : look.facts === 'record' ? { root: { desktop: { paddingBlockEnd: '0', 'var:hangScale': 0 } } } : undefined });

    const has = (fact: Fact) => !look.without.includes(fact);
    const body = b.rich('body', entry('body'), { name: 'Explanation', when: entry('body'), styles: { base: { ...READING } } });
    const LIST = 'list-style-type: none; margin-block: 0; padding-inline: 0';
    const grid = (columns: string) => `${LIST}; display: grid; grid-template-columns: ${columns}; gap: var(--so-space-lg) var(--so-space-xl)`;
    const list = (children: string[], styles: Record<string, unknown>) => b.el('facts', 'ul', { name: 'Practical facts', collapseEmpty: true, styles }, children);
    const feeLink = () => has('feeLink') ? [b.link('fee-link', entry('field.feeLink'), entry('field.feeLinkLabel'), 'text', { name: 'Fees link', when: entry('field.feeLinkLabel'), styles: { base: { customCss: TAP_TARGET + '; justify-content: flex-start' } } })] : [];
    const feeNote = (dark = false) => b.text('fee-note', 'span', entry('field.feeNote'), { name: 'Fee note', when: entry('field.feeNote'), styles: { base: { textStyle: tok('text.small'), color: dark ? tok('color.on-inverse') : tok('color.muted') } } });
    const feeBlock = (styles: Record<string, unknown> = {}) => b.el('fee', 'div', { name: 'Fee', when: entry('field.fee'), styles: { base: { layout: 'stack', gap: tok('space.2xs'), ...styles } } }, [
      b.text('fee-label', 'span', 'Fee', { name: 'Fee label', styles: { base: { textStyle: tok('text.small'), color: tok('color.muted') } } }),
      b.text('fee-value', 'span', entry('field.fee'), { name: 'Fee', styles: { base: { textStyle: tok('text.h3') } } }),
      feeNote(),
      // Where the fees are listed, when they live on another page: one tap from the fee to the figures.
      ...feeLink()
    ]);
    /** The fee as one more fact of a line or a band. */
    const feeFact = (dark = false) => b.el('fee', 'li', { name: 'Fee', when: entry('field.fee'), styles: { base: { layout: 'stack', gap: tok('space.2xs'), minWidth: '0' } } }, [
      b.text('fee-label', 'span', 'Fee', { name: 'Fee label', styles: { base: { textStyle: tok('text.small'), color: dark ? tok('color.accent') : tok('color.muted') } } }),
      b.text('fee-value', 'span', entry('field.fee'), { name: 'Fee', styles: { base: dark ? { textStyle: tok('text.h3') } : {} } }),
      feeNote(dark)
    ]);
    const action = (align: 'start' | 'center' = 'start') => b.el('action', 'div', { name: 'Next step', styles: { base: { layout: 'stack', gap: tok('space.sm'), align } } }, nextStep(b, 'next', pageLink('contact'), 'Request an appointment'));
    /** Who it suits, large: the sentence that tells a reader they are in the right place. */
    const suits = () => b.el('suits', 'p', { name: 'Who it suits', when: entry('field.suits'), styles: { base: { layout: 'stack', gap: tok('space.2xs') } } }, [
      b.text('suits-label', 'span', 'Who it suits', { name: 'Who it suits label', styles: { base: { textStyle: tok('text.small'), color: tok('color.brand'), fontWeight: '600' } } }),
      b.text('suits-value', 'span', entry('field.suits'), { name: 'Who it suits', styles: { base: { textStyle: tok('text.h3') } } })
    ]);
    const practitioner = (opts: { beside?: boolean; rule?: boolean } = {}) => has('practitioner') ? [plainFact(b, 'with', 'With', 'field.practitioner.links', { rich: true, gate: 'field.practitioner', ...opts })] : [];
    const level = (opts: { strong?: boolean; dark?: boolean } = {}) => has('level') ? [plainFact(b, 'level', 'Level', 'field.level', opts)] : [];
    // Under the explanation, the next step again, outlined, where the first one is a long scroll away.
    const close = () => b.el('close', 'div', { name: 'Next step after the explanation', when: entry('body'), styles: { base: { layout: 'stack', gap: tok('space.sm'), paddingBlockStart: tok('space.lg'), borderBlockStart: tok('border.default'), ...READING } } }, nextStep(b, 'close', pageLink('contact'), 'Request an appointment', 'secondary'));
    const main = (children: string[], styles: Record<string, unknown> = {}) => b.el('main', 'div', { name: 'Explanation', collapseEmpty: true, styles: { base: { layout: 'stack', gap: tok('space.xl'), flexGrow: 1, minWidth: '0', ...styles } } }, children);
    const content = (children: string[], styles: Record<string, unknown> = {}) => b.el('content', 'div', { name: 'Content', styles: { base: { paddingBlock: tok('space.2xl'), paddingInline: tok('container.gutter'), ...styles } } }, children);
    const columns = (children: string[], gap = tok('space.3xl')) => b.el('content-row', 'div', { name: 'Explanation and facts', styles: { base: { layout: 'stack', gap: tok('space.xl'), ...WIDTH }, desktop: { layout: 'row', align: 'start', gap } } }, children);

    const arranged = (): string[] => {
      switch (look.facts) {
        case 'visits': {
          const visit = (at: 'first' | 'next') => ({ [`${at}Minutes`]: entry(`field.${at}Minutes`), [`${at}Price`]: entry(`field.${at}Fee`), [`${at}Note`]: entry(`field.${at}Note`) });
          const visits = b.place('pricing.visits', { heading: '', firstTitle: 'First visit', ...visit('first'), nextTitle: 'Each one after', ...visit('next') }, { id: 'visits', name: 'Appointments' });
          const side = b.el('side', 'div', { name: 'Who it suits and the next step', styles: { base: { layout: 'stack', gap: tok('space.lg'), flexShrink: 0 }, desktop: { width: '24rem' } } }, [
            suits(),
            list([...practitioner(), plainFact(b, 'where', 'Where', 'field.location')], { base: { layout: 'stack', gap: tok('space.md'), customCss: LIST } }),
            action(),
            ...feeLink()
          ]);
          return [visits, content([columns([side, main([body])])], { paddingBlockStart: tok('space.lg') })];
        }
        case 'line': {
          const line = list([plainFact(b, 'duration', 'How long', 'field.duration'), plainFact(b, 'format', 'Format', 'field.format'), plainFact(b, 'where', 'Where', 'field.location'), feeFact()], {
            base: { ...WIDTH, paddingBlockEnd: tok('space.xl'), borderBlockEnd: tok('border.default'), customCss: grid('repeat(auto-fit, minmax(min(100%, 13rem), 1fr))') }
          });
          const lead = b.el('lead', 'div', { name: 'Who it suits and the next step', styles: { base: { layout: 'stack', gap: tok('space.lg'), flexShrink: 0 }, desktop: { width: '24rem' } } }, [suits(), action()]);
          return [content([b.el('stack', 'div', { name: 'Facts and explanation', styles: { base: { layout: 'stack', gap: tok('space.2xl') } } }, [line, columns([lead, main([body])])])])];
        }
        case 'record': {
          const record = b.el('panel', 'aside', { name: 'The appointment', ariaLabel: 'Practical details', styles: {
            base: { layout: 'stack', gap: tok('space.lg'), width: 'fill', flexShrink: 0, customCss: 'border-block-start: 3px solid var(--so-color-brand); padding-block-start: var(--so-space-md)' },
            desktop: { order: 1, width: '25rem' }
          } }, [
            b.text('panel-title', 'h2', 'The appointment', { name: 'Record heading', styles: { base: { textStyle: tok('text.h3') } } }),
            list([
              ...practitioner({ beside: true, rule: true }),
              plainFact(b, 'duration', 'How long', 'field.duration', { beside: true, rule: true }),
              plainFact(b, 'format', 'Format', 'field.format', { beside: true, rule: true }),
              plainFact(b, 'where', 'Where', 'field.location', { beside: true, rule: true }),
              plainFact(b, 'suits', 'Who it suits', 'field.suits', { beside: true, rule: true })
            ], { base: { layout: 'stack', gap: '0', borderBlockStart: tok('border.default'), customCss: LIST } }),
            feeBlock(),
            action()
          ]);
          // The signal that stops everything, before the details, with what this treatment in particular leaves to the patient.
          const signal = b.place('content.signal', { heading: 'Raise a hand, and we stop.', text: entry('field.choice') }, { id: 'signal', name: 'The raised hand' });
          return [signal, content([columns([record, main([body])])])];
        }
        case 'centred': {
          // What nobody has to worry about, in the class's own words, before anything practical.
          // It rests on the flat of a line that goes on either side of it, as the class does.
          const ease = b.el('ease', 'div', { name: 'Reassurance', when: entry('field.reassurance') }, [b.place('content.rest', { heading: entry('field.reassurance') }, { id: 'rest', name: 'The line that rests' })]);
          const middle = b.el('middle', 'div', { name: 'Facts and next step', styles: { base: { layout: 'stack', align: 'center', gap: tok('space.xl'), textAlign: 'center', ...WIDTH, maxWidth: '56rem' } } }, [
            list([...practitioner(), plainFact(b, 'duration', 'How long', 'field.duration'), plainFact(b, 'format', 'Format', 'field.format'), plainFact(b, 'where', 'Where', 'field.location'), ...level(), feeFact()], {
              base: { width: 'fill', customCss: grid('repeat(3, minmax(0, 1fr))') },
              phone: { customCss: grid('repeat(2, minmax(0, 1fr))') }
            }),
            suits(),
            b.el('steps', 'div', { name: 'Next steps', styles: { base: { layout: 'row', wrap: true, align: 'center', justify: 'center', gap: tok('space.lg') } } }, [action('center'), ...feeLink()])
          ]);
          return [ease, content([b.el('stack', 'div', { name: 'Facts and explanation', styles: { base: { layout: 'stack', gap: tok('space.2xl') } } }, [middle, main([body, close()], { ...READING, marginInline: 'auto', paddingBlockStart: tok('space.2xl'), borderBlockStart: tok('border.default') })])])];
        }
        case 'band': {
          // The week as a set is written down in a training book: how many times, and how long each one is.
          const figure = (id: string, text: ReturnType<typeof entry> | string, when: ReturnType<typeof entry>) => b.text(id, 'span', text, { name: 'Set', when });
          const set = b.el('set', 'p', { name: 'The week as a set', when: entry('field.sets'), styles: { base: { textStyle: tok('text.display'), customCss: 'display: flex; flex-wrap: wrap; gap: 0 0.22em; font-size: clamp(2.5rem, 0.9rem + 7.2vw, 8rem); line-height: 1; font-variant-numeric: lining-nums' } } }, [
            figure('set-count', entry('field.sets'), entry('field.sets')), figure('set-times', '×', entry('field.setLength')), figure('set-length', entry('field.setLength'), entry('field.setLength'))
          ]);
          const band = b.el('band', 'div', { name: 'The week', styles: { base: { background: tok('color.inverse'), color: tok('color.on-inverse'), paddingBlock: tok('space.2xl'), paddingInline: tok('container.gutter'), marginBlockStart: '0' }, phone: { paddingBlock: tok('space.xl') } } }, [
            b.el('band-inner', 'div', { name: 'The week', styles: { base: { layout: 'stack', gap: tok('space.md'), ...WIDTH } } }, [
              set,
              b.text('set-words', 'p', entry('field.setWords'), { name: 'What the set is', when: entry('field.setWords'), styles: { base: { textStyle: tok('text.h3'), color: tok('color.accent') } } }),
              b.text('duration', 'p', entry('field.duration'), { name: 'How long', unless: entry('field.sets'), styles: { base: { textStyle: tok('text.h2') } } })
            ])
          ]);
          const details = list([plainFact(b, 'format', 'Format', 'field.format'), plainFact(b, 'where', 'Where', 'field.location'), ...level()], { base: { layout: 'stack', gap: tok('space.md'), customCss: LIST } });
          const side = b.el('side', 'div', { name: 'Who it suits and the next step', styles: { base: { layout: 'stack', gap: tok('space.lg'), flexShrink: 0 }, desktop: { width: '24rem', order: 1 } } }, [suits(), details, feeBlock(), action()]);
          return [band, content([columns([side, main([body])])])];
        }
        default: {
          const facts = list([
            ...(has('practitioner') ? [factRow(b, 'with', 'With', 'user', 'field.practitioner.links', { rich: true, gate: 'field.practitioner' })] : []),
            factRow(b, 'duration', 'How long', 'clock', 'field.duration'),
            factRow(b, 'format', 'Format', 'layers', 'field.format'),
            factRow(b, 'where', 'Where', 'map-pin', 'field.location'),
            ...(has('level') ? [factRow(b, 'level', 'Level', 'users', 'field.level')] : []),
            factRow(b, 'suits', 'Who it suits', 'heart', 'field.suits', { prose: true })
          ], { base: { layout: 'stack', gap: tok('space.md'), customCss: 'list-style-type: none; margin: 0; padding: 0' } });
          const panel = b.el('panel', 'aside', { name: 'Appointment panel', ariaLabel: 'Practical details', styles: {
            base: { layout: 'stack', gap: tok('space.lg'), paddingBlock: tok('space.lg'), paddingInline: tok('space.lg'), background: tok('color.surface'), border: tok('border.card'), radius: tok('radius.lg'), shadow: tok('shadow.card'), width: 'fill', flexShrink: 0, position: 'relative', customCss: 'margin-block-start: calc(-1 * var(--so-space-xl))' },
            desktop: { width: '24rem', customCss: 'margin-block-start: calc(-1 * var(--so-space-3xl))' }
          } }, [b.text('panel-title', 'h2', 'At a glance', { name: 'Panel heading', styles: { base: { textStyle: tok('text.h3') } } }), facts, feeBlock({ paddingBlockStart: tok('space.md'), borderBlockStart: tok('border.default') }), action()]);
          // With no picture to cross, the opening's ground runs on a little, so the card crosses colour and never the words.
          const ground = b.el('ground', 'div', { name: 'Opening ground', unless: entry('featuredImage'), styles: { base: { paddingBlockEnd: tok('space.xl'), background: tok('color.opening') } } }, []);
          return [ground, content([columns([panel, b.el('words', 'div', { name: 'Words', styles: { base: { flexGrow: 1, minWidth: '0' }, desktop: { paddingBlockStart: tok('space.2xl') } } }, [main([body, close()])])], tok('space.2xl'))], { paddingBlockStart: '0' })];
        }
      }
    };

    // The collection's other entries, by name: the way on for someone who is not sure this is the one.
    const other = b.el('other', 'li', { name: 'Another', styles: { base: { layout: 'stack', gap: '0', minWidth: '0', paddingBlock: tok('space.md'), borderBlockStart: tok('border.default') } } }, [
      linkText(b, b.text('other-title', 'h3', item('title'), { name: 'Title', styles: { base: { textStyle: tok('text.h3'), customCss: LINKED_TITLE.replace('align-items: center', 'align-items: flex-start') } } }), item('entryLink')),
      b.text('other-summary', 'p', item('excerpt'), { name: 'Summary', when: item('excerpt'), styles: { base: { textStyle: tok('text.small'), color: tok('color.muted') } } })
    ]);
    const others = b.el('others', 'nav', { name: 'Others', ariaLabel: look.others, styles: { base: { background: tok('color.surface-alt'), paddingBlock: tok('space.2xl'), paddingInline: tok('container.gutter') } } }, [
      b.el('others-inner', 'div', { name: 'Others', styles: { base: { layout: 'stack', gap: tok('space.lg'), ...WIDTH } } }, [
        b.text('others-heading', 'h2', look.others, { name: 'Others heading', styles: { base: { textStyle: tok('text.h2'), ...(look.facts === 'centred' ? { textAlign: 'center' } : {}) } } }),
        b.el('others-list', 'ul', { name: 'The others', styles: { base: { customCss: `${LIST}; display: grid; grid-template-columns: repeat(auto-fit, minmax(min(100%, 13rem), 1fr)); gap: 0 var(--so-grid-gutter)` } } }, [othersLoop(b, 'others-loop', [other], 'Others')])
      ])
    ]);
    return [b.el('service', 'article', { name: 'Service' }, [opening, ...arranged()]), others];
  }
);

/** The theme's own: the opening's words first, the facts along one line and who it suits leading the words. A counsellor's. */
export const SERVICE_ENTRY_LAYOUT = serviceEntry({ id: 'service-entry', name: 'Service', leads: 'the title and summary on the opening colour with a way back to the index, the practical facts (duration, format, owner-supplied fee) along one line, who it suits', opening: 'default', facts: 'line', others: 'Other things people bring', without: ['practitioner', 'level', 'feeLink'] });
/** A split ground, the appointment as a ruled record beside the words: a dental practice's. */
export const SERVICE_ENTRY_SPLIT_LAYOUT = serviceEntry({ id: 'service-entry-framed', name: 'Service, ruled record', leads: 'the title and summary beside a framed picture with a way back to the index, a raised hand and what is left to the patient, the practical facts as a ruled record', opening: 'split', facts: 'record', others: 'Other treatments', without: ['level'] });
/** Picture first, then the appointments drawn to their length: a clinic's. */
export const SERVICE_ENTRY_MEDIA_LAYOUT = serviceEntry({ id: 'service-entry-picture-first', name: 'Service, picture first', leads: 'a picture beside the title and summary with a way back to the index, the first visit and each one after drawn to their length with their fees, who it suits', opening: 'media-start', facts: 'visits', others: 'Other services', without: ['level'] });
/** Centred, the facts set down the middle: a class's. */
export const SERVICE_ENTRY_CENTERED_LAYOUT = serviceEntry({ id: 'service-entry-centered', name: 'Service, centred', leads: 'the title and summary centred over a wide picture with a way back to the index, a line of reassurance, the practical facts and who it suits down the middle', opening: 'centered', facts: 'centred', others: 'Other classes', without: [] });
/** A full-width headline over the picture, the facts large on a dark band: a programme's. */
export const SERVICE_ENTRY_HEADLINE_LAYOUT = serviceEntry({ id: 'service-entry-headline', name: 'Service, headline', leads: 'a large title beside a slanted picture with a way back to the index, the week as a set on a dark band, who it suits and the practical facts', opening: 'headline', facts: 'band', others: 'Other programmes', without: ['practitioner'] });
