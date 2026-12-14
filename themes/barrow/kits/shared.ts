/**
 * What Barrow's shop kits share: links to the connected store's own pages (the storefront link type), the shell
 * (a shopping header with search and the cart, a footer of shop links), the parts every shop's pages are made of (a
 * product page, a listing, a message form), and the four ways a listing opens. A kit gives each its own words, products and pictures.
 *
 * Product and collection pages here are written at the address Studio gives its own storefront pages
 * (/collections/<handle>/ and /products/<handle>/), so on a site that has no store yet the shop sections read the
 * handle from the address and show the kit's sample catalogue. Once a store is connected, Studio's Product and
 * Collection templates serve every other handle; these pages stay for the sample handles only and can be deleted.
 * Nothing here states a price, a stock level or a delivery promise: those belong to the store.
 */
import type { LinkValue } from '@shared/types';
import type { ShopSamples } from '@shared/shop-samples';
import type { ContentBuilder } from '@catalogue/content-dsl';
import type { KitPage } from '@catalogue/content';
import { kitPage, pageLink, sampleImage } from '@catalogue/content-dsl';

export const NO_LINK: LinkValue = { type: 'none', target: '' };
/**
 * A kit links its own pages: a storefront link (the store's shop, cart, collections and products) needs a connected
 * store, which a new site from a kit does not have yet (Studio refuses it), so the kit's shop, category and
 * product pages stand in, at the storefront's own addresses, until the merchant connects a store.
 */
export const SHOP_LINK: LinkValue = pageLink('shop');
/** What the shop's own pages say on a site that is published before its store is connected. */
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

/** The shopping header: the shop's name, category links and a search box that leads to the search page. The header's own search link only recognises a Site search page, not the shop's product search, and the cart is a storefront link that needs a connected store (both in the studio-gaps handoff). `menu` is the one a phone opens: its links at headline size, in the weight and spacing of the shop's headlines. */
export function shopHeader(b: ContentBuilder, links: Nav[], { menu, ...look }: { surface?: string; navPosition?: string; menu?: { scale: number; fill?: number; weight: number; tracking: string } } = {}): string[] {
  return [b.place('shell.header', { siteName: '{siteName}', links, ctaLabel: 'Search', ctaLink: pageLink('search'), ctaStyle: 'search', showSearch: true, ...look }, menu ? { overrides: { root: { base: { 'var:menuScale': menu.scale, 'var:menuFill': menu.fill ?? 0 } }, link: { phone: { fontWeight: menu.weight, letterSpacing: menu.tracking } } } } : {})];
}

export interface FooterSpec {
  tagline: string;
  shop: Nav[];
  help: Nav[];
  about: Nav[];
  contactEmail: string;
}

/** The footer: help with an order first, then the shop and the company in columns, one contact line, the policies, no social icons. */
export function shopFooter(b: ContentBuilder, spec: FooterSpec, tone: 'default' | 'light' | 'campaign' = 'default', topPicture?: ReturnType<typeof sampleImage>): string[] {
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
      legal: [],
      ...(topPicture ? { topPicture } : {})
    }, { variant: { tone } })
  ];
}

/** One question every shop answers the same way: the cost is the checkout's to say. */
export const DELIVERY_COST = { question: 'What will delivery cost?', answer: para('Delivery options and prices for your address are shown at checkout, before you pay, so the cost you see there is the one that applies to your order.') };

/** A message form on the page's own words. Not connected to any form service until the merchant connects one. */
export const messageForm = (b: ContentBuilder, what: { heading: string; lead: string; message?: string; direct: string; topic?: { label: string; options: string[] } }, variant: Record<string, string> = {}): string =>
  b.place(
    'contact.form',
    {
      eyebrow: '',
      heading: what.heading,
      lead: what.lead,
      submitLabel: 'Send message',
      directLabel: `Email ${what.direct}`,
      directLink: email(what.direct),
      endpoint: '',
      accessKey: '',
      fields: [
        { label: 'Name', name: 'name', type: 'text', required: true, placeholder: '' },
        { label: 'Email', name: 'email', type: 'email', required: true, placeholder: '' },
        ...(what.topic ? [{ label: what.topic.label, name: 'topic', type: 'select', required: false, placeholder: '', options: what.topic.options.map((o) => ({ value: o, label: o })) }] : []),
        { label: 'Order number, if you have one', name: 'order', type: 'text', required: false, placeholder: '' },
        { label: what.message ?? 'Message', name: 'message', type: 'textarea', required: true, placeholder: '' }
      ]
    },
    { variant }
  );

