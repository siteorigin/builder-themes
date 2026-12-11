# Bramwell

Professional services theme for SiteOrigin Builder: consultants, accountants, law firms, financial advisers,
recruiters, IT services and B2B engineering. Id `bramwell`, MIT-0, in progress.

Source of truth for this brief: the supplied theme specification ("Ledger", renamed), the package guide and the
architecture audit, recorded here as decisions. Gates A1 (brief), A2 (foundations) and B (showcase and kits) are
approved by that specification, which the author pre-authorised; each is recorded in Progress below.

## Audience

An established professional or B2B company that wants to say clearly what it is expert in, who it serves, how it works
and how to begin a considered conversation. Visitors are comparing firms: they scan service lines, people and case
studies, and want a reasoned first step ("Discuss your needs"), not a campaign. Sites carry more detail than a landing
page (several services, several people, long case studies, FAQs) and must stay calm and legible at that density.

## Mood

Capable, precise, calm. **Precision** (hairlines, flat surfaces, 4px corners) with the **Swiss-editorial** habit of a
12-column grid, flush-left text, numbered rows and a single restrained spot colour. Not warm-editorial (Foundation),
not product-software, not cold corporate blue.

## Materials

- **Face.** DM Sans for display, headings, body, labels and buttons: the specification prefers IBM Plex Sans and names
  DM Sans as its fallback, and IBM Plex Sans is not bundled. One family, weights 400 / 500 / 600; hierarchy comes from
  scale, weight and tracking (display 600 at about -0.028em, body at 0). Tabular figures wherever numbers are compared.
  Fonts offered beside it in Site styles: Inter, Plus Jakarta Sans, Space Grotesk, Lora, Playfair Display.
- **Colour (Paper, the default).** Paper `#F7F4EE`, white panels, quiet grey-green alternate `#ECEEE9`, navy ink
  `#172A3A`, muted `#526271`, deep green action `#174E46` (strong `#113C35`), muted gold `#CDA968` for small marks only
  (never essential text), navy dark band `#172A3A`, hairline `#C4CAC6`, focus blue `#2255BB`, error `#A62D32`
  (`#FF9C96` on the dark band). Variations: **Paper**, **Slate** (cool near-white, navy ink, blue brand) and
  **Charcoal** (white canvas, charcoal text, dark neutral action colour; a light variation, not a dark mode).
- **Shape.** 4px buttons and fields, 6px panels, 10px for framed media at most. 1px hairlines in `border.default`;
  `border.strong` (ink) for the one rule that anchors a section. Flat surfaces; the shadow tokens are restrained and
  used only on a floating surface (menu, dialog).
- **Space.** Sections 52-104px (`space.section`), container 1200, reading 720, gutter 20-32px; related groups 24-32px.
- **Motion.** Colour and underline changes at 150ms; optional small lift-in at 240ms only when the author chooses an
  entrance preset; nothing moves at rest; reduced motion honoured; nothing autoplays.
- **Imagery.** Original fictional CC0 photographs (workplaces, desks, rooms, practical work, portraits at 4:5, case
  images at 3:2, hero at 4:3), cool-warm restrained grading, no people staged as stock. Every kit works without them.
- **Voice.** Direct and specific ("Accounting support for growing independent businesses"), no superlatives, no
  invented results, clients, awards, accreditations, ratings or counts. Empty proof fields disappear.

## The structural move of the theme

