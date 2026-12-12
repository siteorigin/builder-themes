/**
 * What Waypost's five site kits share: the fields every listing collection (rooms, tours, properties, homes) records,
 * the way a card list on a page is connected to one of them, and the entry shapes the sample content is written in.
 *
 * A listing's cards read these fields, so a kit's own words live in the entries, and every card, entry page and
 * collection layout below reads the same names:
 *   kicker, fact1..fact4, price, priceNote, status  one line each, shown on the card; the facts are values only, in
 *                                                   the same order in every entry, under labels the card list sets
 *   statusKind                                      what the status means: open, pending, closed or a stage
 *   facts                                           the entry page's fact band (label and value rows)
 *   particulars                                     the entry page's practical sheet: rows (a label and an optional
 *                                                   detail) under group names, such as In the room or Included
 *   gallery                                         the entry's pictures
 */
import type { KitCollection } from '@catalogue/content';
import type { ContentBuilder } from '@catalogue/content-dsl';
import { sampleRef } from '@catalogue/content-dsl';

type Fields = KitCollection['settings']['fields'];
type Entry = KitCollection['entries'][number];

const text = (label: string, extra: Record<string, unknown> = {}) => ({ type: 'string', label, default: '', ...extra });

/**
 * A list of pictures with captions. It is a list field rather than a gallery field because a gallery photo must have a
 * picture, so an entry made without the sample pictures would be refused; a list row may hold none and is simply left out.
 */
export const pictureList = (label: string) => ({
  type: 'list',
  label,
  itemLabel: 'Picture',
  titleField: 'caption',
  fields: { image: { type: 'image', label: 'Picture', default: { assetId: null, alt: '' } }, caption: text('Caption'), description: text('Description', { description: 'Optional. What the picture shows, in words, for a plan or a drawing.' }) },
  default: [],
  max: 24
});

/** The fields every listing collection has, then the kit's own. */
export function listingFields(extra: Fields = {}): NonNullable<Fields> {
  return {
    kicker: text('Kind', { description: 'A short label over the title on cards, such as the type of room or the area.' }),
    fact1: text('Card fact 1'),
    fact2: text('Card fact 2'),
    fact3: text('Card fact 3'),
    fact4: text('Card fact 4'),
    price: text('Price line', { description: 'As the owner states it, for example "From £150 a night". Leave empty to show none.' }),
    priceNote: text('Price note', { description: 'What the price is, such as "Illustrative rate"; shown with the price.' }),
    status: text('Status', { description: 'For example Available or Under offer. Leave empty when the entry has none.' }),
    statusKind: {
      type: 'enum',
      label: 'Status means',
      default: 'auto',
      options: [
        { value: 'auto', label: 'Read it from the words' },
        { value: 'open', label: 'Can be had' },
        { value: 'pending', label: 'Pending, such as under offer' },
        { value: 'closed', label: 'Closed, such as sold or let' },
        { value: 'stage', label: 'A stage, such as under construction' }
      ],
      description: 'What the status says about whether the entry can be had: it sets the mark beside the words, and a closed entry is muted.'
    },
    facts: {
      type: 'list',
      label: 'Facts',
      itemLabel: 'Fact',
      titleField: 'label',
      fields: { label: text('Label', { required: true }), value: text('Value', { required: true }) },
      default: [],
      max: 6
    },
    particulars: {
      type: 'list',
      label: 'Particulars',
      itemLabel: 'Particular',
      titleField: 'label',
      fields: {
        group: text('Group', { description: 'Rows with the same group are listed together under it, such as In the room, Included or Arriving.' }),
        label: text('Item', { required: true }),
        detail: text('Detail', { description: 'Optional. A line more, such as a time, a size or a condition.' })
      },
      default: [],
      max: 24
    },
    gallery: pictureList('Pictures'),
    ...extra
  };
}

/**
 * The direct contact an entry page's closing band shows under its action: the kit's own telephone and email as the
 * defaults, so every entry page offers the same route as the home page, and an entry can give its own.
 */
export function contactFields(phone: string, email: string): NonNullable<Fields> {
  return {
    phone: text('Telephone', { default: phone, description: 'The number the page’s closing band links to. Leave empty to show none.' }),
    email: text('Email', { default: email, description: 'The address the page’s closing band links to. Leave empty to show none.' })
  };
}

/** How a card list's fields read an entry of a listing collection. */
export const CARD_FIELDS = {
  image: 'cardImage',
  title: 'title',
  kicker: 'field.kicker',
  summary: 'excerpt',
  fact1: 'field.fact1',
  fact2: 'field.fact2',
  fact3: 'field.fact3',
  fact4: 'field.fact4',
  price: 'field.price',
  priceNote: 'field.priceNote',
  status: 'field.status',
  statusKind: 'field.statusKind',
  link: 'entryLink'
};

