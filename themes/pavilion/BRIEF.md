# Pavilion — brief

Pavilion is the theme for organisations that explain what they do, point several kinds of visitor to the right place,
and ask them to take part: charities, community and faith groups, tutors and coaches, preschools and daycares, small
conferences and forums. Its protected signature is **approachable civic typography, modular programme and date
information, and explicit routes for several audiences.**

Approved as supplied: the specification package's theme brief (working name "Commons") is the approved brief, and gates
A1 (brief), A2 (foundations) and B (showcase and kits) are pre-authorised by the author for this run.

## Audience

A visitor may be a prospective parent, a learner, a volunteer, a donor, a neighbour, a first-time attendee or a
conference delegate. They arrive on a phone, usually with one question: what is this, is it for me, when and where, and
what do I do next. The owner is a small organisation with no designer, with real programmes, dates, people and a
handful of external destinations (a donation page, a registration provider, a scheduler).

Pavilion shows information and routes. It does not run member administration, learning delivery, child records,
donations or ticketing: those are connected services when configured, never something the template pretends to do.

## Mood

Warm, orderly, plain-spoken. A well-run community hall, not a brand campaign. Warmth comes from typography, people,
space and useful language, never from confetti, mascots or bounce. Pages work at different densities: a preschool
home page is spacious, a conference programme or an events list is compact.

## Materials

- **Faces.** DM Sans for headings (weights 650 to 680, tracking −0.012 to −0.025 em) over Inter for reading, at **18 px**
  with 1.65 leading. DM Sans over Inter is the specification's own bundled fallback for Nunito Sans over Source Sans 3
  (neither is bundled). The Learning variation swaps the heading face for Plus Jakarta Sans, the one rounder face the
  theme ships. Headings stay in sentence case. The eyebrow is a 15 px, 650 weight label in the brand colour with no
  capitals and no tracking: a label, not a banner. Dates and times use tabular numerals.
