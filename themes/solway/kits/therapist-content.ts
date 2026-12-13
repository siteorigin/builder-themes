/**
 * What the Willow Counselling kit says about itself, held once: the practical facts, the illustrative fees, the six
 * questions and the four areas of support. The kit's pages and its collection entries read from here, so the fee on the
 * Fees page, in Home's summary, in the FAQ and on each area's own page cannot drift apart. Every name, address, number
 * and fee is fictional and illustrative; qualifications are the owner's to add, so none appear.
 */
import type { LinkValue } from '@shared/types';
import { pageLink, sampleRef } from '@catalogue/content-dsl';
import { samplePhone } from './phone';

export const PRACTITIONER = 'Eleanor Marsh';

export const { text: PHONE_TEXT, link: PHONE_LINK, international: FORM_PHONE } = samplePhone('214');
export const EMAIL_TEXT = 'hello@willowcounselling.example';
export const EMAIL_LINK: LinkValue = { type: 'email', target: EMAIL_TEXT };

export const ADDRESS_LINES = ['14 Linden Mews', 'Redland, Bristol BS6'];
export const ADDRESS_ONE_LINE = '14 Linden Mews, Redland, Bristol BS6';

/** Session times, as written once for the footer, the Contact page and the Fees page. */
export const HOURS = [
  { day: 'Monday to Thursday', time: '9am to 7pm' },
  { day: 'Friday', time: '9am to 2pm' },
  { day: 'Saturday and Sunday', time: 'Closed' }
];

/** Illustrative fees (the owner replaces them). */
export const FEE_IN_PERSON = '£65';
export const FEE_ONLINE = '£60';
export const SESSION_LENGTH = '50 minutes';
export const CALL_LENGTH = '15-minute';
export const CALL_TIME = '15 minutes';
export const NOTICE = '48 hours';

/** One sentence the Home summary, the FAQ and each area's detail page share. */
export const FEE_SENTENCE = `${FEE_IN_PERSON} in person, ${FEE_ONLINE} online, for a 50-minute session. The introductory call is free.`;

export const URGENT_HELP = { ...pageLink('contact'), anchor: 'urgent-help' };

/** Common questions, each with an optional next step after the answer. */
export const FAQ_ITEMS: Array<{ question: string; answer: string[]; linkLabel?: string; link?: LinkValue }> = [
  {
    question: 'Do I need to know what is wrong before I get in touch?',
    linkLabel: 'What to write',
    link: pageLink('first-call'),
    answer: [
      'No. Many people begin with “I just feel stuck” or “something isn’t right”, and that is a perfectly good place to start. You do not need a diagnosis, a referral or a neat description.',
      'Counselling here is a conversation. I do not diagnose or assess for conditions; if something would be better looked at by your GP or another professional, I will say so.'
    ]
  },
  {
    question: 'How many sessions will I need?',
    answer: [
      'There is no set number. Some people come for a few weeks to think through a particular situation; others stay for a year or more. We talk about how it is going every so often, and you can stop whenever you like.',
      'Most people meet weekly or fortnightly, at the same time each time, so that the session becomes something they can rely on.'
    ]
  },
  {
    question: 'What happens to what I tell you?',
    answer: [
      'What you say stays between us. I keep short, secure notes so that I can remember where we left off, and I explain how I look after them at our first session.',
      'The usual limits apply: I would only share something without your agreement if I believed you or someone else were at serious risk of harm, or if the law required it, and I would tell you first wherever I could.'
    ]
  },
  {
    question: 'Can we meet online instead?',
    answer: [
      'Yes. Online sessions are by video call and are the same length as sessions in the room. You will need a private space, a steady connection and a device with a camera and sound.',
      `Online sessions are ${FEE_ONLINE}. Some people begin online and come in later, or the other way round; just say.`
    ]
  },
  {
    question: 'What if I need to change or cancel a session?',
    linkLabel: 'Call to rearrange',
    link: PHONE_LINK,
    answer: [
      `Please give ${NOTICE}’ notice where you can, and we will find another time. Sessions cancelled with less notice are charged at the full fee, because the time is held for you.`,
      'Life is not always predictable, so if something unexpected comes up, tell me and we will talk it over.'
    ]
  },
  {
    question: 'Can you help if I am in crisis?',
    linkLabel: 'Urgent contacts',
    link: URGENT_HELP,
    answer: [
      'I am not an emergency or crisis service, and I cannot reply to messages straight away. If you are worried about your immediate safety, call 999, or call NHS 111 to speak to someone about urgent help.',
      'Samaritans are free to call at any time on 116 123. When things feel steadier, I would be glad to hear from you.'
    ]
  }
];

/** The fields the service layouts read (collections/README.md): every area fills the same ones. */
export const AREA_FIELDS = {
  linkText: { type: 'string', label: 'Link on Home', default: 'Read more' },
  suits: { type: 'string', label: 'Who it suits', default: '', multiline: true },
  format: { type: 'string', label: 'Format', default: '' },
  duration: { type: 'string', label: 'How long', default: '' },
  location: { type: 'string', label: 'Where', default: '' },
  fee: { type: 'string', label: 'Fee', default: '' },
  feeNote: { type: 'string', label: 'Fee note', default: '' },
  bookingLink: { type: 'link', label: 'Next step: link', default: { type: 'none', target: '' } },
  bookingLabel: { type: 'string', label: 'Next step: words', default: '' }
} as const;

