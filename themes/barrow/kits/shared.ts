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
import type { ShopSamples } from '@shared/shop-samples';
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
const SHOP_UNAVAILABLE = 'The online shop is unavailable right now.';
export const collectionRoute = (handle: string): LinkValue => pageLink(`collection-${handle}`);
export const productRoute = (handle: string): LinkValue => pageLink(`product-${handle}`);
export const email = (address: string): LinkValue => ({ type: 'email', target: address });

export const muted = { variant: { tone: 'muted' } };
export const dark = { variant: { tone: 'inverse' } };
/** The campaign panel: the ground of Home's opening, which heads every other page as well. */
export const campaign = { variant: { tone: 'campaign' } };

/** A rich-text answer in the form a list's richtext field takes. */
export const para = (text: string) => [{ type: 'p', spans: [{ text }] }];

export interface Nav {
  label: string;
  link: LinkValue;
}

/** The shopping header: the shop's name, category links and a search box that leads to the search page. The header's own search link only recognises a Site search page, not the shop's product search, and the cart is a storefront link that needs a connected store (both in the builder-gaps handoff). */
export function shopHeader(b: ContentBuilder, links: Nav[], look: { surface?: string; navPosition?: string } = {}): string[] {
  return [b.place('shell.header', { siteName: '{siteName}', links, ctaLabel: 'Search', ctaLink: pageLink('search'), ctaStyle: 'search', showSearch: true, ...look })];
}

export interface FooterSpec {
  tagline: string;
  shop: Nav[];
  help: Nav[];
  about: Nav[];
  contactEmail: string;
}

