/**
 * Purlin's request pages: the page every kit's actions lead to. The parts are the same in each (the ways to reach the
 * business, the request form and what happens after sending), and each trade puts them in the order its customers need:
 * a plumber's page is the phone number, a builder's is the brief, a garage's is the address and the key drop. Each kit
 * names its arrangement and supplies its own words, fields and steps; nothing here promises a reply time.
 */
import { tok } from '@catalogue/dsl';
import type { ContentBuilder } from '@catalogue/content-dsl';

type Props = Record<string, unknown>;

/** The ways to reach the business on the page, which the form's not-connected notice links back to. */
const CALL = 'call-us';

export interface RequestPage {
  /** The page's title: eyebrow, heading and lead. */
  intro: { eyebrow: string; heading: string; lead: string };
  /** The ways to reach the business: a heading and the rows, the phone first. */
  call: { heading: string; items: Props[] };
  /** The request form: its heading, lead, fields and button. */
  form: Props & { heading?: string; fields?: Props[] };
  /** What happens after sending: a heading and two or three steps, where the arrangement has them. */
  next?: { heading: string; steps: Array<{ icon: string; title: string; description: string }> };
  /** The page's photograph, for the arrangements that open with one. */
  image?: unknown;
  /** For the object arrangement: what the form is drawn as, the ground it stands on and the ground of the details under it. */
  object?: { frame: string; tone?: string; details?: string; sign?: boolean };
  /** The practical details that close a pictured title, the phone first. */
  choices?: Props[];
}

/**
 * - `phone`: the number as a sign across the page, then the form with the steps beside it (people who ring).
 * - `desk`: the title and the form together at the start, the call card on the highlight at the end.
 * - `visit`: a pictured title closed by the phone, hours and area, then a wide sheet for the request and the steps in a row.
 * - `brief`: the title in large type, a wide sheet for the brief, then the details and the steps.
 * - `garden`: a wide photograph, then the form with the visit explained beside it.
 * - `ground`: everything on the sign's ground in one screen: the title and the phone, and the form beside them.
 * - `counter`: the picture first, the address and key drop under it, then an open form and the steps.
 * - `salon`: a centred title over a single centred sheet, the salon's details under it.
 * - `object`: the form is the page, drawn as something from the trade and carrying the title, with the details under it.
 */
export type RequestArrangement = 'object' | 'phone' | 'desk' | 'visit' | 'brief' | 'garden' | 'ground' | 'counter' | 'salon';

