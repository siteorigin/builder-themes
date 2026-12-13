# Publications

[Research index](README.md) · [Creating a theme](../CREATION.md) · [Authoring content](../CONTENT.md)

Both of these kits have issues, articles, contributors and subscriptions. Decide what changes when a new
story arrives. That one editorial question changes the opening, the data model and the review cases.
The pairs show Home at 1280 and 360 px.

## Broadsheet

**Start with the issue.** The Lantern Review puts one essay on the cover. The drawing continues under the
headline. The reader can name the issue and the author before seeing the rest of the contents.

![The Lantern Review. A large red cover line and a single sculler under a bridge. The phone crop keeps the sculler inside the central span.](images/broadsheet.webp)

- Owner feedback led to a [record of decisions](../../themes/broadsheet/REVIEW.md) about rhythm, measure and
  type by role ([`004888d76`](https://github.com/siteorigin/builder-themes/commit/004888d76be1962c0c6dc4342ce5aacc5818bd02)). The same changes reached [the components](../../themes/broadsheet/components/)
  and [the content](../../themes/broadsheet/kits/) in separate passes ([`25543a3ca`](https://github.com/siteorigin/builder-themes/commit/25543a3ca431af95639a1973a3e3454c164f2907), [`bdcb1c27b`](https://github.com/siteorigin/builder-themes/commit/bdcb1c27ba730a0eef0a69aeead92509c886ffdb)).
  The next review simplified the spacing tiers and ranked the masthead and footer differently ([`0c41ab423`](https://github.com/siteorigin/builder-themes/commit/0c41ab4237bd0c1d8315c442850b716fe467202e)).
  Read D1, D4, D11 and D20 for how a comment becomes a reusable decision. Carry the method into another
  theme. Its type sizes will depend on its own faces, content and readers.
- The [cover layout](../../themes/broadsheet/components/blog.featured/) began with nine spans
  ([`803238df7`](https://github.com/siteorigin/builder-themes/commit/803238df7d7726c0771a56874c83ddb8394098d6)). Five spans of varying widths and a rower gave the eye a subject at small sizes
  ([`5b59c61e3`](https://github.com/siteorigin/builder-themes/commit/5b59c61e3b4f1fb057fcbece194a9f6c7a5eb7c7)). The crop matters as much as the drawing.
- In [the kit](../../themes/broadsheet/kits/review.ts) a department supplies the lead essay. Issue tags
  and subject tags answer other questions. A [shelf](../../themes/broadsheet/components/blog.shelf/)
  can show forthcoming volumes. The [searchable back issues](../../themes/broadsheet/components/blog.issues/)
  need number, date, piece and writer ([`6d1df2d53`](https://github.com/siteorigin/builder-themes/commit/6d1df2d536f1adc416e9d8aab5428188d4b50982), [`b417330b5`](https://github.com/siteorigin/builder-themes/commit/b417330b54309d1b101ada2bb5184b06bf82a540)). A row of covers alone cannot do both jobs.

**Try it.** Publish the next lead, check the old issue's links, then unpublish the lead. Look for a repeated
lead, a stranded issue label or an invitation to an empty archive. Change the title to a long one and read
the nameplate, subscription action and cover as one composition.

### Measure the rendered lead

A follow-up with the [paragraph measurements](../../shared/text-measurement.ts) at
[`3f9549263`](https://github.com/siteorigin/builder-themes/commit/3f954926353ce35e4bd023c2887c6dd718ef653c)
used the Review kit's Letters page. In the foundations sheet, Newsreader loaded at 20 px and the body
sample averaged 0.3832 em per character. The sheet estimated a 24.2 em lead for 60 characters. The
opening “Agree, disagree” uses the lead style. Its actual lines depend on both the copy and its column.

| Viewport | Content width | Characters per line | Median excluding last | Longest |
| ---: | ---: | --- | ---: | ---: |
| 1280 | 474 | 52, 51, 50 | 51.5 | 52 |
| 390 | 346 | 46, 47, 44, 15 | 46 | 47 |

The desktop paragraph ends almost flush. On the phone the fourth line has 15 characters. A reviewer
who reads just the median misses that difference. [Repeat the measurement](../../.agents/skills/theme-design/references/captures.md#check-line-length-by-role)
with a longer subject and see where the introduction hands over to the letter form before changing the
theme's reading width.

## Octavo

**Start with the next story.** Field Notes Quarterly gives a reader two useful paths on the first screen.
Read the lead about a bus shelter or browse its neighbours. Topic navigation survives on a phone while the
rail moves below the lead.

![Field Notes Quarterly. An illustrated bus stop and headline sit beside more stories. The phone puts the lead before the rest.](images/octavo.webp)

- Story lists and archives first acquired a common way to show a story with or without a picture
  ([`b4b56ae3b`](https://github.com/siteorigin/builder-themes/commit/b4b56ae3b4736c089e69157674426e42cdcca724)). Then [Posts](../../themes/octavo/components/blog.posts/) acquired an opening with a
  lead and a live rail ([`6c162c653`](https://github.com/siteorigin/builder-themes/commit/6c162c653904ab43ed036c442f0a137a53ef3287)). The [kit](../../themes/octavo/kits/niche-publication.ts) asks the
  feed for the page heading, follows it with topic selections and skips stories already used. A curated
  reading list can instead use [Issue contents](../../themes/octavo/components/issue.contents/)
  with annotations and folios ([`28fd6999e`](https://github.com/siteorigin/builder-themes/commit/28fd6999e28aa6f990418bd75ad9b60020f1b0fb)).
- Three articles close with the same scene later. A pencil is worn to a stub. The bicycle is on its
  way home. The ending is an optional picture on the entry, placed by the
  [article layout](../../themes/octavo/collections/entries.ts) through `field.later` ([`519039fe1`](https://github.com/siteorigin/builder-themes/commit/519039fe1003cf422cc60af07f0e7d95002f7e3e)).
  That lets the next writer publish an ordinary article without commissioning a second illustration.
- A [podcast](../../themes/octavo/kits/podcast.ts) needs another kind of navigation. The transcript can
  be read by chapter, speaker or time ([`a078f03bc`](https://github.com/siteorigin/builder-themes/commit/a078f03bcc4b6f71f4470444cd212a10d0c257b3)), and remains useful when playback fails
  ([`2c0d131ea`](https://github.com/siteorigin/builder-themes/commit/2c0d131eab4b836ea4cb29fcfd4c9cd0df432c84)). The [small press](../../themes/octavo/kits/small-press.ts) added a catalogue, reading
  room and trade desk ([`1d1a9bf97`](https://github.com/siteorigin/builder-themes/commit/1d1a9bf97c3973882e1a4ec02b8255a4affcb413)). Each kit earns its pages through a reader's task.

**Try it.** Change the order and categories of the newest stories. Check which rows now repeat or
disappear, especially where a fixed skip count depended on the sample distribution. Try one entry,
then an empty topic. Read the article with neither optional picture. Follow a topic from Home through
the generated archive to an entry and back using the browser audit. A kit capture alone misses that route.

## What to decide for a new publication

| Question | Decision it changes |
| --- | --- |
| Who chooses the lead and when does it change? | A pinned entry, a category query, a chronological feed or a manually assembled list |
| Can a story appear in two places? | The department, issue and topic fields, filters and the reason for any skip count |
| Which pictures are guaranteed? | A required cover design, space reclaimed by a text-only story, or an optional closing image |
| What does the next contributor have to enter? | A short entry form with editorial choices the layout can express, tested with the optional fields empty |
| How does a reader come back? | Issue and topic archives, previous and next links, search, a letter or a subscription with an honest setup state |
