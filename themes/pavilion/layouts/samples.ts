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
  { icon: 'circle-check', title: 'Join', description: 'Choose your days and we will confirm them by email.' }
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
  { icon: 'file-text', title: 'Apply', description: 'Complete the registration form. We confirm by email.' },
  { icon: 'sparkles', title: 'Settle in', description: 'Short first sessions, built up at your child’s pace.' }
];

/** People for a team page: fictional, with a role and a line each, for the owner to replace. */
export const PEOPLE = [
  { name: 'Mara Ellison', role: 'Coordinator', bio: 'Plans the week and answers most of the messages.' },
  { name: 'Daniel Osei', role: 'Programmes', bio: 'Runs the sessions and looks after the volunteers.' },
  { name: 'Ruth Hale', role: 'Hall and garden', bio: 'Keeps the building open and the beds planted.' }
].map((person) => ({ portrait: { assetId: null, alt: '' }, link: NO_LINK, ...person }));
export const SPEAKERS = [
  { name: 'Imani Reyes', role: 'Community organiser', bio: 'Speaks on sharing one building between many groups.' },
  { name: 'Tomas Lind', role: 'Venue manager', bio: 'Speaks on opening hours, keys and quiet evenings.' },
  { name: 'Priya Nair', role: 'Accessibility adviser', bio: 'Leads the workshop on welcoming everybody.' }
].map((person) => ({ portrait: { assetId: null, alt: '' }, link: NO_LINK, ...person }));

export const faq = (...qa: Array<[string, string]>) => qa.map(([question, answer]) => ({ question, answer: [answer] }));


/** The fees depend on the owner. The sample gives visitors enough to ask for a useful quote. */
export const feeQuestions = () => faq(
  ['What does the fee cover?', 'A place at the workbench, tools and materials for the session. If you have a particular project in mind, tell us what you want to make.'],
  ['What do you need for a group quote?', 'Send the size of your group, the dates you can come and an idea of the project. We’ll work out what materials you need.'],
  ['How do I pay?', 'Ask us for the current fee, how to pay and what happens if you need to change your dates before you book.']
);
