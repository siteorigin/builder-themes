# Pavilion — brief

Pavilion is the theme for organisations that run things people come to: charities, community and faith groups, tutors
and coaches, preschools and daycares, small conferences and forums. Its signature is **one joined board**: a page opens
on a single composition whose cells hold the title and its actions, a photograph of people taking part, the next date
and the practical details, edge against edge inside one outline. The same board carries a week of programmes, a visit's
details, a schedule's days and the steps of taking part.

## Audience

A visitor may be a prospective parent, a learner, a volunteer, a donor, a neighbour, a first-time attendee or a
conference delegate. They arrive on a phone, usually with one question: what is this, is it for me, when and where, and
what do I do next. The owner is a small organisation with no designer, with real programmes, dates, people and a
handful of external destinations (a donation page, a registration provider, a scheduler).

Pavilion shows information and routes. It does not run member administration, learning delivery, child records,
donations or ticketing: those are connected services when configured, never something the template pretends to do.

## Mood

Warm, direct and confident: a well-run hall on a busy Saturday. Warmth comes from people, colour and plain language,
never from confetti, mascots or bounce. Colour is used in whole cells and whole grounds, and each holds real
information. A preschool page is spacious, a conference programme is compact.

## Materials

- **Faces.** Nunito Sans for headings (760 in the theme's own look, sentence case, slightly tight) over Source Sans 3
  for reading at 18 px. The opening statement runs 36 to 64 px, a page title 34 to 56, a section title to 44. Labels are
  15 to 16 px in sentence case. Learning sets headings in Plus Jakarta Sans, and Quiet in Source Sans 3.
- **Colour.** The theme's own look: mist `#e6efec`, white cells, ink `#12303f`, marine `#175576`, deep navy `#0e2f40`,
  and lime `#d3ec6a` for dates alone. The opening, its board, the strip of detail cells, the header and the closing band
  each have tokens of their own (`color.opening`, `color.board`, `color.strip`, `color.header`, `color.closing` and
  their inks), so a look can colour whole areas of the first screen and every pair is checked in `contrast.ts`. A
  component reads them with a core fallback, so it draws in full on another theme's site.
- **Shape.** 14 px outer corners on a board (`radius.board`), hairlines between its cells, 8 px buttons, no shadows but
  an open menu's. Pictures fill their cell to the edge.
- **Rhythm.** Up to 92 px between sections, 20 to 32 px inside a board.
- **Motion.** Colour and underline feedback only, 140 to 200 ms.
- **Imagery.** Documentary photographs from inside the group: people doing the thing the page is about. The preschool
  kit uses gouache illustration of its rooms. All original, fictional and CC0 (`media/NOTICE.md`), with no words in the
  picture. Every component works with no picture.
- **Voice.** Plain, concrete, sentence case. A button says what happens. Where, when and what it takes stay beside it.

## The strong moves

1. **The board** (`hero.split`): seven layouts of the same cells. Default, the title beside the picture with the date and
   details along the foot; Picture first, its mirror; Wide picture below, under a large date; Wide picture above;
   Full-width picture, the board rising from its foot; Ledger, the title over a directory of large routes joined to a
   picture that runs to the page's edge; Picture to the edge, the title and ruled details on open ground beside it. A
   smaller size opens an inner page.
   On a phone the date comes straight after a band of the picture, and Ledger's picture heads its list of routes.
2. **The date cell.** The highlight colour, with the day set large. It appears only for a real date; an empty day hides it.
3. **Open ground between boards.** Route rows, questions, a featured story and the participation copy stand on the
   section's own ground on hairlines, so a page alternates one board with one open section, never a run of white boxes.

### Moves by family

- `shell`: the header stands on its look's own ground with the name large; from laptops up its links are full-height
  cells on hairlines and the action is a filled cell that closes the bar at the page's edge; its notice is optional and
  carries one dated line. The footer leads with the name and a panel of contact facts, the page lists beside it.
- `hero`, `intro`: `hero.split` is the board; `intro.page` opens an inner page on the same ground with a large title.
- `routes.audience`: Panel (cells side by side), Rows (open ruled rows beside the heading), Week (a board led by a brand
  cell, each row led by its day; with five or more rows the brand cell runs across the top).
- `info.panel`: Beside is a board of the title cell and the ruled facts; Stacked is the list alone under its heading.
- `content`: `content.steps` is a staircase of joined cells, each higher and deeper than the last (or a rail
  beside the heading); `content.schedule` heads each
  day with a brand bar and joins days side by side; `content.media` sets a large picture beside open copy.
- `blog`: cards with the picture to their edges, date rows with a chip, and a featured story with no box.
- `features`: cells in one board, pictures to the edge.
- `cta`: Default is a board of the copy and its action; Closing band fills the page's width in the look's closing colour.
- **Page opening** (a tone of `content.steps`, `content.schedule`, `faq.list`, `team.grid`, `routes.audience`,
  `blog.posts`, `contact.details` and `contact.form`): the section that is the point of a page opens it, on the look's
  opening ground with the page's title. A page of questions opens on the questions, a day on the day.
- `contact.form`: the ways to reach someone are ruled beside the form, so a form with no service still has an
  alternative; its Board layout joins a brand panel to the form. The notice that it is not connected heads the panel.
- `testimonials`: the featured words fill the head of one joined board. `logos`: a joined strip, one cell to a name.
  `site.search`: one large bar, the box and its button joined.
- `team`, `faq`, `contact`, `pricing`, `data`, `tabs`, `media`, `site`, `block`, `shop`: hairlines and white cells on the
  same tokens. `stats`, `testimonials` and `logos` make no claim until the owner supplies one.

## How Pavilion differs

- **Foundation.** Serif editorial, hairlines and open space, pill buttons, green. Pavilion is sans, joined
  boards and whole cells of colour, and puts dates, routes and practical facts on the first screen.
- **Studio (Rondo).** Expressive scale and graphic asymmetry. Pavilion's headline tops out at 64 px, its grid is
  stable, and a date or access detail is never overpowered by decoration.
- **Haven (Solway).** Practitioner-led reassurance and appointments. Pavilion is organisation, programme and group
  led, with several routes and shared information; swapping "treatment" for "programme" would still leave Haven's
  page, so Pavilion's pages are organised by routes and ruled panels, not by a person and a booking.
- **Journal (Octavo).** Masthead, topics and long reading. Pavilion's feeds are programmes, dates and places; news is a
  secondary strip, and no first screen is led by article cards.

Research (Ask Google, December 2026) that shaped the choices, and what was adopted or rejected:

| Finding | Decision |
| --- | --- |
| Charity sites: plain mission statement and next action within three seconds; direct-to-form donation links; real documentary imagery; WCAG 2.2 AA and visible focus; reduced motion | Adopted: concrete hero statement, one primary action, donation as a link to the provider, orange 2 px focus, no autoplay. Rejected: impact counters, donation amount pickers without a real provider. |
| Conference sites: date, place and registration in the first view; type-led heroes; agenda by time and track; single-column chronological schedule on phones; speakers linked to their sessions | Adopted: the date as the largest cell of the opening, agenda grouped by day with track and room labels, speaker and session relations through collection references. Rejected: multi-track time matrix on phones, starred itineraries, countdowns. |
| Childcare sites: age groups, daily rhythm, admissions steps and a visit action above all else; warm neutrals with sage, ochre and terracotta rather than primary colours; real or illustrative rooms | Adopted: Learning variation (cream, teal action, warm yellow cue), gouache-style scenes, typical-day sequence, "Arrange a visit". Rejected: published ratios, inspection ratings and places (owner-supplied). |
| Community and faith sites: "Plan your visit" above the fold, literal navigation (Visit, About, Events, Groups, Give), list-style events rather than empty monthly grids, separate leaders from content | Adopted: newcomer information near the top, event date rows, group pages. Rejected: sliders, building-first photography, a calendar grid. |
| Tutors: subjects and levels routed up front, a named educator, diagnostic first lesson, formats stated, no guarantees, an enquiry form that qualifies the learner | Adopted: programme routes by level, teaching approach steps, delivery formats, a form asking subject, level and format only. Rejected: results claims, review stars. |
| Event lists: dates inline with spelled-out months and "to" for ranges, `<time datetime>`, past events separated, one clear date per event | Adopted: a large date cell for the one next date, small chips beside inline text in lists, past dates in muted ink. |
| Typography: humanist sans headings with slightly tight tracking; body 18 px at 1.6 to 1.65 | Adopted: Nunito Sans over Source Sans 3. Plus Jakarta Sans only in the Learning look. |
| Imagery: consistent grade, fixed aspect ratios, 8 to 12 px corners, typography-first fallbacks when pictures are missing | Adopted throughout. |
| Audience routing: task-based labels with verbs, two to four blocks stacked on phones, no mega-menus | Adopted as `routes.audience`; headers stay at five to seven items. |

## Trend research (December 2026 package) classified

Input from the supplied design-trends package (`COM-01` to `COM-07` and the cross-theme signals). The specification and
the one-way overlap contract win where they conflict. Evidence is cases, live examples and official guidance, not market
prevalence, and no outcome claim is used as a reason.

| Recommendation | Class | What Pavilion does |
| --- | --- | --- |
| Distinct routes for distinct reasons to visit (COM-01, COM-02) | Adopt | `routes.audience` after the first statement on every kit's home; labels are plain destinations (For families, Volunteer); a solo tutor routes by level, not by persona. |
| A small modular vocabulary: date labels, programme tags, framed image areas (COM-03) | Adopt | The date cell or chip and the category label carry information; no patch, badge or per-card colour. |
| Accessibility and content simplification as design; a concise "Before you start" block (COM-01, COM-07) | Adopt | `info.panel` ("Before you start", "Plan your visit", "At a glance") on programme, group, session, age-group and role detail pages and on every kit home: who it is for, format, place, when, cost, what to bring; empty rows hide. |
| Programme and schedule information as the main content (COM-05) | Adopt | Programme cards carry audience, format, place and date in the feed excerpt; detail pages expand to participation steps; news stays a secondary strip. Available places stay owner-supplied or absent. |
| Reliable event structure: session and speaker relations, compact agenda and phone list mode, day, time zone, track, room not by colour alone (COM-06) | Adopt | Sessions and speakers are collections with references; the agenda is a ruled day list with the time first; track and room are text labels. Date refresh plan in `kits/dates.ts`. |
| Design the whole mobile participation path (COM-04) | Adopt | Header primary action per kit (Get involved, Plan your visit, Ask about lessons, Arrange a visit, Register); detail pages keep the facts beside the action; no unconnected amount selector or payment form; forms say honestly when not connected. |
| Dignity and verifiable detail; no invented evidence (COM-01, COM-02) | Adopt | No impact numbers, logos, testimonials or ratings; each kit is complete without proof; sample pictures are fictional, described as illustrative. |
| Three density modes (welcome, browsing, practical detail) | Adopt | Spacious home intros, compact ruled lists for browsing, panels for practical detail. |
| Expressive illustration or highlight variations for preschool and conference | Experiment | The preschool kit uses gouache-style illustration and the Learning variation; the conference kit is the Civic look with its date as the largest thing on the page. |
| Oversized display type, scene-based motion, animated identity | Reject for this theme | Studio's territory; a date is large only where it is the point of the page, and nothing moves on its own. |
| Disclosure for secondary detail only | Already satisfied | FAQ accordions only; fees, hours, venue and routes are always visible. |
| Payment wallets, recurring giving, account, LMS, membership, live availability | Defer | Provider features: kits link to a setup state, never imitate the provider. |
| Real impact evidence, accessibility conformance badges | Defer | Owner-supplied only. |

## Own components

`routes.audience` (audience route group) and `info.panel` (practical-information panel). Programme cards, date rows and
session rows are layouts of the collection feeds (`blog.posts`, `blog.featured`); the agenda is `content.schedule`.

## Looks

The tokens are the theme's own look, and four variations stand beside it. Each changes the opening's ground, the board's
cells, the header, the closing band, the heading voice and the corners. Every look maps every token any other sets.

| Look | Ground of the first screen | Board and date | Headings and shape |
| --- | --- | --- | --- |
| The theme's own | mist, white header | white title, marine details, lime date | Nunito Sans 760, 14 px |
| `gather` | cream and a wide photograph | cream title, brick details, apricot date, pill buttons | Nunito Sans 640, larger, 26 px |
| `quiet` | lavender, header and opening | white ruled list, indigo action | Source Sans 3 650, 4 px |
| `learning` | golden yellow, header and opening | cream title, deep teal details and action | Plus Jakarta Sans 720, 28 px |
| `civic` | deep civic blue, header and opening | lime date and action, white details | Nunito Sans 860, compact, 8 px |

## Kits

Each kit ships in a look of its own, with an opening composed for its purpose.

| Kit | Name | Look | Opening | Collections |
| --- | --- | --- | --- | --- |
| `charity` | Open Hands Initiative | the theme's own | the board: next garden day beside people sharing the harvest | programmes, stories, volunteer roles |
| `community-faith` | Cedar Community | `gather` | full-width picture of a shared supper, the Sunday invitation rising from it | gatherings, events, groups, contacts, faqs |
| `tutor-coach` | Clear Path Learning | `quiet` | a directory of learner levels joined to a photograph of a lesson | programmes, faqs |
| `preschool-daycare` | Little Oaks Early Learning | `learning` | painted blocks, a train and a knitted elephant across the top, admissions facts under them | age groups, team, routine, faqs |
| `conference` | Common Ground Forum | `civic` | the two dates set very large over the hall in session, then the programme | sessions, speakers, faqs |

Past its Home each kit opens its pages its own way: Charity on joined boards, Cedar Community on photographs at the page's
edge, Clear Path on open ruled type, Little Oaks on its illustrations and staircase, Common Ground on one giant figure.

Route plans are in each kit file's header comment. Demo dates anchor in `kits/dates.ts`; refresh them before a release.
