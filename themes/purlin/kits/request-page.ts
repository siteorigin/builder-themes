/**
 * Purlin's request pages: the page every kit's actions lead to. The form is the page, drawn as something from the trade
 * (a pipe with a valve to each job, a fuse board, a job card, a wall control, a garden plan, a cleaning rota, dogs by
 * size) and carrying the title, with the ways to reach the business under it. Each kit supplies its own words and
 * fields; nothing here promises a reply time. `requestDesk` is the plain page of any trade, for the Contact page layout.
 */
import { tok } from '@catalogue/dsl';
import type { ContentBuilder } from '@catalogue/content-dsl';

type Props = Record<string, unknown>;

/** The ways to reach the business on the page, which the form's not-connected notice links back to. */
const CALL = 'call-us';

export const PRIVACY = 'We use these details to reply to your request. Please leave out payment details and access codes.';

export interface RequestPage {
  /** The page's title: eyebrow, heading and lead. */
  intro: { eyebrow: string; heading: string; lead: string };
  /** The ways to reach the business: a heading and the rows, the phone first. */
  call: { heading: string; items: Props[] };
  /** The request form: its fields and button. */
  form: Props & { fields?: Props[] };
  /** What the form is drawn as, the ground it stands on, the ground of the details under it, and whether the phone is a sign. */
  object: { frame: string; tone?: string; details?: string; sign?: boolean };
}

/** Until it is connected the form cannot send, and says so; its button rings the business instead. */
function fallbackOf(items: Props[]): Props {
  const phone = items.find((item) => (item.link as { type?: string } | undefined)?.type === 'tel');
  return { fallbackLabel: phone ? `Call ${phone.value}` : 'Go to our contact details', fallbackLink: phone?.link ?? { type: 'anchor', target: CALL } };
}

/** The form as the whole page, drawn as an object of the trade. */
export function requestPage(b: ContentBuilder, page: RequestPage): string[] {
  const { frame, tone = 'brand', details = 'inverse', sign } = page.object;
  const { heading, items } = page.call;
  return [
    b.place('contact.form', { privacyNotice: [PRIVACY], endpoint: '', accessKey: '', ...fallbackOf(items), ...page.form, ...page.intro, headingLevel: 'h1' }, { variant: { tone, frame } }),
    sign
      ? b.place('contact.details', { eyebrow: '', heading, headingLevel: 'h2', lead: '', items }, { variant: { tone: details, layout: 'sign' }, anchor: CALL })
      : b.place('block.facts', { heading, headingLevel: 'h2', items: items.map(({ label, value, link }) => ({ label, value, link })) }, { variant: { tone: details, layout: 'grid' }, anchor: CALL })
  ];
}

export interface RequestDesk extends Omit<RequestPage, 'object'> {
  /** The request form: its heading, lead, fields and button. */
  form: Props & { heading?: string; fields?: Props[] };
  /** What happens after sending: a heading and two or three steps. */
  next: { heading: string; steps: Array<{ icon: string; title: string; description: string }> };
}

/** The title and the form together at the start, the ways to reach the business on the highlight at the end. */
export function requestDesk(b: ContentBuilder, page: RequestDesk): string[] {
  const { eyebrow, heading, lead } = page.intro;
  return [
    b.place('layout.split', {}, {
      variant: { tone: 'default', sticky: 'pin-secondary' },
      overrides: { container: { base: { 'var:primaryShare': 7 } }, root: { base: { paddingBlockStart: tok('space.2xl') } } },
      slots: {
        primary: [
          b.place('content.text', { eyebrow, heading, headingLevel: 'h1', body: [lead] }, { variant: { tone: 'default', layout: 'stacked' } }),
          b.place('contact.form', { eyebrow: '', lead: '', privacyNotice: [PRIVACY], endpoint: '', accessKey: '', ...fallbackOf(page.call.items), ...page.form }, { variant: { tone: 'default', frame: 'sheet' } })
        ],
        secondary: [
          b.place('contact.details', { eyebrow: '', lead: '', ...page.call }, { variant: { tone: 'accent', layout: 'desk' }, anchor: CALL }),
          b.place('content.steps', { eyebrow: '', lead: '', ...page.next }, { variant: { tone: 'default', layout: 'list' } })
        ]
      }
    })
  ];
}
