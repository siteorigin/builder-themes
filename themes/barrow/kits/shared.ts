/**
 * What Barrow's four shop kits share: links to the connected store's own pages (the storefront link type), the shell
 * (a shopping header with search and the cart, a footer of shop links), and the pages every shop has: delivery and
 * returns, contact, a product page and a collection page. A kit gives each its own words, products and pictures.
 *
 * Product and collection pages here are written at the address the Builder gives its own storefront pages
 * (/collections/<handle>/ and /products/<handle>/), so on a site that has no store yet the shop sections read the
 * handle from the address and show the kit's sample catalogue. Once a store is connected, the Builder's Product and
 * Collection templates serve every other handle; these pages stay for the sample handles only and can be deleted.
 * Nothing here states a price, a stock level or a delivery promise: those belong to the store.
 */
import type { LinkValue } from '@shared/types';
import type { ContentBuilder } from '@catalogue/content-dsl';
import type { KitPage } from '@catalogue/content';
import { kitPage, pageLink } from '@catalogue/content-dsl';

export const NO_LINK: LinkValue = { type: 'none', target: '' };
/**
 * A kit links its own pages: a storefront link (the store's shop, cart, collections and products) needs a connected
 * store, which a new site from a kit does not have yet (the Builder refuses it), so the kit's shop, category and
 * product pages stand in, at the storefront's own addresses, until the merchant connects a store.
 */
export const SHOP_LINK: LinkValue = pageLink('shop');
export const collectionRoute = (handle: string): LinkValue => pageLink(`collection-${handle}`);
export const productRoute = (handle: string): LinkValue => pageLink(`product-${handle}`);
export const email = (address: string): LinkValue => ({ type: 'email', target: address });

export const muted = { variant: { tone: 'muted' } };
export const dark = { variant: { tone: 'inverse' } };

/** A rich-text answer in the form a list's richtext field takes. */
export const para = (text: string) => [{ type: 'p', spans: [{ text }] }];

export interface Nav {
  label: string;
  link: LinkValue;
}

/** The shopping header: the shop's name, category links and a button to the search page. The header's own search link only recognises a Site search page, not the shop's product search, and the cart is a storefront link that needs a connected store (both in the builder-gaps handoff). */
export function shopHeader(b: ContentBuilder, links: Nav[]): string[] {
  return [b.place('shell.header', { siteName: '{siteName}', links, ctaLabel: 'Search', ctaLink: pageLink('search'), ctaStyle: 'secondary', showSearch: true })];
}

export interface FooterSpec {
  tagline: string;
  shop: Nav[];
  help: Nav[];
  about: Nav[];
  contactEmail: string;
}

/** The footer: shop, help and the shop itself in columns, one contact line, the policies, no social icons. */
export function shopFooter(b: ContentBuilder, spec: FooterSpec): string[] {
  const column = (items: Nav[], n: '1' | '2' | '3') => items.map((i) => ({ ...i, column: n }));
  return [
    b.place('shell.footer', {
      siteName: '{siteName}',
      showSiteName: true,
      tagline: spec.tagline,
      linksHeading: 'Shop',
      links2Heading: 'Help',
      links3Heading: 'Company',
      // The email closes the company column instead of standing alone in a column of its own.
      links: [...column(spec.shop, '1'), ...column(spec.help, '2'), ...column([...spec.about, { label: spec.contactEmail, link: email(spec.contactEmail) }], '3')],
      contactHeading: '',
      contact: [],
      copyright: '© {year} {siteName}.',
      legal: []
    })
  ];
}

/** Delivery and returns: the page's structure, with the merchant's own policy to be written in. Nothing is promised for them. */
export function deliveryPage(b: ContentBuilder, what: { intro: string; items: Array<{ question: string; answer: string }> }): string[] {
  return [
    b.place('intro.page', { eyebrow: 'Help', heading: 'Delivery and returns', lead: what.intro }),
    b.place('content.text', {
      eyebrow: '',
      heading: 'How delivery and returns work',
      body: [
        'Delivery options, prices and times for your address are shown at checkout, from the store’s own shipping settings. We never quote a time here that checkout does not show.',
        '**Returns** are handled by email: tell us the order and what you would like to send back, and we will reply with what to do next. The returns window is the one in the store’s policy settings.'
      ]
    }),
    b.place('faq.list', { eyebrow: '', heading: 'Delivery, returns and orders', lead: '', items: what.items.map((i) => ({ question: i.question, answer: para(i.answer) })) }, muted)
  ];
}

export interface ContactSpec {
  lead: string;
  email: string;
  extra: Array<{ icon: string; label: string; value: string }>;
}

export function contactPage(b: ContentBuilder, spec: ContactSpec): string[] {
  return [
    b.place('intro.page', { eyebrow: 'Contact', heading: 'Write to us', lead: spec.lead }),
    b.place('contact.details', {
      eyebrow: '',
      heading: 'Email us',
      lead: '',
      items: [{ icon: 'mail', label: 'Email', value: spec.email, link: email(spec.email) }, ...spec.extra.map((e) => ({ ...e, link: NO_LINK }))],
      actionLabel: '',
      actionLink: NO_LINK
    }),
    // Not connected to any form service until the merchant connects one. On the same ground as the details above, so
    // the page reads as one set of ways to reach the shop.
    b.place('contact.form', { eyebrow: '', heading: 'Or send a message', lead: 'Include your order number if you have one, and we will reply by email.', endpoint: '', accessKey: '' })
  ];
}

