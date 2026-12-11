/**
 * The sample words Pavilion's page layouts and patterns share: steps, questions and the empty link, so a step list or a
 * set of questions reads the same wherever it is placed. Sample copy in plain language for no particular organisation;
 * it claims no number, rating, place left or name.
 */
export const NO_LINK = { type: 'none', target: '' };

/** The steps of taking part, in general terms: what a first contact leads to. */
export const START_STEPS = [
  { icon: 'mail', title: 'Get in touch', description: 'Send a message or call. Say what you are looking for.' },
  { icon: 'calendar', title: 'Come and see', description: 'Visit, or join one session, before you decide anything.' },
  { icon: 'circle-check', title: 'Take part', description: 'Agree a start date and what you need to bring.' }
];
export const JOIN_STEPS = [
  { icon: 'mail', title: 'Ask', description: 'Tell us which programme you are interested in and who it is for.' },
  { icon: 'calendar', title: 'Try a session', description: 'Come to one session first, with no commitment.' },
  { icon: 'circle-check', title: 'Join', description: 'Choose your days and we will confirm them in writing.' }
];
export const VOLUNTEER_STEPS = [
  { icon: 'mail', title: 'Tell us about you', description: 'A few lines on when you are free and what you enjoy doing.' },
  { icon: 'users', title: 'Have a conversation', description: 'We talk through the roles and answer your questions.' },
  { icon: 'shield-check', title: 'Complete the checks', description: 'Where a role needs checks or training, we explain them and arrange them.' },
  { icon: 'circle-check', title: 'Start', description: 'Your first session is with someone who has done it before.' }
];
export const APPLY_STEPS = [
  { icon: 'mail', title: 'Enquire', description: 'Tell us your child’s age and the days you would like.' },
  { icon: 'map-pin', title: 'Visit', description: 'Come and see the rooms, and meet the people who will care for your child.' },
  { icon: 'file-text', title: 'Apply', description: 'Complete the registration form. We confirm in writing.' },
  { icon: 'sparkles', title: 'Settle in', description: 'Short first sessions, built up at your child’s pace.' }
];

export const faq = (...qa: Array<[string, string]>) => qa.map(([question, answer]) => ({ question, answer: [answer] }));

