/**
 * Stator's sample pictures: original, fictional, AI-generated interface screens in the public domain (see NOTICE.md),
 * shown by its site kits, layouts and patterns through `sampleImage('<id>')`. They show invented products only. The
 * build makes each into `media/<id>.webp`.
 */
import { fileURLToPath } from 'node:url';
import type { PackMediaSource } from '@catalogue/pack';

/** Public domain (NOTICE.md): the only licence the Builder accepts for a first-party theme's sample picture. */
const LICENSE = 'CC0-1.0';

const picture = (id: string, file: string, name: string, alt: string): PackMediaSource => ({ id, src: fileURLToPath(new URL(`./${file}`, import.meta.url)), name, alt, license: LICENSE });

export const STATOR_MEDIA: PackMediaSource[] = [
  picture('taskline-hero', 'taskline-hero.jpg', 'Taskline board', 'A board view of a fictional project app with four columns of tasks: Backlog, This week, In review and Done'),
  picture('taskline-timeline', 'taskline-timeline.jpg', 'Taskline timeline', 'A fictional project app showing tasks as bars across four weeks, with dependencies between them'),
  picture('taskline-task', 'taskline-task.jpg', 'Taskline task panel', 'A task open in a side panel with an assignee, due date, checklist, attachment and comments'),
  picture('taskline-review', 'taskline-review.jpg', 'Taskline review queue', 'A list of work waiting for review, the first item open with Approve and Request changes buttons'),
  picture('taskline-weekly', 'taskline-weekly.jpg', 'Taskline weekly summary', 'A weekly summary showing finished, in progress and blocked work, and work by project'),
  picture('draftwise-hero', 'draftwise-hero.jpg', 'Draftwise brief and draft', 'A fictional drafting app with a brief on the left and a structured first draft on the right'),
  picture('draftwise-templates', 'draftwise-templates.jpg', 'Draftwise templates', 'A grid of six document templates, such as project update and meeting follow-up'),
  picture('draftwise-review', 'draftwise-review.jpg', 'Draftwise review', 'A draft being edited, with a suggestion on one sentence and a review checklist at the side'),
  picture('trailnote-screens', 'trailnote-screens.jpg', 'Trailnote screens', 'Three screens of a fictional outdoor notes app side by side: a walk on the map, a note being written and the offline maps list'),
  picture('trailnote-map', 'trailnote-map.jpg', 'Trailnote map', 'A fictional outdoor notes app showing a walking route on a map, with three notes listed below'),
  picture('trailnote-note', 'trailnote-note.jpg', 'Trailnote note', 'A note being written in the app, with a photo, tags and a location'),
  picture('trailnote-walks', 'trailnote-walks.jpg', 'Trailnote walks', 'A list of saved walks with their distance, number of notes and date'),
  picture('trailnote-offline', 'trailnote-offline.jpg', 'Trailnote offline maps', 'The offline maps screen, with one area saved to the phone and another to download'),
  picture('trailnote-share', 'trailnote-share.jpg', 'Trailnote sharing', 'The share screen with link, PDF and route file options'),
  picture('branchkit-terminal', 'branchkit-terminal.jpg', 'Branchkit status', 'A terminal showing a table of branches and a dry run that lists two merged branches to delete'),
  picture('branchkit-graph', 'branchkit-graph.jpg', 'Branchkit graph', 'A terminal showing a branch graph with commits and branch names')
];