/**
 * The page of a collection: its heading with the shop's categories under it on the same ground, the current one marked,
 * then the filtered grid, which reads the collection from the page's address.
 */
export function collectionBody(b: ContentBuilder, what: { eyebrow: string; title: string; lead: string; pageSize?: number }): string[] {
  const filters = b.place('shop.collection-filters');
  return [
    b.place('intro.page', { eyebrow: what.eyebrow, heading: what.title, lead: what.lead, showBreadcrumbs: true }, { variant: { size: 'listing' } }),
    b.place('shop.collection-grid', { heading: '', lead: '', navLabel: 'Categories' }, { variant: { layout: 'links', tone: 'muted' } }),
    b.place('shop.product-grid', { heading: '', lead: '', pageSize: what.pageSize ?? 12, showBadge: true }, { slots: { filters: [filters] } })
  ];
}

/**
 * A product page: the details (gallery, title, price, options, purchase, description) with the product's facts beside
 * them, then the store's policies and the shop's categories to keep browsing. The categories, not a grid of products: a
 * grid on a product page cannot leave out the product it sits under, so it would offer the shopper what they are
 * already looking at.
 */
export function productBody(
  b: ContentBuilder,
  what: { facts: Array<{ label: string; value: string; link?: LinkValue }>; care?: string; moreHeading: string }
): string[] {
  // The policy is one row of the facts, beside the buy button, as well as the full answers below the product.
  const rows = [...what.facts, { label: 'Delivery and returns', value: 'How they work', link: pageLink('delivery-and-returns') }];
  const facts = b.place('block.facts', { heading: 'Details', items: rows.map((f) => ({ ...f, link: f.link ?? NO_LINK })) });
  return [
    b.place('shop.product-details', { showVendor: false }, { slots: { details: [facts] } }),
    b.place(
      'faq.list',
      {
        eyebrow: '',
        heading: 'Delivery, returns and care',
        lead: '',
        items: [
          { question: 'Delivery', answer: para('Delivery options and times for your address are shown at checkout, from the store’s own shipping settings.') },
          { question: 'Returns', answer: para('The returns window and how to start a return are set out on the Delivery and returns page.') },
          ...(what.care ? [{ question: 'Care', answer: para(what.care) }] : [])
        ]
      },
      muted
    ),
    b.place('shop.collection-grid', { heading: what.moreHeading, lead: '' })
  ];
}

export const homeLink = pageLink('home');

/**
 * The sign-up that closes a kit's home: a quiet band the width of the page on the soft ground, the offer at the start
 * and the email field beside it, in a compact section just above the footer. The ground and the padding are the
 * section's, so the form sits in it with no card or padding of its own, never a box floating in a band of its own, which reads as an advert. Not
 * connected to any form service until the merchant connects one, and it says so.
 */
export function signupBand(b: ContentBuilder, what: { heading: string; lead: string }): string {
  return b.place('layout.section', {}, {
    variant: { spacing: 'compact', tone: 'muted' },
    slots: { content: [b.place('block.signup', { eyebrow: '', heading: what.heading, headingLevel: 'h2', lead: what.lead, endpoint: '', accessKey: '', submitLabel: 'Subscribe' }, { variant: { tone: 'muted' }, overrides: { inner: { base: { paddingBlock: '0px', paddingInline: '0px' } } } })] }
  });
}

/** A table prop from plain rows: the first column heads each row. */
export function table(columns: string[], rows: string[][], alignEnd: number[] = []) {
  const ids = columns.map((_, i) => `col_${i + 1}`);
  return {
    columns: columns.map((label, i) => ({ id: ids[i], label, ...(alignEnd.includes(i) ? { align: 'end' } : {}) })),
    rows: rows.map((cells, r) => ({ id: `row_${r + 1}`, cells: Object.fromEntries(cells.map((c, i) => [ids[i], [{ text: c }]])) }))
  };
}

/** One category page of a kit, at the storefront's own address for the collection. */
export function collectionKitPage(handle: string, title: string, lead: string, description: string): KitPage {
  return kitPage({ key: `collection-${handle}`, title, route: `/collections/${handle}/`, description, inMenu: false }, (b) => collectionBody(b, { eyebrow: '', title, lead }));
}

/** The product search page, at the storefront's own address for it. */
export const searchKitPage = (description: string): KitPage =>
  kitPage({ key: 'search', title: 'Search', route: '/search/', description, inMenu: false }, (b) => [
    b.place('shop.search', { heading: 'Search the shop', headingLevel: 'h1', lead: 'Search the catalogue by a product’s name.', pageSize: 12, showBadge: true }),
    b.place('shop.collection-grid', { heading: 'Or browse by category', lead: '' }, { variant: { tone: 'muted' } })
  ]);
