/**
 * Rich text for content: the block form the Builder stores (`RichText`), written with two small helpers so a kit's
 * answers, plan features and tab copy read as sentences, not as nested records.
 */

/** Paragraphs, each given as one string. */
export const paragraphs = (...texts: string[]) => texts.map((text) => ({ type: 'p', spans: [{ text }] }));

/** A list of ticked items, as a plan's features are. */
export const checks = (...items: string[]) => [{ type: 'check', items: items.map((text) => [{ text }]) }];

/** A plain bulleted list. */
export const bullets = (...items: string[]) => [{ type: 'ul', items: items.map((text) => [{ text }]) }];

/** One paragraph of plain text and linked words: `linked('Use the ', { text: 'contact page', link }, '.')`. */
export const linked = (...parts: Array<string | { text: string; link: { type: string; target: string; anchor?: string } }>) => [
  { type: 'p', spans: parts.map((part) => (typeof part === 'string' ? { text: part } : part)) }
];