**The ruled rail.** A section's heading group sits in a start rail (about 4 of 12 columns) and its content hangs from
one hairline in the wide column beside it: service rows, process steps, FAQ, people, resources. Small information is
set as a **compact ruled panel** (a definition list: label left, value right, a hairline between rows; in a narrow
side column, such as a step's outcome beside its words, the label stacks above its value). Lists are
**numbered rows with tabular figures** rather than cards. Controls are square. This is what stays recognisable when
colours and pictures change.

### How it differs from Foundation (the one comparison this theme owns)

| | Foundation | Bramwell |
| --- | --- | --- |
| Headings | Fraunces serif display at weight 480 | DM Sans 600, tight tracking |
| Controls | pill buttons, 6/12/22px radii | 4px buttons and fields, 4/6/10px radii |
| Lists | cards, bento, large serif numerals | ruled numbered rows, rail + hairline, compact panels |
| Hero | editorial split, big picture, serif headline | 7:5 text-first split with an expertise panel; works with no picture |
| Surfaces | paper, framed media, a featured shadow | paper + white flat panels, hairlines, navy band, no resting shadow |
| Numbers | oversized serif figures | small tabular figures in rows and panels |

A first-three-sections capture of any Bramwell kit must not read as a recoloured Foundation business kit: that is the
rejection test.

## Research (Ask Google, December 2026) and what was adopted

Queries (design questions only) covered: professional-services trends, accounting, law, financial advice, recruitment,
managed IT, engineering/manufacturing, current typography and hairline/Swiss-editorial conventions, and B2B enquiry
form accessibility and conversion.

Adopted:
- Clarity over spectacle; a five-second test: what, for whom, next step. One primary action per screen. Static hero.
  Typographic or split hero rather than full-bleed image or carousel. (Trend sources: all verticals.)
- Single-family sans with 400-600 weights, large scale jumps, tracking -0.015 to -0.025em on display, body at 0 with
  1.5-1.65 leading; `tabular-nums` for tables/figures; 1px hairlines instead of drop shadows; 2-4px radii; asymmetric
  12-column grid, flush-left, numbered lists (the "swiss-editorial" direction).
- Warm neutrals + one deep green or navy, a single restrained gold accent; avoid generic SaaS blue.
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
fabricated proof), serif display for headlines (Foundation's territory), full-bleed hero photography, dark mode.

## Component families: the move in each

Every one of Foundation's 62 component IDs is redesigned for Bramwell (contracts are Bramwell's own and may differ).

- `shell`: opaque compact header (brand, services route, optional phone, one square enquiry button, collapsing menu);
  footer hung from a strong top rule on the navy band: firm identity, contact, grouped links, policy links.
- `hero`: `hero.split` is the expertise split (copy 7 : panel/picture 5, text first in DOM, a ruled facts panel the
  owner fills in, hidden when empty); `hero.centered` a left-aligned type-only opening; `hero.screenshot` a framed
  picture under the copy in hairline chrome.
- `intro`: page title with breadcrumb-like eyebrow and a hairline beneath.
- `features`: **service index rows** (number, title, summary, tag, arrow, whole row clickable) hung from a rail; the
  `columns` layout is a hairline-celled grid of three or fewer; alternating and bento are re-composed as ruled
  rows and a hairline grid.
- `content`: numbered process rail (ordered steps with an outcome and optional detail), text with a rail heading,
  media beside text with 4:3/3:2 framing, steps with pictures, a pages/links list, a schedule as a ruled table.
- `stats`: an evidence panel; figures are small tabular numerals in a ruled panel, absent when not supplied.
- `testimonials`, `logos`: quotes set plainly with provenance lines; a sector strip of labelled text items.
- `team`: portraits 4:5, name, role, specialism, profile link, ruled top.
- `faq`: rail + hairline list. `data`: ruled tables that stack on phones. `pricing`: ruled comparison, one featured
  plan on the navy ground.
- `contact`, `block.signup`: labels above, square fields, microcopy, visible success and error states.
- `cta`: navy band, start-aligned, one primary action and a direct line (phone/email).
- `blog`, `media`, `block`, `site`, `layout`, `tabs`: same hairlines and numbered/meta conventions.
- `shop`: restyled on the tokens only (no commerce design of its own); present for portability.

## Kits (seven, all `siteTypes: ['business']`)

| Kit id | Demo business | Primary action |
| --- | --- | --- |
| `consultant` | Northline Advisory | Discuss your needs |
| `accountant` | Clearbrook Accounting | Request a consultation |
| `law-firm` | Alder Practice | Contact the firm |
| `financial-adviser` | Westmere Planning | Arrange an introduction |
| `recruitment` | Bridgefield Talent | Employers: Register a vacancy; Candidates: Send your CV |
| `it-services` | Northpoint Technology | Discuss your business needs |
| `engineering` | Stonebridge Engineering | Request a quotation |

Route plans (static page or collection-owned route, never both) are recorded in the kit files and the handoff report.

## Collections and layouts

Entry layouts for editorial entries (articles), and for structured records (service, case study, person, opportunity,
capability, resource) are built from elements bound to the entry; each has a useful empty state.

## Sample media

Original fictional pictures, CC0-1.0, in `media/` with `NOTICE.md`; ids are semantic (`workshop-table`, `p-nadia-okafor`).
Every kit renders without them. The pictures are generated outside the build; sources are not stored.

## Design-trends input (supplied research package, 11 December 2026) and decisions

Classification of each recommendation (the specification and the one-way overlap contract win where they differ):

