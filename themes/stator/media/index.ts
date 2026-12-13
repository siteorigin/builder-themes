/**
 * Stator's sample pictures: original, fictional interface screens in the public domain (see NOTICE.md), shown by its site
 * kits, layouts and patterns through `sampleImage('<id>')`. They show invented products only. Taskline's screens
 * are drawn from one set of sample data by `screens/render.ts`, Draftwise's ten by `screens/draftwise.ts` from the
 * documents its kit prints as text, and Trailnote's eight phone screens by `screens/trailnote.ts`, with
 * the photo in one of its notes as a picture of its own. Branchkit, a command
 * line tool, has no pictures: its kit shows the tool's output as real text (`kits/branchkit-samples.ts`). The build
 * makes each into `media/<id>.webp`.
 */
import { fileURLToPath } from 'node:url';
import type { PackMediaSource } from '@catalogue/pack';

/** Public domain (NOTICE.md): the only licence the Builder accepts for a first-party theme's sample picture. */
const LICENSE = 'CC0-1.0';

const picture = (id: string, file: string, name: string, alt: string): PackMediaSource => ({ id, src: fileURLToPath(new URL(`./${file}`, import.meta.url)), name, alt, license: LICENSE });

export const STATOR_MEDIA: PackMediaSource[] = [
  picture('taskline-hero', 'taskline-hero.jpg', 'Taskline board', 'A sample board of four columns, Backlog, This week, In review and Done, with a card for each task. One task, Homepage hero design, due Thu 12 for Lena Ortiz, is being moved from This week, where its place is an empty outline, to In review'),
  picture('taskline-hero-phone', 'taskline-hero-phone.jpg', 'Taskline board, for phones', 'The middle of a sample board: the task Homepage hero design, due Thu 12 for Lena, is being moved from This week, where its place is an empty outline, to In review'),
  picture('taskline-plans', 'taskline-plans.jpg', 'Taskline workflows, to scale', 'Two sample plans on one scale of four weeks: a product sprint takes the first two, one to plan and build and one to finish and review; a website relaunch takes all four: copy, design, build, then review and launch'),
  picture('taskline-plans-phone', 'taskline-plans-phone.jpg', 'Taskline workflows, for phones', 'Two sample plans on one scale of four weeks: a product sprint takes two, a website relaunch all four'),
  picture('taskline-timeline-phone', 'taskline-timeline-phone.jpg', 'Taskline timeline, for phones', 'A sample timeline: Homepage hero design has moved two days later, Build pricing page moved with it, and the line runs on from there to the launch on 23 December'),
  picture('taskline-timeline', 'taskline-timeline.jpg', 'Taskline timeline', 'A sample timeline of working days from 9 December: Homepage hero design has moved two days later, its old dates outlined, and Build pricing page, which waits on it, moved with it; Set up analytics waits on Draft homepage copy; the launch is on Monday 23'),
  picture('taskline-task', 'taskline-task.jpg', 'Taskline task panel', 'A sample task, Draft homepage copy, open beside the week’s list, with its owner, due date, a checklist two of three done and two comments'),
  picture('taskline-review', 'taskline-review.jpg', 'Taskline review queue', 'A sample review request, Homepage hero design from Lena Ortiz, open with a small preview of the page, a note and Approve and Request changes buttons'),
  picture('taskline-weekly', 'taskline-weekly.jpg', 'Taskline weekly summary', 'A sample weekly summary for the week of 9 December: 8 tasks finished, 6 under way and 1 blocked, progress by project, the tasks carried over (Build pricing page with a new date of Mon 16, Set up analytics with no new date while it waits on Maya), and the finished tasks'),
  picture('taskline-board-focus', 'taskline-board-focus.jpg', 'Taskline board, close up', 'A sample board close up: two of the four tasks this week, Draft homepage copy due Thu 12 for Maya and Build pricing page due Mon 16 for Tom, and the two in review, Homepage hero design and Pricing page copy'),
  picture('taskline-timeline-focus', 'taskline-timeline-focus.jpg', 'Taskline timeline, close up', 'A sample timeline close up: Homepage hero design moved two days later, its old dates outlined, and Build pricing page, which waits on it, moved with it'),
  picture('taskline-review-focus', 'taskline-review-focus.jpg', 'Taskline review, close up', 'A sample review request close up: Homepage hero design from Lena Ortiz, needing review, with a note and Approve and Request changes buttons'),
  picture('taskline-weekly-focus', 'taskline-weekly-focus.jpg', 'Taskline weekly summary, close up', 'A sample weekly summary close up: 8 finished, 6 under way, 1 blocked; Website relaunch with 4 finished, 5 under way and 1 blocked; Build pricing page carried over to Mon 16'),
  picture('taskline-sprint-focus', 'taskline-sprint-focus.jpg', 'Taskline sprint summary, close up', 'A sample summary of week 1 of 2 in a sprint called Search and filters: 4 finished, 2 under way, 1 blocked; Saved searches runs into week 2 and Search in notes waits on Priya'),
  picture('taskline-review-phone', 'taskline-review-phone.jpg', 'Taskline review, for phones', 'A sample review request: Homepage hero design from Lena Ortiz, with a preview, the note Can the screenshot sit higher on mobile, and Approve and Request changes buttons'),
  picture('taskline-import', 'taskline-import.jpg', 'Taskline spreadsheet import', 'A sample spreadsheet, tasks.csv, with a title, owner, due date and status for each task; its first row, Draft homepage copy, is now a card under This week, due Thu 12 and owned by Maya Chen'),
  picture('taskline-board-phone', 'taskline-board-phone.jpg', 'Taskline board, for phones', 'A sample board in two columns, This week and In review, two tasks each with its due date and owner; Set up analytics waits on Maya'),
  picture('taskline-board-tab', 'taskline-board-tab.jpg', 'Taskline board, compact', 'A sample board for a website relaunch in three columns, This week, In review and Done, two tasks each with its due date and owner; Set up analytics waits on Maya'),
  picture('taskline-timeline-tab', 'taskline-timeline-tab.jpg', 'Taskline timeline, compact', 'A sample timeline across two weeks: Homepage hero design moved two days later, its old dates outlined, and Build pricing page, which waits on it, moved with it; Set up analytics waits on Draft homepage copy'),
  picture('taskline-review-tab', 'taskline-review-tab.jpg', 'Taskline review, compact', 'A sample review queue: Homepage hero design from Lena Ortiz, needing review, with a note and Approve and Request changes buttons, then Pricing page copy from Priya Nair'),
  picture('taskline-weekly-tab', 'taskline-weekly-tab.jpg', 'Taskline weekly summary, compact', 'A sample weekly summary: 8 tasks finished, 6 under way and 1 blocked, each project with its finished, under way and blocked tasks, and the two tasks carried over'),
  picture('draftwise-hero', 'draftwise-hero.jpg', 'Draftwise brief and draft', 'Two sample documents side by side: a brief of three points, and the first draft of a short email written from them, with one sentence added in yellow, Please reply by Wednesday, and under it, Not in your brief. Keep it, or take it out?'),
  picture('draftwise-hero-phone', 'draftwise-hero-phone.jpg', 'Draftwise brief and draft, for phones', 'Two sample documents one above the other: a brief of three points, and the first draft of a short email written from them, with one sentence added in yellow, Please reply by Wednesday, and under it, Not in your brief. Keep it, or take it out?'),
  picture('draftwise-brief', 'draftwise-brief.jpg', 'Draftwise brief', 'A sample brief for a meeting follow-up, with its audience, goal, tone and three key points, beside the three sections the draft will have: What was decided, Who owns what and What to do next'),
  picture('draftwise-draft', 'draftwise-draft.jpg', 'Draftwise first draft', 'A sample first draft, Follow-up: website relaunch planning, each paragraph under the section it fills, with the brief it came from beside it'),
  picture('draftwise-review', 'draftwise-review.jpg', 'Draftwise review', 'A sample draft under review: the line Please reply by Wednesday is marked as not in the brief, with Keep and Take out under it; beside it the checklist, dates and names confirmed, one item waiting, and Mark as reviewed not yet available'),
  picture('draftwise-templates', 'draftwise-templates.jpg', 'Draftwise templates', 'A sample template picker with four templates and the sections each draft has: Meeting follow-up (chosen), Project update, Policy summary and Customer email, and a button to write the brief next'),
  picture('draftwise-followup', 'draftwise-followup.jpg', 'Draftwise meeting follow-up', 'A sample first draft, Follow-up: website relaunch planning, with the line Please reply by Wednesday marked as not in the brief'),
  picture('draftwise-update', 'draftwise-update.jpg', 'Draftwise project update', 'A sample first draft, Website relaunch: week of 3 March, with what is next, and its commitments still to check'),
  picture('draftwise-policy', 'draftwise-policy.jpg', 'Draftwise policy summary', 'A sample first draft, Remote work: what is changing, core hours 10 to 3 with full details in the policy, and its obligations still to check'),
  picture('draftwise-email', 'draftwise-email.jpg', 'Draftwise customer email', 'A sample first draft, About your order, offering another day if Friday does not work, with the words we will arrange another day marked as not in the brief'),
  picture('trailnote-garlic', 'screens/trailnote-garlic.jpg', 'Wild garlic', 'Wild garlic in flower beside a mossy tree in a wood: two round heads of small white flowers over broad green leaves'),
  picture('trailnote-map', 'trailnote-map.jpg', 'Trailnote map', 'A sample walk in a notes app for walks: the Heron Hill loop on a map, 4.2 km with three numbered notes, listed below in the order walked: Wild garlic by the stile, Hilltop viewpoint and Stream crossing, and a button to add a note'),
  picture('trailnote-note', 'trailnote-note.jpg', 'Trailnote note', 'A sample note, Wild garlic by the stile, with a photo of the flowers, the words smells strongly from the path, pick only a few leaves, the tags Plants and Spring, and where and when it was written on the Heron Hill loop'),
  picture('trailnote-walks', 'trailnote-walks.jpg', 'Trailnote walks', 'A sample list of four walks, each with its route, distance, number of notes and date, the Heron Hill loop first, and a button to start a walk'),
  picture('trailnote-walking', 'trailnote-walking.jpg', 'Trailnote walking', 'A sample walk under way on the Heron Hill loop: the map close up with your place between notes 2 and 3, the stream crossing in 180 m, 2.1 of 4.2 km walked, and a button to pin a note here'),
  picture('trailnote-new', 'trailnote-new.jpg', 'Trailnote new note', 'A sample note being written: Wild garlic by the stile, with its place 0.6 km into the walk, a photo of the flowers and the tags Plants and Spring'),
  picture('trailnote-offline', 'trailnote-offline.jpg', 'Trailnote offline maps', 'A sample offline maps screen: the Heron Hill and Mill pond areas saved on the phone, Riverside woods not saved yet with a Save button, and a setting to save over Wi-Fi only'),
  picture('trailnote-share', 'trailnote-share.jpg', 'Trailnote sharing', 'A sample share screen for the Heron Hill loop: share it as a link anyone who has it can view (chosen), a PDF or a GPX route file, with sharing on, the link and a button to copy it'),
  picture('trailnote-pdf', 'trailnote-pdf.jpg', 'Trailnote PDF export', 'A sample share screen for the Heron Hill loop with PDF chosen: the PDF holds the map and every note, three pages, and an Export PDF button')
];
