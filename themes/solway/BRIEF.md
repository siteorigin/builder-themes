# Solway — brief

Solway is the theme for care, wellbeing and appointment-led businesses: independent therapists, physiotherapy and
dental practices, yoga and Pilates studios, personal trainers and hair salons. It helps a visitor understand a service,
get comfortable with the people providing it, and take one clear next step. Human, calm, capable, welcoming; never a
spa, never a medical portal.

Source: the supplied specification (working name "Haven"; the real name is Solway, id `solway`), pre-approved by the
author for gates A1 (brief), A2 (foundations) and B (showcase and kits). Where the spec and the repository's source
disagree the source wins; where it names a font Builder does not bundle, its stated fallback is used.

## Audience and mood

- **Visitors:** someone choosing a person or a place to trust with their body, teeth, hair or worries, often on a
  phone, often a little anxious, sometimes older, sometimes in a hurry. They want to know who they will meet, what the
  first visit involves, what it costs, where it is and how to ask.
- **Site owners:** sole practitioners and small practices who are not designers, and do not want to look like a clinic
  template or a spa.
- **Mood:** conversational and capable. Quiet surfaces, a human scale, plain words. A serif voice that is warm without
  being literary, practical information that is easy to find and never buried under atmosphere.

## The protected signature

Modest expressive headings, approachable portraits, softly framed service guidance, practical appointment information
and a balanced text-and-human-image rhythm. Every page is paced the same way: **a short explanation → a person or a
service to choose → the practical details → one appointment action.** Large decorative statements never displace the
explanation.

The structural moves, by family (each a way of arranging familiar structures, not novelty):

