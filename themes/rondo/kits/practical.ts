/** The small print and search stay in the footer, out of the primary navigation. */
import { kitPage, pageLink } from '@catalogue/content-dsl';
import type { RichTextBlock } from '@shared/richtext';

export const footerLinks = () => [
  { label: 'Search', link: pageLink('search') },
  { label: 'Privacy', link: pageLink('privacy') }
];

export const notice = (purpose: string): RichTextBlock[] => [
  { type: 'p', spans: [{ text: `${purpose} ` }, { text: 'Privacy notice', link: pageLink('privacy') }] }
];

/** Sample wording for the owner to adapt alongside the form destination and contact address. */
export function utilityPages(address: string, details: string, solo = false) {
  return [
    kitPage({
      key: 'search', title: 'Search', route: '/search/', layout: 'search', inMenu: false,
      description: 'Find a page or a piece of work on the {siteName} website.'
    }),
    kitPage({
      key: 'privacy', title: 'Privacy', route: '/privacy/', inMenu: false,
      description: 'How {siteName} handles an enquiry and who to contact about your details.'
    }, (b) => [
      b.place('intro.page', {
        eyebrow: 'Contact form', heading: 'Privacy', lead: solo
          ? 'What happens to your details when you write to me.'
          : 'What happens to your details when you write to us.'
      }, { variant: { layout: 'named' } }),
      b.place('content.text', {
        eyebrow: '',
        heading: 'Your enquiry',
        body: [
          { type: 'p', spans: [{ text: details }] },
          { type: 'p', spans: [{ text: solo
            ? 'Your message comes to my inbox. I won’t add you to a mailing list.'
            : 'Your message comes to our inbox. We won’t add you to a mailing list.' }] },
          { type: 'h3', spans: [{ text: 'How long it stays' }] },
          { type: 'p', spans: [{ text: solo
            ? 'I keep the correspondence while we talk about the job. If we go ahead, I keep the brief with the project files. Otherwise I delete the conversation when we wrap up.'
            : 'We keep the correspondence while we discuss your plans. If we work together, we keep the agreed details with your project files. Otherwise we delete the conversation when we wrap up.' }] },
          { type: 'h3', spans: [{ text: 'Questions and changes' }] },
          { type: 'p', spans: [{ text: solo
            ? 'Write to me to ask what I have on file, put something right or ask me to delete it.'
            : 'Email us to find out what we have on file, correct a detail or ask us to delete it.' }] }
        ],
        actionLabel: address, actionLink: { type: 'email', target: address }
      })
    ])
  ];
}
