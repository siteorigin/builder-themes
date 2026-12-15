---
name: theme-page
description: >-
  Create or improve a SiteOrigin Studio theme's page, kit, pattern, page layout, collection, connected
  list, navigation, sample imagery or variation. Use when the job is a specific site or journey within a
  theme, including the content stage of a new theme. Covers composition, copy, data, pictures and links.
---

# Build a page people can use and edit

Work inside the target theme. Read [CONTENT](../../../docs/CONTENT.md), its [design entry](../../../docs/THEMES.md),
`BRIEF.md`, relevant `REVIEW.md` decisions and the target kit, including helpers. Use the caller's branch
and scope. A change to one kit can start here without scaffolding a theme.

## Name the purpose and destination

Write the visitor's first question and the next useful action in plain words. Sketch the path both from
Home and from a direct visit. Describe the information that will change after launch and who can change it.
For a redesign, capture the current page with header and footer and test its incoming and outgoing links.
Keep a small working table for a multi-page change.

| Route or item | Question | Next real destination | Source of truth | State that would break it |
| --- | --- | --- | --- | --- |
| Conference Home | What is on when I can attend? | Session entry | Sessions sorted by start | A date moves to the other day |
| Session | Who is speaking? | Linked speaker | Referenced entry | Speaker removed or no portrait |
| Registration | What happens if I ask? | Actual provider or clear set-up state | Site configuration | No provider connected |

See the [Pavilion example](../../../themes/pavilion/kits/conference.ts). Choose the right authored unit.

- **Kit page** for one business and path. Give `kitPage` its unique key, valid route, title and either a
  reusable layout or its own tree. Decide whether it belongs in the menu and whether it shows the shell.
- **Pattern** for a reusable section arrangement. **Page layout** for a reusable route starting point.
  Try insertion in an unrelated project missing the linked page. Keep sample names out of permanent text.
- **Collection and entry or archive layout** for repeated records. Connect lists that owners expect to
  change together. Fixed editorial selections are legitimate when the brief explains how to update them.
- **Kit** for a complete site. Establish a distinct business, unique `sampleSiteName`, Home at `/`, header,
  footer, pages, collections, starting variation, search copy, `siteTypes` and accurate tags. Use a
  **variation** for a different token treatment across the same structure.

## Compose in the actual site

1. List the sections in reading order. For each, name the question, ground, start edge, heading rank and
   action. Combine adjacent sections doing the same job. Keep one clear priority per decision. A passive
   section can end without a button. Compare [two editorial openings](../../../docs/research/publications.md)
   and [three kinds of venue](../../../docs/research/places.md).
2. Sketch the first screen and the hardest inner page at 360 and 1280, with the live shell. At 768 check
   where the composition must change. Write the actual headline and longest necessary label. Plan how
   the next section enters, where facts stay together and where the visitor can go back.
3. Follow [IMAGES](../../../docs/IMAGES.md) for a shot list and a first proof, including the replacement
   and image-free layout. Where pictures depend on each other, follow
   [the worked example](../../../docs/IMAGES.md#when-the-pictures-tell-one-story): render the sample art,
   ordinary photos with a portrait, and no pictures with a longer heading, through the next action at 360
   and 1280, and give the owner a simpler composition from existing variants or sections.
   Match prices, names, dates, captions, visible marks and claims across the site.
   A button promising a booking needs a real booking destination. For an enquiry, say what is requested.
   Never manufacture evidence, scarcity or a working integration.
4. Use `b.place` with sparse props. Pair labels with real links and use the DSL's page, collection and
   media references. Give one-off compositions meaningful editable elements. Reach for
   [theme-component](../theme-component/SKILL.md) when the same job needs repeatable fields or behaviour.
   Decide framing and proportion at the placement when they depend on that subject.
5. Put reused facts in one place. A shared TypeScript helper only seeds the project. For live data, trace
   entry → query → mapped fields → link → entry layout. Check sort, filters, limit, draft visibility,
   empty copy, neighbouring records and return paths. Follow [connections](../../../themes/pavilion/connections.ts)
   into [layouts](../../../themes/pavilion/collections/conference.ts). Edit the date once and look for both the new and old values. See
   [the exported keynote](../../../docs/research/places.md#move-the-keynote-once).
6. Register new items through their folder's index and `content.ts`. Update defaults, search descriptions,
   guidance and assistant examples that depend on the page. Look up affected kits with
   `node --import tsx .agents/skills/theme-design/scripts/examples.mjs --theme <id>`.

## Verify the journey

Use [theme-design's review brief](../theme-design/references/review-brief.md) and
[capture plan](../theme-design/references/captures.md). Keep proof on the exact page, underneath the
actual shell and in the intended look. These are runnable examples.

```sh
npm run capture -- --theme pavilion --starter conference --shell
npm run capture -- --theme pavilion --starter conference --shell --no-variation
npm run showcase -- --theme pavilion --starter conference
```

- Follow every changed path from the menu and by direct URL. Check anchors, closed and open controls,
  headings, focus, phone order, enlarged text, the end of the page, long and missing content. Test in the
  other looks. Inspect a gallery cover and the full page separately.
- Use [theme-audit](../theme-audit/SKILL.md) on the built site. [Pavilion's four authored pages](../../../docs/research/README.md#what-the-captures-showed)
  become eighteen routes once sessions, speakers and categories are generated. Record the actual coverage.
- Use [studio-test](../studio-test/SKILL.md) for affected imports, edits and exports. Include and omit
  sample pictures. Verify connected changes in an actual project. Do not send a live form, create a booking
  or place an order to demonstrate the UI.
- Run the [affected checks](../../../docs/CREATION.md#choose-the-checks). Return the route, viewing
  command, evidence, reusable changes, any unsupported requests and what remains untested. When working
  inside [new-theme](../new-theme/SKILL.md), return the kit and journey evidence to its progress record.