/** What every area says the same way; the practitioner and the arrangements close each entry's text. */
const SHARED = {
  format: 'One-to-one, in person or online',
  duration: `${SESSION_LENGTH}, weekly or fortnightly`,
  location: `${ADDRESS_ONE_LINE}, or online by video`,
  fee: `${FEE_IN_PERSON} in person, ${FEE_ONLINE} online`,
  feeNote: `The introductory call is free. Fees are due at the end of each session; please give ${NOTICE}’ notice to cancel.`,
  bookingLabel: 'Request an introductory call'
};

const CLOSING = [
  '### Practical arrangements',
  `You would see ${PRACTITIONER}, in a quiet room in Redland or online. Start with a free ${CALL_LENGTH} call; after that we agree how often to meet and look at how it is going together as we go. There is no set number of sessions.`
];

export interface Area {
  title: string;
  slug: string;
  excerpt: string;
  /** The words of the link to the area's page, naming it. */
  linkLabel: string;
  picture: string;
  icon: string;
  suits: string;
  body: string[];
}

/** Four areas of support: each one an explanation and a practical scope, never a diagnosis or a promise. */
export const AREAS: Area[] = [
  {
    title: 'Anxiety and worry',
    linkLabel: 'About anxiety and worry',
    slug: 'anxiety-and-worry',
    icon: 'wind',
    excerpt: 'Time to say the worry out loud, to notice when it arrives and to find ways of living with it that feel more manageable.',
    picture: 'therapist-room-detail',
    suits: 'Adults whose worry takes up more room than they would like, whatever has set it off.',
    body: [
      'Worry is a normal part of life. For some people it becomes constant: a running commentary that makes it hard to sleep, concentrate or relax, or that keeps them from doing things they would like to do.',
      '### What we might look at together',
      'In counselling we make room for the worry to be said out loud, notice when it tends to arrive and talk about what it may be trying to protect you from. If it would be useful, we can also try some practical ideas, such as noticing patterns in your thinking or slowing your body down, and keep only what suits you.',
      '### What this is not',
      'Counselling is a conversation, not a diagnosis, and I do not advise on medication. If you are already seeing your GP or another professional, you are welcome to tell me and we can work alongside that.'
    ]
  },
  {
    title: 'Low mood and feeling flat',
    linkLabel: 'About low mood',
    slug: 'low-mood',
    icon: 'cloud',
    excerpt: 'A steady place to talk when everything feels heavy, or when the things you used to enjoy have lost their colour.',
    picture: 'therapist-room',
    suits: 'Adults who feel low, flat or worn down and are not sure why, or who know exactly why and are tired of carrying it alone.',
    body: [
      'Low mood does not always look like sadness. It can look like tiredness, irritability, losing interest, or going through the day on autopilot. It can follow something clear, such as a loss or a difficult year, or arrive without any obvious reason.',
      '### What we might look at together',
      'We start wherever you are. Often that is simply describing what it has been like, which people rarely get the chance to do without being hurried towards a solution. From there we can look at what has changed, what still matters to you and what small things feel possible.',
      '### Alongside other support',
      'Counselling can sit beside what your GP or others are doing for you, and I am happy to hear how that is going. If you are ever worried about your safety, please use the urgent contacts on the Contact page.'
    ]
  },
  {
    title: 'Stress, pressure and burnout',
    linkLabel: 'About stress and burnout',
    slug: 'stress-and-burnout',
    icon: 'hourglass',
    excerpt: 'Space to step out of the rush, look at what is being asked of you and decide what has to change.',
    picture: 'therapist-online',
    suits: 'Adults in demanding jobs or caring roles, or anyone who has been running on empty for a long time.',
    body: [
      'Stress can build up quietly until it shows in your body, your sleep or your temper. Many people only notice how much they have been carrying when they finally stop.',
      '### What we might look at together',
      'We can talk about where the pressure comes from, what you are expected to hold, and what happens when you try to put some of it down. Sessions are somewhere to think without anyone needing anything from you, which is often a relief in itself.',
      '### Fitting it in',
      'Many people choose online sessions around a working day, and early or late appointments are sometimes possible. Ask when you get in touch.'
    ]
  },
  {
    title: 'Life changes and loss',
    linkLabel: 'About change and loss',
    slug: 'life-changes-and-loss',
    icon: 'compass',
    excerpt: 'Support through endings and new beginnings, from a move or a separation to the death of someone close.',
    picture: 'therapist-session',
    suits: 'Adults going through a change they did not choose, or one they did choose that has turned out harder than expected.',
    body: [
      'Big changes unsettle us even when they are welcome. A relationship ending, a new baby, a move, redundancy, retirement, or the death of someone close can all leave us unsure who we are now and what comes next.',
      '### What we might look at together',
      'Grief and change do not follow a timetable, and there is no right way through. In sessions you can talk about what you have lost, what you are afraid of and what you are curious about, in whatever order they come.',
      '### Taking your time',
      'You are welcome to bring photographs, letters or anything else that helps you talk. There is no pressure to say more than you want to.'
    ]
  }
];

/** The ID an area's entry is created with. */
export const areaEntryId = (a: Area) => `en_support${a.slug.replace(/[^a-z0-9]/g, '').slice(0, 24)}`;

/** An area as the entry operation that creates it. */
export const areaEntry = (a: Area, index: number) => ({
  // Named, so the home page's cards can link straight to each area (a kit cannot yet link to an entry by its slug).
  entryId: areaEntryId(a),
  title: a.title,
  slug: a.slug,
  publishedAt: `2026-11-${String(20 - index).padStart(2, '0')}`,
  draft: false,
  excerpt: a.excerpt,
  featuredImage: sampleRef(a.picture),
  values: { linkText: a.linkLabel, suits: a.suits, ...SHARED, bookingLink: pageLink('contact') },
  body: [...a.body, ...CLOSING].join('\n\n')
});
