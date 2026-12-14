/**
 * What Mullion's kits share: the collection fields a project is described with, and small helpers that write a
 * project's pictures and facts the way an entry stores them. A kit's text and pictures are its own; only the shape is
 * shared.
 */
import { sampleImage } from '@catalogue/content-dsl';
import type { ContentBuilder } from '@catalogue/content-dsl';
import type { KitCollection } from '@catalogue/content';

export const NO_LINK = { type: 'none', target: '' };

type KitEntry = KitCollection['entries'][number];

/**
 * A project with an ID of its own, so a picture's caption elsewhere in the kit can name it and lead to its page. The
 * kit type leaves an entry's ID out; Studio makes the entry under this one (`en_` and 4 to 32 letters or digits).
 */
export const entry = (entryId: string, e: KitEntry): KitEntry => ({ ...e, entryId }) as KitEntry;

/** A link to the page of the project with that ID: it follows the project wherever the collection moves it. */
export const entryLink = (entryId: string) => ({ type: 'entry', target: entryId }) as const;

/** A short answer or form notice, as a single paragraph in the text editor. */
export const paragraph = (text: string) => [{ type: 'p', spans: [{ text }] }];

/**
 * One of a project's pictures: a sample picture and the caption shown under it. A row whose picture is not wanted (a
 * site made without sample pictures) keeps its caption and shows no picture, which the gallery leaves out.
 */
export const shots = (rows: Array<[id: string, caption: string]>) => rows.map(([id, caption], i) => ({ id: `shot-${i + 1}`, image: sampleImage(id), caption }));

/** The answers of a form question that offers choices, from a line each. */
export const choices = (lines: string) => lines.split('\n').map((label, i) => ({ id: `c${i + 1}`, label, value: label }));

/** One of a project's facts: a label over a value, in the order given. */
export const facts = (rows: Array<[label: string, value: string]>) => rows.map(([label, value], i) => ({ id: `fact-${i + 1}`, label, value }));

const text = (label: string) => ({ type: 'string' as const, label, default: '' });

/** A project's pictures in order, each with the caption shown under it. */
export const PICTURES = {
  type: 'list' as const,
  label: 'Pictures',
  itemLabel: 'Picture',
  titleField: 'caption',
  fields: { image: { type: 'image' as const, label: 'Picture', default: { assetId: null, alt: '' } }, caption: text('Caption') },
  default: []
};

/** A room's finishes, the one it has most of first, each with the parts of the room it covers. */
export const FINISHES = {
  type: 'list' as const,
  label: 'Finishes',
  itemLabel: 'Finish',
  titleField: 'name',
  fields: {
    image: { type: 'image' as const, label: 'Picture of the finish', default: { assetId: null, alt: '' } },
    name: text('Name'),
    share: { type: 'number' as const, label: 'Parts of the room', default: 1 }
  },
  default: []
};

/** A room's finishes as an entry stores them: the picture's ID after `in-finish-`, the name, the parts of the room. */
export const finishes = (rows: Array<[id: string, name: string, share: number]>) => rows.map(([id, name, share], i) => ({ id: `finish-${i + 1}`, image: sampleImage(`in-finish-${id}`), name, share }));

/**
 * The custom fields of a collection of projects, works or services: where and when, a status the kit names, the
 * pictures with their captions, and a list of facts. `status` takes the kit's own words.
 */
export function projectFields(statusLabel: string, statuses: string[]) {
  return {
    place: text('Place'),
    year: text('Year'),
    status: { type: 'enum' as const, label: statusLabel, options: statuses.map((s) => ({ value: s.toLowerCase().replace(/[^a-z0-9]+/g, '-'), label: s })), default: statuses[0].toLowerCase().replace(/[^a-z0-9]+/g, '-') },
    pictures: PICTURES,
    facts: {
      type: 'list' as const,
      label: 'Facts',
      itemLabel: 'Fact',
      titleField: 'label',
      fields: { label: { ...text('Label'), required: true }, value: text('Value') },
      default: []
    }
  };
}

/** The option value `projectFields` makes of a status label. */
export const statusValue = (label: string) => label.toLowerCase().replace(/[^a-z0-9]+/g, '-');

/** A guide can sit under the previous page in the header. The footer lists each page directly. */
export type NavLink = [label: string, link: { type: string; target: string }, placement?: 'sub'];

/**
 * A kit's header and footer: the same few links in the same order, one text action in the header that names the
 * enquiry, and the footer's prompt with that action, so every page ends on the way to start a conversation. The footer
 * is the one-row colophon: the studio, the links and the email on one ruled line.
 */
export function shellFor(o: { nav: NavLink[]; action: string; actionLink: { type: string; target: string }; tagline: string; prompt: string; email: string; plainHeader?: boolean }): {
  header: (b: ContentBuilder) => string[];
  footer: (b: ContentBuilder) => string[];
} {
  const links = o.nav.map(([label, link, placement], i) => ({ id: `nav-${i + 1}`, label, link, sub: placement === 'sub' }));
  // The header's enquiry already leads to Contact, so the header does not name that page twice; the footer does.
  // A kit whose opening has its action right under the header keeps the plain link there instead.
  const top = o.plainHeader ? links : links.filter((l) => l.link.target !== o.actionLink.target);
  return {
    header: (b) => [b.place('shell.header', { siteName: '{siteName}', ctaLabel: o.plainHeader ? '' : o.action, ctaLink: o.plainHeader ? NO_LINK : o.actionLink, links: top })],
    footer: (b) => [
      b.place('shell.footer', {
        siteName: '{siteName}',
        tagline: o.tagline,
        prompt: o.prompt,
        promptLabel: o.action,
        promptLink: o.actionLink,
        links: links.map(({ id, label, link }) => ({ id, label, link, column: '1' })),
        contact: [{ id: 'footer-mail', label: o.email, link: { type: 'email', target: o.email } }],
        copyright: '© {year} {siteName}.'
      }, { variant: { layout: 'minimal' } })
    ]
  };
}
