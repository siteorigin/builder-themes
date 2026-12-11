/**
 * What every Purlin kit's finished-work collection shares: the fields a job is described with, and small helpers that
 * write an entry's facts and pictures the way it stores them. The `project` entry layout shows the facts as the job
 * sheet beside the title and the pictures (a before and an after, say) under it; the `work` archive layout lists the
 * jobs as pictured cards. The words are each kit's own.
 */
import { sampleImage } from '@catalogue/content-dsl';

const text = (label: string) => ({ type: 'string' as const, label, default: '' });

/** A finished job's own fields: the facts of the job and its pictures with their captions. */
export const WORK_FIELDS = {
  facts: {
    type: 'list' as const,
    label: 'The job',
    itemLabel: 'Fact',
    titleField: 'label',
    description: 'Short facts the owner can stand behind, such as where, the kind of job and its size. Leave out what you do not know.',
    fields: { label: { ...text('Label'), required: true }, value: text('Value') },
    default: []
  },
  pictures: {
    type: 'list' as const,
    label: 'Pictures',
    itemLabel: 'Picture',
    titleField: 'caption',
    description: 'Pictures of this job, each with a caption. Say which is before and which is after.',
    fields: { image: { type: 'image' as const, label: 'Picture', default: { assetId: null, alt: '' } }, caption: text('Caption') },
    default: []
  }
};

/**
 * A sample job's facts, a label and a value each, in the order given, then a last row saying the job is an example.
 * The note is the entry's own data, so it travels with the sample to a visitor who lands on its page from a search,
 * and a job the owner adds starts without it.
 */
export const jobFacts = (rows: Array<[label: string, value: string]>) =>
  [...rows, ['Note', 'A made-up example of this kind of job'] as const].map(([label, value], i) => ({ id: `fact-${i + 1}`, label, value }));

/**
 * A job's pictures, a sample picture and its caption each; the caption, which says "Before" or "After", is also the
 * picture's alternative text, so a screen reader hears which state it shows. A site made without sample pictures keeps the captions and
 * no pictures, which the gallery leaves out, so the job page shows no empty pair.
 */
export const jobPictures = (rows: Array<[id: string, caption: string]>) =>
  rows.map(([id, caption], i) => ({ id: `picture-${i + 1}`, image: sampleImage(id, caption), caption }));