export function requestPage(b: ContentBuilder, page: RequestPage, arrangement: RequestArrangement): string[] {
  type Place = NonNullable<Parameters<ContentBuilder['place']>[2]>;
  const intro = (options: Place, extra: Props = {}) => b.place('intro.page', { ...page.intro, ...extra }, options);
  const title = (tone: string) => b.place('content.text', { eyebrow: page.intro.eyebrow, heading: page.intro.heading, headingLevel: 'h1', body: [page.intro.lead] }, { variant: { tone, layout: 'stacked' } });
  const card = (tone: string) => b.place('contact.details', { eyebrow: '', lead: '', ...page.call }, { variant: { tone, layout: 'desk' }, anchor: CALL });
  // Until it is connected the form cannot send, and says so; its button rings the business instead.
  const phone = page.call.items.find((item) => (item.link as { type?: string } | undefined)?.type === 'tel');
  const titled = arrangement === 'object' ? { eyebrow: page.intro.eyebrow, heading: page.intro.heading, headingLevel: 'h1', lead: page.intro.lead } : {};
  const form = (options: Place) => b.place('contact.form', { eyebrow: '', lead: '', endpoint: '', accessKey: '', fallbackLabel: phone ? `Call ${phone.value}` : 'Go to our contact details', fallbackLink: phone?.link ?? { type: 'anchor', target: CALL }, ...page.form, ...titled }, options);
  const steps = (options: Place) => b.place('content.steps', { eyebrow: '', lead: '', heading: page.next?.heading ?? '', steps: page.next?.steps ?? [] }, options);
  const pictured = { image: page.image, choices: page.choices ?? [] };
  const facts = (tone: string) => b.place('block.facts', { heading: page.call.heading, headingLevel: 'h2', items: page.call.items.map(({ label, value, link }) => ({ label, value, link })) }, { variant: { tone, layout: 'grid' }, anchor: CALL });

  switch (arrangement) {
    case 'object': {
      const { frame, tone = 'brand', details = 'inverse', sign } = page.object!;
      return [
        form({ variant: { tone, frame } }),
        sign
          ? b.place('contact.details', { eyebrow: '', heading: page.call.heading, headingLevel: 'h2', lead: '', items: page.call.items }, { variant: { tone: details, layout: 'sign' }, anchor: CALL })
          : facts(details)
      ];
    }
    case 'phone':
      return [
        b.place('contact.details', { ...page.intro, headingLevel: 'h1', items: page.call.items }, { variant: { tone: 'brand', layout: 'sign' }, anchor: CALL }),
        b.place('layout.split', {}, {
          // The form is the primary column, set second, so on a phone or tablet it comes straight after the number.
          variant: { tone: 'muted', sticky: 'pin-secondary', side: 'end' },
          overrides: { container: { base: { 'var:primaryShare': 7 } } },
          slots: { primary: [form({ variant: { tone: 'muted', frame: 'sheet' } })], secondary: [steps({ variant: { tone: 'muted', layout: 'list' } })] }
        })
      ];
    case 'desk':
      return [
        b.place('layout.split', {}, {
          variant: { tone: 'default', sticky: 'pin-secondary' },
          overrides: { container: { base: { 'var:primaryShare': 7 } }, root: { base: { paddingBlockStart: tok('space.2xl') } } },
          slots: { primary: [title('default'), form({ variant: { tone: 'default', frame: 'sheet' } })], secondary: [card('accent'), steps({ variant: { tone: 'default', layout: 'list' } })] }
        })
      ];
    case 'visit':
      return [
        intro({ variant: { layout: 'default' }, anchor: CALL }, pictured),
        form({ variant: { tone: 'default', frame: 'sheet' }, overrides: { container: { base: { maxWidth: tok('container.content') } } } }),
        steps({ variant: { tone: 'muted' } })
      ];
    case 'brief':
      return [
        intro({ variant: { layout: 'stacked' } }),
        form({ variant: { tone: 'brand', frame: 'sheet' }, overrides: { container: { base: { maxWidth: tok('container.content') } }, root: { base: { paddingBlockStart: '0px' } } } }),
        facts('inverse'),
        steps({ variant: { tone: 'default' } })
      ];
    case 'garden':
      return [
        intro({ variant: { layout: 'photo-first' } }, pictured),
        b.place('layout.split', {}, {
          variant: { tone: 'default' },
          overrides: { container: { base: { 'var:primaryShare': 7 } } },
          slots: { primary: [form({ variant: { tone: 'default', frame: 'sheet' } })], secondary: [steps({ variant: { tone: 'default', layout: 'list' } }), card('inverse')] }
        })
      ];
    case 'ground':
      return [
        b.place('layout.split', {}, {
          variant: { tone: 'brand', sticky: 'pin-primary' },
          overrides: { container: { base: { 'var:primaryShare': 5 } }, root: { base: { paddingBlockStart: tok('space.2xl') } } },
          slots: { primary: [title('brand'), card('inverse')], secondary: [form({ variant: { tone: 'brand', frame: 'sheet' } })] }
        }),
        steps({ variant: { tone: 'default' } })
      ];
    case 'counter':
      return [
        intro({ variant: { layout: 'media-start' }, anchor: CALL }, pictured),
        form({ variant: { tone: 'default', frame: 'open' } }),
        steps({ variant: { tone: 'inverse' } })
      ];
    case 'salon':
      return [
        intro({ variant: { layout: 'centered' }, overrides: { content: { base: { paddingBlockEnd: '0px' } } } }),
        form({ variant: { tone: 'brand', frame: 'sheet' }, overrides: { root: { base: { paddingBlockStart: tok('space.xl') } } } }),
        facts('muted'),
        steps({ variant: { tone: 'default' } })
      ];
  }
}
