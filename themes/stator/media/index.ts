/**
 * Stator's sample pictures: original, fictional interface screens in the public domain (see NOTICE.md), shown by its site
 * kits, layouts and patterns through `sampleImage('<id>')`. They show invented products only. Taskline's thirteen screens
 * are drawn from one set of sample data by `screens/render.ts`, Draftwise's nine by `screens/draftwise.ts` from the
 * documents its kit prints as text, and Trailnote's six phone screens by `screens/trailnote.ts`; Branchkit's two are
 * AI-generated. The build makes each into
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
  picture('draftwise-hero', 'draftwise-hero.jpg', 'Draftwise brief and first draft', 'A sample drafting app: a brief for the website relaunch team with three key points, the first draft written from it, and a review checklist saying the dates and names match the brief and one line, reply to this email by Wednesday, is not in it and waits for a decision'),
  picture('draftwise-brief', 'draftwise-brief.jpg', 'Draftwise brief', 'A sample brief for a meeting follow-up, with its audience, goal, tone and three key points, beside the three sections the draft will have: What was decided, Who owns what and What to do next'),
  picture('draftwise-draft', 'draftwise-draft.jpg', 'Draftwise first draft', 'A sample first draft, Follow-up: website relaunch planning, each paragraph under the section it fills, with the brief it came from beside it'),
  picture('draftwise-review', 'draftwise-review.jpg', 'Draftwise review', 'A sample draft under review: the line reply to this email by Wednesday is marked as not in the brief, with Keep and Take out under it; beside it the checklist, dates and names confirmed, one item waiting, and Mark as reviewed not yet available'),
  picture('draftwise-templates', 'draftwise-templates.jpg', 'Draftwise templates', 'A sample template picker with four templates and the sections each draft has: Meeting follow-up (chosen), Project update, Policy summary and Customer email, and a button to write the brief next'),
  picture('draftwise-followup', 'draftwise-followup.jpg', 'Draftwise meeting follow-up', 'A sample first draft, Follow-up: website relaunch planning, with the checklist noting one line that is not in the brief'),
  picture('draftwise-update', 'draftwise-update.jpg', 'Draftwise project update', 'A sample first draft, Website relaunch: week of 3 March, in three sections, Summary, Done and Next, with a check still to make'),
  picture('draftwise-policy', 'draftwise-policy.jpg', 'Draftwise policy summary', 'A sample first draft, Remote work: what is changing, in two short paragraphs, with a check that nothing in the policy was left out'),
  picture('draftwise-email', 'draftwise-email.jpg', 'Draftwise customer email', 'A sample first draft, About your order, saying the warehouse expects it by Friday, with the line we will arrange another day flagged as not in the brief'),
  picture('trailnote-map', 'trailnote-map.jpg', 'Trailnote map', 'A sample walk in a notes app for walks: the Heron Hill loop on a map, 4.2 km with three numbered notes, listed below in the order walked: Wild garlic by the stile, Hilltop viewpoint and Stream crossing, and a button to add a note'),
  picture('trailnote-note', 'trailnote-note.jpg', 'Trailnote note', 'A sample note, Wild garlic by the stile, with a photo of the flowers, the words smells strongly from the path, pick only a few leaves, the tags Plants and Spring, and where and when it was written on the Heron Hill loop'),
  picture('trailnote-walks', 'trailnote-walks.jpg', 'Trailnote walks', 'A sample list of four walks, each with its route, distance, number of notes and date, the Heron Hill loop first, and a button to start a walk'),
  picture('trailnote-offline', 'trailnote-offline.jpg', 'Trailnote offline maps', 'A sample offline maps screen: the Heron Hill and Mill pond areas saved on the phone, Riverside woods not saved yet with a Save button, and a setting to save over Wi-Fi only'),
  picture('trailnote-share', 'trailnote-share.jpg', 'Trailnote sharing', 'A sample share screen for the Heron Hill loop: share it as a link anyone who has it can view (chosen), a PDF or a GPX route file, with sharing on, the link and a button to copy it'),
  picture('trailnote-pdf', 'trailnote-pdf.jpg', 'Trailnote PDF export', 'A sample share screen for the Heron Hill loop with PDF chosen: the PDF holds the map and every note, three pages, and an Export PDF button'),
  picture('branchkit-terminal', 'branchkit-terminal.jpg', 'Branchkit status', 'A terminal showing a table of branches and a dry run that lists two merged branches to delete'),
  picture('branchkit-graph', 'branchkit-graph.jpg', 'Branchkit graph', 'A terminal showing a branch graph with commits and branch names')
];
