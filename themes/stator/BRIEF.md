# Stator

Stator is a theme for software product marketing sites: SaaS products, AI tools, mobile apps and developer tools. Its
protected signature is the product caught doing its one job, large enough to read, against one saturated colour. The
product (a board, a phone, a command's output, a labelled example) is the main visual evidence on Home, and a visitor
leaves knowing what the product does and what it costs.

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

Confident, current, exact. The product is the picture, and it stands on a stage: one saturated field of colour that a
visitor remembers. Everything else is quiet so the stage and the interface carry the page.

Avoided: gradients, glow, glass, sparkle icons, blurred blobs, icon cards in threes, accent side-strips on cards,
floating "Introducing" pills, fake window dots and decorative abstract shapes.

## The signature: the product stage

A field of the kit's own colour with fine concentric rings, and the working product on or against it at a size a visitor
can read before scrolling, caught at one telling moment: a task mid-drag, one added line, a pinned note, a verdict. It
opens Home (with the header on the same colour where the kit asks for it) and the inner pages whose subject belongs on
it, fills a recommended plan, and closes a page in `cta.banner`. Draftwise's Home stands on black instead and keeps the
yellow for the one added line. Feature pictures stand on the stage's soft version, with no rings. Never two stages in
a row, unless they read as one.

## Materials

- **Faces:** Sora 600 for display and headings (to 72px, about -0.04em), Inter for body and interface, JetBrains Mono
  for commands, versions, dates and eyebrows. Looks change the display face: Inter, DM Sans, IBM Plex Sans or JetBrains
  Mono. Figures in columns are tabular.
- **Colour (the base):** periwinkle `#eaf1ff`, electric blue `#1944c7` as the stage and the action, navy ink
  `#0b1738`, a dark navy footer and a restrained mint. `color.stage*` tokens hold the stage, its ink, its action, its
  rings and its soft version; every look sets them.
- **Surfaces:** a 1px hairline first. The product frame (12px corners, one layered shadow) is the raised surface.
- **Shape:** 12px frames, 8px actions. Looks run from square (Marker, Console) to pills (Field).
- **Motion:** short state changes on controls. No section has an entrance by default; under reduced motion nothing
  moves, and text is drawn at its full size from the first frame.
- **Imagery:** original, fictional interface screens drawn from HTML (`media/screens/`), few elements and large type, so
  one selected task or one highlighted line still reads in a small card; a phone gets its own crop. The one lifelike
  picture, Trailnote's wild garlic (a generated sample), is there because it is what the note is about. No stock people,
  real products or brands.
- **Voice:** plain and specific. The defaults say what a product does, never that it is loved.

## Moves by family

- `shell`: a 64px bar with a filled mark, four or five links and one action, on the page's ground or on the stage; on a
  phone the menu is a list, cards, running text, a sheet or a command-line picker, and no two kits open it alike; the
  footer is a technical directory, dark in the SaaS and app kits. Not Foundation's pill CTA and hairline-only bar.
- `hero`: the product is the hero. `hero.screenshot` carries the headline on the stage over a picture that can run the
  width of the page; `hero.split` gives the stage one side of the page, off its edge, or centres the words above the
  picture; `hero.device` stands two large phones on a full stage, cut by its foot; `hero.install` prints the tool’s
  output large on the stage, its verdict largest, the branches it counts as solid tags, or runs as an open terminal
  prompt; `hero.centered` is a short statement with a mono requirements note.
- `intro`: an eyebrow, a display-size heading and a lead on the stage, compact on a quiet ground, or with words
  highlighted.
- `logos`: a hairline-bounded strip of one-ink wordmarks under a mono rail heading.
- `features`: hairline-celled grids joined by shared rules (no cards), a bento with one large frame cell, and rows that
  alternate frame and copy with a mono index; text comes first on a phone.
- `content`: copy beside a framed picture with a check list; steps on one rail with mono numbers, or with the picture on
  the stage; tabs as a selector list beside the frame, or in a row over a wide one.
- `stats`: tabular numerals on a ruled row with mono labels, defined as product facts, never customer counts.
- `testimonials`, `team`: ruled quote and people lists with named provenance; none is claimed by default.
- `pricing`: plans as one joined panel on shared rows, the recommended plan filled with the stage and named by a text
  label, or set as a written offer; a member slider and a billing switch that really change the amounts, with the
  saving beside the switch; the plan cards are the one price display, so a comparison under them names its plans and
  leaves the amounts to them; one comparison table at every width, its plan names pinned, feature-first on a phone
  (each feature's values side by side under its name, the recommended column tinted); tabular prices with the
  interval beside them.
- `data` and `block.table`: ruled tables with mono column heads.
- `faq`: a heading rail with a hairline list and a plus glyph, or the answers open in the page or on cards.
- `blog`: the `text` layout is the changelog (a mono version and date column, a title and a summary, ruled rows);
  featured shows the latest entry large; a grid can become one sideways row on a phone.
- `media`: frames and a gallery that opens the picture, with a caption row; phone screens can be a strip, or a trail of
  numbered stops on one line.
- `cta`: one wide stage panel, start-aligned, the actions at its end, a line that says what happens next.
- `contact`: labels above, 10px fields with a strong edge, one primary action and honest pending, error and success
  states; a form can stand open on the page, be asked a line at a time, or be handed over to a reply on the stage;
  signup is one control row.
- `site`: a single search field in the frame language.
- `shop`: a competent, precise restyle (bordered cards on one ratio, tabular prices, a quiet filter rail), not a
  showpiece: Stator is not a shop theme.
- `layout` and `block`: tokens and the frame language only.

## Inner pages

Each kit carries its own composition past Home, and its pages open in different ways:

- `saas-product`: the product answers the page's question. Features is a tabbed product on the blue stage, Pricing is a
  team-size slider over the plans, Workflows lays two weeks and four on one scale, FAQs turns a spreadsheet row into a
  task, and Contact hands the form over to a reply on blue. A workflow opens on one task across two people's lists.
- `ai-product`: the highlighter marks the words that matter. Use cases marks its title, How it works follows one "up to"
  from policy to draft, Examples shows brief, draft and the line to check on yellow, Pricing is a written offer, FAQs
  opens on what happens to a brief and a draft, and Contact starts from sentences with the reader marked. A use case
  opens on its whole brief; an example traces each line of the draft to its source.
- `mobile-app`: the walk. Features opens on the wild garlic in a huge map pin, Screenshots is one walk through eight
  numbered screens, Support opens on the likeliest fault with the screen it is about, FAQs answers inside a phone,
  Contact asks what was tapped last, and What's new shows each release large with its screen.
- `developer-tool`: the tool's own language. Documentation is a huge `--help`, Getting started one open terminal
  session, the Changelog versions down a mint column, Community questions with their answers in reverse, and Contact a
  security address before a form asked a line at a time. A guide opens on its command and output; a release reads as a
  diff.

They are made from layouts and tones an owner can pick on any kit, from the kit's own page elements, and from the
collection layouts. The habits to avoid: the opening band followed by a two-column section, a filled button paired with
an outlined one, and a small title over a big command.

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

Four products by four companies. Each has its own look, its own dominant colour and its own first screen.

| Kit | Look | Dominant colour | First screen | Type and edges |
|---|---|---|---|---|
| `saas-product` (Taskline, a project board) | base | electric blue | a blue band over a four-stage board the width of the page, one task dragged into In review | Sora, 12px |
| `ai-product` (Draftwise, a drafting tool) | `marker` | highlighter yellow on white | the claim on white, then the brief beside its first draft on black, the one added line in yellow | Inter 650, square |
| `mobile-app` (Trailnote, notes for walks) | `field` | forest green, orange actions | all green, the download buttons beside two large phones, one cut by the fold | DM Sans 700, pills |
| `developer-tool` (branchkit, a git tool) | `console` | near-black and mint | the claim and install command on black, over a mint band where `2 safe to tidy` is largest, no picture | JetBrains Mono, square |

- `saas-product`: Home, Features (a collection), Pricing (a slider, a switch and a comparison), Workflows (a
  collection), FAQs, Contact.
- `ai-product`: Home with a labelled static example, Use cases, How it works, Examples, Pricing, FAQs, Contact. Drafts are
  called drafts and examples are static.
- `mobile-app`: Home, Features, Screenshots, Support, FAQs, What's new (a collection), Contact.
- `developer-tool`: Home, Features, Getting started, Documentation, Changelog, Community, Contact. Every command is a
  fictional example.

Three more looks suit any of them: Clear (white and sharp, Inter), Midnight (spacious navy, Sora) and Neutral (a dense
fog-grey manual in IBM Plex Sans with petrol actions). Each look resets every token any of them sets.

## How it differs

- **Foundation:** warm paper and a serif display, a green brand, pill buttons and an editorial split; Stator is all sans
  or mono, on a saturated stage. Foundation's hero is a photograph; Stator's is the product at work.
- **Planned and in-progress themes** (see `docs/THEMES.md`): the professional-services themes lean on people,
  credentials and ruled evidence, so a portrait must be able to replace a picture without changing the page's meaning;
  in Stator the picture is an interface, a device, a command or a labelled example, or the thing the product's user
  recorded. The expressive themes use oversized type, asymmetry and graphic shapes; Stator keeps a stable start edge and
  a measured scale, and goes oversized only for the product's own words: a verdict, a command, a brief.

## Research

Findings from design-only queries (no product, project or people named), and what was done with them.

Adopted:
- Real product UI in or just below the hero, with one filled action, a second as a link, and a headline under about
  twelve words.
- One saturated accent for actions, a stage or dark band for the closing action, weights 500 to 600 with tight tracking,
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

A second research package was supplied during the build. Each recommendation, classified for this theme:

| Recommendation | Class | What it became |
| --- | --- | --- |
| The product's own workflow shown as evidence, with a caption | adopt | Heroes and alternating sections lead with the product at work, at a readable size. |
| Quiet framing: 10-12px radius, hairline border, one low shadow | adopt | `radius.lg` frames with a tinted low shadow; no glow or heavy elevation. |
| Install and compatibility beside the action | adopt | The developer hero's note carries version and requirements; the mobile kit has a requirements facts grid; store buttons carry the OS floor. |
| AI inputs, outputs and limits with honest labels | adopt | `demo.example` is labelled a static example with its provenance; a "Limits to know about" facts block; per-plan draft limits; a review notice. |
| Visuals that explain a feature | adopt | Feature sections pair copy with the screen it describes; Trailnote's Features starts from the thing found. |
| A written decision sheet for agents | already satisfied | This brief and the `aiProfile` guidance. |
| Facts before action on detail pages | adopt | Feature and release layouts put availability, version and date under the title, a guide its requirements; an example says where each line came from. |
| Truthful controls, no fake demos | already satisfied | Copy buttons copy real text; no simulated runs, no invented usage numbers. |
| Depth and layered surfaces | experiment | One flat stage colour with fine rings, and one raised product frame or plan card. |
| Glass, refraction, ambient animation, purple or glow palettes | reject for this theme | Wrong register for a precise, readable product theme. |
| Fake chat, simulated agent runs, auto-detecting the visitor's platform | reject for this theme | Dishonest or hides the alternatives. |
| Image-free completeness | adopt | Components keep their empty-picture states, so a kit without screenshots still reads as finished. |

Scenarios to check: the product with one screenshot, the AI product with no live demo, and the developer tool with a long command.

## Decisions made without asking

- `demo.example`'s input stays in the body face: in the AI kit it is a written brief, not a command; commands use `code.block` and `hero.install`, which are mono.
- `hero.device` shows screens at 9:16 (a taller screenshot is cropped at its foot) so ordinary phone screenshots are not cut off.
- The brief's "Customers" page is "Workflows" on the SaaS kit: written example setups, labelled as such, because a
  sample customer story would be invented proof.
- Features, workflows, use cases, examples, guides and releases are collections with entry pages and no archive of
  their own; an ordinary page above each lists them, so the design of the listing belongs to the kit and the static
  page does not clash with a collection route.
- The AI kit launches with a free trial; the Waitlist page layout (`landing`) turns it into a waitlist. Plan prices are
  placeholders and say so.
- Store links are placeholders on a reserved example domain. Official store badge artwork cannot be bundled.
- JetBrains Mono is declared by the theme because the Builder's built-in list lacks it.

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
| Handover | done | | |
