## Using the grouped FAQ

Copy `GroupedFaq.svelte` into `src/lib/components/grouped-faq-01/`. The quick-start example and props reference describe its inputs. Replace the Halcyon topics with your own.

### Writing the groups

Name topics the way visitors think about their problem ("Plans and billing", "Appointments", "Orders and delivery"), not the way your team is organised. Three to six groups of three to five questions each read best; a group of ten is two groups. The one-line group description sits under the topic title and says what belongs there.

Set `open: true` on a question to render its answer expanded, in the server HTML too; everything else starts collapsed.

Each group's `id` becomes its anchor, so keep it short, lowercase and URL-safe (`billing`, `first-visit`). Set `idPrefix` when other pages link in, so the anchor is stable: with `idPrefix="faq"` the billing group is `#faq-billing`. Without it the prefix is a per-instance id, which keeps two sections on one page apart.

### The topic index

The index appears once three or more groups have questions; set `showTopicNav` to override that. With `topicNavPlacement="sidebar"` (the default) it becomes a sticky column beside the groups from the `lg` breakpoint, and the topic being read is marked once the page has hydrated. Below `lg`, and with `topicNavPlacement="top"`, it sits above the groups and wraps onto as many rows as it needs. With the index on top, each topic sits in a rail beside its questions at `lg`.

### Sticky headers

A jumped-to group lands `--grouped-faq-scroll-offset` below the top of the viewport (6rem by default), and the sticky index sits at the same offset. Set it to your header's height plus about 2rem:

```css
.help-page {
	--grouped-faq-scroll-offset: 7rem;
}
```

### Empty content

Groups with no questions render nothing: no heading and no index link. If every group is empty, the section renders its eyebrow, title and description only, so either pass a description that says where to get help or leave the section out.

### Retoning

The section has no background of its own. On a tinted or dark page, set the variables on the section or any ancestor:

```css
.support-page {
	--grouped-faq-ink: #fafafa;
	--grouped-faq-muted: #a1a1aa;
	--grouped-faq-hairline: rgb(255 255 255 / 0.1);
	--grouped-faq-accent: #93c5fd;
}
```

### Structured data

The component does not emit FAQPage JSON-LD. If you want it, build it from the same `groups` array in your page's `<svelte:head>`.

### Right to left

Spacing, alignment and the index rules use logical properties, so under `dir="rtl"` topics start on the right and the chevron moves to the left with no changes. Letter-spacing resets to zero in right-to-left text.