/** The card fields of a collection whose entries have a plan for the card, for a list that leads with plans. */
export const PLAN_CARD_FIELDS = { ...CARD_FIELDS, plan: 'field.plan' };

/** The card fields of a collection whose first entry opens the list, with a wide picture and a line of its own. */
export const OPENING_CARD_FIELDS = { ...CARD_FIELDS, wide: 'field.widePicture', line: 'field.line' };

/** Connect a placed listing's `items` to a collection, in the collection's own order. */
export function listFrom(b: ContentBuilder, nodeId: string, collection: string, opts: { limit?: number; prop?: string; fields?: Record<string, string> } = {}): string {
  const node = b.nodes[nodeId] as unknown as { listSources?: Record<string, unknown> };
  node.listSources = {
    ...(node.listSources ?? {}),
    [opts.prop ?? 'items']: { query: { collectionId: collection, ...(opts.limit ? { limit: opts.limit } : {}) }, fields: opts.fields ?? CARD_FIELDS }
  };
  return nodeId;
}

/** A link to an entry that has a stable ID. */
export const entryLink = (id: string) => ({ type: 'entry', target: id });

type Row = Record<string, string>;
let rowCounter = 0;
export const rows = (items: Row[]): Array<Row & { id: string }> => items.map((r) => ({ id: `r${++rowCounter}`, ...r }));

/** A picture list's value: pictures by sample ID, with their captions. */
export const pictures = (items: Array<string | [string, string] | [string, string, string]>) =>
  items.map((it, i) => {
    const [id, caption, description] = Array.isArray(it) ? [it[0], it[1], it[2] ?? ''] : [it, '', ''];
    return { id: `p${i + 1}`, image: { assetId: sampleRef(id), alt: '' }, ...(caption ? { caption } : {}), ...(description ? { description } : {}) };
  });

export interface ListingEntry {
  title: string;
  excerpt: string;
  image: string;
  kicker?: string;
  facts?: Array<[string, string]>;
  /** The card's facts, values only, in the order of the card list's labels (three or four). */
  card?: [string, string, string] | [string, string, string, string];
  price?: string;
  priceNote?: string;
  status?: string;
  /** What the status means (open, pending, closed or stage); left out, it is read from the words. */
  statusKind?: 'open' | 'pending' | 'closed' | 'stage';
  gallery?: Array<string | [string, string] | [string, string, string]>;
  /** The practical sheet: [group, item, detail?] rows, in order. */
  particulars?: Array<[string, string] | [string, string, string]>;
  body: string[];
  extra?: Record<string, unknown>;
  slug?: string;
  /** A stable ID for an entry a page links to by name (the homes in an estate agent's opening). */
  entryId?: string;
  /** Keep the featured picture in the gallery too, for an entry whose page does not open on it (a plan-led home). */
  galleryKeepsImage?: boolean;
}

/** One sample entry of a listing collection; earlier entries carry later dates, so the newest-first order is the order written. */
export function listing(entry: ListingEntry, n: number): Entry & { entryId?: string } {
  const { title, excerpt, image, kicker = '', facts = [], card = ['', '', '', ''], price = '', priceNote = '', status = '', statusKind = 'auto', gallery = [], particulars = [], body, extra = {}, slug, entryId, galleryKeepsImage = false } = entry;
  return {
    ...(entryId ? { entryId } : {}),
    title,
    ...(slug ? { slug } : {}),
    publishedAt: `2026-09-${String(30 - n).padStart(2, '0')}`,
    draft: false,
    excerpt,
    featuredImage: sampleRef(image),
    body: body.join('\n\n'),
    values: {
      kicker,
      fact1: card[0],
      fact2: card[1],
      fact3: card[2],
      fact4: card[3] ?? '',
      price,
      priceNote,
      status,
      statusKind,
      facts: rows(facts.map(([label, value]) => ({ label, value }))),
      particulars: rows(particulars.map(([group, label, detail = '']) => ({ group, label, detail }))),
      // An entry page that opens on the featured picture leaves it out of the gallery rather than show it twice.
      gallery: pictures(galleryKeepsImage ? gallery : gallery.filter((it) => (Array.isArray(it) ? it[0] : it) !== image)),
      ...extra
    }
  };
}

/** A data table's value: column labels (`>` before one right-aligns it) and rows of plain text cells. */
export function table(columns: string[], body: string[][]) {
  const cols = columns.map((label, i) => ({ id: `col_${i + 1}`, label: label.replace(/^>/, ''), ...(label.startsWith('>') ? { align: 'end' } : {}) }));
  return {
    columns: cols,
    rows: body.map((row, r) => ({ id: `row_${r + 1}`, cells: Object.fromEntries(cols.map((c, i) => [c.id, row[i] ? [{ text: row[i] }] : []])) }))
  };
}
