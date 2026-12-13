# Bramwell

Professional services theme for SiteOrigin Builder: consultants, accountants, law firms, financial advisers,
recruiters, IT services and B2B engineering. Id `bramwell`, MIT-0, published.

Source of truth for this brief: the supplied theme specification ("Ledger", renamed), the package guide and the
architecture audit, recorded here as decisions. Gates A1 (brief), A2 (foundations) and B (showcase and kits) are
approved by that specification, which the author pre-authorised; each is recorded in Progress below.

## Audience

An established professional or B2B company that wants to say clearly what it is expert in, who it serves, how it works
and how to begin a considered conversation. Visitors are comparing firms: they scan service lines, people and case
studies, and want a reasoned first step ("Discuss your needs"), not a campaign. Sites carry more detail than a landing
page (several services, several people, long case studies, FAQs) and must stay calm and legible at that density.

## Mood

Capable, precise and sure of itself, with a dry sense of humour. **A page opens on one thing that really happens in
that business**: a picture, a drawing or a few large words, from edge to edge. The sections under it keep **a
four-column rail and an eight-column field**: the rail says who is speaking, the field holds the evidence. Swiss in its
grid, its flush-left type and its numbered rows, and bold in its grounds: each firm owns a colour a visitor would
remember it by. Not warm-editorial (Foundation), not product software, not cold corporate blue.

## Materials

- **Face.** IBM Plex Sans, variable in weight and width, for everything. Hierarchy comes from scale, weight and, in one
  look, width (`space.heading-width`: Signal sets its headings at 75%). Tabular figures wherever numbers are compared.
- **Grounds.** A look is a set of large grounds, not a button colour. Beyond the core tokens the theme names the ground
  of each bold area: `color.field` (the hero's evidence), `color.plate` (a light panel), `color.door` (the second of two
  routes), `color.intro` (an inner page's introduction) and `color.close` (the closing band), each with its own ink. A
  colour that belongs to a picture (the words on it, the ground behind them) is a literal, the same in every look.
- **Shape.** Square: 2px controls, 1px hairlines, one strong rule to anchor a section. Evergreen softens to 6px. Flat;
  shadows only on a floating surface (menu, dialog).
- **Space.** Sections 52-112px (`space.section`), container 1200, reading 720, gutter 20-32px.
- **Motion.** Colour and underline changes at 150ms; nothing moves at rest; reduced motion honoured.
- **Imagery.** Original fictional CC0 photographs of one believable thing from the trade, worn and a little funny (a tin of
  receipts, a note on a fridge, legs under a desk), never a perfect stock scene; portraits at 4:5. Every kit works without
  them: words set on a picture keep a ground of their own (`paint` in `wordsOnPicture`, `kits/law-firm.ts`) at 4.5:1 or more.
- **Voice.** Direct and specific, no superlatives, no invented results, clients, awards, ratings or counts.

## The structural move of the theme

**One thing, then the ruled rail.** Under the opening, a section's heading group sits in a start rail (about 4 of 12
columns) and its content hangs from one hairline in the wide column beside it: service rows, process steps, FAQ,
people, resources. Small information is set as a **compact ruled panel** (a definition list: label left, value right, a
hairline between rows; in a narrow side column, such as a step's outcome beside its words, the label stacks above its
value). Lists are **numbered rows with tabular figures** rather than cards. Controls are square. This is what stays
recognisable when colours and pictures change.

### How it differs from Foundation (the one comparison this theme owns)

| | Foundation | Bramwell |
| --- | --- | --- |
| Headings | Fraunces serif display at weight 480 | IBM Plex Sans, weight and width set by the look |
| Controls | pill buttons, 6/12/22px radii | square 2px buttons and fields |
| Lists | cards, bento, large serif numerals | ruled numbered rows, rail + hairline, compact panels |
| Hero | editorial split, big picture, serif headline | one picture or drawing from edge to edge with the words on it, or two doors |
| Surfaces | paper, framed media, a featured shadow | large flat grounds, hairlines, a coloured closing band, no resting shadow |
| Numbers | oversized serif figures | tabular figures leading numbered rows, large in an index |

