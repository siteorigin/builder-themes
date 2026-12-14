/**
 * What each kit offers, kept once as a collection: a directory row on Home or a directory page and the entry's own
 * page read the same entry, so one edit reaches both (BRIEF: Journeys and content). Two kinds, each read by its entry
 * layout in collections/index.ts:
 *
 * - services (a trade, a repair, an item for hire): a short note, a deciding fact, a close view, a price, and the next step;
 * - courses (a class or a course): level, when, where, how long, the fee, who teaches it, and the next step.
 *
 * Entries have pages of their own under the directory page's address and no index of their own: the directory page
 * is the index, and an entry's breadcrumb leads back to it. They are listed in the collection's own order, which the
 * owner changes by dragging.
 */
import type { KitCollection } from '@catalogue/content';
import type { ContentBuilder } from '@catalogue/content-dsl';
import type { LinkValue, ListConnection } from '@shared/types';

const NO_LINK: LinkValue = { type: 'none', target: '' };
const text = (label: string, description: string) => ({ type: 'string', label, default: '', description });
/**
 * The directory's circle keeps to Vantage's rule (REVIEW.md R6): a close view, else the deciding fact, else nothing.
 * An entry's own picture fills its page's circle; a close view of it, where there is one, fills the row's.
 */
const closeUp = { type: 'image', label: 'Close view', default: { assetId: null, alt: '' }, description: 'A detail shown in the directory row’s circle, such as hands at work or a part of the thing. Leave it empty and the row shows the fact, or no circle.' };
const next = {
  next: { type: 'link', label: 'Next step', default: NO_LINK, description: 'Where its page sends a visitor who wants it: a quote, a date or a place. Leave it empty and the page has no button.' },
  nextLabel: text('Next step’s words', 'The button’s words, such as “Ask about a binding”.')
};

export const SERVICE_FIELDS = {
  note: text('Short note', 'A few words under its name in the directory and over it on its page, such as “Up to 200 guests”. The row’s explanation beside the name is the entry’s Excerpt (Cards and lists → Excerpt); while it has none, this note takes that place.'),
  fact: text('Fact in the circle', 'A deciding fact of a few characters, shown in the circle while it has no picture, such as “A6”. Leave it empty for no circle.'),
  closeUp,
  price: text('Price', 'What it costs, or how it is priced, in bold under its name on its page, such as “From $65 a copy”.'),
  ...next
};

export const COURSE_FIELDS = {
  level: text('Level or age', 'Who it is for, such as “A1” or “Ages 5 to 11”: over its name on its page. In a directory a short code such as A1 can stand in the circle; a phrase is a line under the name. The row’s explanation beside the name is the entry’s Excerpt (Cards and lists → Excerpt).'),
  when: text('When', 'When it runs, in a few words, such as “Tuesdays, 7 to 8.30 pm”: in bold under its name on its page.'),
  place: text('Where', 'Such as “Room 1, 12 Chapel Street”.'),
  duration: text('How long', 'Such as “10 weeks”.'),
  fee: text('Fee', 'What it costs, such as “$180 a term”.'),
  tutor: text('Tutor', 'Who teaches it. Leave it empty while nobody is named.'),
  closeUp,
  ...next
};

type Entry = Omit<KitCollection['entries'][number], 'publishedAt'>;

/** A collection of services or courses whose entries have pages under `route` and no index of their own. */
export function offerCollection(o: {
  key: string;
  name: string;
  singularName: string;
  route: string;
  kind: 'service' | 'course';
  description: string;
  entries: Entry[];
}): KitCollection {
  return {
    key: o.key,
    settings: {
      name: o.name,
      singularName: o.singularName,
      route: o.route,
      kind: 'structured',
      description: o.description,
      fields: o.kind === 'service' ? SERVICE_FIELDS : COURSE_FIELDS,
      pages: { detail: true, archive: false }
    } as KitCollection['settings'],
    entryLayout: o.kind,
    inMenu: false,
    // A collection's own order is newest first, so the first entry is dated last: the directory lists them as authored.
    entries: o.entries.map((e, i) => ({ ...e, publishedAt: `2026-11-${String(28 - i).padStart(2, '0')}` }))
  } as KitCollection;
}


/**
 * Connect a placed list to a collection's published entries, in the collection's own order. The section keeps its
 * authored rows for previews and for the day it is disconnected. `empty` is what the list says with no entry
 * published (BRIEF: empty states): one line naming the kit's own page or channel to ask through, since each kit's is
 * different.
 */
export function connectList(b: ContentBuilder, id: string, collectionId: string, fields: ListConnection['fields'], o: { prop?: string; limit?: number; empty: string }): string {
  const node = b.nodes[id];
  if (node?.kind !== 'instance') throw new Error(`Expected a placed section at ${id}`);
  const query = { collectionId, sort: [{ field: 'entryOrder', direction: 'asc' as const }], ...(o.limit ? { limit: o.limit } : {}) };
  node.listSources = { ...node.listSources, [o.prop ?? 'items']: { query, fields, empty: o.empty } };
  return id;
}

/** A directory row read from a service entry: its name is the link to its page. */
export const SERVICE_ROW = { title: 'title', note: 'field.note', fact: 'field.fact', image: 'field.closeUp', description: 'excerpt', link: 'entryLink' };

/**
 * A price menu's item read from a service entry: its note is the menu's group, its name the link to its page, and its
 * fact (how long the job takes) a label beside the price, so each job's time is said once, by the job.
 */
export const MENU_ROW = { category: 'field.note', name: 'title', price: 'field.price', description: 'excerpt', tags: 'field.fact', actionLink: 'entryLink' };

/**
 * A directory row read from a class whose ages are a phrase: when it runs, then who it is for, under its name, so one
 * row answers whether a child can come and when; its close view in the circle.
 */
export const TIMETABLE_ROW = { title: 'title', fact: 'field.when', note: 'field.level', image: 'field.closeUp', description: 'excerpt', link: 'entryLink' };

/** A directory row read from a course whose level is a short code (A1, B1): when it runs under its name, the level in the circle. */
export const LEVEL_ROW = { title: 'title', note: 'field.when', fact: 'field.level', image: 'field.closeUp', description: 'excerpt', link: 'entryLink' };
