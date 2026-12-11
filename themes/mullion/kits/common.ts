/**
 * What Mullion's kits share: the collection fields a project is described with, and small helpers that write a
 * project's pictures and facts the way an entry stores them. A kit's text and pictures are its own; only the shape is
 * shared.
 */
import { sampleImage } from '@catalogue/content-dsl';

export const NO_LINK = { type: 'none', target: '' };

/**
 * One of a project's pictures: a sample picture and the caption shown under it. A row whose picture is not wanted (a
 * site made without sample pictures) keeps its caption and shows no picture, which the gallery leaves out.
 */
export const shots = (rows: Array<[id: string, caption: string]>) => rows.map(([id, caption], i) => ({ id: `shot-${i + 1}`, image: sampleImage(id), caption }));

/** The answers of a form question that offers choices, from a line each. */
export const choices = (lines: string) => lines.split('\n').map((label, i) => ({ id: `c${i + 1}`, label, value: label }));

/** One of a project's facts: a label over a value, in the order given. */
export const facts = (rows: Array<[label: string, value: string]>) => rows.map(([label, value], i) => ({ id: `fact-${i + 1}`, label, value }));

const text = (label: string) => ({ type: 'string' as const, label, default: '' });

/** A project's pictures in order, each with the caption shown under it. */
export const PICTURES = {
  type: 'list' as const,
  label: 'Pictures',
  itemLabel: 'Picture',
  titleField: 'caption',
  fields: { image: { type: 'image' as const, label: 'Picture', default: { assetId: null, alt: '' } }, caption: text('Caption') },
  default: []
};

/**
 * The custom fields of a collection of projects, works or services: where and when, a status the kit names, the
 * pictures with their captions, and a list of facts. `status` takes the kit's own words.
 */
export function projectFields(statusLabel: string, statuses: string[]) {
  return {
    place: text('Place'),
    year: text('Year'),
    status: { type: 'enum' as const, label: statusLabel, options: statuses.map((s) => ({ value: s.toLowerCase().replace(/[^a-z0-9]+/g, '-'), label: s })), default: statuses[0].toLowerCase().replace(/[^a-z0-9]+/g, '-') },
    pictures: PICTURES,
    facts: {
      type: 'list' as const,
      label: 'Facts',
      itemLabel: 'Fact',
      titleField: 'label',
      fields: { label: text('Label'), value: text('Value') },
      default: []
    }
  };
}

/** The option value `projectFields` makes of a status label. */
export const statusValue = (label: string) => label.toLowerCase().replace(/[^a-z0-9]+/g, '-');
