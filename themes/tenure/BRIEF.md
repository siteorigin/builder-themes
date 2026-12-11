# Tenure: brief

Tenure is a theme for the **private-client professions**: independent financial planners, wealth managers and private
offices, insurance and risk brokers, and estate, wills and trusts practices. Id `tenure`, MIT-0, in progress, the
twelfth family. Its sites are for firms whose clients are individuals and families who trust them with money,
protection or an estate over many years.

Source of truth: the supplied Tenure analysis and design brief (derived from an unused private-client website design
the author owns; nothing of that firm's name, people, photographs, providers, figures or copy is used), the package
guide and the architecture audit. The author pre-authorised gates A1 (brief), A2 (foundations) and B (showcase and
kits) through that brief; each is recorded in Progress below as approved by it.

## Audience

Private-client professionals: small firms and practices hired for judgement and trust over decades. Their visitors
are mostly 40 to 70, often referred, comparing two or three firms. They want to know **who they would sit with**, how
the firm is paid, what happens first, and whether it is properly licensed. On a phone they want to call.

## Mood

Established, warm and unhurried, like a well-kept private office. "Confident without arrogance; warm without casual."
Not a bank, not fintech, not navy, not a law-firm gavel. Editorial mood at regular weight, flat Precision surfaces
(2px corners, hairlines), no Soft or Material.

## Materials

- **Faces.** **Newsreader** (variable, with italic) for every heading, figure, name and quotation, always at regular
  weight (400), sentence case; **Inter** for reading, labels and buttons (400 and 600). Body 17px, lead 18 to 20px,
  small 15px (ledgers, captions and disclosures never go below it), eyebrow 13px 600 tracked capitals. Card and row
  titles (`text.h3`) are serif too, which neither Foundation nor Bramwell does. Newsreader is bundled from
  `@fontsource-variable/newsreader` (the one dependency this theme adds). Fraunces, Lora and Playfair are not offered:
  other themes own them, and the research found Playfair reads as a template.
- **Italic is a voice.** Serif italic appears only when someone is speaking: a quotation, an adviser's motto, the
  focus line on a profile. Never for emphasis, never for a whole subheading.
- **Figures.** Proportional figures in prose; tabular figures where numbers stack (tables, fee schedules). Isolated
  figures (the figures strip, a ledger's phone number) are serif; numbers compared in a table are Inter tabular.
- **Colour: Claret (default).** Paper `#fafaf9`, sand `#f3eee8` (the one alternate ground), ink `#2b2322`, stone
  `#6d5b5a`, hairline `#ddd5ce`, claret `#5f2426` (actions, links, eyebrows, figures), deep claret `#4a1b1d` (hover,
  the plaque, the footer, the inverse tone), text on claret `#faf8f5`, accent `#dcc9c3` (small marks on the deep
  ground only), focus in ink, errors `#a4261d` (`#ffb8ad` on deep). One warm neutral family; claret is the only hue.
  No gradients, no navy.
- **Surfaces: paper and sand, no boxes.** Sections alternate paper and sand. Separation is by ground and hairline,
  never a card or a resting shadow. Shadows exist only for what floats (a menu, a dialog). Every page ends on sand
  before the deep footer.
- **The ledger.** Facts, contact details and provider details are a `<dl>` with a 1px **ink** top rule
  (`border.strong`), label above value (beside it on wide screens), hairlines between rows. Ink is the one other rule
  colour, and only as that top edge.
- **Shape.** 2px corners on everything (`radius.sm` = `radius.md` = 2px, `radius.lg` 4px for the one floating
  surface). No pills except the avatar circle a theme needs for runtime. Buttons are 48px tall, flat, 2px.
- **Space.** Sections 80px on phones to 112px wide (`space.section`); container 1200, reading 700; grid gutter 32px.
- **Motion.** Colour changes at 150ms. One optional slow 2s crossfade of up to three photographs in the plaque hero,
  with a visible pause button (WCAG 2.2.2), still in the editor, off under reduced motion. Nothing else moves.
- **Imagery.** Places and moments, not handshakes: a quiet office, a street, a landscape, a kitchen table with papers,
  hands on a document. Portraits 4:5, natural light, warm grade, focal point high (50% 20%). Every kit works with no
  pictures: the plaque stands alone on the deep ground, portraits fall back to initials on sand.
- **Voice.** Plain, specific, unhurried. Say how the firm is paid and what happens first. Jargon is translated
  ("fiduciary duty" becomes "a legal obligation to put your interests first"). No superlatives.

## The signature (what survives greyscale and a palette swap)

1. **The plaque.** The first screen is a photograph of a place or a moment, with a solid deep panel standing on it
   that carries the eyebrow, heading, lede, one primary action and an arrow link. On phones the photograph becomes a
   short band above the panel. With no photograph the plaque stands alone on the deep ground. Never a centred headline
   over a darkened photo, never a split.
2. **Figures under hairlines.** Directly under the plaque, a strip of three or four serif figures on sand, each above
   its caption on its own hairline. A figure is a term of the service with its unit beside it ("2 meetings"), and
   closes on a line naming the page that explains it ("How we work →"), so the strip is the opening's hand-off to
   the people, the process and the fees. Every figure is owner-supplied; the strip disappears when empty.
3. **People as the proposition.** Principals large (three across, 4:5) from 1024px when every principal has a
   portrait; on phones and tablets, and whenever one is missing, each principal is a ruled entry with a small 4:5
   plate (portrait or serif initials) beside the name, so every name reads within a screen or two and a firm with no
   photographs never shows empty frames. Each reads name, role, area of work, then their own line in italic.
   Colleagues follow as a ruled roster with round faces under a small label. Services name the people who advise on
   them ("Advised by …"). The directory filters people by area of focus, kept in the address.
4. **Italic is a voice** (above).
5. **Paper and sand, no boxes**, ending on sand before a deep footer whose **first line is the firm's regulatory
   disclosure**, set as a serif standfirst rather than small print.

The rail and numbered rows (Bramwell's move) may appear inside sections; they are never the signature.

## Moves by family

| Family | Tenure's move |
| --- | --- |
| `shell.header` | A **regulatory bar** above the bar (legal name, licence wording and registration number at the start; phone and email at the end; desktop only, folded into the menu on phones), then a quiet paper header: serif wordmark, four or five links, one outlined action, an optional quiet "Client login" link. |
| `shell.footer` | Deep claret ground. The disclosure as a serif standfirst beside the wordmark; contact and links in columns; a bottom row with copyright and registration number; a row for required regulatory links. |
| `hero.split` | **The plaque** (signature 1): photograph full-bleed, the deep panel standing on it at the start (or end); optional crossfade of up to three photographs with a pause button. |
| `hero.centered` | The type-only plaque: the panel alone on the deep ground, start-aligned, with a hairline under the eyebrow. |
| `hero.screenshot` | A paper-ground heading over a framed picture of a document or place, the frame a hairline with a sand mat. |
| `intro.page` | Eyebrow, serif page title, lede, breadcrumb; opens on paper close under the header. |
| `stats.row` | **The figures strip** (signature 2): serif figures with their units over captions, each on its own hairline; a linked figure closes on a named destination line and is one target. A link with no words for it is not drawn. |
| `features.grid` | A ruled two-column service list: serif title (turns claret on hover where linked), one sentence, and an **"Advised by"** line naming people. |
| `features.alternating`, `content.media` | A sticky rail heading beside numbered ledger rows; a standfirst beside an evidence column; pictures framed by a sand mat, never rounded. |
| `content.steps` | A numbered ledger of a sequence that ends: an ink rule over each stage (ruled rows on phones), a serif tabular numeral, serif title, **when it happens** under the title (optional), a sentence; no icons. Six stand three across, five three across until 1240px. An optional note under the list holds what qualifies the whole sequence (who decides). |
| `content.cycle` (new) | **The cycle**: the steps' own ledger for a sequence that comes round again, closed by one line that says so: a flat arrow pointing back and the return words in the serif ("Then we begin again…"), with a hairline running on to the end edge; on phones the arrow stands in the numeral column pointing up. No loop, box or tinted track; recurrence is said in words. Use it only where the stages really repeat; a sequence that ends (a claim, a will) is the steps. |
| `team.grid` | Principals large (three across, 4:5 portraits, serif name, role, area of work, an italic motto) when all are pictured from 1024; otherwise, and below 1024, ruled entries with a small 4:5 plate beside the name. Others as a ruled roster with round faces under "Also on the team". An empty list is not published. |
| `team.directory` (new) | **Adviser directory**: segmented focus filter (a select on phones), the chosen focus in the address (`?focus=`), principals first, each person's areas shown; without scripts every adviser is listed. Reads a People collection. |
| `team.profile` (new) | **Adviser profile**: the opening of one person's page. The 4:5 portrait at the start with their qualifications and registration under it; beside it role, name (the page's title), works-on line, their italic motto, a contact ledger whose phone and email are set in the serif and open a call or a message, a button that names them, and a link to their work; then their background. On phones and without a portrait the picture becomes a small plate (or an initials monogram) beside the name, so the number and the button are on the first screen. |
| `testimonials.grid` | One quotation large in serif italic, two smaller beside, each with name and context, and a **required disclosure line** under the set. Kits ship it unused. |
| `faq.list` | A rail heading beside ruled questions, each a disclosure with a thin plus. |
| `data.table` | A ruled table with an optional **level** column (one to three filled bars plus the word) and a notes line beneath for the disclaimer. As a **worked bill** (a fee page's example) it keeps to the reading width, an "In all" group heading stands on an ink rule over the totals, whose amounts are heavier; on phones each row is a ruled entry with its amount on the title's line. |
| `block.download` | **Documents list**: title, purpose, format and size at the end edge, whole row clickable once a file is attached; until then a plain ruled row with a `[size]` placeholder. Each kit lists its own profession's documents. |
| `block.facts`, `contact.details` | **The ledger** (ink top rule, label above value, large serif value for phone and email). |
| `contact.form` | Labels above, square fields, "what happens next" line and a privacy line under the button. |
| `block.disclosure` (new) | A placeable **notice**: general-advice, risk, past-performance, not-a-client-relationship. A label and 15px text under a hairline, adjacent to what it qualifies. |
| `block.registration` (new) | A **registration line**: firm registration wording and number with up to three verification links; placeable on home and on profiles; placeholders flagged for the owner. |
| `cta.banner` | "Start with a conversation": section title, lede, actions, and a contact ledger beside it on sand or deep claret. |
| `pricing.*` | A ruled fee schedule (how the firm is paid), never plan cards; what the fees leave out is a note under the schedule's closing hairline, never a section away. The compare stays ruled; on phones each level is a ruled entry (its checks, what is quoted separately, a short list of what is not included). A fee page reads: who pays, the schedule, a worked bill that adds up from it, the questions (how to stop first), a quote. |
| `blog.*` | Insights: the newest large with a serif headline, then a ruled list with topic, date and author. |
| `logos.strip` | An owner-filled ruled list of providers or memberships as words or marks, never on by default in kits. |
| `tabs`, `media`, `layout`, `block`, `site`, `shop` | Restyled on tokens for portability: hairlines, 2px corners, serif titles; no special move. |

**Not at launch: calculators.** A calculator brings disclosure, accuracy and privacy obligations; it is a capability
for the Builder, recorded as a gap, never a theme component.

## New components

`content.cycle`, `team.directory`, `team.profile`, `block.disclosure` and `block.registration` are Tenure's own. Whether
`block.disclosure` and `block.registration` belong in the shared contract (so Foundation and Bramwell could place
them) is a question for the coordinator; they are built here as Tenure's.

## Collections

- **People** (structured): name (title), role, principal (yes or no), areas (a grouping, so the directory can
  filter), focus line, motto, contact details (office phone and email, each a link), the profile's button (words
  naming them, and where it goes), a link to their work, qualifications, registration and a public-register link,
  portrait (featured image); body is the biography. Entry: `team.profile` (portrait, contact ledger, a button that
  names them, credentials), then their colleagues on sand. Each kit's Contact form asks who the visitor would like to
  speak to. Archive: `team.directory`.
- **Services** (structured, where a kit has them): who it suits, what it covers, how it begins, advised by.
- **Insights** (editorial): articles with an author. Archive: a ruled list looped over the page's own entries, so a topic's archive lists that topic alone; each article links back to every article and to its topic.
- **Documents** are pages with `block.download`, not a collection (the files are owner uploads).

## Kits

Four fictional firms, international formats, no regulator numbers (visible `[placeholders]`), no testimonials,
provider logos or counts. Route plans are written at the top of each kit file.

| Kit | Firm | Distinct structure | Primary action |
| --- | --- | --- | --- |
| `planner` (flagship, default) | Harrow & Lane Planning | Plaque, figures, why-independent rail, principals and roster, services with Advised by, process, contact ledger; adviser directory and profiles; an investment page with a level table and the cycle; fees; disclosures | Arrange a first conversation |
| `private-office` | Calder Private Office | Its home leads with who the office is for (the families, each with the principal they start with), then the people, the year and the philosophy; fewer services, more depth: philosophy, how we are paid (fee schedule), who we are right for (minimums owner-supplied), reporting and review cadence, a client login the owner adds | Request an introduction |
| `risk-broker` | Fairwater Cover | Needs by life stage, cover types, what happens when you claim (a timed sequence that ends on reviewing the cover), business assurance (key person, buy-and-sell), broker versus a single insurer | Review my cover |
| `estate-practice` | Ashby Estates & Trusts | Two doors (plan ahead / someone has died), wills, trusts and administration as steps, executor services, documents to gather, a gentle after-a-death page, fixed fees, a not-a-client-relationship notice on the form | Book a consultation |

## Style variations

| Variation | Brand | Grounds | Use |
| --- | --- | --- | --- |
| **Claret** (default) | `#5f2426` | paper / sand | the theme as designed |
| **Spruce** | deep green-black `#1f3a32` | paper / grey-green sand | firms that want green; checked away from Bramwell's `#174E46` (darker, greyer, on warm grounds) |
| **Graphite** | warm charcoal `#2e2b29`, brass accent for marks on the deep ground | white / stone grey | wealth managers who want neutral |
| **Oxford ink** | deep plum-ink `#3b2a3f` | paper / lilac-stone | an alternative to claret that is still not navy |

No navy default. A dark variation is deferred: the plaque already carries the deep ground, and every component would
need its own dark review.

## How Tenure differs from its three fixed references

Tenure owns this differentiation (one-way): Foundation, Bramwell and Cruet do not adapt to it.

| | Foundation | Bramwell | Cruet | **Tenure** |
| --- | --- | --- | --- | --- |
| Headline face | Fraunces ~480 | DM Sans 600 | Fraunces 560–600 | **Newsreader 400**, card titles serif too |
| First screen | editorial split, framed picture | 7:5 text split with a facts panel | masthead and visit strip | **a solid deep panel standing on a full-bleed photograph** |
| Under the hero | content sections | situations split | menu | **serif figures strip on sand, each on a hairline** |
| People | portrait grid | small team grid | none | **principals large, roster ruled, Advised by on services, filtered directory** |
| Ground | paper, white cards, soft/dark/brand tones | paper + white panels, navy band | cream paper, tan bands, masthead rule | **paper and sand only, no cards; deep claret plaque and footer** |
| Corners | 6/12/22, pill buttons | 4/6/10 | 2–6, 3px buttons | **2px everywhere** |
| Colour | deep green + amber | navy ink, deep green, gold | rust on cream | **claret on paper and sand** |
| Italic | none in particular | none | food notes | **only when a person speaks** |
| Footer | ruled columns, small print | navy | warm brown | **deep claret, disclosure as a serif standfirst first** |

Rejection tests: if a greyscale capture of the flagship's first three sections reads as "Bramwell in a serif"
(text-first split with a facts panel, ruled rail as the main device), "Cruet without the menu" (cream ground, rust
buttons, masthead rule) or "Foundation without the cards" (an editorial split with a framed picture), the
composition is changed. Evidence: `.tmp/handoff/distinctness.md`.

## Research (Ask Google, December 2026) and what was adopted

Queries were generic design questions: private-client and wealth sites, estate practice sites, insurance broker
sites, editorial serif and warm-palette conventions, hero-on-photo and directory accessibility, fee and cycle
presentation, disclosure typesetting.

Adopted:
- Four or five nav links; one next step per screen; a hero that names who the firm is for; no handshakes,
  skylines, gavels, headset operators or couples with tablets.
- Regular-weight editorial serif headings with a sturdy sans for reading; warm off-white with a sand second ground;
  oxblood or deep green replacing heritage blue; hairlines instead of cards and shadows; brand colour kept to actions.
- Serif for isolated figures, sans tabular numerals for tables (so `data.table` and fee schedules are Inter tabular).
- Regulatory information as visible structured elements (the regulatory bar, the footer standfirst, the registration
  block), disclosures at 15px and 4.5:1 next to what they qualify.
- Fee transparency: a ruled fee schedule with what is and is not included.
- A process map with meeting counts and review cadence, each stage with when it happens; the cycle as the same ledger
  closed by a return line (a flat arrow and words), and a sequence that ends as the steps.
- Profiles: identity and contact first, credentials owner-supplied, areas linking back to the filtered directory,
  portraits 4:5 with a high focal point, regulator lookup links on profiles.
- Estate: two doors (plan ahead / someone has died), a calm after-a-death page that separates the first week from the
  months of administration, phased checklists, fixed fees with inclusions and exclusions, a not-a-client-relationship
  notice beside the form.
- Insurance: needs by life stage on the home page with a page per cover type, claims explained step by step with who
  helps, key person and buy-and-sell explained separately, a consultative "Review my cover" action.
- Accessibility: opaque plaque with a minimum, not fixed, height; the photograph a band above the panel on phones; a
  visible pause button with `aria-pressed`; filter as a `role="group"` of `aria-pressed` buttons with a polite count.

Rejected for this theme: AUM, household counts or rankings in the hero (fabricated proof in a kit; the figures strip is
owner-filled and hides when empty); calculators and fee sliders (a Builder capability, recorded as a gap); tinted
callouts with a thick start-edge bar (DESIGN.md anti-pattern 11; disclosures use a hairline instead); sticky
"scope of advice" banners; quote forms in the hero.

### Cross-theme trends (`.tmp/trends/`) classified

| Recommendation | Decision |
| --- | --- |
| Specific subject matter and authorship (3.1) | **Adopt**: people as the proposition, places not stock clichés |
| Typographic identity with a clear reading hierarchy (3.2) | **Adopt**: Newsreader at 400 over Inter, roles not sizes |
| An overview leading into useful depth (3.3) | **Adopt**: figures link to their pages; services to profiles |
| Palettes chosen by meaning (3.4) | **Adopt**: one claret, variations as coherent palettes |
| Motion as a chosen part (3.5) | **Experiment**: the one pausable crossfade; nothing else |
| Rich detail where the visitor verifies (3.6) | **Adopt**: profiles, fee schedule, documents, registration |
| Bounded expressive variation | **Defer**: no dark variation at launch |
| Chat agents, simulated booking, 3D, scroll manipulation | **Reject for this theme** |
| WCAG contrast, reflow, targets, pause | **Already satisfied** by the tokens and components |

## Progress

- **Bar:** 8 (DESIGN.md §7 "crafted").
- **Gate A1 (brief):** approved by the supplied brief, 2026-12-11.
- **Scaffold:** `npm run new-theme -- tenure "Tenure"`, 62 plain components; builds.
- **Gate A2 (foundations):** approved by the supplied brief, 2026-12-11. Sheet: `.tmp/foundations/tenure/`; every
  contrast pair passes.
- **Components:** done. All 62 scaffold components redesigned in Tenure's language, and five of its own:
  `content.cycle`, `team.directory`, `team.profile`, `block.disclosure`, `block.registration`. Every component is captured at 360 and
  1280 and reviewed; `lint:design` reports 0 errors (18 warnings, mostly spacing budgets and the regular weight 400 the
  serif voice is set at).
- **Content:** done. Four kits with route plans in each kit's doc comment: `planner` (Harrow & Lane Planning, the
  default, Claret), `private-office` (Calder Private Office, Graphite), `risk-broker` (Fairwater Cover, Spruce) and
  `estate-practice` (Ashby Estates & Trusts, Oxford ink). Collection layouts for people (profile and directory),
  services (entry and index) and insights (entry and index); Tenure's page layouts beside the six every theme offers;
  patterns; assistant examples; 28 original CC0 sample pictures (12 places, 16 portraits, `media/NOTICE.md`). Every
  regulated fact, fee and registration is a bracketed placeholder for the owner.
- **Distinctness:** passes, in greyscale and palette-swapped, against Bramwell `financial-adviser`, Cruet's restaurant
  kit and Foundation `business`: the plaque, the figures strip and the absence of boxes survive both.
- **Gate B (showcase and kits):** approved by the supplied brief, 2026-12-11. Showcase built and shot at 360 and 1280;
  each kit captured with its header and footer at both widths.
- **Not run:** `npm run builder:check` (no Builder checkout beside this one, and `SITEORIGIN_BUILDER` unset).
- **Open:** the shop components are styled but not seen with a store; the carousel controls and the directory's
  live count are only drawn by a running page, which the capture does not hydrate.