/** What a listing page shows: its words, a picture where its layout has one, and whether it is the whole shop. */
export interface Listing {
  title: string;
  lead: string;
  image?: ReturnType<typeof sampleImage>;
  /** Where the picture keeps its subject when it is cropped. */
  position?: string;
  /** A picture of one piece in its setting, by the last part of its address: it heads the list while that piece stands first. */
  hero?: { image: ReturnType<typeof sampleImage>; product: string; position?: string };
  /** The whole shop rather than the collection in the page's address. */
  all?: boolean;
  /** What the page ends on: the shop's own help with choosing, which is also what it offers before a store is connected. */
  after?: (b: ContentBuilder) => string;
}

/** The shop's categories as links that belong to a page's title. */
const categories = (b: ContentBuilder, layout: 'links' | 'list') => b.place('shop.collection-grid', { heading: '', lead: '', navLabel: 'Categories' }, { variant: { layout, tone: 'plain' } });

/** A listing's products: the collection in the page's address, or with `all` everything the shop sells, with its filters. */
const catalogue = (b: ContentBuilder, what: Listing, variant: Record<string, string>) =>
  b.place('shop.product-grid', { heading: '', lead: '', pageSize: 12, showBadge: true, unavailableMessage: SHOP_UNAVAILABLE, ...(what.all ? { source: 'manual' } : {}), ...(what.hero ? { picture: what.hero.image, pictureProduct: what.hero.product } : {}) }, { variant, ...(what.hero?.position ? { overrides: { picture: { base: { objectPosition: what.hero.position } } } } : {}), slots: { filters: [b.place('shop.collection-filters')] } });

const ending = (b: ContentBuilder, what: Listing): string[] => (what.after ? [what.after(b)] : []);

/**
 * The ways a shop's listing pages open, each one shop's own: the title on a campaign picture over a close grid; a
 * quiet column of title and categories beside large pictures; a picture and the title in halves; and the title across
 * the page over a wall of products. All read the collection from the page's address.
 */
export const coverListing = (b: ContentBuilder, what: Listing): string[] => [
  b.place('intro.page', { eyebrow: '', heading: what.title, lead: what.lead, showBreadcrumbs: !what.all, ...(what.image ? { image: what.image } : {}) }, { variant: { layout: 'cover' }, overrides: { media: { base: { objectPosition: what.position ?? '50% 40%' } } }, slots: { under: [categories(b, 'links')] } }),
  catalogue(b, what, { layout: what.all ? 'three-columns' : 'default' }),
  ...ending(b, what)
];
export const railListing = (b: ContentBuilder, what: Listing): string[] => [
  b.place('intro.page', { eyebrow: '', heading: what.title, lead: what.lead, showBreadcrumbs: !what.all }, { variant: { layout: 'rail', tone: 'default' }, overrides: { container: { base: { 'var:copyShare': 3 } }, lead: { base: { textStyle: { token: 'text.body' } } } }, slots: { under: [categories(b, 'list')], beside: [catalogue(b, what, { layout: what.hero ? 'lead' : 'two-columns', tone: 'plain' })] } }),
  ...ending(b, what)
];
export const halfListing = (b: ContentBuilder, what: Listing): string[] => what.all ? [
  // The whole shop opens on its categories, each with its picture.
  b.place('intro.page', { eyebrow: '', heading: what.title, lead: what.lead }, { variant: { layout: 'panorama' } }),
  b.place('shop.collection-grid', { heading: '', lead: '', navLabel: 'Categories' }, { variant: { tone: 'campaign' } }),
  catalogue(b, what, { layout: 'default' }),
  ...ending(b, what)
] : [
  b.place('intro.page', { eyebrow: '', heading: what.title, lead: what.lead, showBreadcrumbs: true, ...(what.image ? { image: what.image } : {}) }, { variant: { layout: 'media-start' }, overrides: { container: { base: { 'var:copyShare': 5 } }, media: { base: { objectPosition: what.position ?? '50% 50%' } } }, slots: { under: [categories(b, 'list')] } }),
  catalogue(b, what, { layout: 'default' }),
  ...ending(b, what)
];
export const wallListing = (b: ContentBuilder, what: Listing): string[] => [
  b.place('intro.page', { eyebrow: '', heading: what.title, lead: what.lead, showBreadcrumbs: !what.all }, { variant: { layout: 'wide' }, slots: { under: [categories(b, 'links')] } }),
  catalogue(b, what, { layout: 'wall' }),
  ...ending(b, what)
];
/** The wall for things that are used: the tool in someone's hands fills the first screen's near side, its title in the page's own ground beside it. */
export const toolListing = (b: ContentBuilder, what: Listing): string[] => [
  b.place('intro.page', { eyebrow: '', heading: what.title, lead: what.lead, showBreadcrumbs: true, ...(what.image ? { image: what.image } : {}) }, { variant: { layout: 'media-start', tone: 'default' }, overrides: { container: { base: { 'var:copyShare': 5 } }, heading: { base: { textStyle: { token: 'text.display' } } }, figure: { tablet: { aspectRatio: '16/9' }, phone: { aspectRatio: '8/5' } }, media: { base: { objectPosition: what.position ?? '50% 50%' } } }, slots: { under: [categories(b, 'list')] } }),
  catalogue(b, what, { layout: 'wall' }),
  ...ending(b, what)
];