- **Colour.** Soft neutral ground `#f7f7f2`, white information surfaces, ink `#24394b`, muted `#4f6272` (the
  specification's `#536574` darkened one step so it clears 4.5:1 on the alternate ground too), deep blue action
  `#245e80` with `#1a4863` hover, one **lime highlight** `#c5d975` (always with dark text, or as a small mark on the
  dark ground), border `#d7dfdc`, inverse `#203746`, focus `#b34700` (a deep orange: it can never be mistaken for the
  blue brand, and clears 3:1 on every light ground). The highlight is a cue: a date chip, a category tag, a status
  mark. It is never a card ground and never the only signal of a date, category or status.
- **Shape.** 6, 10 and 14 px radii; buttons are 8 px rounded rectangles (not pills). Cards are a white surface on a
  hairline with no shadow; the only shadow is the open menu or dialog.
- **Rhythm.** Section padding 44 px (phone) to 88 px (desktop); gutter 20 / 32 / 45 px; content 1200 px, reading
  720 px. List and agenda views tighten inside their rows without shrinking the labels.
- **Motion.** 140 to 200 ms colour and underline feedback only. No carousels that move on their own, no bounce. Reduced
  motion and the editor's `so_editing` are honoured.
- **Imagery.** 4:3 programme images, 3:2 activity and venue images, 1:1 portraits. Original generated sample pictures
  (CC0, `media/NOTICE.md`) in soft natural light with a cool-warm grade, no text in the picture, no close faces of
  children; the preschool kit uses gouache-style illustration of rooms and activities instead of photographs. Every kit
  works with the pictures omitted: a missing picture leaves a typographic panel, never an empty box.
- **Voice.** Plain, concrete, sentence case. Action labels say what happens: View the programme, Arrange a visit,
  Volunteer, Register. Acronyms are explained. Practical detail (where, when, who for, what it takes) is never replaced
  by warmth.

## The strong moves

Foundation's move is a warm serif editorial page; Pavilion's is a **civic, modular page built from ruled information
panels**. Three devices recur, and each has a job:

1. **The ruled panel.** A white surface on one hairline, divided into columns or rows by hairlines. It carries a set of
   related facts or routes (audience routes, practical information, a day's sessions) and is how the theme groups what
   Foundation leaves as open space.
2. **The date chip.** A small lime chip (month in letters over a day number at body-plus size, never a display
   numeral) beside a programme or event title, always with the full readable date in the row's text and a `<time>`
   element. It appears only where a date is content: event rows, sessions, story dates. Past rows lose the lime.
3. **The route row.** A labelled link ("For families", "Volunteer") with a one-sentence explanation and an arrow,
   used for audiences and next steps. On a phone routes stack in a clear order with the explanation kept.

### Moves by family

- `shell`: a quiet bar: identity, the key routes, one primary action; the header notice carries one practical line
  (the next gathering, the registration deadline); a footer that puts **contact, location and hours first**, then
  navigation and policy links, on the inverse ground.
- `hero`: a restrained statement and one relevant picture (`hero.split`, 3:2, 10 px radius), or a type-only
  statement with the primary routes beneath it (`hero.centered`, start-aligned); `hero.screenshot` is a framed
  programme or form view. Headlines stay at 46 to 60 px; the picture is not full screen.
- `routes.audience` (own component): two to four routes as one ruled panel, a label, a title, one sentence, an arrow.
- `info.panel` (own component): the practical-information panel: label and value rows (where, when, fees, access,
  contact) in one ruled panel, an optional action beside it; empty rows hide.
- `features`: `features.grid` is a ruled panel of columns, not three cards; `features.bento` mixes one image cell with
  ruled text cells; `features.alternating` keeps rows of picture and text.
- `content`: `content.media` is a framed picture beside copy; `content.steps` is a numbered participation process on
  one rule; `content.schedule` is the agenda (time column, title, room, details) grouped under day headings;
  `content.pages` is a ruled list of linked pages with their summaries; `content.text` is a 720 px reading column with
  an optional heading rail.
- `blog` (collection feeds, used for programmes, events, sessions, stories and news): the grid layout draws
  **programme cards** (4:3 picture, category as a plain label, title, short detail, arrow); the text-only layout draws
  **date rows** (date chip, title, category, excerpt, whole row a link); featured-first leads with one larger card.
  The feed fills title, date, category, excerpt, picture and link, so those fields carry a programme's name, date,
  audience or place and one practical detail.
- `team`: one portrait ratio (1:1), name and role flush below, a missing portrait becomes a monogram panel.
- `faq`: a heading rail beside a hairline list, questions at 44 px or more.
- `cta`: a calm ruled panel with one primary action (Get involved, Register); a page ends on the Closing band layout,
  the action set right after its copy on a white band under one hairline, never a dark block stacked on the dark footer;
  never a fake progress meter.
- `contact`: a ruled list of methods; one-column forms with labels above and a plain statement of what happens next.
- `stats`, `testimonials`, `logos`: kept quiet and optional. Their defaults make no claim; the kits do not place them
  unless supplied by the owner, and a logo strip hides when empty.
- `pricing`, `data`, `tabs`, `media`, `site`, `layout`, `block`, `shop`: on the same panels and tokens; none invents
  proof.

## How Pavilion differs

- **Foundation.** Serif editorial, hairlines and open space, pill buttons, green. Pavilion is sans, ruled-panel
  modular, rectangular buttons, deep blue with lime cues, and puts dates, routes and practical facts in structured
  panels on the first screen.
- **Studio (Rondo).** Expressive scale and graphic asymmetry. Pavilion's headline tops out at 60 px, its grid is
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
| Conference sites: date, place and registration in the first view; type-forward heroes; agenda by time and track; single-column chronological schedule on phones; speakers linked to their sessions | Adopted: facts strip with the hero, agenda grouped by day with track and room labels, speaker and session relations through collection references. Rejected: multi-track time matrix on phones, starred itineraries, countdowns. |
| Childcare sites: age groups, daily rhythm, admissions steps and a visit action above all else; warm neutrals with sage, ochre and terracotta rather than primary colours; real or illustrative rooms | Adopted: Learning variation (cream, teal action, warm yellow cue), gouache-style scenes, typical-day sequence, "Arrange a visit". Rejected: published ratios, inspection ratings and places (owner-supplied). |
| Community and faith sites: "Plan your visit" above the fold, literal navigation (Visit, About, Events, Groups, Give), list-style events rather than empty monthly grids, separate leaders from content | Adopted: newcomer information near the top, event date rows, group pages. Rejected: sliders, building-first photography, a calendar grid. |
| Tutors: subjects and levels routed up front, a named educator, diagnostic first lesson, formats stated, no guarantees, an enquiry form that qualifies the learner | Adopted: programme routes by level, teaching approach steps, delivery formats, a form asking subject, level and format only. Rejected: results claims, review stars. |
| Event lists: dates inline with spelled-out months and "to" for ranges, `<time datetime>`, past events separated, small date chips rather than giant numerals | Adopted: date chip beside inline text, past state dropped to muted ink. |
| Typography: humanist sans headings at 600 to 700, slightly tight tracking, body 18 px at 1.6 to 1.65; rounded sans reads childish | Adopted: DM Sans 650 to 680 over Inter 18 px. Plus Jakarta Sans only in the Learning variation. |
| Imagery: consistent grade, fixed aspect ratios, 8 to 12 px corners, typography-first fallbacks when pictures are missing | Adopted throughout. |
| Audience routing: task-based labels with verbs, two to four blocks stacked on phones, no mega-menus | Adopted as `routes.audience`; headers stay at five to seven items. |

## Trend research (December 2026 package) classified

Input from the supplied design-trends package (`COM-01` to `COM-07` and the cross-theme signals). The specification and
the one-way overlap contract win where they conflict. Evidence is cases, live examples and official guidance, not market
prevalence, and no outcome claim is used as a reason.

| Recommendation | Class | What Pavilion does |
| --- | --- | --- |
| Distinct routes for distinct reasons to visit (COM-01, COM-02) | Adopt | `routes.audience` after the first statement on every kit's home; labels are plain destinations (For families, Volunteer); a solo tutor routes by level, not by persona. |
| A small modular vocabulary: date labels, programme tags, framed image areas (COM-03) | Adopt | The lime date chip and category label are the only coloured marks; each carries information; no patch, badge or per-card colour. |
| Accessibility and content simplification as design; a concise "Before you start" block (COM-01, COM-07) | Adopt | `info.panel` ("Before you start", "Plan your visit", "At a glance") on programme, group, session, age-group and role detail pages and on every kit home: who it is for, format, place, when, cost, what to bring; empty rows hide. |
| Programme and schedule information as the main content (COM-05) | Adopt | Programme cards carry audience, format, place and date in the feed excerpt; detail pages expand to participation steps; news stays a secondary strip. Available places stay owner-supplied or absent. |
| Reliable event structure: session and speaker relations, compact agenda and phone list mode, day, time zone, track, room not by colour alone (COM-06) | Adopt | Sessions and speakers are collections with references; the agenda is a ruled day list with the time first; track and room are text labels. Date refresh plan in `kits/dates.ts`. |
| Design the whole mobile participation path (COM-04) | Adopt | Header primary action per kit (Get involved, Plan your visit, Ask about lessons, Arrange a visit, Register); detail pages keep the facts beside the action; no unconnected amount selector or payment form; forms say honestly when not connected. |
| Dignity and verifiable detail; no invented evidence (COM-01, COM-02) | Adopt | No impact numbers, logos, testimonials or ratings; each kit is complete without proof; sample pictures are fictional, described as illustrative. |
| Three density modes (welcome, browsing, practical detail) | Adopt | Spacious home intros, compact ruled lists for browsing, panels for practical detail. |
| Expressive illustration or highlight variations for preschool and conference | Experiment | The preschool kit uses gouache-style illustration and the Learning variation; the conference kit stays type-led with the lime cue. |
| Oversized display type, scene-based motion, animated identity | Reject for this theme | Studio's territory; essential dates and times stay at reading size and nothing moves on its own. |
| Disclosure for secondary detail only | Already satisfied | FAQ accordions only; fees, hours, venue and routes are always visible. |
| Payment wallets, recurring giving, account, LMS, membership, live availability | Defer | Provider features: kits link to a setup state, never imitate the provider. |
| Real impact evidence, accessibility conformance badges | Defer | Owner-supplied only. |

## Own components

`routes.audience` (audience route group) and `info.panel` (practical-information panel). Programme cards, date rows and
session rows are layouts of the collection feeds (`blog.posts`, `blog.featured`); the agenda is `content.schedule`.

## Variations

1. **Civic** (default): soft neutral, deep blue, lime highlight.
2. **Learning**: warm cream, teal-blue action, warm-yellow highlight, Plus Jakarta Sans headings.
3. **Quiet**: nearly white and ink, one subdued slate action, a pale grey highlight.

Every variation maps every core token and keeps every contrast pair in `contrast.ts`.

## Kits

| Kit | Name | Audience | Collections |
| --- | --- | --- | --- |
| `charity` | Open Hands Initiative | volunteers and donors | programmes, stories, volunteer roles |
| `community-faith` | Cedar Community | newcomers and members | gatherings, events, groups, contacts, faqs |
| `tutor-coach` | Clear Path Learning | parents and learners | programmes, faqs |
| `preschool-daycare` | Little Oaks Early Learning | parents | age groups, team, routine, faqs |
| `conference` | Common Ground Forum | delegates | sessions, speakers, faqs |

Route plans are in each kit file's header comment and in the handoff report.

## Progress

- Gate A1 (brief): approved as supplied by the specification package.
- Gate A2 (foundations): approved as supplied; sheet drawn from the committed tokens, every contrast pair passes.
- Gate B (showcase and kits): approved as supplied; reviewers should look at the first three sections of each kit.
- Built: 64 components, 19 layouts, 20 patterns, 3 variations, 5 kits (38 sample pictures), generic detail and listing layouts, AI examples.
- Verified: build:fast, typecheck, Pavilion-scoped content, portability, sample-defaults, style-controls, compile, site-grid and design-lint tests; all kits captured at 360 and 1280 with no overflow; showcase and mix built. `builder:check` skipped (no Builder checkout).
- Open: Builder gaps in `.tmp/handoff/builder-gaps.md` (feed ordering by date field, reverse relations, kit entry IDs); demo dates anchor in `kits/dates.ts` to refresh before release.
