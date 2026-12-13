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
Not a bank, not fintech, not navy, not a law-firm gavel. Stately display serif, flat Precision surfaces
(2px corners, hairlines), no Soft or Material.

## Materials

- **Faces.** **EB Garamond** (variable, with italic, about 470) for every heading, figure, name and quotation, large
  and in sentence case: 72px at display size on a wide screen, 38 to 42px on a phone; **Source Sans 3** for reading,
  labels and buttons. Body 18px, lead to 21px, small 16px (disclosures never go below 15px), eyebrow 17px 600 in
  sentence case. Spruce speaks in **Newsreader** at 400 and Graphite in **Source Serif 4** at 500.
- **Italic is a voice.** Serif italic appears only when someone is speaking: a quotation, an adviser's motto, the
  focus line on a profile. Never for emphasis, never for a whole subheading.
- **Figures.** Proportional figures in prose; tabular figures where numbers stack (tables, fee schedules). Isolated
  figures (the figures strip, a ledger's phone number) are serif; numbers compared in a table are Source Sans tabular.
- **Colour: Oxblood (the theme's own values).** Ivory `#fbf7f0`, linen `#efe5d8` (the one alternate ground), ink
  `#2a1c1a`, muted `#695650`, oxblood `#6a222c` for actions, links, eyebrows and figures, and `#511c24` for the
  plaque, the footer and every deep ground, with `#fbf1e7` on it. No gradients, no navy. Each kit ships in a style
  variation of its own (below).
- **Surfaces: paper and linen, no boxes.** Sections alternate paper and linen. Separation is by ground and hairline,
  never a card or a resting shadow. Shadows exist only for what floats (a menu, a dialog). Most pages close
  on the deep plaque, which stands on the footer of the same colour; the private office closes on a signed letter.
- **The ledger.** Facts, contact details and provider details are a `<dl>` with a 1px **ink** top rule
  (`border.strong`), label above value (beside it on wide screens), hairlines between rows. Ink is the one other rule
  colour, and only as that top edge.
- **Shape.** 2px corners on everything (`radius.sm` = `radius.md` = 2px, `radius.lg` 4px for the one floating
  surface), and round heads on the doors (the planner's footer, the estate practice's Contact). Portraits are
  square-cornered at every size. Buttons are 50px tall, flat, 2px.
- **Space.** Sections 60px on phones to 120px wide (`space.section`); the room inside a plaque is `space.plaque`, and a
  look may engrave a line inside its edge (`border.plaque`); container 1200, reading 700; grid gutter 32px.
- **Motion.** Colour changes at 150ms. One optional slow 2s crossfade of up to three photographs in the plaque hero (no kit uses it),
  with a visible pause button (WCAG 2.2.2), still in the editor, off under reduced motion. Nothing else moves.
- **Imagery.** Places and moments, not handshakes: a quiet office, a street, a landscape, a kitchen table with papers,
  hands on a document. Portraits 4:5, natural light, warm grade, focal point high (50% 20%). Every kit works with no
  pictures: the plaque stands alone on the deep ground, portraits fall back to initials on linen.
- **Voice.** Plain, specific, unhurried. Say how the firm is paid and what happens first. Jargon is translated
  ("fiduciary duty" becomes "a legal obligation to put your interests first"). No superlatives.

## The signature (what survives greyscale and a palette swap)

1. **One sentence, and the thing it is about.** Each kit's home page opens on a plain sentence set very large on a deep
   ground, with its subject shown whole: four pairs of shoes on a path, a violin with a name tied to it, a year of pay.
   The private office opens in type alone, on the list of what a family has to keep track of. No adviser and no office
   on the first screen; they follow it.
   **The plaque** is the material that runs through the rest: a solid panel that names each principal on their portrait,
   stands on a wide photograph, opens some inner pages and closes most of them on the footer. `hero.split` still offers
   it as an opening on a photograph, in five stances: *standing* beside the subject, a full-height *column*, a low *band*
   along the foot of a picture, a *statement* over a panorama, and *doors*, two routes as plaques beside a tall
   photograph. A sixth, *laid*, sets the words straight onto a picture made with room for them (the violin).
2. **Figures under hairlines.** A strip of three or four serif figures, directly under the planner's opening and lower
   down in the private office and the broker, each above its caption on its own hairline. A figure is a term of the
   service with its unit beside it ("2 meetings"), and closes on a line naming the page that explains it ("How we work
   →"), so the strip hands on to the people, the process and the fees. Every figure is owner-supplied; the strip
   disappears when empty.
3. **People as the proposition.** Principals large, three across from a tablet up, and on phones down one edge of the
   screen with their words beside them, when every principal has a portrait, the name and role on a nameplate at the
   portrait's foot; whenever one is missing, each is a ruled entry with a small plate or serif initials, so a firm
   with no photographs never shows empty frames. Colleagues follow as a ruled roster with small square portraits.
   Services name the people who advise on them ("Advised by …"); a single name links to that person. The directory
   filters people by area of focus.
4. **Italic is a voice** (above).
5. **Paper and linen, no boxes**, closing on the plaque and a deep footer whose first line beside the practice's name is
   the firm's disclosure, in plain reading text.

The rail and numbered rows (Bramwell's move) may appear inside sections; they are never the signature.

## Moves by family

| Family | Tenure's move |
| --- | --- |
| `shell.header` | An **information row** on the header's own ground (the office and its hours, or a regulator's wording where it is required on every page; phone and email at the end; desktop only, folded into the menu on phones), then the practice's name large in the serif, four or five links and one outlined action. Light, or deep (Graphite and Spruce kits). |
| `shell.footer` | The deep ground. The practice's name large, the disclosure beside it in reading text, saying it is an example until the owner writes theirs; links and contact in columns; a bottom row with copyright and registration. |
| `hero.split` | **The plaque** (signature 1): five stances and *laid*, at the start or end, deep, linen or ivory, with an optional list of routes. A pale plaque carries its eyebrow on a deep strip. |
| `hero.centered` | The type-only plaque: the panel alone on the deep ground, start-aligned, with a hairline under the eyebrow. |
| `hero.screenshot` | A paper-ground heading over a framed picture of a document or place, the frame a hairline with a linen mat. |
| `hero.routes` | A question across the page over two to four ways on, each a picture of one thing on a shared ground; or one wide picture that holds them all (the planner's shoes on a path), each way on named over its part. Without the picture, a plain list. |
| `hero.holdings` | Type alone: everything somebody has to keep track of in a quiet tone, on two lines, then the sentence that gathers it, as large as its longest word allows. On an inner page the things that page is about are the bright ones, over its title. |
| `hero.year` (new) | **The year, and who pays.** As one line (the broker's Home), pay runs level, drops, and a solid span of cover bridges the gap. As blocks, twelve solid months cross the screen and the ones insurance pays for drop out of the row in the bright colour, each group named in the room the drop leaves; a week of the same blocks opens the broker's Disclosures, on how a complaint is dealt with. The same period in words, the ways in and one action beneath. |
| `hero.jobs` (new) | **Every job, yours and ours**: each job in a piece of work as one solid block, in order; the visitor's stand on the line in the light colour, the firm's drop below it in the bright one, and on phones the row turns on its side. Opens the broker's When you claim: "Three of these are yours." |
| `hero.lines` (new) | **Plain lines**: a few short sentences, one to a line and as large as the page allows, each with what does it beside it; or each smaller than the one before, for things to do in order of how soon they matter. Opens the estate practice's two ways in: three wishes and the document that does each, and the first days after a death. |
| `hero.amended` (new) | **Struck out, and put plainly**: a professional's phrase crossed through by a pen, and under it in large italic what it means at home. Opens the private office's Philosophy. |
| `features.braced` (new) | **Gathered by a brace**: what belongs to a client, large, one thing to a line, and a great brace gathering it into the service that looks after it. The private office's Services. |
| `shell.footer`, four layouts | **A footer for each practice**: a front door with the name and address in it (the planner), a centred letterhead (the private office), an open book of two pages of links (the estate practice), a block to each page (the broker). Under every page of its kit. |
| `contact.form`, layout `doors` | **Where shall we meet?**: each answer to the first question is a round-headed door with its radio button for a doorknob, and the chosen one stands lit. The estate practice's Contact. |
| `team.directory`, `table` | **Round a table**: up to eight people seated across the edge of a drawn table, the invitation laid on it. The private office's People. |
| `data.levels` | What each of two to four choices leaves, drawn as a pair of open pots filled to their level, the amounts in words beneath. |
| `data.months` | One year drawn the same way for every choice: regular pay that stops and starts, and what each policy would pay and in which months, as a run of blocks or a single tall one. |
| `intro.page` | Eyebrow, serif page title, lede, breadcrumb, close under the header. It opens in type (standard, a deep plaque, a large statement), on a picture (a plaque standing on it, a split, a panorama under a statement) or with two or three routes beside the title; a fee page opens compact, the title beside one sentence, so the fees themselves hold the first screen. Each kit opens its pages in its own few ways. |
| `stats.row` | **The figures strip** (signature 2): serif figures with their units over captions, each on its own hairline; a linked figure closes on a named destination line and is one target. A link with no words for it is not drawn. |
| `features.grid` | A ruled two-column service list, or a ledger with one service to a full-width row (title, sentence, people): serif title (turns the brand colour on hover where linked), one sentence, and an **"Advised by"** line naming people, with a small portrait beside the name in the ledger. |
| `features.alternating`, `content.media` | A sticky rail heading beside numbered ledger rows; a standfirst beside an evidence column; pictures framed by a linen mat, never rounded; or a wide photograph with the words on a pale plaque standing on it. |
| `content.steps` | A sequence that ends, as ruled rows led by **when it happens**; no icons, and no numerals in the kits (the plain row and the split can number them). The first step may stand on a deep panel, for a sequence whose beginning is what matters. An optional note under the list holds what qualifies the whole sequence (who decides). |
| `content.cycle` (new) | **The cycle**: a year as ruled rows, each led by its season or interval in the display face, closed by one plain sentence that says it comes round again. No numerals, loop, box or tinted track. Use it only where the stages really repeat. |
| `team.grid` | Principals as portraits with a nameplate standing on the foot, then area of work and an italic motto, when all are pictured; on phones the portraits run down one edge of the screen with the words beside them; otherwise ruled entries with a small plate. Others as a ruled roster under "Also on the team"; one colleague alone takes the whole row. A small practice's own page gives each principal their line, very large, beside a tall portrait that runs to the page's edge; or names only, in the order they stand in a photograph of everyone above. An empty list is not published. |
| `team.directory` (new) | **Adviser directory**: segmented focus filter (a select on phones), the chosen focus in the address (`?focus=`), principals first, each person's areas shown. Or everyone in one unbroken picture the width of the page, where choosing an area lets the others stand back instead of leaving; or by area, each kind of work large with the people who do it beside it. Without scripts every adviser is listed. Reads a People collection. |
| `team.profile` (new) | **Adviser profile**: the opening of one person's page. The 4:5 portrait at the start with their qualifications and registration under it; beside it role, name (the page's title), works-on line, their italic motto, a contact ledger whose phone and email are set in the serif and open a call or a message, a button that names them, and a link to their work; then their background. On phones and without a portrait the picture becomes a small plate (or an initials monogram) beside the name, so the number and the button are on the first screen. |
| `team.introduction` (new) | **Adviser introduction**: one person’s page, opened by what matters most about meeting them. *Names* stands the portrait between given and family name; *Number* makes the telephone number the largest thing on the page and saves the person to a phone’s contacts; *Office* keeps everyone listed down a deep column, the open person marked; *Story* opens on the biography with the portrait set into it. Each kit uses its own. |
| `content.checklist` (new) | **The list to gather**: each thing’s name at display size beside a box to tick, what counts as it at the end of the line. Ticking sends nothing. It prints with empty boxes. As a filed sheet it is paper from somebody’s own file: a tab, two punched holes and a rule under every line. |
| `testimonials.grid` | One quotation large in serif italic, two smaller beside, each with name and context, and a **required disclosure line** under the set. Kits ship it unused. |
| `faq.list` | A rail heading beside ruled questions, each a disclosure with a thin plus; or, for three or four short answers, every answer in view in columns. |
| `data.table` | A ruled table with an optional **level** column (one to three filled bars plus the word) and a notes line beneath for the disclaimer. As a **worked bill** (a fee page's example) it keeps to the reading width, an "In all" group heading stands on an ink rule over the totals, whose amounts are heavier; on phones each row is a ruled entry with its amount on the title's line. As **steps**, a charge made in bands is drawn: each band as long as its amount, its rate very large, so a fee that falls as the portfolio grows is seen to fall. |
| `block.download` | **Documents list**: title, purpose, format and size at the end edge, whole row clickable once a file is attached; until then a plain ruled row. Each kit lists its own profession's documents. |
| `block.facts`, `contact.details` | **The ledger** (ink top rule, label above value, large serif value for phone and email). |
| `contact.form` | Labels above, square fields, a privacy line under the button, and what to leave out as a hint on the message field. The introduction stands beside the form, on a plaque, or over a wide form; or the form leads: its first question large across the page, a letter to fill in, or its choices ruled as a table. Not connected, it says so in a quiet line that carries the direct telephone and email. |
| `block.disclosure` (new) | A placeable **notice**: general-advice, risk, past-performance, not-a-client-relationship. A label and 15px text under a hairline, adjacent to what it qualifies. |
| `block.registration` (new) | A **registration line**: firm registration wording and number with up to three verification links; placeable on home and on profiles; on a sample site it says plainly that the firm is a demonstration and what to check about a real one. |
| `cta.banner` | **The closing plaque**: section title, lede, actions and a contact ledger on a deep panel that stands on the section's foot and meets the footer; compact on a short page. With a portrait, the person the visitor would speak to fills the panel's start, and the invitation is theirs. As a **letter** it is a light sheet: the contact facts are its letterhead, and a principal signs it under a small portrait. As a full band it marks a decisive route (the broker's claim call, the planner's first hour). |
| `pricing.*` | A ruled fee schedule (how the firm is paid), never plan cards; or the stages side by side, each led by its fee; what the fees leave out is a note under the schedule's closing hairline, never a section away. The compare stays ruled; on phones each level is a ruled entry (its checks, what is quoted separately, a short list of what is not included). A price list may also stand as a summary, its heading very large beside its prices, two meeting as facing fields (you pay, the estate pays). A fee page reads: the one thing that decides the fee, the schedule, a worked example that adds up from it, the questions (how to stop first), a quote. |
| `content.text` | A page of a letter: the heading in the margin, the text in one column. As a **statement** its first paragraph is the section, very large, the bold words marked by colour: the planner's fees in one spoken sentence. |
| `blog.*` | Insights: the newest large with a serif headline, then a ruled list with topic, date and author. |
| `logos.strip` | An owner-filled ruled list of providers or memberships as words or marks, never on by default in kits. |
| `tabs`, `media`, `layout`, `block`, `site`, `shop` | Restyled on tokens for portability: hairlines, 2px corners, serif titles; no special move. |

**Not at launch: calculators.** A calculator brings disclosure, accuracy and privacy obligations; it is a capability
for the Builder, recorded as a gap, never a theme component.

## New components

`content.cycle`, `content.checklist`, `data.levels`, `data.months`, `features.braced`, `hero.amended`, `hero.holdings`, `hero.jobs`,
`hero.lines`, `hero.routes`, `hero.year`, `team.directory`, `team.profile`, `team.introduction`, `block.disclosure` and
`block.registration` are Tenure's own. Whether
`block.disclosure` and `block.registration` belong in the shared contract (so Foundation and Bramwell could place
them) is a question for the coordinator; they are built here as Tenure's.

## Collections

- **People** (structured): name (title), role, principal (yes or no), areas (a grouping, so the directory can
  filter), focus line, motto, contact details (office phone and email, each a link), the profile's button (words
  naming them, and where it goes), a link to their work, qualifications, registration and a public-register link,
  portrait (featured image); body is the biography. Entry: `team.introduction`, in the arrangement
  each kit has chosen (contact details, a button that names them, credentials, their colleagues). Each kit's Contact form asks who the visitor would like to
  speak to. Archive: `team.directory`.
- **Services** (structured, where a kit has them): who it suits, the facts, who does the work and an invitation in their
  name. The entry shows that person's portrait and name beside the facts and ends on their portrait, with a button that
  writes to them. Each kit has its own entry and index layout. The indexes: the planner sets a decision that belongs to two services between their names, the private office lists what each service looks after, the estate practice asks each service's question, and the broker draws its cover across a year. A kit makes its People before its Services, because an entry
  can only link to one that exists.
- **Insights** (editorial): articles with an author. Archive: a ruled list looped over the page's own entries, so a topic's archive lists that topic alone; each article links back to every article and to its topic.
- **Documents** are pages with `block.download`, not a collection (the files are owner uploads).

## Kits

Four fictional firms, international formats, no regulator numbers (a labelled example in ordinary words), no testimonials,
provider logos or counts. Route plans are written at the top of each kit file.

| Kit | Firm | Look and first screen | Distinct structure | Primary action |
| --- | --- | --- | --- | --- |
| `planner` (flagship, default) | Harrow & Lane Planning | **Claret**: "Where do you want to get to?" across a garnet ground, over four pairs of worn shoes on a stone path that runs into the distance, a child’s nearest and slippers farthest, each pair a way in; no adviser and no table; light header; pages open on a plaque | Figures, principals and roster, a service ledger, why independent on a street photograph, the first hour; portfolios with a level table, everyone in one picture on People, the fees said in one sentence and one couple's year said in another on claret, illustrated articles, the disclosures as six questions answered on one sheet; Contact starts with the visitor's own question, written large on garnet; Insights are the choices people weigh (Savings or pension), each guide opening on a drawing of what either leaves | Arrange a first conversation |
| `private-office` | Calder Private Office | **Graphite**, dark: type alone, gold on black: two lines of what a family has to keep track of, then "One office for all of it." very large over two lines; dark header; pages open in split and type, Philosophy on a portrait rising out of the graphite, then read on a light sheet | Who the office is for, the people, why it stays small, the year by its seasons; three questions of fit, reporting, principals in their own words, a fee drawn as three falling bands; answers in view, articles on a letter's sheet, and every page closed by a letter signed by a principal; each service opens on the home page's list with what it looks after in bright gold; Contact is a letter to fill in; Insights are letters, each led by a sentence as people say it and the words that were left out | Request an introduction |
| `risk-broker` | Fairwater Cover | **Spruce**: no photograph: "When sick pay stops" over a year drawn as one line of pay that drops, and a solid span of income protection across the gap; deep green header | The claim call straight under the opening, the brokers, life stages, kinds of cover; business protection; broker or insurer as two facing sheets, the insurer's pale and the broker's deep; the brokers in one photograph with their names under it; Cover drawn as one year in which Sam falls ill, with what each policy would pay and when, and a year of its own on each cover's page; Disclosures opens on a complaint answered in five working days; Contact opens on the claim line | Review my cover |
| `estate-practice` | Ashby Estates & Trusts | **Oxford ink**: a violin across the whole page with a name tied to it, and two broad routes along its foot; pages open on statements, panoramas and lists of what to do | The people, how a will is made, wills, trusts and administration, what to read first; a planning-ahead page behind the first route, a gentle after-a-death page, executor services, documents as two sheets from a file, people listed by the work they do, fees divided by who pays them; each service is the question it answers (Who gets what?), and Contact begins with where to meet, as four doors | Book a consultation |

No two kits share a look, a ground, a stance or an order of sections.

## Style variations

| Variation | Plaque | Grounds | Display face | Use |
| --- | --- | --- | --- | --- |
| Tenure's own values | oxblood `#511c24` | ivory / linen | EB Garamond 470 | a new site started without a kit |
| **Claret** | garnet `#7a182e` | cream / rose linen | EB Garamond 550 | `planner` |
| **Spruce** | `#173a31` | pale grey-green / sage | Newsreader 400, the widest inset and section air | `risk-broker` |
| **Graphite** | `#171719`, a brass line and brass buttons `#f2d396` | dark: `#232325` / `#303034` | Source Serif 4 500 | `private-office` |
| **Oxford ink** | aubergine `#2c1636` | lilac-white / lilac | EB Garamond 400, larger statements | `estate-practice` |

No navy.

## How Tenure differs from its three fixed references

Tenure owns this differentiation (one-way): Foundation, Bramwell and Cruet do not adapt to it.

| | Foundation | Bramwell | Cruet | **Tenure** |
| --- | --- | --- | --- | --- |
| Headline face | Fraunces ~480 | DM Sans 600 | Fraunces 560–600 | **EB Garamond 470, large**, card titles serif too |
| First screen | editorial split, framed picture | 7:5 text split with a facts panel | masthead and visit strip | **one large plain sentence on a deep ground, with the thing it is about** |
| Under the hero | content sections | situations split | menu | **the people, who the office is for, the claim call, or serif figures on hairlines** |
| People | portrait grid | small team grid | none | **principals large, roster ruled, Advised by on services, filtered directory** |
| Ground | paper, white cards, soft/dark/brand tones | paper + white panels, navy band | cream paper, tan bands, masthead rule | **paper and linen only, no cards; deep plaque and footer** |
| Corners | 6/12/22, pill buttons | 4/6/10 | 2–6, 3px buttons | **2px everywhere** |
| Colour | deep green + amber | navy ink, deep green, gold | rust on cream | **oxblood on ivory and linen** |
| Italic | none in particular | none | food notes | **only when a person speaks** |
| Footer | ruled columns, small print | navy | warm brown | **the plaque's own colour, the disclosure first beside the practice's name** |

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
- Regular-weight editorial serif headings with a sturdy sans for reading; warm off-white with a linen second ground;
  oxblood or deep green replacing heritage blue; hairlines instead of cards and shadows; brand colour kept to actions.
- Serif for isolated figures, sans tabular numerals for tables (so `data.table` and fee schedules are Source Sans tabular).
- Regulatory information as visible structured elements (the header's information row, the footer's
  disclosure, the registration block), disclosures at 15px and 4.5:1 next to what they qualify.
- Fee transparency: a ruled fee schedule with what is and is not included.
- A process map with meeting counts and review cadence, each stage with when it happens; the cycle as the same ledger
  closed by a return line in words, and a sequence that ends as the steps.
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
| Typographic identity with a clear reading hierarchy (3.2) | **Adopt**: a large display serif over a plain sans, roles not sizes |
| An overview leading into useful depth (3.3) | **Adopt**: figures link to their pages; services to profiles |
| Palettes chosen by meaning (3.4) | **Adopt**: one deep colour to a look, variations as coherent palettes |
| Motion as a chosen part (3.5) | **Experiment**: the one pausable crossfade; nothing else |
| Rich detail where the visitor verifies (3.6) | **Adopt**: profiles, fee schedule, documents, registration |
| Bounded expressive variation | **Adopt**: Graphite is dark; each look has its own face, inset and air |
| Chat agents, simulated booking, 3D, scroll manipulation | **Reject for this theme** |
| WCAG contrast, reflow, targets, pause | **Already satisfied** by the tokens and components |

## Progress

- **Bar:** 8 (DESIGN.md §7 "crafted").
- **Gate A1 (brief):** approved by the supplied brief, 2026-12-11.
- **Scaffold:** `npm run new-theme -- tenure "Tenure"`, 62 plain components; builds.
- **Gate A2 (foundations):** approved by the supplied brief, 2026-12-11. Sheet: `.tmp/foundations/tenure/`; every
  contrast pair passes.
- **Components:** done. All 62 scaffold components redesigned in Tenure's language, and sixteen of its own (above).
  Every component is captured at 360 and 1280 and reviewed; `lint:design` reports 0 errors (68 warnings, mostly
  spacing budgets and the regular weight 400 the serif voice is set at).
- **Content:** done. Four kits with route plans in each kit's doc comment: `planner` (Harrow & Lane Planning, the
  default, Claret), `private-office` (Calder Private Office, Graphite), `risk-broker` (Fairwater Cover, Spruce) and
  `estate-practice` (Ashby Estates & Trusts, Oxford ink). Collection layouts for people (profile and directory),
  services (entry and index) and insights (entry and index); Tenure's page layouts beside the six every theme offers;
  patterns; assistant examples; 45 original CC0 sample pictures (`media/NOTICE.md`). Every
  regulated fact, fee and registration is labelled an example, in ordinary words, for the owner to replace.
- **Distinctness:** passes, in greyscale and palette-swapped, against Bramwell `financial-adviser`, Cruet's restaurant
  kit and Foundation `business`: the plaque, the figures strip and the absence of boxes survive both.
- **Gate B (showcase and kits):** approved by the supplied brief, 2026-12-11. Showcase built and shot at 360 and 1280;
  each kit captured with its header and footer at both widths.
- **In the Builder:** the four kits and the showcase publish with sample pictures, 93 pages, none failed (2026-12-13).
- **Open:** the shop components are styled but not seen with a store; the carousel controls and the directory's
  live count are only drawn by a running page, which the capture does not hydrate.
