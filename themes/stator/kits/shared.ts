import type { ContentBuilder } from '@catalogue/content-dsl';
import { paragraphs } from '../rich';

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

interface ContactCopy {
  heading: string;
  lead: string;
  privacy: string;
  contacts?: Array<[label: string, email: string]>;
  /** Where to write while the form is disconnected and there are no listed contacts. */
  instead?: string;
  emailLabel?: string;
  topics: Array<[label: string, value: string]>;
  topicLabel?: string;
  message: string;
  extra?: Array<{ label: string; name: string }>;
  /** Open with radio buttons, or ask the full question (topic and message) before the visitor’s details. */
  first?: 'topic' | 'question';
}

interface ContactLayout {
  tone?: 'default' | 'muted' | 'inverse' | 'stage';
  layout?: 'default' | 'split' | 'centered' | 'page' | 'options' | 'prompt' | 'handover';
  title?: boolean;
  handover?: { firstHeading: string; secondHeading: string; replyHeading: string; replyText: string };
}

/** Each kit supplies its own questions, contact addresses and notice about the answers. */
export function contactForm(b: ContentBuilder, form: ContactCopy, look: ContactLayout = {}): string {
  const asked = [
    { label: 'Name', name: 'name', type: 'text', required: true, placeholder: '' },
    { label: form.emailLabel ?? 'Email', name: 'email', type: 'email', required: true, placeholder: '' },
    ...(form.extra ?? []).map((f) => ({ ...f, type: 'text', required: false, placeholder: '' })),
    {
      label: form.topicLabel ?? 'Topic',
      name: 'topic',
      type: form.first === 'topic' ? 'choice' : 'select',
      required: false,
      placeholder: 'Choose a topic',
      options: [...form.topics, ['Something else', 'other'] as [string, string]].map(([label, value], i) => ({ id: `choice-${i + 1}`, label, value }))
    },
    { label: 'Message', name: 'message', type: 'textarea', required: true, placeholder: form.message }
  ];
  const opens = (f: { name: string }) => Number(f.name === form.first || (form.first === 'question' && (f.name === 'topic' || f.name === 'message')));
  const fields = [...asked].sort((x, y) => opens(y) - opens(x)).map((f, i) => ({ id: `item-${i + 1}`, ...f }));
  return b.place('contact.form', {
    eyebrow: '',
    heading: form.heading,
    headingLevel: look.title ? 'h1' : 'h2',
    lead: form.lead,
    ...(look.handover ?? {}),
    contacts: (form.contacts ?? []).map(([label, email], i) => ({ id: `address-${i + 1}`, label, value: email, link: { type: 'email', target: email } })),
    ...(form.instead ? { insteadLabel: form.instead, insteadLink: { type: 'email', target: form.instead } } : {}),
    fields,
    privacyNotice: paragraphs(form.privacy),
    endpoint: '',
    accessKey: ''
  }, { variant: { tone: look.tone ?? 'muted', layout: look.layout ?? 'default' } });
}
