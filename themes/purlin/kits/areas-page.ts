/**
 * Purlin's service areas page: where a kit's business works. The page opens on the area board itself (contact.areas), so
 * the places are the first thing under the header: the page title, the phone number and hours, the areas as a ruled
 * index, the base marked, and a dashed last row saying what happens if your place is not listed. Each kit sets the board
 * on its own ground (`look`), or opens with a photograph and puts the places under it. Where the kit has finished work in
 * a collection, the work follows, captioned by place, as the local proof. The page closes on the theme's call to action.
 * Each kit supplies its own words and places.
 */
import type { ContentBuilder } from '@catalogue/content-dsl';

type Props = Record<string, unknown>;

export interface AreasPage {
  /** The board's eyebrow, page title and lead. */
  intro: { eyebrow: string; heading: string; lead: string };
  /** The practical facts beside the areas, the phone number first. */
  facts: Props[];
  /** When supplied, visitors can search the list, including the local names recorded with each area. */
  lookupLabel?: string;
  /** The board's ground and layout. */
  look: { tone: 'default' | 'muted' | 'inverse' | 'brand' | 'accent'; layout: 'board' | 'strip' | 'chart' | 'fields' | 'wiped' };
  /** A photograph to open on, with the places under it. */
  image?: unknown;
  /** The page's one action. */
  action: { label: string; link: unknown };
  /** The areas, the base first. */
  areas: Array<{ name: string; note: string; base?: boolean; direction?: string; aliases?: string }>;
  /** What happens if a visitor's place is not on the list. The phone number beside it is the way to ask, so it needs no link of its own. */
  edge: { heading: string; text: string };
  /** The closing band's heading and lead, in the trade's own words. */
  close: { heading: string; lead: string };
  /** Finished work from a collection, captioned by place, when the kit has it. */
  work?: { eyebrow: string; heading: string; collection: string; readMoreLabel: string };
}

const NO_LINK = { type: 'none', target: '' };

export function areasPage(b: ContentBuilder, page: AreasPage): string[] {
  return [
    ...(page.image ? [b.place('intro.page', { ...page.intro, image: page.image }, { variant: { layout: 'stacked' } })] : []),
    b.place(
      'contact.areas',
      {
        ...(page.image ? { eyebrow: '', heading: 'The places we cover', lead: '' } : page.intro),
        headingLevel: page.image ? 'h2' : 'h1',
        facts: page.facts,
        showLookup: !!page.lookupLabel,
        ...(page.lookupLabel ? { lookupLabel: page.lookupLabel } : {}),
        // With no work between the board and the close, the close carries the action alone, so the page never shows
        // the same button twice in one screen; the board keeps the phone number and hours.
        actionLabel: page.work ? page.action.label : '',
        actionLink: page.work ? page.action.link : NO_LINK,
        areas: page.areas.map((area, i) => ({ id: `area-${i + 1}`, base: false, direction: 'auto', aliases: '', ...area, link: NO_LINK })),
        edgeHeading: page.edge.heading,
        edgeText: page.edge.text,
        edgeLinkLabel: '',
        edgeLink: NO_LINK
      },
      { variant: page.look }
    ),
    ...(page.work
      ? [
          b.place(
            'blog.posts',
            { eyebrow: page.work.eyebrow, heading: page.work.heading, lead: '', collection: page.work.collection, count: 3, columns: '3', showDate: false, showAuthor: false, showCategories: false, showExcerpt: true, showReadMore: true, readMoreLabel: page.work.readMoreLabel },
            { variant: { layout: 'grid' } }
          )
        ]
      : []),
    closing(b, page)
  ];
}

/** The page's close: its one action again, and the phone number when the facts carry it. */
function closing(b: ContentBuilder, page: AreasPage): string {
  const phone = page.facts.find((fact) => fact.icon === 'phone') as { value?: string; link?: unknown } | undefined;
  return b.place('cta.banner', {
    eyebrow: '',
    ...page.close,
    primaryLabel: page.action.label,
    primaryLink: page.action.link,
    secondaryLabel: phone?.value ? `Call ${phone.value}` : '',
    secondaryLink: phone?.link ?? NO_LINK
  });
}

export interface AreasStrip {
  /** The strip's eyebrow, heading and lead. */
  intro: { eyebrow: string; heading: string; lead: string };
  /** The practical facts beside the areas, when the home page has not already shown them. */
  facts?: Props[];
  /** The areas, the base first: the same list the Service areas page shows. */
  areas: Array<{ name: string; note: string; base?: boolean; direction?: string; aliases?: string }>;
  /** One line for anyone just outside, and the way to the Service areas page. */
  edge: { heading: string; text: string; linkLabel: string; link: unknown };
  /** The strip's ground, set against its neighbours on the page (soft by default). */
  tone?: 'default' | 'muted' | 'inverse';
}

/** A home page's coverage: the same areas closed up into a strip, with the way to the full page. */
export function areasStrip(b: ContentBuilder, strip: AreasStrip): string {
  return b.place(
    'contact.areas',
    {
      ...strip.intro,
      facts: strip.facts ?? [],
      showLookup: false,
      actionLabel: '',
      actionLink: NO_LINK,
      areas: strip.areas.map((area, i) => ({ id: `area-${i + 1}`, base: false, direction: 'auto', aliases: '', ...area, link: NO_LINK })),
      edgeHeading: strip.edge.heading,
      edgeText: strip.edge.text,
      edgeLinkLabel: strip.edge.linkLabel,
      edgeLink: strip.edge.link
    },
    { variant: { tone: strip.tone ?? 'muted', layout: 'strip' } }
  );
}
