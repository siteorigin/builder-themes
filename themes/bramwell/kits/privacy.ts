/** The notice on a form and the page it points to. The owners replace the examples with their own practices. */
import { kitPage, pageLink } from '@catalogue/content-dsl';

export const privacyNotice = (message: string) => [
  { type: 'p', spans: [{ text: message + ' ' }, { text: 'Privacy notice', link: pageLink('privacy') }] }
];

/** Each kit describes its own forms and gives a direct way to ask about a previous enquiry. */
export function privacyPage(email: string, lead: string, topics: { title: string; body: string[] }[]) {
  return kitPage({ key: 'privacy', title: 'Privacy', route: '/privacy/', description: lead, inMenu: false }, (b) => [
    b.place('intro.page', { eyebrow: 'Website enquiries', heading: 'Privacy notice', lead }),
    b.place('content.guide', {
      indexLabel: 'In this notice',
      sections: [
        ...topics,
        {
          title: 'Questions and corrections',
          body: [
            {
              type: 'p',
              spans: [
                { text: 'Email ' },
                { text: email, link: { type: 'email', target: email } },
                { text: ' to ask what we hold about you or to request a correction or removal. Tell us when you got in touch so we can find your message.' }
              ]
            }
          ]
        }
      ]
    })
  ]);
}
