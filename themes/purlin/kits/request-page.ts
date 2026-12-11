/**
 * Purlin's request page: the page every kit's actions lead to, composed the same way in every kit so a visitor always
 * finds the same desk. A short introduction, then the call card and the request sheet side by side: the ways to call
 * first (on top on a phone, pinned at the start edge on a desktop, so the number stays in view while the form is
 * filled in), the form on its sheet, and what happens after sending as a compact list under it. Each kit supplies its
 * own words, fields and steps; nothing here promises a reply time.
 */
import type { ContentBuilder } from '@catalogue/content-dsl';

type Props = Record<string, unknown>;

/** The call card's anchor, which the form's not-connected notice links back to. */
const CALL = 'call-us';

export interface RequestPage {
  /** The page's introduction: eyebrow, heading and lead (intro.page). */
  intro: { eyebrow: string; heading: string; lead: string };
  /** The call card (contact.details): its heading and the ways to reach the business, the phone first. */
  call: { heading: string; items: Props[] };
  /** The request sheet (contact.form): its heading, lead, fields and button; the component's own fields when none are given. */
  form: Props & { heading: string; fields?: Props[] };
  /** What happens after sending (content.steps): a heading and two or three steps. */
  next: { heading: string; steps: Array<{ icon: string; title: string; description: string }> };
}

export function requestPage(b: ContentBuilder, page: RequestPage): string[] {
  return [
    b.place('intro.page', page.intro),
    b.place('layout.split', {}, {
      // On the introduction's soft band, so the two read as one desk and the white sheet stands off the ground.
      variant: { tone: 'muted', sticky: 'pin-primary' },
      // The call card takes five of twelve columns beside the form's seven.
      overrides: { container: { base: { 'var:primaryShare': 5 } } },
      slots: {
        primary: [
          b.place('contact.details', { eyebrow: '', lead: '', ...page.call }, { variant: { tone: 'inverse', layout: 'desk' }, anchor: CALL })
        ],
        secondary: [
          // Until it is connected the form cannot send, and says so; its link takes the visitor back to the call card.
          b.place('contact.form', { eyebrow: '', lead: '', endpoint: '', accessKey: '', fallbackLabel: 'Go to our contact details', fallbackLink: { type: 'anchor', target: CALL }, ...page.form }, { variant: { tone: 'muted', frame: 'sheet' } }),
          b.place('content.steps', { eyebrow: '', lead: '', heading: page.next.heading, steps: page.next.steps }, { variant: { tone: 'muted', layout: 'list' } })
        ]
      }
    })
  ];
}
