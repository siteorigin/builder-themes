# Purlin: brief

Purlin is a theme for local trades and service businesses: plumbers, electricians, heating and cooling, builders, landscapers, cleaners, garages and groomers. Id `purlin`, in progress, MIT-0, version 0.1.0.

## Design intent

A well-run local business, drawn plainly. The first screen answers what you do, where you work and how to reach you; everything after answers "what happens next". The look is practical rather than clever: chalk grounds, ink text, one evergreen brand colour, a small amber highlight used like a hi-vis marker, bold grotesque headings, 1px rules and 2-4px corners. Lists are hairline-ruled rows rather than grids of soft cards; pictures show the actual work.

Signature moves (the things that make a Purlin site recognisable):

1. **The utility line.** `shell.header` carries a dark strip above the bar with the service area and hours (the header's notice) and a phone link at the end, then one flat bar of brand, links and a single squared action. On phones the links fold into a "Menu" disclosure.
2. **The service hero.** `hero.split` states the service and the area in a marked eyebrow, a heavy Space Grotesk heading, one plain sentence and at most two actions, beside a real work photograph (5:4 on desktop, 3:2 on phones), or with the Wide photo layout under the heading as a 21:8 band, so kits for project work open on the work itself. Without a picture the copy takes the width.
3. **Ruled rows.** Services, steps, FAQs, prices and contact lines are rows with a hairline above, a number or small marker at the start edge and the action at the end edge.
4. **Squared amber markers.** Eyebrows begin with a small amber square; amber is never a large fill or body-size text on a light ground.
5. **A dark footer with a highlight rule**, putting hours, phone and area in the same columns as the page links.

## Typography substitution

The specification's first choice is Barlow Semi Condensed for headings and Source Sans 3 for body. Neither is among the fonts the Builder bundles, and the theme may not add dependencies, so the specification's own fallback is used: **Space Grotesk** (headings, eyebrows, buttons, figures) and **Inter** (body and interface). Space Grotesk's squarish geometry stands in for the condensed grotesque's trade-signage feel; both are bundled variable fonts. There is no monospace token (JetBrains Mono is not a Builder built-in).

## Colour

Workshop (default): canvas `#f4f5f2`, ink `#172326`, evergreen `#24554a` (strong `#1a4037`), amber `#f0b845`, muted `#4d5c61`, border `#cdd4cf`, dark `#14201f`. All 39 contrast pairs pass (see the foundations sheet); the extra pair `accent-label` (text on amber) passes at 8.9:1. Variations: **Workshop**, **Blue Service** (deep service blue on pale cool grounds) and **Neighbourhood** (muted terracotta on warm ivory). Every variation keeps every contrast pair passing, and each is completed with Workshop's values for any token another sets.

## Overlap contract: how Purlin differs from its neighbours

- **Foundation**: serif editorial, quiet softness. Purlin is sans-only, heavier, squared, utility-led; no serif anywhere.
- **Ledger / Bramwell (consultancy)**: Purlin shows service, area and a phone number up front, never credentials, thought leadership or case-study prose.
- **Launch / Stator (software)**: no product UI, dashboards, gradient washes, feature matrices or abstract illustration; pictures are of real work.
- **Haven / Solway (soft care)**: no portrait-first heroes, rounded 12px+ corners or pastel calm; Purlin is firm and hairline-ruled.
- **Commons / Pavilion (civic, multi-route)**: Purlin kits are small (five to seven pages) with a primary action on every page, not an information architecture of many sections.

## Research (generic design queries; recorded as adopt / reject)

Adopted: outcome-led hero naming the service and the area; dual calls to action (a primary call or quote and a secondary); a persistent phone action in the header and a suppressible mobile action bar idea (not built: see Builder gaps); a flat navigation with one primary action; the service area shown on the home page, not hidden in a footer; services organised by the customer's problem; real work photography and honest before/after with captions; three to five process steps; low-friction forms (about six fields) with request-not-confirmation wording; opening hours and key-drop logistics for garages; tiered pricing by size and condition with inclusions for groomers; room-by-room inclusion checklists and separate residential/commercial paths for cleaners; project pages with problem, scope and outcome; left-aligned layouts, short uppercase eyebrows, heavy 700 headings over 400 body text at 16-18 px, two families at most.

Rejected: embedded star ratings, review counts and licence badges (no fabricated proof, and nothing to attach them to); animated counters, parallax, auto-advancing carousels, hero video, scroll fades and mega-menus; centred multi-line copy; generic stock imagery; an interactive before/after slider (no accessible component for it in the contract); instant online price engines and live availability.

## Trends research (`.tmp/trends/`, cut-off 11 December 2026): classification

The design-trends package is input, not a requirement; the specification and the overlap contract win where they conflict.

| Recommendation | Class | What Purlin does |
|---|---|---|
| Compact service and location clarity on phones (3.1) | Adopt | Utility line (area, hours, phone) over a flat bar; first screen is service, area, one primary action, one supporting fact (a facts strip under the hero); the service area is written text, with a map only as a supplement. |
| Identity drawn from the work, not contractor decoration (3.2) | Adopt | Evergreen/amber and squared rules stay the theme's own; each kit's pictures show its own trade (copper pipework, timber frames, garden borders, a workshop lift). No hazard stripes, bolt icons or certification seals. |
| Separate urgent help from a planned enquiry (3.3) | Adopt where the owner supports it, otherwise already satisfied | Kits give a phone action beside the quote form on every page, so a caller never has to use the form. No kit claims 24/7 or emergency service; the owner turns it on by editing the header notice and the hero. |
| Explain pricing logic and scope before asking for contact (3.4) | Adopt | Service rows and pages carry "what is included" and "what changes the quote" lines; prices are only ever supplied by the owner and keep their qualifier beside them (`pricing.menu` leaders, `pricing.plans` price note). Kits say "we quote each job after we have seen it". |
| Service cards as decision aids (3.5) | Adopt | Service rows say what the job covers and what it suits; entries (services, systems, projects) use a plain structure: what it is, what is included, what changes the quote, the next step. |
| Concrete local proof with room for a proof-free launch (3.6) | Adopt | Process steps, areas and work pictures stand in for reviews; no testimonial, rating or logo appears in any kit, and proof components stay out of the kits until the owner has their own. Generated pictures are illustrative samples, not evidence of completed jobs. |
| Visible control and truthful feedback; optional bottom action bar (3.7) | Adopt feedback; experiment (not built) for the bar | Forms never simulate success (unconnected state is stated); buttons say "Send request". The bottom action bar was not built: it needs a site-level fixed element the Builder does not offer to a theme, and it would obscure content; recorded in `builder-gaps.md`. |
| Reference board / captions (7) | Defer | Evidence captions are in this brief instead. |
| Live estimates, technician status, dispatch, payments, chat agents | Reject for this theme | Not theme functionality; a simple truthful enquiry journey is the launch solution. |
| Material texture or graphic motif as an experiment | Reject for this theme | The squared amber marker and hairline rows are the only graphic motif; photographs carry the material. |
| Cross-theme: specificity, deliberate type hierarchy, staged information, meaningful colour roles, clear feedback | Already satisfied / adopt | One display face with a clear scale, an overview then a detail page for every service and project, three palettes built from colour roles with every contrast pair passing, 120-180ms feedback only. |

## Kits

Eight starting sites, each for one fictional business, each with an explicit route plan, a request form in its honest unconnected state, and working without sample pictures (see the kit files and `.tmp/handoff/s1-report.md` for the plans):
Harbour Plumbing, Circuit & Co (electrician), Northwind Heating & Cooling, Oakline Build, Fieldline Gardens, Clear Day Cleaning, Westside Workshop, Paw & Comb.

## Content rules

No invented testimonials, ratings, awards, licences, certifications, insurance, years in business, customer counts, response times, urgent-service claims or prices presented as real. Fictional business names, places and (555-style) phone numbers only. Sample pictures are original, fictional, CC0 (`media/NOTICE.md`).

## Progress

Author gates for this run are pre-authorised and recorded as approved by the supplied specification (`.tmp/spec/S1-instructions.md`), not by a person at the screen:

- **A1 (brief)**: approved by the supplied specification. This document.
- **A2 (foundations sheet)**: approved by the supplied specification; `npm run foundations -- --theme purlin` run, all contrast pairs pass.
- **B (showcase and kits)**: approved by the supplied specification; captures read and reviewed by the assistant (see s1-report).
- Components: all scaffold components restyled in Purlin's language; shell, hero, intro and call-to-action written first, the rest in four batches.
- Builder check (`npm run builder:check`): skipped, no Builder checkout is available beside this worktree.