/** The footer: help with an order first, then the shop and the company in columns, one contact line, the policies, no social icons. */
export function shopFooter(b: ContentBuilder, spec: FooterSpec): string[] {
  const column = (items: Nav[], n: '1' | '2' | '3') => items.map((i) => ({ ...i, column: n }));
  return [
    b.place('shell.footer', {
      siteName: '{siteName}',
      showSiteName: true,
      tagline: spec.tagline,
      linksHeading: 'Orders and help',
      links2Heading: 'Shop',
      links3Heading: 'Company',
      // The email closes the company column instead of standing alone in a column of its own.
      links: [...column(spec.help, '1'), ...column(spec.shop, '2'), ...column([...spec.about, { label: spec.contactEmail, link: email(spec.contactEmail) }], '3')],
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
    b.place('intro.page', { eyebrow: 'Help', heading: 'Delivery and returns', lead: what.intro }, campaign),
    b.place('faq.list', {
      eyebrow: '',
      heading: 'Before and after you order',
      lead: '',
      items: [
        { question: 'What will delivery cost?', answer: para('Delivery options and prices for your address are shown at checkout, before you pay, so the cost you see there is the one that applies to your order.') },
        ...what.items.map((i) => ({ question: i.question, answer: para(i.answer) }))
      ]
    }),
    b.place('cta.banner', { eyebrow: '', heading: 'Something to send back?', lead: 'Email us with your order number and we will reply with what to do next.', primaryLabel: 'Contact us', primaryLink: pageLink('contact'), secondaryLabel: '' }, muted)
  ];
}

export interface ContactSpec {
  lead: string;
  email: string;
  extra: Array<{ icon: string; label: string; value: string }>;
}

export function contactPage(b: ContentBuilder, spec: ContactSpec): string[] {
  return [
    b.place('intro.page', { eyebrow: 'Contact', heading: 'Write to us', lead: spec.lead }, campaign),
    b.place('contact.details', {
      eyebrow: '',
      heading: '',
      lead: '',
      items: [{ icon: 'mail', label: 'Email', value: spec.email, link: email(spec.email) }, ...spec.extra.map((e) => ({ ...e, link: NO_LINK }))],
      actionLabel: '',
      actionLink: NO_LINK
    }),
    // Not connected to any form service until the merchant connects one. On the same ground as the details above, so
    // the page reads as one set of ways to reach the shop.
    b.place('contact.form', { eyebrow: '', heading: 'Send a message', lead: 'Include your order number if you have one, and we will reply by email.', endpoint: '', accessKey: '' })
  ];
}

/**
 * The page of a collection: its heading with the shop's categories under it on the same ground, the current one marked,
 * then the filtered grid, which reads the collection from the page's address.
 */
export function collectionBody(b: ContentBuilder, what: { eyebrow: string; title: string; lead: string; pageSize?: number }): string[] {
  const filters = b.place('shop.collection-filters');
  return [
    b.place('intro.page', { eyebrow: what.eyebrow, heading: what.title, lead: what.lead, showBreadcrumbs: true }, { variant: { size: 'listing', tone: 'campaign' } }),
    b.place('shop.collection-grid', { heading: '', lead: '', navLabel: 'Categories' }, { variant: { layout: 'links', tone: 'campaign' } }),
    b.place('shop.product-grid', { heading: '', lead: '', pageSize: what.pageSize ?? 12, showBadge: true }, { slots: { filters: [filters] } })
  ];
}

/**
 * A product page, as one decision: the breadcrumb back to its category, the name and price, the options with the fact
 * that decides them right under them, the purchase with the delivery line under it, then the description, the facts and
 * the longer answers (delivery, returns, care) as rows that open, all in the column beside the gallery. Sold out, a link
 * takes the shopper back to the category. Then the shop's categories to keep browsing: the categories, not a grid of
 * products, because a grid on a product page cannot leave out the product it sits under, so it would offer the shopper
 * what they are already looking at.
 */
export function productBody(
  b: ContentBuilder,
  what: {
    /** The product's category, which the breadcrumb and the sold-out link lead back to. */
    category: { title: string; handle: string };
    /** The fact that decides the options, right under them, and where it goes on. */
    choice: { note: string; linkLabel?: string; link?: LinkValue; before?: boolean };
    facts: Array<{ label: string; value: string; link?: LinkValue }>;
    care?: string;
    /** The name of the care row: what it covers for this kind of product (Care, Storage, Storage and use). */
    careTitle?: string;
    moreHeading: string;
  }
): string[] {
  const facts = b.place('block.facts', { heading: 'Details', headingLevel: 'h2', items: what.facts.map((f) => ({ ...f, link: f.link ?? NO_LINK })) });
  const notes = [
    { id: 'note-delivery', title: 'Delivery', body: 'You choose how your order is delivered at checkout, where the options and their cost for your address are shown before you pay.', linkLabel: '', link: NO_LINK },
    { id: 'note-returns', title: 'Returns', body: 'Email us with your order number and what you would like to send back, and we will reply with how to return it. Our returns policy, shown at checkout, says how long you have.', linkLabel: 'Delivery and returns', link: pageLink('delivery-and-returns') },
    ...(what.care ? [{ id: 'note-care', title: what.careTitle ?? 'Care', body: what.care, linkLabel: '', link: NO_LINK }] : [])
  ];
  return [
    b.place(
      'shop.product-details',
      {
        showVendor: false,
        emptyMessage: SHOP_UNAVAILABLE,
        trail: [
          // The same trail as the category page's own breadcrumb (Home, then the category), with the product last.
          { id: 'step-home', label: 'Home', link: homeLink },
          { id: 'step-category', label: what.category.title, link: collectionRoute(what.category.handle) }
        ],
        choiceNote: what.choice.note,
        choicePlacement: what.choice.before ? 'before' : 'after',
        choiceLinkLabel: what.choice.link ? (what.choice.linkLabel ?? '') : '',
        choiceLink: what.choice.link ?? NO_LINK,
        buyNote: 'Delivery options and costs are shown at checkout.',
        buyLinkLabel: 'Delivery and returns',
        buyLink: pageLink('delivery-and-returns'),
        soldOutLabel: `Browse the rest of ${what.category.title}`,
        notes
      },
      { slots: { details: [facts] } }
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
    slots: { content: [b.place('block.signup', { eyebrow: '', heading: what.heading, headingLevel: 'h2', lead: what.lead, endpoint: '', accessKey: '', submitLabel: 'Subscribe' }, { variant: { tone: 'muted' }, overrides: { inner: { base: { paddingBlock: '0px', paddingInline: '0px' } }, heading: { base: { textStyle: { token: 'text.h2' } } } } })] }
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

/** What a product's own page says beyond the store's description: its facts and how to look after it. */
export interface ProductNotes {
  note: string;
  facts: Array<{ label: string; value: string; link?: LinkValue }>;
  care?: string;
  careTitle?: string;
}

/** Pages for the rest of a kit's sample catalogue, reached from its grids and search, with their own facts where `notes` has them. */
export function sampleProductPages(samples: ShopSamples, featured: readonly string[], notes: Record<string, ProductNotes> = {}): KitPage[] {
  return (samples.products ?? []).filter((product) => !featured.includes(product.handle)).map((product) => {
    const category = samples.collections?.find((collection) => collection.products?.includes(product.handle));
    const more = notes[product.handle];
    const trail: Nav[] = [{ label: 'Shop', link: SHOP_LINK }];
    if (category) trail.push({ label: category.title, link: collectionRoute(category.handle) });
    return kitPage(
      {
        key: `product-${product.handle}`,
        title: product.title,
        route: `/products/${product.handle}/`,
        description: product.description?.split('\n', 1)[0],
        inMenu: false
      },
      (b) =>
        more && category
          ? productBody(b, { category: { title: category.title, handle: category.handle }, choice: { note: more.note }, facts: more.facts, care: more.care, careTitle: more.careTitle, moreHeading: 'Keep browsing' })
          : [b.place('shop.product-details', { trail, emptyMessage: SHOP_UNAVAILABLE }), b.place('shop.collection-grid', { heading: 'Keep browsing', lead: '' })]
    );
  });
}

/**
 * The shop page: its title and the categories as links on the campaign panel, then everything the shop sells, `layout`
 * across so the rows end full. Its filters show once the owner points it at a collection of the store.
 */
export function shopPage(b: ContentBuilder, what: { lead: string; layout?: string }): string[] {
  return [
    b.place('intro.page', { eyebrow: '', heading: 'Shop', lead: what.lead }, { variant: { tone: 'campaign', size: 'listing' }, overrides: { heading: { base: { textStyle: { token: 'text.h1' } } } } }),
    b.place('shop.collection-grid', { heading: '', lead: '', navLabel: 'Categories' }, { variant: { layout: 'links', tone: 'campaign' } }),
    b.place('shop.product-grid', { heading: '', lead: '', source: 'manual', pageSize: 12, showBadge: true }, { ...(what.layout ? { variant: { layout: what.layout } } : {}), slots: { filters: [b.place('shop.collection-filters')] } })
  ];
}

/** The product search page, at the storefront's own address for it. */
export const searchKitPage = (description: string): KitPage =>
  kitPage({ key: 'search', title: 'Search', route: '/search/', description, inMenu: false }, (b) => [
    b.place('shop.search', { heading: 'Search the shop', headingLevel: 'h1', lead: 'Search the catalogue by a product’s name.', unavailableMessage: SHOP_UNAVAILABLE, pageSize: 12, showBadge: true }),
    b.place('shop.collection-grid', { heading: 'Or browse by category', lead: '' }, campaign)
  ]);

/**
 * A shelf of products, in the store's own order: edge to edge under an opening, or inside one. `across` is how many stand
 * side by side from desktop up.
 */
export function shelf(b: ContentBuilder, across: number, pageSize = across, { tone = 'default', showBadge = false } = {}): string {
  return b.place(
    'shop.product-grid',
    { heading: '', lead: '', linkLabel: '', link: NO_LINK, source: 'manual', pageSize, showBadge },
    { variant: { layout: 'shelf', tone }, ...(across === 6 ? {} : { overrides: { grid: { base: { 'var:shelfColumns': across } } } }) }
  );
}

/** The products a campaign picture shows, with their prices, for the opening's Products area: the
 *  store's first ones until the owner chooses. */
export function priceTag(b: ContentBuilder, count: number): string {
  return b.place('shop.product-grid', { heading: '', lead: '', linkLabel: '', link: NO_LINK, source: 'manual', pageSize: count, showBadge: false }, { variant: { layout: 'tag' } });
}
