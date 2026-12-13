# What it took to build fourteen themes

[Make a theme](../CREATION.md) · [Compare the current designs](../THEMES.md) · [Plan the pictures](../IMAGES.md) · [Run a design review](../../.agents/skills/theme-design/SKILL.md)

Start with the [decision you need to make](decisions.md). Read two cases that solve it differently. Open the linked source,
then try the change at the foot of each case. Write down the part worth carrying over **and the condition
under which it fails**. A new theme should have its own answer.

Each case pairs the default kit's Home at desktop and phone sizes with the history of its design and a test
you can try today. The numbers describe the [study snapshot](#how-to-repeat-the-study). Commits touching
several themes count once in each row. Components include the shell. Pages count the pages declared by kits.

| Theme | Default kit | Decision to study | Commits | Components | Kits | Pages | Pictures |
| --- | --- | --- | ---: | ---: | ---: | ---: | ---: |
| [Foundation](services.md#foundation) | `business` | How much of the scene makes a model legible? | 341 | 69 | 3 | 18 | 40 |
| [Bramwell](services.md#bramwell) | `consultant` | How to show an invisible service in two pictures | 162 | 67 | 7 | 48 | 142 |
| [Tenure](services.md#tenure) | `planner` | How someone checks a charge or finds the urgent route | 137 | 82 | 4 | 40 | 45 |
| [Solway](services.md#solway) | `solway-therapist` | Where reassurance gives way to appointment details | 168 | 86 | 6 | 37 | 65 |
| [Purlin](services.md#purlin) | `harbour-plumbing` | How a graphic becomes usable navigation | 159 | 72 | 8 | 53 | 95 |
| [Broadsheet](publications.md#broadsheet) | `review` | How to design an issue and turn criticism into rules | 257 | 70 | 3 | 16 | 31 |
| [Octavo](publications.md#octavo) | `niche-publication` | What moves when the lead story changes | 150 | 71 | 5 | 32 | 61 |
| [Barrow](products.md#barrow) | `alder-thread` | What the shop can promise before a store is connected | 132 | 66 | 5 | 98 | 152 |
| [Stator](products.md#stator) | `saas-product` | How much of a working product fits on a phone | 126 | 72 | 4 | 27 | 40 |
| [Rondo](products.md#rondo) | `branding-agency` | Where a mark becomes evidence of the work | 140 | 76 | 5 | 36 | 112 |
| [Mullion](products.md#mullion) | `mullion-photographer` | When to preserve the frame and what to do with its label | 144 | 73 | 4 | 26 | 187 |
| [Cruet](places.md#cruet) | `juniper-table` | What needs live type on a menu and in print | 142 | 68 | 4 | 36 | 60 |
| [Pavilion](places.md#pavilion) | `charity` | Which facts must follow an event when it moves | 145 | 86 | 5 | 29 | 55 |
| [Waypost](places.md#waypost) | `alder-house` | How one memorable detail leads to a practical choice | 138 | 88 | 6 | 34 | 124 |

## Work to bring forward

Across **2,159 distinct non-merge commits** touching these theme directories, 1,766 touched components,
731 kits, 343 foundations (tokens, fonts, base CSS or contrast), 285 collections, 269 media, 174 page layouts,
148 patterns and 132 variations. The categories overlap. Some commits introduce a whole theme, others one
correction. These counts tell you where to look for dependencies. They cannot tell you how long to budget,
how much to ship or which design is good.

### Draw the page and commission the picture together

**246 of the 269** commits touching media also touched kits. Changing the shot often changes the space
available for type, the words that explain it and the next page the visitor expects. In Purlin the cleaning
kit's heading fits the strip cleared by the squeegee. In Solway the price list descends with the lengths of
hair. Move either picture into a generic rectangle and the idea disappears. Draw the two extremes of the
composition first. Prove the most difficult placement with finished art, a plausible replacement and no
picture before producing the rest of a series. See [the shot list](../IMAGES.md).

### Find the job that survives a change of subject

The [plain scaffold](../../scaffold/README.md) established a starting contract ([`312e9db91`](https://github.com/siteorigin/builder-themes/commit/312e9db91163b583f4aa6721c6c70b4d6506f443)). The finished
themes contain **1,046 definitions, 228 different local component IDs and only 62 IDs common to all fourteen**.
The [Builder requirements](../../shared/builder-requirements.ts) determine what has to fit. The catalogue
also contains 249 page layouts, 262 patterns, 210 collection layouts and 73 named variations.

Ask whether someone inserting this feature on an unrelated site would understand the fields. If the answer is
yes, compare the component with the same job on several themes. If the author would be editing “Owner door
lettering”, keep that idea in [one kit](../../themes/bramwell/kits/consultant.ts). If the words describe a
repeatable financial statement, a [component](../../themes/tenure/components/pricing.statement/) may earn
its place. Try inserting it with the default fields before admiring it in a finished site.

### Prove the editor before multiplying a family

Sections needed consistent padding and height handles ([`0648a27ab`](https://github.com/siteorigin/builder-themes/commit/0648a27ab73727aca2107b95505804495354881d)). Image handles belonged on frames,
and editor markers could alter layout ([`10db7874c`](https://github.com/siteorigin/builder-themes/commit/10db7874ca7db82a3f4397c4a10989ff359df328)). Column widths acquired a single starting value,
with special proportions kept in the kit ([`1517c4f43`](https://github.com/siteorigin/builder-themes/commit/1517c4f438bfa3c35af945b12c20f8cf243ba31f)). A page can look right while the control changes
nothing, jumps on the first drag, or selects a larger box than the picture.

On the first real page, drag a divider a little, then to both ends. Increase section height, change padding,
move a focal point and reset. Switch between the canvas and the export. Make sure a paragraph can keep its
reading width *inside* a widening column ([`6b62bd172`](https://github.com/siteorigin/builder-themes/commit/6b62bd172e4f7b1977f74ca324f9c8f4c037bed6)) and try a grid with fewer items than tracks and
a large gutter ([`106c16c5f`](https://github.com/siteorigin/builder-themes/commit/106c16c5fb637f90a98986b912916c97422701db)). Repeat on another site. Save this as the family's editing test.

### Check one role across distant pages

A type pass reached tabs, prices, timings and metadata ([`e96ea9779`](https://github.com/siteorigin/builder-themes/commit/e96ea9779695d3506cbd0f339f31f05f03e25c47)). An action pass reached chosen
icons, reduced motion and touch targets ([`f9d9fc051`](https://github.com/siteorigin/builder-themes/commit/f9d9fc0512896a0263f828cfd0b9ac08fc7842d5)). Compare the same role in the shell, a section,
a form and a collection entry. When an owner says “everything is shouting”, mark the first thing, second
thing and reference material on each page before changing a size. [Broadsheet's review](publications.md#broadsheet)
shows how to turn that observation into a decision that survives the next page.

### Walk the route after the cover works

A calendar has to lead to the right event after the next edit. A room has to keep its capacity and price
from the listing to the enquiry. A shop has to work without a live store. Try a new record, an empty list
and a direct visit to the detail page. Follow the way back. The same kit may include fixed editorial choices
and live lists. [Decide which should change](../CONTENT.md) before duplicating the facts.

A fixture named `default` can prevent capture by colliding with a generated case
([`c0ce6e26a`](https://github.com/siteorigin/builder-themes/commit/c0ce6e26a2519607852659dcd155005e08d8192b)). Compare expected cases, recorded cases and files. A green capture alone cannot establish
that the state which failed was present.

### Leave room for work after the first complete site

[`1f974b3d1`](https://github.com/siteorigin/builder-themes/commit/1f974b3d1d6d788a64119e9daed7c83e001b4f7d) put all fourteen in the published list. At that merge the themes had **898** component
manifests. At the study snapshot they had **1,046**. The difference in reachable histories contains 1,599
theme-touching non-merge commits, including work on parallel branches. Registry membership tells us what
is eligible for release. It says little about how far a theme can be taken.

For example, giving each kit a sample business name stopped covers from all saying “Studio” ([`78d9b6aa0`](https://github.com/siteorigin/builder-themes/commit/78d9b6aa0b73ef5e4bbeeb8a5e544e416056abdc)).
Two kits that landed alongside that work needed the same treatment ([`1642d3077`](https://github.com/siteorigin/builder-themes/commit/1642d3077e3757e29adcb135872c2fb7171a54d9)). After integrating a
theme branch, compare the actual kit list against the contracts, run [the name check](../../tests/sample-names.test.ts)
and read the covers with their new names.

## What the captures showed

We rendered **69 kits, 530 declared pages, 1,590 page-width combinations** with the shell, sample content
and each kit's shipping look. At 360, 768 and 1280 px, the capture reports recorded no document overflow,
failed pictures or unserved paths. At 360 px they flagged 142 non-prose rectangles smaller than 44 px in at
least one dimension on 47 pages. These are candidates for inspection. The reports include inputs and links
whose labels or extended hit areas may receive the touch. [Purlin's live row test](services.md#purlin)
shows how to settle one.

### Which small boxes actually take a tap?

We re-rendered all 47 flagged pages at 360 px with touch emulation and reduced motion. For each
of the 142 rectangles, scroll the element to the centre, read its `getBoundingClientRect()`, then
sample `document.elementFromPoint(x, y)` at the centre and 21 CSS pixels to either side on both axes.
The nine intersections include four corners. Count the element, its descendants and an associated
label targeting it. We repeated the pass recording each element’s `tabIndex` and whether it or an
ancestor had `aria-hidden="true"`.

| Result in the static render | Count | What to do on the built site |
| --- | ---: | --- |
| All nine points reached the control | 69 | A larger hit area is plausible. Confirm the edge and neighbouring target by touch. |
| Only three or six reached it | 54 | Inspect the alignment. 36 were inputs within labels and 18 were links. A label may extend farther in one direction. |
| None reached it | 19 | All were inputs with `tabIndex` of −1 inside `aria-hidden` containers. Check visibility and intent before treating one as a visitor control. |

Nine points do not establish a continuous 44 × 44 area. Treat the 54 partial results as specific
follow-ups. Compare Broadsheet Review's Letters email links and Stator Developer Tool's Community
links with Purlin's area names and Tenure's labelled options. Try touch, keyboard and neighbouring
controls. A small graphic, a small measurable box and a small active area are different observations.
Keep the measurement warning until you have evidence for the individual case.

<details>
<summary>Recheck the 54 partial results on these 13 pages</summary>

For the first row, run `npm run capture -- --theme broadsheet --starter review --shell --widths 360`
and open `letters--360.png`. Substitute the theme and kit and look for `<page>--360.png` for the others.
Use the shipping look. The counts are per rendered page, so repeated instances may share one implementation.

| Theme | Kit | Page | Links | Inputs in labels |
| --- | --- | --- | ---: | ---: |
| Broadsheet | `review` | `letters` | 2 | 0 |
| Broadsheet | `institute` | `search` | 1 | 0 |
| Tenure | `risk-broker` | `contact` | 0 | 12 |
| Stator | `developer-tool` | `community` | 4 | 0 |
| Purlin | `harbour-plumbing` | `repair-visits` | 0 | 4 |
| Purlin | `circuit-electrical` | `lighting` | 0 | 3 |
| Purlin | `circuit-electrical` | `service-areas` | 4 | 0 |
| Purlin | `oakline-build` | `on-site` | 0 | 4 |
| Purlin | `fieldline-gardens` | `design-and-installation` | 4 | 0 |
| Purlin | `clear-day-cleaning` | `first-clean` | 0 | 4 |
| Purlin | `westside-workshop` | `home` | 3 | 0 |
| Purlin | `westside-workshop` | `drop-off` | 0 | 5 |
| Purlin | `paw-and-comb` | `first-visit` | 0 | 4 |

</details>

### What a capture covers

The fourteen Home pairs take the first 900 CSS pixels of the two outside widths. They show the opening,
including part of the next section where it fits. The catalogue has [its own viewports](../../AGENTS.md#publishing-a-theme).
The counts cover automated measurements across all the pages. They do **not** imply a visual sign-off on
every state, variation, generated archive, entry, checkout, editor or installation. Use the
[interactive audit](../../.agents/skills/theme-audit/SKILL.md) and [Builder checks](../BUILDER.md) for those
other questions.

**One comparison of coverage.** [Pavilion's conference](../../themes/pavilion/kits/conference.ts) gave
`capture` four pages, Home, Venue, Register and Contact. At the same three widths the built-site audit
visited **18 routes**. The other 14 were two indexes, six sessions, four speakers and two programme
categories. Across those 54 page views it logged 100 successful interaction checks, no failures, errors
or warnings. The session page is where a reader can check the speaker. Always ask which tool reached it.

### The same site without pictures

![Pavilion Speakers at desktop and phone widths. The top pair uses portraits and the bottom pair uses initials.](images/pavilion-imports.webp)

The Builder imported Conference twice and exported all 18 routes at 1280 and 390 px. Each run reported
zero errors and two setup warnings, an unconnected contact form and no public URL. A project still
needs those decisions before going live. The first 900 px of Home looked the same with or without
sample photos. On `/speakers/` the [team component](../../themes/pavilion/components/team.grid/TeamGrid.svelte)
kept the name cards and microphones, replacing the portraits with initials on the same ground. The
two-column phone arrangement still works. Check a route that **consumes** the data you removed.
Use [these commands](../BUILDER.md#checking-a-theme-agents-or-before-a-pull-request) and
[try the next edit](../../.agents/skills/theme-rating/references/calibration.md#a-missing-portrait).

## How to repeat the study

The snapshot is [`139de2717`](https://github.com/siteorigin/builder-themes/commit/139de27170cac47f5a50df1989fa7bce41fcb64e). It has 2,548 reachable commits including 178 merges. We used the complete
log, messages and changed paths, examined merge resolutions separately and followed selected changes into
the current sources and renderings. A commit link shows a point in the work. A relative source link follows
the code as it evolves. The advice above and the exercises in each case are design interpretations.

Use a full checkout. The history counts use the fourteen directories in `PUBLISHED_THEMES` at that revision,
including additions and deletions. The fixture `foundation-alt` reuses Foundation. It has no row. Changes
only to the registry, shared tooling or retired themes fall outside these counts. From the repo root in Bash
or Zsh, substitute a particular path to narrow a question.

```sh
rev=139de2717
dirs=(themes/{foundation,broadsheet,octavo,cruet,tenure,bramwell,rondo,barrow,stator,mullion,solway,pavilion,purlin,waypost})
git rev-list --full-history --no-merges --count "$rev" -- "${dirs[@]}"
git log --full-history --reverse --topo-order --no-merges --stat "$rev" -- themes/waypost/
git log --merges --remerge-diff --name-only "$rev" -- themes/
git show 10db7874c -- themes/broadsheet/
git log -p -G 'focal|position' "$rev" -- themes/foundation/kits/business.ts
```

For the current checkout, [the example finder](../../.agents/skills/theme-design/scripts/examples.mjs) reads
the authored packs. Use its kit IDs to run a fresh capture. Check `subject.routes`, `variation`, `caseNames`,
`widths`, `cases` and `notServed` in `measurements.json` and inspect the PNGs at reading size.

```sh
node --import tsx .agents/skills/theme-design/scripts/examples.mjs
node --import tsx .agents/skills/theme-design/scripts/examples.mjs --component hero.split
npm run capture -- --theme foundation --starter business --shell --widths 360,768,1280 --out .tmp/study-business
```

### Before Foundation moved here

[`1dda90f90`](https://github.com/siteorigin/builder-themes/commit/1dda90f9013a69f5ae2f48f5a902cef618b84b78) brought in the Builder's authored copy. That lineage adds 140 non-merge commits touching
`src/catalogue/foundation` through its source revision in the Builder, counted separately. Three useful
regression tests predate the move.

- [A crowded header can fold above phone width](https://github.com/siteorigin/builder/commit/f4cb4022ef6a03cd5cc88571d42a4df22f22d0e8).
  Resize it with the menu open and [keep track of focus](https://github.com/siteorigin/builder/commit/9b383ba940d219e6458869f067b6498fdc00f237).
- [Disable scripting](https://github.com/siteorigin/builder/commit/3f488eb0deba125b1f9511446ef2649b94fd6f00).
  Check that tab content and both billing periods can still be read and that a search box that cannot search
  does not invite input.
- [Print the page](https://github.com/siteorigin/builder/commit/266810cae4f9388d311c9303acd3b0af7bec0d5b).
  A button or status icon may carry information the reader still needs on paper.

```sh
git -C builder log --full-history --no-merges --reverse --oneline f1fe9bd3 -- src/catalogue/foundation
```