A first-three-sections capture of any Bramwell kit must not read as a recoloured Foundation business kit: that is the
rejection test.

## Research (December 2026) and what was adopted

Queries (design questions only) covered: professional-services trends, accounting, law, financial advice, recruitment,
managed IT, engineering/manufacturing, current typography and hairline/Swiss-editorial conventions, and B2B enquiry
form accessibility and conversion.

Adopted:
- Clarity over spectacle; a five-second test: what, for whom, next step. One primary action per screen. Static hero,
  never a carousel. (Trend sources: all verticals.)
- Single-family sans with 400-600 weights, large scale jumps, tracking -0.015 to -0.045em on display, body at 0 with
  1.5-1.65 leading; `tabular-nums` for tables/figures; 1px hairlines instead of drop shadows; 2-4px radii; asymmetric
  12-column grid, flush-left, numbered lists (the "swiss-editorial" direction).
- One strong ground to each firm; avoid generic SaaS blue.
- Accountants: route by client type first ("Who we help"), one page per service, a 3-4 step onboarding with specific
  cadence, structured intake rather than a blank contact box, no sensitive documents in the form, client-portal links
  kept separate from prospect paths.
- Law: practice pages written around the client's situation, who we do and do not act for, timelines, plain-language
  disclaimer at the form ("sending this does not create a client relationship; do not include confidential detail"),
  response-time expectation, profiles in plain English linked to practice areas and articles, no gavels or superlatives.
- Advisers: say who the firm helps and how it is paid, lay out the engagement timeline (meetings, documents, review
  cadence), compliance disclosures in the footer or a dedicated page, owner-supplied.
- Recruitment: a two-door split above the fold (employers / candidates), job cards that show title, location, work
  arrangement and status, sector pages naming the roles filled, distinct employer and candidate calls to action; closed
  roles must not leave a live apply button.
- IT: services in business language, industries served, a support approach with response expectations only where the
  owner supplies them, no fake security badges, a 3-5 field quote form that states what happens next.
- Engineering: capability parameters near the top (materials, tolerances, volumes), ungated specs, RFQ with material,
  quantity, timescale; confidentiality and file-handling assurance before any upload; tables that stack on phones.
- Forms: persistent labels, visible required marker, error text that says how to fix it, preserved input, autocomplete
  tokens, phone optional, button copy that completes "I want to...", one truthful line under the button.

Rejected: dashboard/analytics mock previews (invented proof), above-the-fold logo walls and review scores (no
fabricated proof), serif display for headlines (Foundation's territory), text over the busy part of a photograph.

## Component families: the move in each

Every one of Foundation's 62 component IDs is redesigned for Bramwell (contracts are Bramwell's own and may differ).

- `shell`: opaque compact header (brand, services route, optional phone, one square enquiry button, collapsing menu);
  footer hung from a strong top rule on the dark band: firm identity, contact, grouped links, policy links.
- `hero`: most kit openings are drawn from plain elements in the kit's own file. `hero.split` is the evidence field: a
  headline in the page's own rail and a field that bleeds to the window's edge and foot. Its **evidence** is a numbered
  index, numbered steps, doors for different visitors, a short record, portraits, before and after, a plan in stages or a
  hold-up; its **layout** puts the field the full height, along the foot, before or after a picture, under a panorama,
  beside a picture standing in the rail, or over a picture. `hero.centered` is a left-aligned type-only opening; `hero.screenshot` a framed
  picture under the copy.
- `intro`: page title over a hairline, in a band, as a large statement, or with a picture across, beside or behind it.
- `features`: **service index rows** (number, title, summary, tag, arrow, whole row clickable) hung from a rail; the
  `columns` layout is a hairline-celled grid of three or fewer; alternating and bento are re-composed as ruled
  rows and a hairline grid.
- `content`: numbered process rail (ordered steps with an outcome and optional detail), text with a rail heading,
  media beside text with 4:3/3:2 framing, steps with pictures, a pages/links list, a schedule as a ruled table.
