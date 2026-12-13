/**
 * Draftwise's sample documents: the briefs and drafts the AI product kit prints as text (its example on Home and its
 * Examples collection) and that `media/screens/draftwise.ts` draws into the kit's pictures. One team relaunching its
 * website, launch on 14 March, so every picture and every example tells the same story. Nothing here is a real person,
 * company or product, and every draft is written by hand to show a format.
 *
 * `checks` is what the review checklist says about a draft: confirmed against the brief (`ok`), still to confirm
 * (`todo`), or written by the draft though the brief did not ask for it (`added`), which the writer keeps or takes out.
 */

export type DraftCheck = { state: 'ok' | 'todo' | 'added'; label: string; detail: string };
export type DraftDoc = {
  /** The template the draft was written from. */
  template: string;
  title: string;
  /** The brief's fields, in the order the app's form shows them. */
  brief: [string, string][];
  /** The brief's key points, when it has any. */
  points: string[];
  /** The draft: paragraphs, or labelled sections when the template has them (`h`). `part` names the template section
   * a plain paragraph fills, which the app shows above it while the draft is open. */
  draft: { h?: string; part?: string; p: string }[];
  /** The text the brief points to, when it summarises one (an excerpt, fictional like the rest), so a reader can check
   * the draft against it. */
  source?: string[];
  /** The draft a sentence at a time, each with the words it came from; none when nothing asked for it. */
  lines: [text: string, from?: string][];
  checks: DraftCheck[];
};

export const DRAFTWISE_DOCS = {
  followup: {
    template: 'Meeting follow-up',
    title: 'Follow-up: website relaunch planning',
    brief: [['Audience', 'The website relaunch team'], ['Goal', 'Follow up on Tuesday’s planning meeting'], ['Tone', 'Short and friendly']],
    points: ['Launch moves to 14 March', 'Sam owns the pricing page', 'Copy review is now on Thursday'],
    draft: [
      { part: 'What was decided', p: 'Thanks for Tuesday. The launch moves to 14 March, and the copy review is now on Thursday.' },
      { part: 'Who owns what', p: 'Sam owns the pricing page from here.' },
      { part: 'What to do next', p: 'Please reply by Wednesday.' }
    ],
    lines: [
      ['Thanks for Tuesday.', 'Follow up on Tuesday’s planning meeting'],
      ['The launch moves to 14 March,', 'Launch moves to 14 March'],
      ['and the copy review is now on Thursday.', 'Copy review is now on Thursday'],
      ['Sam owns the pricing page from here.', 'Sam owns the pricing page'],
      ['Please reply by Wednesday.']
    ],
    checks: [
      { state: 'ok', label: 'Dates', detail: '14 March and Thursday match the brief' },
      { state: 'ok', label: 'Names', detail: 'Sam, as in the brief' },
      { state: 'added', label: 'Not in your brief', detail: '“Please reply by Wednesday.”' }
    ]
  },
  update: {
    template: 'Project update',
    title: 'Website relaunch: week of 3 March',
    brief: [['Readers', 'The leadership team'], ['Project', 'Website relaunch'], ['Tone', 'Plain, no jargon']],
    points: ['Homepage copy approved', 'Pricing page waits on final prices', 'Launch still 14 March'],
    draft: [
      { h: 'Summary', p: 'On track for launch on 14 March.' },
      { h: 'Done', p: 'Homepage copy approved.' },
      { h: 'Next', p: 'The pricing page, once final prices are in.' }
    ],
    lines: [
      ['On track for launch on 14 March.', 'Launch still 14 March'],
      ['Homepage copy approved.', 'Homepage copy approved'],
      ['The pricing page, once final prices are in.', 'Pricing page waits on final prices']
    ],
    checks: [
      { state: 'ok', label: 'Dates', detail: '14 March matches the brief' },
      { state: 'todo', label: 'Commitments', detail: 'Confirm no new date is promised' }
    ]
  },
  policy: {
    template: 'Policy summary',
    title: 'Remote work: what is changing',
    brief: [['Readers', 'All staff'], ['Source', 'Remote work policy, version 3'], ['Length', 'Under 100 words']],
    points: [],
    source: [
      '3.1 From 1 March, employees may work remotely for up to three days in each working week.',
      '3.2 Remote days are agreed in advance with the employee’s manager.',
      '3.3 Core hours remain 10:00 to 15:00, during which employees are available to their team.',
      '3.4 Equipment, expenses and security requirements are set out in sections 4 to 6.'
    ],
    draft: [
      { p: 'From 1 March, you can work remotely up to three days a week, agreed with your manager.' },
      { p: 'Core hours stay 10 to 3. Full details are in the policy.' }
    ],
    lines: [
      ['From 1 March, you can work remotely up to three days a week,', '3.1 From 1 March, employees may work remotely for up to three days in each working week.'],
      ['agreed with your manager.', '3.2 Remote days are agreed in advance with the employee’s manager.'],
      ['Core hours stay 10 to 3.', '3.3 Core hours remain 10:00 to 15:00, during which employees are available to their team.'],
      ['Full details are in the policy.', '3.4 Equipment, expenses and security requirements are set out in sections 4 to 6.']
    ],
    checks: [{ state: 'todo', label: 'Obligations', detail: 'Check nothing in the policy was left out' }]
  },
  email: {
    template: 'Customer email',
    title: 'About your order',
    brief: [['Reader', 'A customer whose order is late'], ['Goal', 'Say what happened and when it arrives'], ['Tone', 'Sorry, but brief']],
    points: ['The warehouse expects it by Friday'],
    draft: [
      { p: 'Your order has been delayed. The warehouse expects it to reach you by Friday. We are sorry for the wait.' },
      { p: 'If Friday does not work for you, reply to this email and we will arrange another day.' }
    ],
    lines: [
      ['Your order has been delayed.', 'Say what happened'],
      ['The warehouse expects it to reach you by Friday.', 'The warehouse expects it by Friday'],
      ['We are sorry for the wait.', 'Sorry, but brief'],
      ['If Friday does not work for you, reply to this email and we will arrange another day.']
    ],
    checks: [
      { state: 'added', label: 'Not in your brief', detail: '“we will arrange another day”' },
      { state: 'todo', label: 'Dates', detail: 'Confirm Friday with the warehouse' }
    ]
  }
} satisfies Record<string, DraftDoc>;

/** The templates the app offers, each with the sections its drafts have. */
export const DRAFTWISE_TEMPLATES: { name: string; parts: string[]; on?: boolean }[] = [
  { name: 'Meeting follow-up', parts: ['What was decided', 'Who owns what', 'What to do next'], on: true },
  { name: 'Project update', parts: ['Summary', 'Done', 'Next'] },
  { name: 'Policy summary', parts: ['What changes', 'Who it affects', 'Where to read more'] },
  { name: 'Customer email', parts: ['What happened', 'What happens next', 'How to reply'] }
];

/** A brief as plain lines, the way an example prints it: each field on its line, then the key points one to a line. */
export function briefText(d: DraftDoc): string {
  const lines = d.brief.map(([k, v]) => `${k}: ${v}`);
  if (d.points.length) lines.push('Key points:', ...d.points.map((p) => `• ${p}`));
  return lines.join('\n');
}