type NamedProduct = Pick<NonNullable<ShopSamples['products']>[number], 'handle' | 'title' | 'images'>;
/** A product's name and first picture, as its page shows them while no store is connected. */
const away = (product: NamedProduct) => {
  const picture = product.images?.[0];
  return { awayTitle: product.title, ...(picture && 'assetId' in picture ? { awayPicture: picture } : {}) };
};

/** How one shop sets its product pages: the opening its trade needs, the room the gallery takes, and what it says under the product. */
export interface ProductLook {
  /** The trade's own opening: the order on top (clothes), measured (furniture), a label (skin care), a counter (coffee) or a test bench (equipment). */
  layout?: 'order' | 'bay' | 'label' | 'counter' | 'bench';
  /** How many of twelve columns the gallery takes. */
  gallery?: number;
  /** What the shop says under each product, in place of its categories: the one question its trade gets asked. */
  after?: (b: ContentBuilder, handle: string) => string[];
}

/**
 * A product page, as one decision: the breadcrumb back to its category, the name and price, the fact that
 * decides between its options and then the options, the purchase with the delivery line under it, then the description, the facts and
 * the longer answers (delivery, returns, care) as rows that open, all in the column beside the gallery. Sold out, a link
 * takes the shopper back to the category. Then the shop's categories to keep browsing: the categories, not a grid of
 * products, because a grid on a product page cannot leave out the product it sits under, so it would offer the shopper
 * what they are already looking at.
 */
