# Stator

Stator is a theme for software product marketing sites: SaaS products, AI tools, mobile apps and developer tools. Its
protected signature is an interface-led product narrative: a precise sans hierarchy, orderly screenshot frames and a
clear feature and pricing comparison. The product (a screenshot, a phone, a command, a labelled example) is the main
visual evidence on every first screen, and a visitor leaves knowing what the product does and what it costs.

Licence: MIT-0.

Specified by the supplied theme specification, which authorises gates A1, A2 and B for this run: they are recorded
below as approved by that specification, and nothing was put to the author.

## Audience

- The sites: a team software product, an AI drafting or assistant tool, a phone app with a store listing, an open
  source command line tool or library, and the small companies that make them.
- Their visitors come to learn what the product does, see it, check what it costs or what it needs, and start: a trial,
  a download, an install command or a conversation.
- The owner types in a product name, a one-line claim, a handful of screenshots, plan names and prices, a few
  documented features and release notes. They do not have customer logos, ratings or awards on day one, so nothing in
  the theme depends on them.

## Mood

Precise, current, quiet, confident, technical. Restrained and structured: on §2's axes it sits towards restrained and
flat-with-hairlines, taking the Precision mood. One saturated blue for actions on a cool light ground, one dark band
per page. The measured scale never shouts; the product does the work.

Admired: the clarity of the best current product sites (clear hierarchy, real product UI above the fold, honest
pricing tables, documentation that looks like documentation). Avoided: purple and indigo gradients, glow, glass,
sparkle icons, blurred blobs, three pastel icon cards in a row, accent side-strips on cards, floating "Introducing"
pills, fake traffic-light window dots, giant decorative type, abstract shapes and collage.

## Materials

