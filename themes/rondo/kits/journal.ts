import type { KitCollection } from '@catalogue/content';
import { sampleRef } from '@catalogue/content-dsl';

interface Note {
  title: string;
  author: string;
  date: string;
  subject: string;
  picture: string;
  excerpt: string;
  body: string[];
}

/** A real collection, so a fourth note will lead the list without an edit to the page or menu. */
export function journal(description: string, notes: Note[]): KitCollection {
  const key = (name: string) => name.toLowerCase().replace(/ +/g, '-');
  const subjects = [...new Set(notes.map((n) => n.subject))];
  return {
    key: 'journal',
    settings: {
      name: 'Journal',
      singularName: 'Note',
      route: '/journal/',
      kind: 'editorial',
      description,
      taxonomies: {
        categories: {
          label: 'Subjects',
          terms: Object.fromEntries(subjects.map((label) => [key(label), { label }]))
        }
      }
    },
    entryLayout: 'journal-note',
    archiveLayout: 'journal-index',
    inMenu: true,
    entries: notes.map((note) => ({
      title: note.title,
      terms: { categories: [key(note.subject)] },
      publishedAt: note.date,
      draft: false,
      authors: [{ credit: note.author }],
      excerpt: note.excerpt,
      featuredImage: sampleRef(note.picture),
      body: note.body.join('\n\n')
    }))
  };
}
