/**
 * The site's contact details where a kit letters them into a page of its own design (#248). They are a Contact
 * details placement with nothing else in it (no introduction, action, labels, icons or rules), so each one shows the
 * catalogue's sample until the owner fills in Site details, then the owner's, and changes with them, as the shared
 * footer's do. Plain links and texts would keep the samples: Studio leaves what an author typed into them alone.
 */
import type { ContentBuilder } from '@catalogue/content-dsl';
import type { InstanceNode, ItemStyles, LinkValue, ResponsiveStyles } from '@shared/types';
import { SAMPLE_CONTACT } from '@shared/sample-contact';

export type ContactLine = 'phone' | 'email' | 'address' | 'hours';

const UNLINKED: LinkValue = { type: 'none', target: '' };
/** Each detail as the catalogue's sections show it until the site has its own, so Studio knows it for the sample. */
const SAMPLES: Record<ContactLine, { value: string; link: LinkValue }> = {
  phone: { value: SAMPLE_CONTACT.phone, link: { type: 'tel', target: SAMPLE_CONTACT.phoneDial } },
  email: { value: SAMPLE_CONTACT.email, link: { type: 'email', target: SAMPLE_CONTACT.email } },
  address: { value: SAMPLE_CONTACT.address, link: UNLINKED },
  hours: { value: SAMPLE_CONTACT.hours, link: UNLINKED }
};
const ICONS: Record<ContactLine, string> = { phone: 'phone', email: 'mail', address: 'map-pin', hours: 'clock' };

export interface ContactLinesOpts {
  /** Contact details' `lettering` (the details alone, large) or `inline` (among other words). */
  layout: 'lettering' | 'inline';
  tone?: 'default' | 'muted' | 'inverse';
  name?: string;
  /** Styles of the placement's parts, by part ID. */
  overrides?: Record<string, ResponsiveStyles>;
  /** Styles of one detail's value alone, by the detail. */
  values?: Partial<Record<ContactLine, ResponsiveStyles>>;
  /** Styles of one detail's row alone, by the detail. */
  rows?: Partial<Record<ContactLine, ResponsiveStyles>>;
}

/** Places the details in the order given; each row's ID is its detail, so a style for one follows it if it moves. */
export function contactLines(b: ContentBuilder, lines: ContactLine[], { layout, tone, name, overrides, values, rows }: ContactLinesOpts): string {
  const id = b.place(
    'contact.details',
    {
      eyebrow: '',
      heading: '',
      lead: '',
      actionLabel: '',
      actionLink: UNLINKED,
      iconPlacement: 'hidden',
      showRules: false,
      // The icon is hidden, and kept for an owner who shows the icons again.
      items: lines.map((line) => ({ id: line, icon: ICONS[line], label: '', ...SAMPLES[line] }))
    },
    { variant: { layout, ...(tone ? { tone } : {}) }, name, overrides }
  );
  const itemOverrides: Record<string, ItemStyles> = {};
  for (const [part, styles] of [['value', values], ['method', rows]] as const) {
    const items: Record<string, ResponsiveStyles> = {};
    for (const line of lines) if (styles?.[line]) items[line] = styles[line];
    if (Object.keys(items).length) itemOverrides[part] = { list: 'items', items };
  }
  if (Object.keys(itemOverrides).length) (b.nodes[id] as InstanceNode).itemOverrides = itemOverrides;
  return id;
}
