import type { ContentBuilder } from '@catalogue/content-dsl';

/**
 * Elements (a callout, a facts sheet, a code block, store buttons) are not sections: they take no page gutter of their
 * own. A page places them inside a Section, which supplies the gutter, the width and the rhythm, and this places the
 * Section around the ids of the elements given.
 */
export function inSection(b: ContentBuilder, children: string[], tone: 'default' | 'muted' | 'inverse' = 'default', width: 'default' | 'reading' = 'default', options: { join?: boolean } = {}): string {
  return b.place('layout.section', {}, {
    variant: { tone, width, spacing: 'compact' },
    slots: { content: children },
    // Joining a full section on the same ground: that section's end already gives the gap, so this adds no top of its
    // own (one section's gap between them, not one and a half).
    ...(options.join ? { overrides: { root: { base: { paddingBlockStart: 0 } } } } : {})
  });
}

/**
 * A kit's contact form: a name, an email, a topic chosen from the kit's own list and a message, with the
 * kit's heading, lead and addresses, arranged the way the kit's Contact page asks for. Every kit writes its own, so no product's questions reach another's Contact page.
 */
export function contactForm(
  b: ContentBuilder,
  form: { heading: string; lead: string; contacts?: Array<[label: string, email: string]>; /** The address to use while the form is not connected, when none is listed beside it. */ instead?: string; emailLabel?: string; topics: Array<[label: string, value: string]>; message: string; extra?: Array<{ label: string; name: string }> },
  /** How the page is arranged: the form's tone and layout, and Heading 1 where the form opens the page. */
  look: { tone?: 'default' | 'muted' | 'stage'; layout?: 'default' | 'split' | 'centered'; title?: boolean } = {}
): string {
  const fields = [
    { label: 'Name', name: 'name', type: 'text', required: true, placeholder: '' },
    { label: form.emailLabel ?? 'Email', name: 'email', type: 'email', required: true, placeholder: '' },
    ...(form.extra ?? []).map((f) => ({ ...f, type: 'text', required: false, placeholder: '' })),
    {
      label: 'Topic',
      name: 'topic',
      type: 'select',
      required: false,
      placeholder: 'Choose a topic',
      options: [...form.topics, ['Something else', 'other'] as [string, string]].map(([label, value], i) => ({ id: `choice-${i + 1}`, label, value }))
    },
    { label: 'Message', name: 'message', type: 'textarea', required: true, placeholder: form.message }
  ].map((f, i) => ({ id: `item-${i + 1}`, ...f }));
  return b.place('contact.form', {
    eyebrow: '',
    heading: form.heading,
    headingLevel: look.title ? 'h1' : 'h2',
    lead: form.lead,
    contacts: (form.contacts ?? []).map(([label, email], i) => ({ id: `address-${i + 1}`, label, value: email, link: { type: 'email', target: email } })),
    ...(form.instead ? { insteadLabel: form.instead, insteadLink: { type: 'email', target: form.instead } } : {}),
    fields, endpoint: '',
    accessKey: ''
  }, { variant: { tone: look.tone ?? 'muted', layout: look.layout ?? 'default' } });
}