| Family | Move |
| --- | --- |
| `hero` | The **visit card**: the heading names the service and who it is for, beside a 4:5 portrait or a picture of the space; beneath the lead, the practical facts (place, session length, format, as line icons and words) and the appointment actions sit in one white card, the closing appointment panel's material, which crosses one column onto the picture's lower edge (on a phone, onto its top edge). With no picture it hangs from the foot of a tinted panel. The first screen answers "where, how long, how" in the same object as the action, and the silhouette holds in greyscale and without photographs. A quieter strip option sets the facts as a ruled line above the actions. |
| `intro` | The home page's opening at a quieter scale: a modest page title with one orienting sentence directly under it, in a soft rounded panel inset from the page's edges (the hero's no-picture panel), never a full-bleed band. A practical page gathers two to four of its own at-a-glance facts (cost, length, how to pay) and its next step into a small visit card beside the title that hangs from the panel's foot; one fact alone is a note under the sentence; with no facts the next step is a text link. A title alone keeps a compact panel. Facts are never the ones the closing panel repeats. Breadcrumb-free, quiet. |
| `features` | The **service guide**: each service a small visit card, in the hero card's language: name, what it is and who it suits, then a tinted foot with how long and in what format (the accent icon tiles) and one line holding the person you would usually see (a small square portrait and a name) and the way in, whose target covers the panel. The feet in a row share one line; a lone last panel runs the full width with its foot beside its words. Kits choose different arrangements (physio: two across, naming the practitioner; counselling: the heading pinned beside four panels; dental and yoga: a hairline list compared by length and format; trainer and salon: pictured panels three across). Never three icon cards; the alternating variant pairs a service with a human photograph. |
| `content` | `steps`: the **first-visit steps**, set out like an itinerary: numbered stages on a hairline timeline, each with a short "when" ("Before you come", "On the day") and a "Good to know" note in a small tinted cell; where there is room the notes stand in their own column beside the stages, so reading down it is the list of what to prepare, and across the page's width the whens take a column of times before the line (an Across layout sets three or four short stages side by side, notes on one line at the foot); `media`: text beside a framed 3:2 picture; `schedule`: the **timetable**, a seven-day grid at desktop that becomes a day-by-day list on a phone. |
| `team` | The **practitioner** as a visit card, in the hero card's and the service guide's language: a 4:5 portrait to the card's edges, name and role, a short bio and supplied credentials, then a tinted foot with what the person sees people for, the days they are in and a named link ("About Helen") whose target covers the card. In a row the names, the tinted feet and the links start on one line; a narrow placement, or a team where only some have portraits, opens each card with a small square portrait beside the name; a person without a portrait starts with the name, never an empty frame. A link needs the person's name, so it always says whose it is. The profile variant sets the portrait beside the name, the same details as one framed panel, then the full biography, for a solo practice. Kits fill focus and days only from what each person's own page states. |
| `block.facts` | The **practical facts panel**: location, session format, duration, contact, each a line icon with a text label; absent fields omit cleanly. |
| `pricing` | The **fees / service menu**: dotted-leader rows with unit and qualifier kept beside the price (never separated on a phone); class passes as plain panels, not a SaaS plan table. |
| `faq` | A heading rail beside a hairline list, native disclosure. |
| `cta` | The **appointment panel**: one soft-shadow panel (the theme's only resting shadow) holding the action, the practical facts and the real alternative (call, email) beside it. |
| `contact` | Methods as a hairline list with line icons; a one-column enquiry form with labels above, honest pending/error/success, never a pretend booking. |
| `media` | A quiet gallery on one ratio with descriptive captions. |
| `shell` | Calm opaque header, concise links, one appointment action; the footer carries practice details, hours and owner-completed policy links. |

## Materials

- **Faces:** Lora (headings, figures, 500 weight, modest sizes: display 36–58px, h1 34–48, h2 28–38, h3 22–26) and
  Inter (body 18px/1.65, 600 for labels and buttons). *Source Sans 3 was the spec's body face; it is not bundled, so
  the spec's own stated fallback, Inter, is used.* Eyebrows are sentence case in the brand colour (no tracked capitals:
  those belong to Foundation).
- **Colour (Sage Practice, default):** canvas `#f5f7f1`, text `#233c36`, brand `#286354`, muted `#4f6159` (the spec's
  `#56675f` darkened a step so it holds 4.5:1 on the tinted sections), surface `#ffffff`, gentle tint `#e8eee4`, border
  `#ccd8cf`, warm detail `#e2b7a8` (accent; a surface only ever with the page's dark text), inverse `#1b3a32`.
  Focus `#2b55c9`, error `#a8231b`. Every pair is in `contrast.ts`.
- **Shape:** panels and principal frames 14–18px, small controls 8px, **buttons 10px (softly squared, never pills)**.
  Borders and tints separate; the only resting shadow is on the appointment panel.
- **Layout:** 1160px content, 680px reading, 40px gutters (20px phone), sections 96px desktop / 48px phone.
- **Motion:** quiet. A short (about 200ms) lift-in, off in reduced motion; no autoplay, no animated portraits.
- **Imagery:** natural window light, ordinary people of varied ages and bodies in believable rooms, a gently desaturated
  sage/warm-neutral grade; 4:5 portraits, 3:2 spaces and sessions, 1:1 small team entries. No stock-photo smiles, no
  tools-of-the-trade close-ups, no before/after comparisons.
- **Voice:** welcoming, specific, factual. "What to expect at your first appointment", "Find a class that suits your
  experience". No outcome promises, no scarcity, no clinical assessment.

## Research (Ask Google, December 2026) and what was adopted or rejected

Adopted:

- Above the fold: who the service is for, where, one named action, a real portrait or room (therapist, physio, dental,
  trainer, salon sources agree). → the hero's visit card and the single header action.
- One primary action repeated, a tap-to-call secondary on mobile, a sticky header action rather than competing
  buttons. → the header has one action; `contact.details` carries the call link.
- First-visit predictability as its own section (steps, what to bring, duration, parking). → `content.steps` with
  preparation notes, repeated on the physio and dental kits.
- Fees stated openly (session lengths, cancellation, units and qualifiers). → `pricing.menu` rows keep the qualifier
  with the price; fees and practical pages exist for the therapist and physio kits.
- Minimal enquiry forms: name, contact method, format preference, optional message; a plain note not to send medical
  history through the form; a stated reply window only if the owner supplies one. → the enquiry forms.
- Practitioner profiles as the most visited page, with role, focus and approach; scope per clinician. → the
  practitioner collections and layouts.
- Timetables: single-day or day-grouped lists on a phone, no horizontal scrolling, level/duration visible, plain-text
  hours that survive a failed embed, sticky booking action. → the timetable.
- Service menu fields in a fixed order (name, duration, "from" price, one line), 4–6 categories, accordions on a phone.
  → the salon menu.
- Warm off-white canvases, desaturated sage/clay/sand, near-black text, one restrained accent; serif headings over a
  clean sans; rounded (not arched) frames; restrained entrance motion. → the whole token set.
- WCAG 2.2 AA: 24px minimum targets (44px on touch), focus not obscured by sticky bars, reflow at 320px, no
  `display:none` on table headers (day lists use headings and lists, not a collapsed table).

Rejected:

- Autoplay video or carousels as the introduction; heavy scroll animation; arched/organic blob frames (no evidence
  for them in this sector and they read as "spa"); gold script faces; a "Welcome to…" hero.
- Real-time slot pickers, patient portals and live capacity: those belong to a provider, not the theme.
- Review scores, before/after galleries and "transformation" proof: nothing is fabricated; proof areas are optional and
  empty states are designed.

## Design-trends package (supplied December 2026) — classification

Input to decisions; the spec and the one-way overlap contract win where they conflict.

| Recommendation | Class | What it became |
|---|---|---|
| Clinical competence plus human warmth (3.1) | Adopt | Clear Clinic variation puts practical facts first on very clear surfaces; Warm Studio carries warmer accents and livelier photography; same booking and service hierarchy in both. No pale text, no medical symbols, no cross/lozenge marks |
| One authored human detail, e.g. illustration (3.2) | Experiment, deferred | Not built: no illustration assets can be produced and kept replaceable inside this pass. Recorded so a reviewer can try one restrained illustration in a non-clinical kit later; every kit is complete without it |
| Organise by the visitor's service journey (3.3) | Adopt | Homes follow what is offered, then who, then how to start; detail pages carry scope, format, practitioner, practical arrangements, owner-supplied fees and one next step. Solo practices get no mega-menu (header stays 4-5 links) |
| Make the first visit less ambiguous (3.4) | Adopt | `content.steps` first-visit pattern in every kit, with facts beside it; all details are the fictional business's own, no advice copied |
| Service standards through useful detail (3.5) | Adopt | Consistent practical-facts module and service descriptions; promotions are optional and absent from the seeds; no hygiene, certification or efficacy claims |
| Honest appointment handoff (3.6) | Adopt | Action labels match the real destination ("Book an appointment" only where a provider destination exists, else "Request an appointment"/"Send an enquiry"); contact route stays on the page if a provider fails; timetables are informational, no capacity indicators; forms never claim success when unconnected |
| Reassurance through readability and control (3.7) | Adopt | Moderate headings, 18px body, visible focus, no scroll reveals or autoplay, timetables and menus become readable lists on phones, price/location/hours are in the page, never behind chat |
| Cross-theme: specificity, staged information, meaning-led colour roles, detail pages (3.1, 3.3, 3.4, 3.6) | Adopt | Collection detail layouts (service, practitioner) get the same attention as Home |
| Cross-theme: expressive type, bold motion | Reject for this theme | Solway keeps modest Lora headings and stable content; giant type belongs to Studio |

Overlap check (trend brief section 6), applied in review captures: first screen (the visit card, quiet scale, soft rectangles, not Foundation's editorial marketing hero), a service detail, and a menu/timetable. Solway must stay identifiable with photos removed and colours neutralised.

## Differentiation (Solway owns these)

| Against | Solway's move | Rejected if |
| --- | --- | --- |
| Foundation | Lora at modest size with Inter 18px body; cool sage canvas with sentence-case eyebrows; squared 10px buttons not pills; a human-service hero whose facts and action share one visit card across the picture's edge; explicit first-visit and appointment information | the default home is Foundation's warm-green serif business site with portraits swapped in |
| Bramwell (Ledger) | Practitioner introductions and personal guidance lead; softer geometry; slow conversational rhythm | it relies on executive team grids, abstract expertise statements and rigid advisory tables |
| Mullion (Gallery) | Service explained beside photography; portraits subordinate to understandable care information | above the fold is mainly a photographic portfolio with caption-sized labels |
| Rondo (Studio) | Moderate headings, predictable rhythm, quiet interaction, including for trainers and salons | fitness or beauty kits adopt giant type, sticker graphics or stepped agency layouts |

## Kits and routes

Each sitemap item is either a static kit page or a collection route, never both. Collection entries are drafts-off
(`draft: false`), reference collections are declared before their consumers. IDs 33–38 in the planning CSV map to the
kit ids below.

| CSV | Kit id | Business | Default variation | Static pages | Collections (route) |
| --- | --- | --- | --- | --- | --- |
| 33 | `solway-therapist` | Willow Counselling | Sage Practice | Home `/`, Approach `/approach/`, About `/about/`, Fees and practical information `/fees/`, Contact `/contact/` | Areas of support `/support/` (4, archive + detail) |
| 34 | `solway-physiotherapist` | Move Well Practice | Clear Clinic | Home `/`, First appointment `/first-appointment/`, Fees `/fees/`, Location and booking `/location/` | Practitioners `/team/` (3), Services `/services/` (5, references practitioners) |
| 35 | `solway-dental` | Parkside Dental | Clear Clinic | Home `/`, New patients `/new-patients/`, Location and booking `/location/` | Treatments `/treatments/` (6), Team `/team/` (3) |
| 36 | `solway-yoga-pilates` | Open Form Studio | Warm Studio | Home `/`, Timetable `/timetable/`, Pricing `/pricing/`, Book `/book/` | Classes `/classes/` (5), Instructors `/instructors/` (3); data-only Sessions (8, feeds both timetables) and Passes (3) |
| 37 | `solway-personal-trainer` | Steady Strength | Warm Studio | Home `/`, Coaching `/coaching/`, About `/about/`, Client stories `/client-stories/`, FAQs `/faqs/`, Contact `/contact/` | Programmes `/programmes/` (4) |
| 38 | `solway-salon` | Kindred Salon | Warm Studio | Home `/`, Services and prices `/services/`, Gallery `/gallery/`, Location and hours `/location/`, Book `/book/` | Stylists `/team/` (3) |

Where a kit needs a data source the theme's components can render (a timetable's sessions, a service menu's prices),
the kit's own report records how it is held. Each home follows the order in the spec; the first three sections must
hold up beside a well-designed current site in that industry.

## Sample media

Original, fictional, AI-generated pictures declared CC0-1.0, registered in `media/` with a licence notice
(`media/NOTICE.md`). Kits work without them (image fields empty, designed empty states).

## Progress

- Gate A1 (brief): approved by the supplied specification.
- Gate A2 (foundations): approved by the supplied specification; sheet drawn at `npm run foundations -- --theme solway`.
- Gate B (showcase and kits): approved by the supplied specification.
- Components (62): redesigned in three lanes (frame; guidance and people; practical information and media). Additive
  contract changes are in each `component.json`; `features.grid` and `content.steps` gained `showIcons` (default off)
  because the Builder refuses an empty icon in placed list items.
- Media: 46 original fictional CC0 pictures (portraits 4:5, places 3:2, salon gallery 1:1), checked one by one.
- Content: 18 page layouts, 13 patterns, 3 variations, 5 collection layouts, assistant guidance and 22 executable examples.
- Kits: all six built with explicit route plans (table above), shared figures held once per kit so pages agree.
- Trends package classified above; the one experiment (a restrained original illustration for a non-clinical kit) is deferred.
- Checks: typecheck, `build` with thumbnails (360 drawn), portability / content / style-controls / sample-defaults / themes /
  scaffold tests, `lint:design` (0 errors, 6 spacing-budget warnings). `builder:check` was not run: no Builder checkout.