- `stats`: an evidence panel; figures are small tabular numerals in a ruled panel, absent when not supplied.
- `testimonials`, `logos`: quotes set plainly with provenance lines; a sector strip of labelled text items.
- `team`: portraits 4:5, name, role, specialism, profile link, ruled top.
- `faq`: rail + hairline list. `data`: ruled tables that stack on phones. `pricing`: ruled comparison, one featured
  plan on the dark ground.
- `contact`, `block.signup`: labels above, square fields, microcopy, visible success and error states.
- `cta`: the closing band, its headline as large as a page title, one primary action and a direct line beside it.
- `blog`, `media`, `block`, `site`, `layout`, `tabs`: same hairlines and numbered/meta conventions.
- `shop`: restyled on the tokens only (no commerce design of its own); present for portability.

## Kits (seven, all `siteTypes: ['business']`)

No two kits share a look or a first screen. The rail and the field under it are what they share.

| Kit | Demo business | Look | First screen | Primary action |
| --- | --- | --- | --- | --- |
| `consultant` | Northline Advisory | the theme's own: mineral and petroleum | staff queue at a door marked Owner; on the same wall below, one person is left | Discuss your needs |
| `accountant` | Clearbrook Accounting | `ledger`: white, yellow, black | a biscuit tin bursting with a year of receipts, on yellow, over the four services | Request a consultation |
| `law-firm` | Alder Practice | `paper`: stone and walnut | a note on a fridge, "Ring Helen about the lease", then the three solicitors by name | Contact the firm |
| `financial-adviser` | Westmere Planning | `evergreen`: green and mint | a couple carrying a canoe over an example plan that steps down through four ages | Arrange an introduction |
| `recruitment` | Bridgefield Talent | `signal`: persimmon, condensed headings | two doors, one for each side of a hire | Register a vacancy; Send your details |
| `it-services` | Northpoint Technology | `slate`: blue and navy | somebody's legs under a desk and a yellow cable, over a six-part index | Discuss your business needs |
| `engineering` | Stonebridge Engineering | `charcoal`: graphite and silver | one impeller, half drawing and half metal | Request a quotation |

Route plans (static page or collection-owned route, never both) are recorded in the kit files and the handoff report.

## Collections and layouts

Entry layouts for editorial entries (articles), and for structured records (service, case study, person, opportunity,
capability, resource) are built from elements bound to the entry; each has a useful empty state. Each opens on what is
particular to that entry, so a new entry needs its own event, picture or sentence, not a summary:

- `consultant`: a service on who can say yes; a case study on what went wrong (a lost quote, the last biscuit).
- `accountant`: the services on one long receipt; a service as its own sum.
- `law-firm`: practice areas as open doors; a person at work; an article beside something its reader could say. Contact
  opens on a client's message with the names blacked out.
- `financial-adviser`: a service on its decisions in order; a guide on two dates and the stretch between.
- `recruitment`: an empty chair for each specialism, one title on three pairs of shoes; a role on a question it will ask.
- `it-services`: services bolted into one rack, each opening on an everyday event; projects as folders.
- `engineering`: a capability where tool meets metal; a project on the question that stops it; one part's paperwork.

## Sample media

Original fictional pictures, CC0-1.0, in `media/` with `NOTICE.md`; ids are semantic (`workshop-table`, `p-nadia-okafor`).
Every kit renders without them. The pictures are generated outside the build; sources are not stored.

## Design-trends input (supplied research package, 11 December 2026) and decisions

Classification of each recommendation (the specification and the one-way overlap contract win where they differ):