export function productBody(
  b: ContentBuilder,
  what: {
    /** The product's name and picture, for a site published before its store is connected; the store's own take their place. */
    product: NamedProduct;
    /** The product's category, which the breadcrumb and the sold-out link lead back to. */
    category: { title: string; handle: string };
    /** The one fact the product is chosen by, as large as the layout sets it, and what it means. */
    statement?: string;
    statementNote?: string;
    /** The fact that decides between the options, right over them, and where it goes on. */
    choice: { note: string; linkLabel?: string; link?: LinkValue; before?: boolean };
    facts: Array<{ label: string; value: string; link?: LinkValue }>;
    /** Once it has sold out: what is nearest to it, and the way there. */
    soldOut?: SoldOut;
    care?: string;
    /** The name of the care row: what it covers for this kind of product (Care, Storage, Storage and use). */
    careTitle?: string;
    moreHeading: string;
    /** How this shop sets its product pages. */
    look?: ProductLook;
  }
): string[] {
  const look = what.look ?? {};
  const facts = b.place('block.facts', { heading: 'Details', headingLevel: 'h2', items: what.facts.map((f) => ({ ...f, link: f.link ?? NO_LINK })) },
    // The trade openings already draw their own edges, so the facts under them are set in pairs with no rules.
    look.layout && look.layout !== 'order' ? { variant: { layout: 'grid', finish: 'plain' } } : {});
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
        ...away(what.product),
        trail: [
          // The same trail as the category page's own breadcrumb (Home, then the category), with the product last.
          { id: 'step-home', label: 'Home', link: homeLink },
          { id: 'step-category', label: what.category.title, link: collectionRoute(what.category.handle) }
        ],
        statement: what.statement ?? '',
        statementNote: what.statementNote ?? '',
        choiceNote: what.choice.note,
        choicePlacement: what.choice.before === false ? 'after' : 'before',
        choiceLinkLabel: what.choice.link ? (what.choice.linkLabel ?? '') : '',
        choiceLink: what.choice.link ?? NO_LINK,
        buyNote: 'Delivery options and costs are shown at checkout.',
        buyLinkLabel: 'Delivery and returns',
        buyLink: pageLink('delivery-and-returns'),
        soldOutLabel: what.soldOut?.label ?? `Browse the rest of ${what.category.title}`,
        ...(what.soldOut ? { soldOutNote: what.soldOut.note, nearestLink: what.soldOut.link, nearestPicture: what.soldOut.picture } : {}),
        notes
      },
      { ...(look.layout ? { variant: { layout: look.layout } } : {}), ...(look.gallery ? { overrides: { columns: { base: { 'var:galleryShare': look.gallery } } } } : {}), slots: { details: [facts] } }
    ),
    ...(look.after && what.product.handle ? look.after(b, what.product.handle) : [b.place('shop.collection-grid', { heading: what.moreHeading, lead: '' })])
  ];
}

export const homeLink = pageLink('home');

/**
 * The sign-up that closes a kit's home: a quiet band the width of the page on the soft ground, the offer at the start
 * and the email field beside it, in a compact section just above the footer. The ground and the padding are the
 * section's, so the form sits in it with no card or padding of its own, never a box floating in a band of its own, which reads as an advert. Not
 * connected to any form service until the merchant connects one, and it says so.
 */
export function signupBand(b: ContentBuilder, what: { heading: string; lead: string }, tone: 'muted' | 'inverse' = 'muted'): string {
  return b.place('layout.section', {}, {
    variant: { spacing: 'compact', tone },
    slots: { content: [b.place('block.signup', { eyebrow: '', heading: what.heading, headingLevel: 'h2', lead: what.lead, endpoint: '', accessKey: '', submitLabel: 'Subscribe' }, { variant: { tone }, overrides: { inner: { base: { paddingBlock: '0px', paddingInline: '0px' } }, heading: { base: { textStyle: { token: 'text.h2' } } } } })] }
  });
}

/** One category page of a kit, at the storefront's own address for the collection, opened the shop's own way. */
export function collectionKitPage(handle: string, title: string, description: string, body: (b: ContentBuilder) => string[]): KitPage {
  return kitPage({ key: `collection-${handle}`, title, route: `/collections/${handle}/`, description, inMenu: false }, body);
}

/** What a sold-out product says in place of its options. */
export interface SoldOut {
  note: string;
  label: string;
  link: LinkValue;
  picture: ReturnType<typeof sampleImage>;
}

/** What a product's own page says beyond the store's description: its facts and how to look after it. */
export interface ProductNotes {
  statement?: string;
  statementNote?: string;
  note: string;
  facts: Array<{ label: string; value: string; link?: LinkValue }>;
  care?: string;
  careTitle?: string;
  soldOut?: SoldOut;
}

/** A grid of which has what, for the table's Marked grid: each row a name, its second name and a 1 or 0 for every column after. */
export function markTable(columns: string[], rows: Array<[name: string, other: string, marks: string]>) {
  return {
    columns: columns.map((label, i) => ({ id: `col_${i + 1}`, label })),
    rows: rows.map(([name, other, marks], r) => ({
      id: `row_${r + 1}`,
      cells: { col_1: [{ text: `${name} ` }, { text: other, em: true }], ...Object.fromEntries([...marks].map((mark, i) => [`col_${i + 2}`, mark === '1' ? [{ text: 'Yes', strong: true }] : []])) }
    }))
  };
}

