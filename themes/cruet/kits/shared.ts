/**
 * Helpers the four kits share: the form choices, the shell and the small repeating shapes of food-business content.
 * Everything here is sample copy for fictional businesses; none of it claims awards, ratings, certifications or
 * customers, and no number in it is an outcome.
 */
import { pageLink } from '@catalogue/content-dsl';
import type { ContentBuilder } from '@catalogue/content-dsl';

export const muted = { variant: { tone: 'muted' } };
export const dark = { variant: { tone: 'inverse' } };

/** The options of a choice, dropdown or checkbox question: each answer is sent as the words it was given. */
export const choices = (...labels: string[]) => labels.map((label) => ({ id: label.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, ''), label, value: label }));

/** One question of a form. */
export const field = (label: string, name: string, type: string, extra: Record<string, unknown> = {}) => ({ label, name, type, required: false, placeholder: '', ...extra });

/** A list of facts as written for a person: a row per period, a closed day said as Closed. */
export const hours = (...rows: Array<[days: string, time: string]>) => rows.map(([days, time]) => ({ days, time }));

/**
 * An inner page's opening: its title, in the layout and on the ground that suit that page (`intro.page`). The header
 * stands on the opening ground, the default one here. Layouts: the ruled title, a centred title page, beside a picture
 * at either side, a wide picture first, a poster and a board of facts.
 */
export const intro = (b: ContentBuilder, props: Record<string, unknown> = {}, variant: { tone?: string; layout?: string } = {}) =>
  b.place('intro.page', { eyebrow: '', heading: '{pageTitle}', lead: '', ...props }, { variant: { tone: 'default', ...variant } });

/** A paragraph of rich text, for an answer that links to another page. */
type RichParagraph = { type: 'p'; spans: Array<{ text: string; link?: ReturnType<typeof pageLink> }> };

/** Question and answer lists: answers are plain paragraphs, written by the owner (rich ones where an answer links on). */
export const faqs = (...pairs: Array<[question: string, answer: string | RichParagraph[]]>) =>
  pairs.map(([question, answer]) => ({ question, answer: typeof answer === 'string' ? [answer] : answer }));

export { pageLink };

/** A block (a list of facts, say) in a section of its own, at the page's width: a wide block sets its heading in a rail beside it. */
export const inSection = (b: ContentBuilder, block: string, tone: 'default' | 'muted' | 'inverse' = 'default') =>
  b.place('layout.section', {}, { variant: { tone }, slots: { content: [block] } });