| Recommendation | Decision | Where it lands |
| --- | --- | --- |
| Distinctive professional voice in an orderly system: confident sans, compact headings, ruled rows, limited accent | Adopt | DM Sans 600 headings, numbered ruled rows, hairlines, gold marks only |
| Situation-led entry points beside formal service names | Adopt / already satisfied | Accountant "client types" list, adviser "situations" list, law-firm practice areas written as client situations, recruitment "I am hiring / I am looking"; every row links to a real page or anchor |
| Human authority: practitioners beside the relevant service, one contextual portrait, no stock handshakes | Adopt | team.grid portraits with specialism and link; people paired with services; original fictional portraits |
| Optional original illustration to explain a process | Defer | Not needed; process is typographic (numbered steps) |
| Warm editorial accents without a serif takeover | Adopt (warmth), reject (new serif) | Paper tone and people carry warmth; no serif variation, to stay distinct from Foundation |
| Warm-paper vs cooler-white comparison | Experiment, done | Paper (default) and Slate/Charcoal variations on identical composition |
| Useful decision content before a sales conversation: scope, deliverables, suitable situations, next step; pricing only if owner-supplied | Adopt | Service/practice/capability entry layouts carry an "At a glance" ruled panel and headed parts; pricing omitted from every kit; HTML first, downloads supplementary |
| Transparent identities, explicit audience routes (recruitment) | Adopt | Recruitment: separate employer and candidate pages, forms and calls to action; no fake ATS or upload |
| Proof-free page composition | Adopt | No kit contains testimonials, logos, counts or results; the facts panel and process carry the page |
| Technical credibility made evaluable (engineering) | Adopt | Capability rows with processes and materials, a spec-style resource records collection, a sector data table that scrolls inside a focusable region at 360 px |
| An optional in-page contents list on long detail pages | Defer | Needs a component capability the Builder does not offer for entry layouts; logged in the handoff |
| Persistent contact affordance | Reject for this theme | Header carries one enquiry button; no fixed bottom bar, so nothing covers focus or form errors |
| Motion: quiet feedback, no scroll hijack, reduced-motion path | Adopt | 150 ms colour/underline feedback; default site motion is a fade-in entrance |
| Full-screen video, animated counters, giant animated type | Reject | Static, typographic heroes |

## Kits and route plans

Each kit file begins with its route plan; all seven are `siteTypes: ['business']`. Summary (route owners): static pages
are kit pages; `/x/` and `/x/<slug>/` pairs are collections (archive plus entries), never also a page.

- `consultant` (Northline Advisory): `/`, `/approach/`, `/about/`, `/contact/`, `/privacy/` static; `/services/` (3) and `/case-studies/` (3) collections.
- `accountant` (Clearbrook Accounting): `/`, `/who-we-help/`, `/getting-started/`, `/team/`, `/faqs/`, `/contact/`, `/privacy/` static; `/services/` (4) collection.
- `law-firm` (Alder Practice): `/`, `/our-approach/`, `/contact/`, `/legal-notice/` static; `/practice-areas/` (4), `/people/` (3), `/insights/` (3 articles) collections.
- `financial-adviser` (Westmere Planning): `/`, `/how-we-help/`, `/our-process/`, `/about/`, `/contact/`, `/disclosures/` static; `/services/` (3), `/resources/` (3) collections.
- `recruitment` (Bridgefield Talent): `/`, `/employers/`, `/candidates/`, `/about/`, `/contact/`, `/privacy/` static; `/specialisms/` (4) and `/opportunities/` (5, one closed, one without an application destination) collections.
- `it-services` (Northpoint Technology): `/`, `/industries/`, `/support/`, `/about/`, `/contact/`, `/privacy/` static; `/services/` (5) and `/projects/` (3) collections.
- `engineering` (Stonebridge Engineering): `/`, `/sectors/`, `/about/`, `/request-a-quote/` static; `/capabilities/` (4), `/projects/` (3), `/resources/` (3; one record has no file) collections.

Every kit renders without sample pictures; contact forms are unconnected (`endpoint: ''`, `accessKey: ''`) and claim
nothing; no form asks for passwords, identity numbers, financial records or confidential detail, and none has an upload.

## Progress

- Gate A1 (brief): approved by the supplied specification, 2026-12-11.
- Gate A2 (foundations): approved by the supplied specification, 2026-12-11.
- Gate B (showcase and kits): approved by the supplied specification, 2026-12-11.
- Foundations (tokens, base chassis, contrast pairs: 38 pass), all 62 components, 13 page layouts, 10 patterns, 7 kits with collection layouts, 3 variations and 37 sample pictures are built. Outcomes and open points of the run: `.tmp/handoff/s1-report.md` (not committed).
