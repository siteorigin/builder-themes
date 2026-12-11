/**
 * What every Purlin kit's service collection shares: the fields a service is described with, and small helpers that
 * write an entry's lists the way it stores them. The `service` entry layout shows them as a service sheet: the title
 * beside a call card (how to ask, how the work is priced, where), what the job includes and leaves out, the account,
 * how a job runs, a closing call and the other services. The words are each kit's own.
 *
 * The button label, the price note and the closing call's words are the collection's defaults. The call card and the steps are each entry's
 * own rows (a list field starts empty), written from the kit's shared lines by `serviceSheet`, so every sample service
 * shows the kit's phone number and process and can change its own copy where it differs. A service the owner adds
 * starts without them: its page opens on the title alone and leaves the steps out until they are filled in.
 */
import type { LinkValue } from '@shared/types';

const text = (label: string, extra: Record<string, unknown> = {}) => ({ type: 'string' as const, label, default: '', ...extra });

/** The icons a call card line can carry: the theme's small practical vocabulary. */
const CARD_ICONS = [
  { value: 'phone', label: 'Phone' },
  { value: 'mail', label: 'Email' },
  { value: 'clock', label: 'Hours' },
  { value: 'map-pin', label: 'Place' },
  { value: 'receipt', label: 'Price' },
  { value: 'calendar', label: 'Booking' },
  { value: 'wrench', label: 'Tool' }
];

export interface CardLine {
  icon: 'phone' | 'mail' | 'clock' | 'map-pin' | 'receipt' | 'calendar' | 'wrench';
  label: string;
  value: string;
  link?: LinkValue;
}

/** The icons a step can carry. */
const STEP_ICONS = [
  { value: 'phone', label: 'Call' },
  { value: 'calendar-check', label: 'Booked' },
  { value: 'search', label: 'Look' },
  { value: 'clipboard-list', label: 'List' },
  { value: 'file-text', label: 'Written' },
  { value: 'wrench', label: 'Work' },
  { value: 'key', label: 'Hand over' },
  { value: 'circle-check', label: 'Done' }
];

export interface ServiceStep {
  icon: 'phone' | 'calendar-check' | 'search' | 'clipboard-list' | 'file-text' | 'wrench' | 'key' | 'circle-check';
  title: string;
  description: string;
}

const NO_LINK: LinkValue = { type: 'none', target: '' };

/**
 * A kit's service fields. `action` is the call card's and the closing call's button ("Request a quote"), `note` the
 * line under the scope lists and `ask` the closing call's words; the call card's lines and the steps are each entry's
 * own (`serviceSheet`). `urgent` is an entry's own: what to do first when the problem is happening now.
 */
export function serviceFields(kit: { action: string; note: string; ask: { heading: string; text: string }; steps?: string; others?: string }) {
  return {
    included: {
      type: 'list' as const,
      label: 'Included',
      itemLabel: 'Line',
      titleField: 'text',
      description: 'What this service covers, a short line each. Leave it empty to leave the scope out.',
      fields: { text: { ...text('Line'), required: true } },
      default: []
    },
    excluded: {
      type: 'list' as const,
      label: 'Not included',
      itemLabel: 'Line',
      titleField: 'text',
      description: 'What this service leaves out or prices separately, a short line each.',
      fields: { text: { ...text('Line'), required: true } },
      default: []
    },
    note: text('Price note', { default: kit.note, multiline: true, description: 'A line under the scope, such as how the work is priced. Never a price you have not set.' }),
    action: text('Button label', { default: kit.action, description: 'The button on the call card and the closing call, which goes to the request page.' }),
    askHeading: text('Closing heading', { default: kit.ask.heading, description: 'The closing call, for a visitor not sure this is the service they need.' }),
    askText: text('Closing line', { default: kit.ask.text, multiline: true }),
    stepsHeading: text('Steps heading', { default: kit.steps ?? 'How a job runs', description: 'The heading over how a job runs.' }),
    othersHeading: text('Others heading', { default: kit.others ?? 'Other services', description: 'The heading over the collection\'s other entries at the foot of the page.' }),
    urgentHeading: text('If it is happening now', { description: 'A heading for what to do first, such as "If water is running now". To leave the note out, leave "What to do first" empty.' }),
    urgent: text('What to do first', { multiline: true }),
    card: {
      type: 'list' as const,
      label: 'Call card',
      itemLabel: 'Line',
      titleField: 'label',
      description: 'How to ask about this service: the phone number first, then how the work is priced and where you work.',
      fields: {
        icon: { type: 'enum' as const, label: 'Icon', default: 'phone', options: CARD_ICONS },
        label: { ...text('Label'), required: true },
        value: text('Value'),
        link: { type: 'link' as const, label: 'Link', default: NO_LINK }
      },
      default: []
    },
    steps: {
      type: 'list' as const,
      label: 'How a job runs',
      itemLabel: 'Step',
      titleField: 'title',
      description: 'Two to six short steps from the first call to the finished work. Leave it empty to leave the steps out.',
      fields: {
        icon: { type: 'enum' as const, label: 'Icon', default: 'circle-check', options: STEP_ICONS },
        title: { ...text('Title'), required: true },
        description: text('Description', { multiline: true })
      },
      default: []
    }
  };
}

/** A service's scope: what it includes and what it leaves out, a short line each, in the order given. */
export const scope = (included: string[], excluded: string[] = []) => ({
  included: included.map((line, i) => ({ id: `in-${i + 1}`, text: line })),
  excluded: excluded.map((line, i) => ({ id: `out-${i + 1}`, text: line }))
});

/**
 * A kit's call card and steps as a service entry stores them: the card's lines (the phone first, then how the work is
 * priced and where) and how a job runs, each row with its own ID. Spread into every sample service's values.
 */
export const serviceSheet = (card: CardLine[], steps: ServiceStep[]) => ({
  card: card.map((line, i) => ({ id: `card-${i + 1}`, icon: line.icon, label: line.label, value: line.value, link: line.link ?? NO_LINK })),
  steps: steps.map((step, i) => ({ id: `step-${i + 1}`, ...step }))
});
