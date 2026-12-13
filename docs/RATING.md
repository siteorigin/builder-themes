# How good is this theme for someone starting a site?

Use [theme-rating](../.agents/skills/theme-rating/SKILL.md) for a consistent assessment at a named revision.
A **site kit** is one complete starting website, including its chosen look, shell, pages and data. Rate it
for the business it promises to serve. A **theme** is the pack that supplies those sites, components,
layouts, styles and working material. Rate it for how well people can make many sites of their own.
A `.sopack` is how the theme travels. It gets no separate design score.

| Question | Evidence | Decision |
| --- | --- | --- |
| Can this surface be improved? | A global `/design-review` against a [specialist brief](../.agents/skills/theme-design/references/review-brief.md), or the local [component rubric](DESIGN.md#7-measuring-it-the-review-rubric) | Which specific change to make and recheck |
| Could this business use this kit tomorrow? | The entire journey, an import and ordinary edits | A kit mark out of 10 and its best use |
| How strong and useful is the pack? | All its kit marks, an assessment of the system, and five business tasks | One theme mark out of 10, its range and its limits |

These scores answer different questions. A review of a header can reveal a failed keyboard path in five
kits. Fix it and revisit the five paths. Averaging the header's scores over rounds would tell us nothing
about the value of those sites.

## Fix the test before seeing the result

This is **rubric v1**. Keep the dimensions, weights, checks and business tasks fixed across themes. The
brief supplies concrete tests. At [spec time](CREATION.md#write-the-spec), give every kit a one-line goal
that names the visitor, the fact they need, where they go next and an edit an ordinary owner will make.
Write down the promise of the theme as a whole and one adjacent business to try. Freeze these in the
brief for this comparison. For an existing site derive them from the authored offer and mark any inference.

For a workshop kit, a visitor must find the next evening class, compare fee and materials and reach the
right enquiry. Its owner moves the class, replaces the wide photograph with a portrait and removes the
last available date. A site for a ceramics tutor is an adjacent use. The goal specifies what to try.
It cannot waive a difficult dimension or add bonus points for the motif the author likes.

### Collect comparable evidence

1. Record theme ID, version, commit, Builder pin and the environments checked. Work on a committed snapshot
   for a final mark. Use the [live inventory](../.agents/skills/theme-design/scripts/examples.mjs) to list
   kits, the default, variations and routes. Set aside the old rating, order in the gallery, number of
   review rounds and effort spent. Start each judgement with the work on screen.
2. For **every kit in scope**, inspect its opening as a gallery choice and every authored page with the
   shell at 360, 768 and 1280 px in the shipping look. Read the whole Home, a demanding inner page and
   a quiet end page at reading size. Audit the generated site, visit each distinct kind of generated
   route, complete the visitor's task using a phone and keyboard and return from a deep link. If the site
   is a single page, use its opening, decision and ending. Record exact routes and states.
3. Import into the [Builder](BUILDER.md) with sample images and without them. Repeat the owner's edit
   on a real project. Use a doubled title, remove an optional field, replace the lead picture with one
   of the other orientation, change the navigation and inspect the export. For a list, also try one,
   many and no results. For a static site try removing or moving a whole section. Record what needed
   custom code, bespoke artwork, a connected service or the original author.
4. For a **theme** also examine the showcase, Insert defaults and shared surfaces. Take the default
   kit through every named variation and base. Include a different kit with demanding content on
   the most different ground. Recompose an inner page from blank, try the adjacent business and the
   [business tasks](#business-reach). Test native and foreign components in both directions with
   [real hosts](../.agents/skills/theme-design/references/captures.md). Check the applicable theme
   contract, accessibility and ship checks. A rating exercise complements the full pre-release checks.
5. For each criterion cite a route or component, look, width, state or owner operation, observed result
   and the specific shortcoming that kept it from the next mark. A successful automated check supports
   only what it tested. A missing check stays **unrated**. Narrowing an assessment to one complete kit
   is useful when the rest of the theme is unavailable.

### Conditions for a final mark

Record these once across the requested scope. For a theme, link to results for **each kit** and shared
system. Give the failing case and its owner. Keep observations for a blocked card and withhold the
overall mark until the same case has been rechecked. An incomplete card has no automatic zero.

| Check | What must hold |
| --- | --- |
| `access` | The task works with keyboard and touch. Names, focus, contrast, motion and reflow hold. Resolve small-target flags by trying the actual hit area. |
| `honesty` | Claims and proof are supported, rights are accounted for, a visitor can tell what needs connecting and there is no pretence of a completed action. |
| `operation` | The site loads, travels between the promised destinations and exports without a broken route, missing asset or serious runtime fault. For a theme the shared contracts also hold. |
| `owner` | A real import and edit survive save and export. A supported edit cannot lose the user's work or require repairing source to restore a usable site. |

For example, an unconnected form warning needs a decision. Check what an owner is told and what a visitor
can actually do. A visible alternative contact route and explicit setup instructions can be appropriate.
A fake success message blocks the mark. So can a [stale promise after an edit](research/places.md#move-the-keynote-once). A poorly chosen crop that still leaves a meaningful image belongs
under editing. A required instruction lost in the crop blocks access.

## Mark each site kit

Use **whole numbers** for each judgement. Pick the highest band supported by the weakest relevant state
on the promised journey. Within a band, choose the lower number when the problem recurs. A strong
desktop cover cannot compensate for a phone layout that needs a different composition.

| Mark | Anchor for all qualitative rows |
| ---: | --- |
| 0 | The quality is absent in a tested case. Check for a blocker first. |
| 1–3 | The author would have to rebuild a substantial part. Name the missing job. |
| 4–5 | A prepared demo works in its best state, but generic or fragile decisions repeat. |
| 6 | The job works conventionally. There is still an obvious design or editing improvement. |
| 7 | Deliberate and useful in ordinary use. One important correction remains in a harder case. |
| 8 | Crafted across the tested range. The remaining changes are local refinements. |
| 9 | Exceptional, with only a specific small improvement left after attempting to disprove it. |
| 10 | The reviewer tried an adverse case and cannot identify a worthwhile improvement. Record the attempted counterexample. |

| Criterion | Weight | A 6 looks like | Evidence for 9 or 10 |
| --- | ---: | --- | --- |
| `design` | 25% | Readable, consistent pages with a conventional opening. Internal pages lose the idea. | The gallery promise survives a full scroll. Type, art, spacing, reflow and focal point give distinct roles to opening, list, detail and ending. |
| `journey` | 25% | The question is answered after hunting. A visitor has to retrace steps. | The right facts appear at each decision. Deep links, empty states, next action and return all work in context. |
| `content` | 15% | Credible but interchangeable copy and art. The owner must supply much of the explanation. | Specific, coherent copy, data and pictures do different jobs. Price, date, availability, identity and links agree across surfaces. |
| `editing` | 20% | The prepared version is appealing. Replacing the name, crop, list or optional section takes manual rearranging. | Normal inputs and removals preserve hierarchy and usefulness. The owner knows what to replace and one fact needs one edit. |
| `interaction` | 15% | Controls function, with a rough transition or a confusing change of context. | Every meaningful state is clear and stable by touch, pointer and keyboard, including reduced motion, errors and recovery. A quiet site can excel through its navigation alone. |

For each kit use the weighted sum divided by 100. Rate the kit on what its business needs. A photographer
need not run a store. A beautiful gallery with no usable way to enquire can still fail its brief.

## Mark the whole theme

| Criterion | Weight | A 6 looks like | Evidence for 9 or 10 |
| --- | ---: | --- | --- |
| `identity` | 25% | A palette and face unify the demos. Outside Home, defaults do most of the work. | The design has a recognisable idea at gallery scale, on quiet pages and in everyday Insert components. Different kits express it differently. State what you would keep in a redesign. |
| `flexibility` | 15% | An owner can reorder existing sections, but a new arrangement needs repeated workarounds. | Existing contracts, slots, patterns and collection layouts can express another hierarchy or task with ordinary edits. Demonstrate a new page and a mixed-theme placement. |
| `adaptability` | 15% | A variation changes paint. New names, art, type size or content density need careful repair. | The same structure retains hierarchy across new brands, type lengths, art, missing data, light and dark grounds where offered, and changing viewport. Show a stress case and reset. |
| Business reach | 10% | Use the fixed five tasks below. | Show the end-to-end routes and how much work each took. |
| Site kits | 35% | Use the actual kit results below. | Report every kit, including ties and the weakest example. |

**Flexibility** asks whether the owner can build a different thing. **Adaptability** asks whether the
same thing holds up when its material changes. A new two-column schedule made from existing controls
is evidence for the first. Preserving the time and speaker relationship after doubling all the names
is evidence for the second. A high component count proves neither.

### Business reach

List the distinct business types actually demonstrated and one route per type. Report this count with the
score, grouping cosmetic reskins together. Separately score five common **jobs** to avoid giving eight
similar service kits eight votes. For each row award **2** for a working path already offered by a kit,
**1** for a working path you actually assembled with the theme's own material in the editor, **0** for a
tested gap that needs new code, a new component or extensive redesign. Record the gap. If you did not
try the task, leave it open. A single kit can support multiple jobs if each has its own evidence.

| Job | Try to do this |
| --- | --- |
| `service` | Identify a relevant service or place, its scope and how to enquire, book or visit. |
| `catalogue` | Compare offers or products, check a detail or condition and reach an accurate order or enquiry path. |
| `portfolio` | Browse distinct pieces of work, inspect one with context and return or commission similar work. |
| `publication` | Discover a dated or categorised item, read it and reach related material or its index. |
| `programme` | Choose an event, session or activity, establish when and where it happens and how to take part. |

Sum these five rows to get 0–10. Distinct business types and jobs are different measures. Purlin's
[trade sites](research/services.md#purlin) are a good test of service depth. Pavilion's
[conference](research/places.md#pavilion) supplies a programme task. Neither the tags nor a list of
kits proves the rest. A specialist can earn excellent kit marks and a clearly explained narrower reach.
The full difference between zero and ten on breadth is one point on the theme.

### Calculate the result

Give half the kit contribution to the mean of all kit marks, a quarter to the **declared default** people
meet first and a quarter to the weakest. The default and weakest are included in the mean. If they
coincide both weights apply. With one kit the blend equals that kit. Adding lookalike demos yields no
points for quantity.

```text
kit blend = (default + 2 × mean + minimum) / 4
theme     = (25 × identity + 15 × flexibility + 15 × adaptability
             + 10 × business reach + 35 × kit blend) / 100
```

Keep full precision until the final result. Round once to hundredths, half up. The calculator also
displays the mean and blend to two places. It uses the exact values internally. The decimals make the
calculation reproducible. They do not establish a designer's ability to distinguish hundredths.

**Worked arithmetic.** These are synthetic inputs from the [test](../tests/theme-rating.test.ts). In
criterion order an example studio has 9, 9, 8, 8, 9 and scores 8.65. Its classes kit earns 7 throughout.
Its shop earns 9 for design and 8 elsewhere, giving 8.25. The studio is the default. The mean is
about 7.966667 and the blend about 7.895833. With 9 for identity, 8 for flexibility and adaptability and reach 2 + 1 + 2 + 1 + 1, the
theme scores **8.11**. Rounding the blend to 7.90 first would give 8.12. The first place to investigate
is the classes kit. The evidence must explain why it fell short.

## Keep judgements comparable

- **Calibrate on the same tasks.** Before comparing themes, have reviewers try the same
  [practice cases](../.agents/skills/theme-rating/references/calibration.md). Agree what qualifies as a
  working path. Rate independently before revealing prior results. Record when there was one reviewer.
- **Resolve disagreements from evidence.** Reopen any disputed blocker, business task, difference of two
  or more on a row or more than 0.5 overall. Compare the exact state, use the same input and settle one
  evidence-backed row at a time. If the conflict persists, keep both observations and withhold the disputed
  mark. Do not average away a broken path.
- **Improve and re-rate.** Give the worst consequential finding to [theme-design](../.agents/skills/theme-design/SKILL.md).
  Keep the scope constant across review rounds. After a fix, recapture the changed route and its consumers,
  check the previous weakest case and one control. Start a fresh card for the delivered revision, carry
  forward only verified unchanged evidence and explain every moved mark. Separate a change in kit mix from
  a design improvement. An unscored final recapture earns no automatic increase.
- **Keep the baseline honest.** Change weights or task definitions only under a new rubric version.
  Re-rate comparisons on the same version. The existing [editorial priorities](../catalogue/editorial.json)
  predate this method. They are neither calibration targets nor retrospective v1 results.

## Record and publish separately

Use the [scorecard and report](../.agents/skills/theme-rating/SKILL.md) for a rating. Keep working cards
and captures local. For a new theme, summarise the revision, rubric, evidence, per-kit results, trade-offs
and outstanding checks in the handover. Preserve a durable rationale with any proposed editorial change.

The [editorial file](../catalogue/editorial.json) carries **one theme rating** per published theme.
Both the [web gallery](../catalogue/site/page.ts) and Builder use the signed index for ordering.
The number is in the index even though the gallery shows only the order. Keep research notes and
per-kit results in the review report. Use the following procedure only for an authorised catalogue change.

1. For an existing theme change only its `rating` (0–10) and retain `launchedAt` exactly. A better score
   does not make a theme newer. Check the diff for changes outside that one field.
2. When adding a finished theme to `PUBLISHED_THEMES`, include its rating and an agreed launch instant
   in UTC (`launchedAt`, for example `2026-12-12T04:32:15Z`). Do not create an entry while it is in
   progress. Resolve any blocked result or missing launch decision before proposing publication.
3. Check [editorial coverage and sorting](../tests/catalogue-site.test.ts) and
   [index behaviour](../tests/catalogue.test.ts). Record the rubric version, assessment revision,
   any difference between recommendation and editorial choice, and its reason in the change description.
4. The [publisher](../scripts/catalogue-run.ts) applies reviewed values on a publish or renewal.
   Re-rating needs no theme release or Worker deploy. Verify the next signed index when that is part of
   the request. Keep featured selections, launch dates and kit debut history separate.

A rating request alone changes no editorial data and never dispatches a release or deployment.
