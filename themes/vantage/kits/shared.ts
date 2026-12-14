/**
 * What Vantage's kits share: the shell, an inner page's opening, form questions, and the search and privacy pages every
 * kit has. Everything is sample copy for fictional businesses; nothing claims awards, ratings, customers or counts.
 */
import { kitPage, pageLink, collectionLink, sampleImage } from '@catalogue/content-dsl';
import type { ContentBuilder } from '@catalogue/content-dsl';

export { pageLink, collectionLink, sampleImage };

// The same asset initially owns the main picture and the close-up’s reference.
export function pairedPicture(id: string) {
  const image = sampleImage(id);
  return { image, detailSource: image };
}

export const muted = { variant: { tone: 'muted' } };
export const dark = { variant: { tone: 'inverse' } };

/** The options of a choice question: each answer is sent as the words it was given. */
export const choices = (...labels: string[]) => labels.map((label) => ({ id: label.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, ''), label, value: label }));
/** One question of a form. */
export const field = (label: string, name: string, type: string, extra: Record<string, unknown> = {}) => ({ label, name, type, required: false, placeholder: '', ...extra });
/** A paragraph of rich text. */
export const para = (text: string) => ({ type: 'p', spans: [{ text }] });
/** Question and answer pairs: each answer one plain paragraph. */
export const faqs = (...pairs: Array<[string, string]>) => pairs.map(([question, answer]) => ({ question, answer: [para(answer)] }));
/** A list of inclusions as rich text bullets. */
export const bullets = (...items: string[]) => [{ type: 'check', items: items.map((text) => [{ text }]) }];

/** An inner page's opening: its title in light type with its bold turn, on mist, with a sentence under it. */
/**
 * An inner page's opening: its title set light with a bold turn that answers the visitor's first question (a price
 * basis, a deadline, an address), and a sentence beside it, on a compact mist band.
 */
export const intro = (b: ContentBuilder, props: Record<string, unknown> = {}, variant: { tone?: string; layout?: string } = {}) =>
  b.place('intro.page', { eyebrow: '', heading: '{pageTitle}', lead: '', ...props }, { variant: { tone: 'muted', layout: 'split', ...variant } });

/**
 * The direct ways to reach a business beside its form: what a visitor uses while the form is not yet connected to a
 * form service, and a quiet second way once it is. Only the channels the kit already gives in its footer.
 */
export const direct = (email: string, phone?: { label: string; link: { type: string; target: string } }) => [
  ...(phone ? [{ id: 'direct-phone', label: phone.label, link: phone.link }] : []),
  { id: 'direct-email', label: email, link: { type: 'email', target: email } }
];

/**
 * The header every kit uses: the name, a practical line, search, and one action. The practical line is a place, never
 * hours or prices, which the page that keeps them says once (app review A1-01 to A1-04).
 */
export const header = (strapline: string, ctaLabel: string, ctaKey: string, anchor?: string) => (b: ContentBuilder) => [
  b.place('shell.header', { siteName: '{siteName}', strapline, showSearch: true, ctaLabel, ctaLink: anchor ? { ...pageLink(ctaKey), anchor } : pageLink(ctaKey), ctaStyle: 'primary' })
];

type FooterOptions = { tagline: string; contact: Array<{ label: string; link: { type: string; target: string } }>; legal?: Array<{ label: string; link: { type: string; target: string } }> };
/**
 * The footer every kit uses: the name signing off with its tagline turned bold, the menu, the ways to get in touch. The
 * name is the site's name exactly, so a rename reaches it (Studio follows a label that is the name, not one with a full
 * stop after it); the footer itself sets the full stop after it.
 */
export const footer = ({ tagline, contact, legal = [] }: FooterOptions) => (b: ContentBuilder) => [
  b.place('shell.footer', {
    siteName: '{siteName}',
    tagline,
    linksHeading: 'Pages',
    contactHeading: 'Get in touch',
    contact,
    legal: [...legal, { label: 'Search', link: pageLink('search') }, { label: 'Privacy', link: pageLink('privacy') }],
    copyright: '© {year} {siteName}'
  })
];

/** The search and privacy pages every kit has, kept out of the main menu. */
export const visitorPages = ({ search, purpose, email, browse }: { search: string; purpose: string; email: string; browse?: { label: string; page: string } }) => [
  // No site name in the page's own words: an import writes it in as text, and a rename would leave the old one here.
  kitPage({ key: 'search', title: 'Search', route: '/search/', description: 'Search this site.', inMenu: false }, (b) => [
    b.place('site.search', { heading: 'Search this site', headingLevel: 'h1', lead: search, ...(browse ? { browseLabel: browse.label, browseLink: pageLink(browse.page) } : {}) })
  ]),
  kitPage({ key: 'privacy', title: 'Privacy', route: '/privacy/', description: 'How we use the details you send.', inMenu: false }, (b) => [
    intro(b, { lead: 'What happens to the details you send us, in plain words.' }),
    b.place('content.text', {
      eyebrow: '',
      heading: 'How we use your details',
      body: [
        para(purpose),
        para('Our form and email services deliver your message to us. We use your email address or phone number to reply. We don’t add you to a mailing list when you ask a question.'),
        { type: 'p', spans: [{ text: 'To ask what we have kept, correct it or have it deleted, write to ' }, { text: email, link: { type: 'email', target: email } }, { text: '.' }] }
      ]
    }, { variant: { layout: 'reading' } })
  ])
];
