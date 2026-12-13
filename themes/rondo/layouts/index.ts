/**
 * Rondo's page layouts: whole pages of its sections, offered when a page is added. Each placement gives only what
 * differs from the component's own defaults, `{pageTitle}` is the new page's title, and `pageLink('<key>')` reaches the
 * project's page at `/<key>/` (`home`: Home), or no link when there is none.
 *
 * The first six keep their IDs: the Builder's Add page, its assistant and the posts importer ask for them by name.
 */
import type { PageLayout } from '@catalogue/content';
import { pageLayout, pageLink, sampleImage } from '@catalogue/content-dsl';
import type { ContentBuilder } from '@catalogue/content-dsl';
import { toRichText } from '@shared/richtext';
import type { RichTextBlock } from '@shared/richtext';
import { defaultItems } from '../defaults';
import { enquiryNotice } from '../work';
import { STUDIO_LAYOUTS } from './studio';

/** A heading inside a body of text, one level under the section's own. A text line starting with # stays plain text. */
const subheading = (text: string): RichTextBlock => ({ type: 'h3', spans: [{ text }] });

/** A page's own title over its introduction, with nothing else said yet. */
const intro = (b: ContentBuilder, props: Record<string, unknown> = {}) => b.place('intro.page', { eyebrow: '', heading: '{pageTitle}', lead: '', ...props });

const muted = { variant: { tone: 'muted' } };
const dark = { variant: { tone: 'inverse' } };

/** The sections' buttons: a section starts with none, so content gives each its label and its natural page. */
const ctaLinks = { primaryLink: pageLink('contact'), secondaryLabel: '', secondaryLink: null };
/** The plans' buttons, which start as an email to an example address, go to Contact. */
const plans = (componentId: 'pricing.plans' | 'pricing.toggle') => ({ plans: defaultItems(componentId, 'plans', () => ({ actionLink: pageLink('contact') })) });

export const RONDO_LAYOUTS: PageLayout[] = [
  pageLayout({ id: 'intro', name: 'Page introduction', description: 'The page title on its own, ready for the sections you add.', category: 'other', tags: ['blank', 'simple', 'title'] }, (b) => [intro(b)]),
  pageLayout({ id: 'services', name: 'Services', description: 'The services descend in solid steps beneath the introduction, followed by an invitation to get in touch.', category: 'services', tags: ['services', 'what we do', 'offer'] }, (b) => [
    intro(b),
    b.place('features.grid', { eyebrow: '' }, { variant: { layout: 'stair', opening: 'stepped' } }),
    b.place('cta.banner', ctaLinks)
  ]),
  pageLayout({ id: 'about', name: 'About', description: 'An introduction, the story beside a picture, and the people.', category: 'about', tags: ['about', 'story', 'team', 'who we are'] }, (b) => [
    intro(b),
    // Its button and link would have nowhere to go from the About page itself.
    b.place('content.media', { eyebrow: 'The studio', image: sampleImage('fs-wall'), actionLabel: '', linkLabel: '' }, { variant: { layout: 'media-end' } }),
    b.place('team.grid', {}, muted)
  ]),
  pageLayout({ id: 'contact', name: 'Contact', description: 'An introduction, then a brief form with the email, reply time and next step on a solid field beside it.', category: 'contact', tags: ['contact', 'get in touch', 'form', 'enquiry', 'brief'] }, (b) => [
    intro(b),
    // Not connected to any form service until the author connects it; the email beside it is the way in until then.
    b.place('contact.form', { eyebrow: '', endpoint: '', accessKey: '', privacyNotice: enquiryNotice })
  ]),
  pageLayout({ id: 'pricing', name: 'Pricing', description: 'An introduction, the packages side by side, and the questions people ask about them.', category: 'pricing', tags: ['pricing', 'plans', 'prices', 'packages'] }, (b) => [
    intro(b),
    b.place('pricing.plans', { eyebrow: '', ...plans('pricing.plans') }),
    b.place('faq.list', { eyebrow: '', heading: 'Questions about pricing' }, muted)
  ]),
  pageLayout({ id: 'faq', name: 'Questions', description: 'An introduction and a list of questions with their answers.', category: 'faq', tags: ['faq', 'questions', 'answers', 'help'] }, (b) => [intro(b), b.place('faq.list', { eyebrow: '' }, { variant: { display: 'first' } })]),

  ...STUDIO_LAYOUTS,

  // Other kinds of page.
  pageLayout({ id: 'process', name: 'How we work', description: 'An introduction, the steps of the work, the questions people ask and a call to action.', category: 'services', tags: ['process', 'how it works', 'steps'] }, (b) => [
    intro(b),
    b.place('content.steps', {}, { variant: { opening: 'stepped' } }),
    b.place('faq.list', {}, muted),
    b.place('cta.banner', ctaLinks, dark)
  ]),
  pageLayout({ id: 'team', name: 'Team', description: 'An introduction, the people and a call to action.', category: 'team', tags: ['team', 'people', 'staff', 'who we are'] }, (b) => [intro(b), b.place('team.grid'), b.place('cta.banner', ctaLinks)]),
  pageLayout({ id: 'blog', name: 'Blog', description: "An introduction, then the latest posts: the site's journal or news page.", category: 'blog', tags: ['blog', 'news', 'journal', 'posts', 'articles'] }, (b) => [intro(b), b.place('blog.posts', { heading: '', count: 6, showDate: true, showExcerpt: true, showReadMore: true, readMoreLabel: 'Read the note' }, { variant: { layout: 'featured' } })]),
  pageLayout({ id: 'legal', name: 'Policy', description: 'A quiet reading page for a privacy policy, terms or another policy: the title and the text in one reading column.', category: 'legal', tags: ['privacy', 'terms', 'policy', 'legal'] }, (b) => [
    intro(b),
    b.place('content.text', {
      eyebrow: '',
      heading: 'What we keep, and why',
      body: [
        subheading('Who we are'),
        ...toRichText('This website is run by the business named in its header. Questions about this policy reach us through the contact page.'),
        subheading('What we collect'),
        ...toRichText('When you send us a message we receive your name, your address for a reply and whatever you write. We use them to answer you, and for nothing else.'),
        subheading('How long we keep it'),
        ...toRichText('We keep a message for as long as the conversation or the work it leads to needs it. Ask us at any time and we will tell you what we hold, correct it or delete it.')
      ]
    }, { variant: { layout: 'stacked' } })
  ])
];