| Recommendation | Decision | Where it lands |
| --- | --- | --- |
| Distinctive professional voice in an orderly system: confident sans, compact headings, ruled rows, limited accent | Adopt | IBM Plex Sans headings, numbered ruled rows, hairlines, one small mark |
| Situation-led entry points beside formal service names | Adopt / already satisfied | Accountant "client types" list, adviser "situations" list, law-firm practice areas written as client situations, recruitment "I am hiring / I am looking"; every row links to a real page or anchor |
| Human authority: practitioners beside the relevant service, one contextual portrait, no stock handshakes | Adopt | team.grid portraits with specialism and link; people paired with services; original fictional portraits |
| Optional original illustration to explain a process | Adopt, sparingly | The half-drawn part, the lines into the consultant's form, the IT kit's cable and rack |
| Warm editorial accents without a serif takeover | Adopt (warmth), reject (new serif) | Paper tone and people carry warmth; no serif variation, to stay distinct from Foundation |
| Warm-paper vs cooler-white comparison | Experiment, done | six variations, each the look of one kit |
| Useful decision content before a sales conversation: scope, deliverables, suitable situations, next step; pricing only if owner-supplied | Adopt | Service/practice/capability entries set their scope and who they suit beside the account; pricing omitted from every kit; HTML first, downloads supplementary |
| Transparent identities, explicit audience routes (recruitment) | Adopt | Recruitment: separate employer and candidate pages, forms and calls to action; no fake ATS or upload |
| Proof-free page composition | Adopt | No kit contains testimonials, logos, counts or results; examples are labelled as examples |
| Technical credibility made evaluable (engineering) | Adopt | Capability rows with processes and materials, a resources collection told through one part, a quotation form set out as a specification sheet |
| An optional in-page contents list on long detail pages | Defer | Needs a component capability the Builder does not offer for entry layouts; logged in the handoff |
| Persistent contact affordance | Reject for this theme | Header carries one enquiry button; no fixed bottom bar, so nothing covers focus or form errors |
| Motion: quiet feedback, no scroll hijack, reduced-motion path | Adopt | 150 ms colour/underline feedback; default site motion is a fade-in entrance |
| Full-screen video, animated counters, giant animated type | Reject | Static openings |

## Kits and route plans

Each kit file begins with its route plan; all seven are `siteTypes: ['business']`. Summary (route owners): static pages
are kit pages; `/x/` and `/x/<slug>/` pairs are collections (archive plus entries), never also a page.

- `consultant` (Northline Advisory): `/`, `/approach/`, `/about/`, `/contact/`, `/privacy/` static; `/services/` (3) and `/case-studies/` (3) collections.
- `accountant` (Clearbrook Accounting): `/`, `/who-we-help/`, `/getting-started/`, `/team/`, `/faqs/`, `/contact/`, `/privacy/` static; `/services/` (4) collection.
- `law-firm` (Alder Practice): `/`, `/our-approach/`, `/contact/`, `/legal-notice/`, `/privacy/` static; `/practice-areas/` (4), `/people/` (3), `/insights/` (3 articles) collections.
- `financial-adviser` (Westmere Planning): `/`, `/how-we-help/`, `/our-process/`, `/about/`, `/contact/`, `/disclosures/`, `/privacy/` static; `/services/` (3), `/resources/` (3) collections.
- `recruitment` (Bridgefield Talent): `/`, `/employers/`, `/candidates/`, `/about/`, `/contact/`, `/privacy/` static; `/specialisms/` (4) and `/opportunities/` (5, one closed, one without an application destination) collections.
- `it-services` (Northpoint Technology): `/`, `/industries/`, `/support/`, `/about/`, `/contact/`, `/privacy/` static; `/services/` (5) and `/projects/` (3) collections.
- `engineering` (Stonebridge Engineering): `/`, `/sectors/`, `/about/`, `/request-a-quote/`, `/privacy/` static; `/capabilities/` (4), `/projects/` (3), `/resources/` (3; one record has no file) collections.

Every kit renders without sample pictures; contact forms are unconnected (`endpoint: ''`, `accessKey: ''`) and claim
nothing; no form asks for passwords, identity numbers, financial records or confidential detail, and none has an upload.

## Progress

- Gate A1 (brief): approved by the supplied specification, 2026-12-11.
- Gate A2 (foundations): approved by the supplied specification, 2026-12-11.
- Gate B (showcase and kits): approved by the supplied specification, 2026-12-11.
- Foundations (tokens, base chassis, contrast pairs: 47 pass), all 62 components, 13 page layouts, 10 patterns, 7 kits with collection layouts, 6 variations and 142 sample pictures are built. Outcomes and open points of the run: `.tmp/handoff/s1-report.md` (not committed).
