/**
 * Stator's sample pictures: original, fictional interface screens in the public domain (see NOTICE.md), shown by its site
 * kits, layouts and patterns through `sampleImage('<id>')`. They show invented products only. Taskline's thirteen screens
 * are drawn from one set of sample data by `screens/render.ts`; the others are AI-generated. The build makes each into
 * `media/<id>.webp`.
 */
import { fileURLToPath } from 'node:url';
import type { PackMediaSource } from '@catalogue/pack';

/** Public domain (NOTICE.md): the only licence the Builder accepts for a first-party theme's sample picture. */
const LICENSE = 'CC0-1.0';

const picture = (id: string, file: string, name: string, alt: string): PackMediaSource => ({ id, src: fileURLToPath(new URL(`./${file}`, import.meta.url)), name, alt, license: LICENSE });

export const STATOR_MEDIA: PackMediaSource[] = [
  picture('taskline-hero', 'taskline-hero.jpg', 'Taskline board', 'A sample project board for a website relaunch in four columns, Backlog, This week, In review and Done; tasks leave Backlog once they have an owner and a due date, and one task this week waits on Maya'),
  picture('taskline-timeline', 'taskline-timeline.jpg', 'Taskline timeline', 'A sample timeline of working days from 9 December: Homepage hero design has moved two days later, its old dates outlined, and Build pricing page, which waits on it, moved with it; Set up analytics waits on Draft homepage copy; the launch is on Monday 23'),
  picture('taskline-task', 'taskline-task.jpg', 'Taskline task panel', 'A sample task, Draft homepage copy, open beside the week’s list, with its owner, due date, a checklist two of three done, an attached file and two comments'),
  picture('taskline-review', 'taskline-review.jpg', 'Taskline review queue', 'A sample review queue with three requests waiting: Homepage hero design is open with a note and Approve and Request changes buttons; another needs review and one has changes requested'),
  picture('taskline-weekly', 'taskline-weekly.jpg', 'Taskline weekly summary', 'A sample weekly summary for the week of 9 December: 8 tasks finished, 6 under way and 1 blocked, progress by project, the tasks carried over (Build pricing page with a new date of Mon 16, Set up analytics with no new date while it waits on Maya), and the finished tasks'),
  picture('taskline-board-focus', 'taskline-board-focus.jpg', 'Taskline board, close up', 'A sample board close up: two of the four tasks this week, Draft homepage copy due Thu 12 for Maya and Build pricing page due Mon 16 for Tom, and the two in review, Homepage hero design and Pricing page copy'),
  picture('taskline-timeline-focus', 'taskline-timeline-focus.jpg', 'Taskline timeline, close up', 'A sample timeline close up: Homepage hero design moved two days later, its old dates outlined, and Build pricing page, which waits on it, moved with it'),
  picture('taskline-review-focus', 'taskline-review-focus.jpg', 'Taskline review, close up', 'A sample review request close up: Homepage hero design from Lena Ortiz, needing review, with a note and Approve and Request changes buttons'),
  picture('taskline-weekly-focus', 'taskline-weekly-focus.jpg', 'Taskline weekly summary, close up', 'A sample weekly summary close up: 8 finished, 6 under way, 1 blocked; Website relaunch with 4 finished, 5 under way and 1 blocked; Build pricing page carried over to Mon 16'),
  picture('taskline-board-tab', 'taskline-board-tab.jpg', 'Taskline board, compact', 'A sample board for a website relaunch in three columns, This week, In review and Done, two tasks each with its due date and owner; Set up analytics waits on Maya'),
  picture('taskline-timeline-tab', 'taskline-timeline-tab.jpg', 'Taskline timeline, compact', 'A sample timeline across two weeks: Homepage hero design moved two days later, its old dates outlined, and Build pricing page, which waits on it, moved with it; Set up analytics waits on Draft homepage copy'),
  picture('taskline-review-tab', 'taskline-review-tab.jpg', 'Taskline review, compact', 'A sample review queue: Homepage hero design from Lena Ortiz, needing review, with a note and Approve and Request changes buttons, then Pricing page copy from Priya Nair'),
  picture('taskline-weekly-tab', 'taskline-weekly-tab.jpg', 'Taskline weekly summary, compact', 'A sample weekly summary: 8 tasks finished, 6 under way and 1 blocked, each project with its finished, under way and blocked tasks, and the two tasks carried over'),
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
