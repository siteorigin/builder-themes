/**
 * What Tenure's four kits share: connecting a list to a collection, the collections' settings (people, services,
 * insights), the header with its regulatory bar and the footer with its disclosure, and the placeholders every
 * regulated fact starts as. Each kit gives its own firm's words.
 *
 * Every firm is fictional, every phone number and address is a reserved example, and every regulated fact (licence
 * wording, registration and reference numbers, the regulator's name) is a bracketed placeholder the owner replaces.
 */
import type { KitCollection, PackNode } from '@catalogue/content';

type CollectionSettings = KitCollection['settings'];
import type { ContentBuilder } from '@catalogue/content-dsl';
import { collectionLink, pageLink } from '@catalogue/content-dsl';

export const NO_LINK = { type: 'none', target: '' };

/** The regulated facts every kit starts with, for the owner to replace. */
export const REGULATORY = {
  bar: '[Firm legal name] is authorised and regulated by [regulator]. Registration number [number].',
  registration: 'Registered in [country], company number [number]. Registered office: [address].'
};

/** Connects one of a placement's lists to a collection: the entries it finds, each read into the item's fields. */
export function connect(b: ContentBuilder, id: string, prop: string, collectionId: string, fields: Record<string, string>, direction: 'asc' | 'desc' = 'desc'): string {
  const node = b.nodes[id] as unknown as PackNode & { listSources?: Record<string, unknown> };
  node.listSources = { ...(node.listSources ?? {}), [prop]: { query: { collectionId, sort: [{ field: 'publishedAt', direction }] }, fields } };
  return id;
}

/** A label and value row for a ledger (block.facts, a collection's `details` or `facts` field). */
export const row = (label: string, value: string) => ({ label, value });

/** Contact details as contact.details reads them. */
export function contactItems(o: { email: string; phone: string; office: string; hours: string }) {
  return [
    { icon: 'phone', label: 'Phone', value: o.phone, link: { type: 'tel', target: o.phone.replace(/[^\d+]/g, '') } },
    { icon: 'mail', label: 'Email', value: o.email, link: { type: 'email', target: o.email } },
    { icon: 'map-pin', label: 'Office', value: o.office, link: NO_LINK },
    { icon: 'clock', label: 'Hours', value: o.hours, link: NO_LINK }
  ];
}

const LIST = { type: 'list', itemLabel: 'Row', titleField: 'label', fields: { label: { type: 'string', label: 'Label', required: true }, value: { type: 'string', label: 'Value' } } };

/** A People collection's settings: the fields the profile and the directory read (collections/index.ts). */
export function peopleSettings(description: string): CollectionSettings {
  return {
    name: 'People',
    singularName: 'Person',
    kind: 'structured',
    route: '/people/',
    description,
    fields: {
      role: { type: 'string', label: 'Role' },
      principal: { type: 'boolean', label: 'Principal', description: 'Principals are shown large, first, in the team grid.' },
      focus: { type: 'string', label: 'Works on' },
      motto: { type: 'string', label: 'In their words' },
      areas: { type: 'string', label: 'Areas of focus', description: 'Separated by commas. Each area is a filter in the directory.' },
      details: { ...LIST, label: 'Contact and details', itemLabel: 'Detail' },
      registration: { type: 'string', label: 'Registration', description: 'Their regulatory status, as the regulator requires it.' }
    },
    cardFields: ['role']
  };
}

/** A Services collection's settings: the fields the service page reads. */
export function servicesSettings(description: string): CollectionSettings {
  return {
    name: 'Services',
    singularName: 'Service',
    kind: 'structured',
    route: '/services/',
    description,
    fields: {
      suitedTo: { type: 'string', label: 'Who it suits' },
      advisedBy: { type: 'string', label: 'Advised by' },
      facts: { ...LIST, label: 'At a glance', itemLabel: 'Fact' }
    },
    cardFields: ['suitedTo']
  };
}

/** An Insights collection's settings, with its topics. */
export function insightsSettings(description: string, topics: Record<string, string>): CollectionSettings {
  return {
    name: 'Insights',
    singularName: 'Insight',
    kind: 'editorial',
    route: '/insights/',
    description,
    taxonomies: { categories: { label: 'Topics', terms: Object.fromEntries(Object.entries(topics).map(([key, label]) => [key, { label }])) } }
  };
}

/** The fields a directory or a team grid reads from a People collection. */
export const PEOPLE_DIRECTORY_FIELDS = { name: 'title', role: 'field.role', focus: 'field.focus', areas: 'field.areas', portrait: 'featuredImage', link: 'entryLink' };
export const PEOPLE_GRID_FIELDS = { name: 'title', role: 'field.role', principal: 'field.principal', motto: 'field.motto', bio: 'field.focus', portrait: 'featuredImage', link: 'entryLink' };
/** The fields a service list reads from a Services collection. */
export const SERVICE_FIELDS = { title: 'title', description: 'excerpt', advisers: 'field.advisedBy', link: 'entryLink' };

type Link = { label: string; link: unknown; sub?: boolean };

/** The header: the regulatory bar, the wordmark, four or five links, a quiet client login and one action. */
export function header(b: ContentBuilder, o: { links: Link[]; ctaLabel: string; ctaLink?: unknown; phone: string; email: string; loginLabel?: string }) {
  return [
    b.place('shell.header', {
      siteName: '{siteName}',
      links: o.links,
      ctaLabel: o.ctaLabel,
      ctaLink: o.ctaLink ?? pageLink('contact'),
      ctaStyle: 'secondary',
      regulatory: REGULATORY.bar,
      phone: o.phone,
      email: o.email,
      ...(o.loginLabel ? { loginLabel: o.loginLabel, loginLink: { type: 'url', target: 'https://example.com/client-login' } } : {})
    })
  ];
}

/** The footer: the disclosure as a standfirst, the links in columns, the contact details and the small print. */
export function footer(
  b: ContentBuilder,
  o: { tagline: string; disclosure: string; columns: [string, Link[]][]; phone: string; email: string; office: string; legal: Link[] }
) {
  const headings = Object.fromEntries(o.columns.map(([heading], i) => [i === 0 ? 'linksHeading' : `links${i + 1}Heading`, heading]));
  return [
    b.place('shell.footer', {
      siteName: '{siteName}',
      tagline: o.tagline,
      disclosure: o.disclosure,
      ...headings,
      links: o.columns.flatMap(([, links], i) => links.map((l) => ({ ...l, column: String(i + 1) }))),
      contactHeading: 'Contact',
      contact: [
        { label: o.phone, link: { type: 'tel', target: o.phone.replace(/[^\d+]/g, '') } },
        { label: o.email, link: { type: 'email', target: o.email } },
        { label: o.office, link: NO_LINK }
      ],
      copyright: '© {year} {siteName}.',
      registration: REGULATORY.registration,
      legal: o.legal
    })
  ];
}

export { collectionLink, pageLink };
