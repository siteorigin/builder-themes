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
 * A kit's contact form: a name, an email, a topic chosen from the kit's own list and a message, on a muted band, with
 * the kit's heading and lead. Every kit writes its own, so no product's questions reach another's Contact page.
 */
export function contactForm(
  b: ContentBuilder,
  form: { heading: string; lead: string; emailLabel?: string; topics: Array<[label: string, value: string]>; message: string; extra?: Array<{ label: string; name: string }> }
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
  return b.place('contact.form', { eyebrow: '', heading: form.heading, lead: form.lead, fields, endpoint: '', accessKey: '' }, { variant: { tone: 'muted' } });
}