/** Pages for the rest of a kit's sample catalogue, reached from its grids and search, with their own facts where `notes` has them. */
export function sampleProductPages(samples: ShopSamples, featured: readonly string[], notes: Record<string, ProductNotes> = {}, look: ProductLook = {}): KitPage[] {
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
          ? productBody(b, { product, category: { title: category.title, handle: category.handle }, statement: more.statement, statementNote: more.statementNote, choice: { note: more.note }, facts: more.facts, care: more.care, careTitle: more.careTitle, soldOut: more.soldOut, moreHeading: 'Keep browsing', look })
          : [b.place('shop.product-details', { trail, emptyMessage: SHOP_UNAVAILABLE, ...away(product) }), b.place('shop.collection-grid', { heading: 'Keep browsing', lead: '' })]
    );
  });
}

/**
 * The product search page, at the storefront's own address for it: the box and what it finds, then the shop itself to
 * look through, for a shopper who knows the thing and not its name, then the categories. The shelf has its own heading
 * and soft ground, so it never reads as more matches. `across` is how many products stand side by side;
 * the first `pageSize` are shown.
 */
export const searchKitPage = (description: string, look: { heading: string; lead: string; nothing: string; search?: Record<string, string>; browse: Record<string, string>; across: number; pageSize: number }): KitPage =>
  kitPage({ key: 'search', title: 'Search', route: '/search/', description, inMenu: false }, (b) => [
    b.place('shop.search', { heading: look.heading, headingLevel: 'h1', lead: look.lead, emptyMessage: look.nothing, unavailableMessage: SHOP_UNAVAILABLE, pageSize: 12, showBadge: true }, { variant: look.search ?? {} }),
    shelf(b, look.across, look.pageSize, { heading: 'Browse the shop', tone: 'muted' }),
    b.place('shop.collection-grid', { heading: 'Or browse by category', lead: '' }, { variant: look.browse })
  ]);

/**
 * A shelf of products, edge to edge under an opening, or inside one: in Studio before a store is connected, the kit's
 * samples in their own order; once one is, the products the owner chooses, in the order chosen (with none chosen, the
 * shelf draws nothing). A campaign picture stays with the product it names wherever that product stands among the
 * first `pageSize`. `across` is how many stand side by side from desktop up.
 */
export function shelf(b: ContentBuilder, across: number, pageSize = across, { heading = '', tone = 'default', showBadge = false, picture }: { heading?: string; tone?: string; showBadge?: boolean; picture?: { image: ReturnType<typeof sampleImage>; product: string; position?: string } } = {}): string {
  return b.place(
    'shop.product-grid',
    { heading, headingLevel: 'h2', lead: '', linkLabel: '', link: NO_LINK, source: 'manual', pageSize, showBadge, ...(picture ? { picture: picture.image, pictureProduct: picture.product } : {}) },
    { variant: { layout: 'shelf', tone }, ...(across === 6 && !picture?.position ? {} : { overrides: { ...(across === 6 ? {} : { grid: { base: { 'var:shelfColumns': across } } }), ...(picture?.position ? { picture: { base: { objectPosition: picture.position } } } : {}) } }) }
  );
}

/**
 * Three products in tall bays for an opening's Products area: in Studio before a store is connected, the kit's first three
 * samples; once one is, the three the owner chooses, in their order (with none chosen, the bays draw nothing). The wide
 * bay shows `picture`, the product named in its setting, for as long as that product stands in it; with all three named,
 * in order and with commas between, the picture runs across the three as one shop window.
 */
export function bays(b: ContentBuilder, picture: { image: ReturnType<typeof sampleImage>; product: string; position?: string }): string {
  return b.place(
    'shop.product-grid',
    { heading: '', lead: '', linkLabel: '', link: NO_LINK, source: 'manual', pageSize: 3, showBadge: false, picture: picture.image, pictureProduct: picture.product },
    { variant: { layout: 'bays' }, ...(picture.position ? { overrides: { picture: { base: { objectPosition: picture.position } } } } : {}) }
  );
}