- **Faces:** Inter for everything (600 for headings at -0.03 to -0.04em, sentence case, a 19 to 22px lead, 17px body);
  JetBrains Mono (declared by the theme, the Builder's list lacks it) for eyebrows, commands, versions, dates, index
  numbers and frame titles. Figures in columns use tabular numerals. No serif: that is Foundation's identity.
- **Colour:** cool ground `#f6f8fc`, white frames and forms, alternate grouping `#eaf0fa`, ink `#122033`, muted
  `#52647b`, a single brand blue `#2454d6` for actions and selected state only, hairline `#d5ddea`, one near-black
  `#111827` band (and code). A mint accent appears only as a small marker on dark. A page carries one colour. A
  feature's or a step's icon is a mark, not an action: ink on a light ground, the accent on dark.
- **Surfaces:** a boundary is a hairline first and a tint second. The product frame (1px border, 12px radius, white,
  a low two-layer shadow, an optional slim mono title bar with no dots) is the one elevated surface, with the
  recommended plan as the only other.
- **Shape:** 12px frames and panels, 10px cards and fields, 6px chips, 8px square-shouldered buttons. Pictures are
  interface frames cropped to the top left so UI crops sensibly.
- **Motion:** sections settle in at a short, standard pace; the logo ticker, tabs and the copy confirmation respect
  reduced motion and pause in the editor.
- **Imagery:** original, fictional interface screens (a board, a drafting tool, a phone app, a terminal), each marked as
  sample. No people, no stock, no real products or brands.
- **Voice:** plain and specific. "Plan the work. See where it stands." and "Start free trial". The defaults say what
  a product does, never that it is loved.

## Moves by family

- `shell`: an opaque 64px bar with the product at the start, four or five links and one action; the footer hangs its
  columns from a strong rule with a mono small-print row. Not Foundation's pill CTA and hairline-only bar.
- `hero`: the interface frame is the hero. `hero.screenshot` puts a seven-column heading and its actions on a shared
  baseline over a full-width frame on a quiet stage; `hero.split` bleeds the frame off the page edge; `hero.centered`
  is a short statement with a mono requirements note. New: `hero.install` (a copyable command beside the copy) and
  `hero.device` (the app on a phone with store buttons only for platforms that have a link).
- `intro`: a mono eyebrow, a tight heading and a lead on one start edge.
- `logos`: a hairline-bounded strip of one-ink wordmarks under a mono rail heading.
- `features`: hairline-celled grids joined by shared rules (no cards), a bento with one large frame cell, and rows that
  alternate frame and copy with a mono index; text comes first on a phone.
- `content`: copy beside a framed picture with a check list; steps on one rail with mono numbers; tabs as a selector
  list with the frame at the end.
- `stats`: tabular numerals on a ruled row with mono labels, defined as product facts, never customer counts.
- `testimonials`, `team`: ruled quote and people lists with named provenance; none is claimed by default.
- `pricing`: plans as one joined panel on shared rows, the recommended plan lifted with an ink text label (brand
  colour only on its action); a segmented billing switch on the panel's start edge that really changes the amounts,
  with the saving beside it; the plan cards are the one price display, so a comparison under them names its plans and
  leaves the amounts to them; one comparison table at every width, its plan names pinned, feature-first on a phone
  (each feature's values side by side under its name, the recommended column tinted); tabular prices with the
  interval beside them.
- `data` and `block.table`: ruled tables with mono column heads.
- `faq`: a heading rail with a hairline list and a plus glyph.
- `blog`: the `text` layout is the changelog (a mono version and date column, a title and a summary, ruled rows);
  featured shows the latest release large.
- `media`: frames and a gallery that opens the picture, with a caption row.
- `cta`: one inverse band, start-aligned, actions at the end, a line that says what happens next.
- `contact`: labels above, 10px fields with a strong edge, one primary action and honest pending, error and success
  states; signup is one control row.
- `site`: a single search field in the frame language.
- `shop`: a competent, precise restyle (bordered cards on one ratio, tabular prices, a quiet filter rail), not a
  showpiece: Stator is not a shop theme.
- `layout` and `block`: tokens and the frame language only.

## Its own components

- `hero.install`: a developer tool's first screen is an install command. No existing ID has a copy control, command
  tabs or the one-bar mono treatment. Closest: `hero.centered`, `hero.screenshot`.
- `hero.device`: a phone app's first screen is a phone and a store link, and a store row that shows only the platforms
  with a link (so reducing an app to one platform is deleting a row). Closest: `hero.split`.
- `block.stores`: platform buttons as an element for any page. Neutral text buttons; official badge artwork cannot be
  bundled and is the owner's to supply. Closest: a pair of `so-btn` links.
- `code.block`: selectable, scrolling code on an inverse ground with a label and a copy button that never fakes
  success. Closest: the rich text `pre` block, which has neither a title nor a copy control.
- `demo.example`: a labelled, static input and output with a visible provenance line, capped with a link to the full
  example. It is how an AI product shows a result without pretending a live demonstration. Closest: `content.media`.

## Kits

All four share one set of components and differ in structure, not in colour.

- `saas-product` (Taskline, an invented project board): Home, Features (listing the Features collection, whose entries
  are pages), Pricing (a toggle and a three-plan comparison), Workflows (written examples), FAQs, Contact. Four feature
  entries, three plans, two written example workflows, six questions.
- `ai-product` (Draftwise, an invented drafting tool): Home with a labelled static example, Use cases (a collection),
  How it works, Examples (a collection of four hand-written examples), Pricing with a free trial, FAQs, Contact. Honest
  about review: drafts are drafts, examples are static.
- `mobile-app` (Trailnote, an invented notes app for walks): Home with a phone hero and store buttons, Features,
  Screenshots (a gallery), Support, FAQs, What's new (a Releases collection), Contact. Five screens, three feature
  groups, two releases, six support questions.
- `developer-tool` (Branchkit, an invented git tool): Home with an install command, Features, Getting started,
  Documentation (a Guides collection), Changelog (a Releases collection), Community, Contact. The default style is the
  Neutral variation. Every command is a fictional example.

Style variations: Clear (the default), Midnight (a fully mapped dark treatment) and Neutral (monochrome with one deep
teal for actions). Each is completed with a reset of every token any of them sets.

## How it differs

- **Foundation:** warm paper and a serif display, a green brand, pill buttons and an editorial split; Stator is cool,
  all sans, blue, 8px buttons with mono technical labels. Foundation's hero is a picture beside text; Stator's is the
  product in a frame.
- **Planned and in-progress themes** (see `docs/THEMES.md`): the professional-services themes lean on people, credentials
  and ruled evidence, so a portrait must be able to replace a picture without changing the page's meaning; in Stator
  the picture is always an interface, a device, a command or a labelled example. The expressive themes use oversized
  type, asymmetry and graphic shapes; Stator keeps a stable start edge and a measured scale (display tops out at 72px).
  The overlap contract that the components were designed to is in `.tmp/spec/stator-direction.md`; a Codex overlap call
  was not made in this unattended run.

## Research

Findings from design-only queries (no product, project or people named), and what was done with them.

Adopted:
- Real product UI in or just below the hero, with two actions and a headline under about twelve words.
- One saturated accent for actions, a dark band for the closing action, weights 500 to 600 with tight tracking,
  sentence case, and mono for eyebrows and commands.
- Tabular numerals in prices; the recommended plan marked with an explicit text label as well as elevation, never
  colour alone; a billing toggle that states the interval.
- Phone comparison as stacked or stepped sections rather than a squashed table.
- AI pages that say examples are static, call a draft a draft, and use one trial or waitlist wording everywhere.
- App pages with store buttons above the fold for the platforms that exist, a short walkthrough and the requirements
  beside the download.
- Developer pages with an install command and package-manager tabs, mono code blocks with a label and a copy button,
  and a changelog as a dated, vertical list with a version and a short summary.

Rejected: purple and indigo gradients, sparkle icons, glassmorphism, icon-in-a-tile cards, kicker pills, side-stripes,
scroll-jacking, a serif display (Foundation's), Geist and other fonts the Builder does not bundle.

## Design-trends package

A second research package (`.tmp/trends/`) was supplied during the build. Each recommendation, classified for this theme:

| Recommendation | Class | What it became |
| --- | --- | --- |
| The product's own workflow shown as evidence, with a caption | adopt | Hero and alternating sections lead with real-looking product frames and mono captions. |
| Quiet framing: 10-12px radius, hairline border, one low shadow | adopt | `radius.lg` frames with a tinted low shadow; no glow or heavy elevation. |
| Install and compatibility beside the action | adopt | The developer hero's note carries version and requirements; the mobile kit has a requirements facts grid; store buttons carry the OS floor. |
| AI inputs, outputs and limits with honest labels | adopt | `demo.example` is labelled a static example with its provenance; a "Limits to know about" facts block; per-plan draft limits; a review notice. |
| Visuals that explain a feature | adopt | Every feature section pairs copy with the screen it describes. |
| A written decision sheet for agents | already satisfied | `.tmp/spec/stator-direction.md`, this brief and the `aiProfile` guidance. |
| Facts before action on detail pages | adopt | Feature, release and example detail layouts put availability, requirements, version, date and provenance in a facts row under the title. |
| Truthful controls, no fake demos | already satisfied | Copy buttons copy real text; no simulated runs, no invented usage numbers. |
| Depth and layered surfaces | experiment | Only a quiet tonal stage behind product frames and one raised plan card. |
| Glass, refraction, ambient animation, purple or glow palettes | reject for this theme | Wrong register for a precise, readable product theme. |
| Fake chat, simulated agent runs, auto-detecting the visitor's platform | reject for this theme | Dishonest or hides the alternatives. |
| Image-free completeness | adopt | Components keep their empty-picture states, so a kit without screenshots still reads as finished. |

Design-review scenarios to check: the product with one screenshot, the AI product with no live demo, and the developer tool with a long command.

## Decisions made without asking

- `demo.example`'s input stays in the body face: in the AI kit it is a written brief, not a command; commands use `code.block` and `hero.install`, which are mono.
- `hero.device` shows screens at 9:16 (a taller screenshot is cropped at its foot) so ordinary phone screenshots are not cut off.
- Codex overlap review was not run; the overlap contract was applied by hand against Foundation.
- The brief's "Customers" page is "Workflows" on the SaaS kit: written example setups, labelled as such, because a
  sample customer story would be invented proof.
- Features, workflows, use cases, examples, guides and releases are collections with entry pages and no archive of
  their own; an ordinary page above each lists them, so the design of the listing belongs to the kit and the static
  page does not clash with a collection route.
- The AI kit launches with a free trial; the Waitlist page layout (`landing`) turns it into a waitlist. Plan prices in
  every kit are placeholders and say so.
- Store links are placeholders on a reserved example domain. Official store badge artwork cannot be bundled.
- JetBrains Mono is declared by the theme because the Builder's built-in list lacks it (docs of the gap are in the
  handoff).

## Progress

Bar: 8

| Step | Status | Date | Commit |
| --- | --- | --- | --- |
| Gate A1: brief | approved by the supplied specification | 2026-12-11 | |
| Scaffold | done | 2026-12-11 | 27d8c97 |
| Gate A2: foundations | approved by the supplied specification | 2026-12-11 | |
| Components | done | 2026-12-11 | 27d8c97 |
| Content | done | 2026-12-11 | 27d8c97 |
| Gate B: showcase and kits | approved by the supplied specification | 2026-12-11 | |
| Handover | see .tmp/handoff/s1-report.md | | |
