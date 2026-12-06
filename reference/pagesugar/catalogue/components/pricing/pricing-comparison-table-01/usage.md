## Data shape

Copy `PricingComparisonTable.svelte` into `src/lib/components/pricing-comparison-table-01/`. The types are exported from its module script:

```ts
interface ComparisonPlan {
	id: string; // key used in every row's values
	label: string;
	price?: string; // display only
	period?: string;
	cta?: { label: string; href: string };
	highlighted?: boolean;
}

type ComparisonValue = boolean | string | { limited: string } | { excluded: string };

interface ComparisonGroup {
	label: string;
	rows: {
		feature: string;
		description?: string;
		values: Record<string, ComparisonValue | null | undefined>;
	}[];
}
```

The same `plans` and `groups` can feed a stacked mobile comparison or a free-versus-paid table later, so keep one copy of the data and pass it to each.

## What each cell shows

| Value                                 | Renders                                  | Screen readers hear     |
| ------------------------------------- | ---------------------------------------- | ----------------------- |
| `true`                                | A check in the accent                    | `labels.included`       |
| `false`                               | A short muted dash                       | `labels.excluded`       |
| `{ limited: 'Up to 10 guests' }`      | A half-filled ring and the note          | `labels.limited: note`  |
| `{ excluded: 'Google sign-in only' }` | The dash and the note, muted             | `labels.excluded: note` |
| `'10 GB'`                             | The string, in tabular numerals          | The string              |
| missing, `null` or `undefined`        | `labels.notListed` as visible muted text | The same text           |

A missing value is never shown as excluded: "Not listed" means you have not said, the dash means the plan does not include it. Use `{ excluded }` when a plain dash would undersell the answer: what the plan offers instead ("Google sign-in only"), or why a competitor falls short ("Exported as flattened images"). An empty reason renders the plain dash. `{ limited }` is for a partial yes; its half-filled ring reads as included.

Columns always follow the order of `plans`, whatever order the keys have in each row. Groups with no rows are skipped, and when only one group remains its label row is hidden.

## Layout

- From `lg` the table fits its container (fixed layout, the feature column at 30%, plans sharing the rest) and, with `stickyHeader`, the plan row sticks to the top of the viewport while the table scrolls past.
- Below `lg` the table keeps a minimum width and scrolls sideways inside a focusable region. The feature column stays in place, gains a hairline edge once plans slide beneath it, and a hint under the table says the table scrolls. The hint only appears while the table actually overflows in browsers with scroll-driven animations; elsewhere it is always shown below `lg`.
- Position `sticky` does not work inside a horizontal scroll container, which is why the sticky plan row only applies from `lg`.

If your site has a fixed header, stop the plan row beneath it:

```svelte
<div style="--pricing-comparison-table-sticky-top: 4rem;">
	<PricingComparisonTable title="Compare plans" {plans} {groups} />
</div>
```

## Retoning

| Variable                                    | Default   | Draws                                                 |
| ------------------------------------------- | --------- | ----------------------------------------------------- |
| `--pricing-comparison-table-accent`         | `#18181b` | Highlighted link, checks, limited marks, label, focus |
| `--pricing-comparison-table-on-accent`      | `#ffffff` | Text on the highlighted link                          |
| `--pricing-comparison-table-ink`            | `#18181b` | Title, plan names, prices, features, values           |
| `--pricing-comparison-table-muted`          | `#52525b` | Description, periods, notes, dashes, "Not listed"     |
| `--pricing-comparison-table-hairline`       | `#e4e4e7` | Row rules and the band outline                        |
| `--pricing-comparison-table-control-border` | `#d4d4d8` | Secondary link outline                                |
| `--pricing-comparison-table-surface`        | `#ffffff` | Sticky header and held feature column; match the page |
| `--pricing-comparison-table-band`           | `#fafafa` | The highlighted column                                |
| `--pricing-comparison-table-sticky-top`     | `0px`     | Offset for the sticky plan row                        |

A worked retone for a dark page:

```svelte
<div
	class="bg-zinc-950"
	style="
		--pricing-comparison-table-surface: #09090b;
		--pricing-comparison-table-band: #18181b;
		--pricing-comparison-table-ink: #fafafa;
		--pricing-comparison-table-muted: #a1a1aa;
		--pricing-comparison-table-hairline: rgb(255 255 255 / 0.1);
		--pricing-comparison-table-control-border: rgb(255 255 255 / 0.2);
		--pricing-comparison-table-accent: #fafafa;
		--pricing-comparison-table-on-accent: #18181b;
	"
>
	<PricingComparisonTable title="Compare plans" {plans} {groups} />
</div>
```

Contrast figures in the sidecar describe the shipped palettes only. Re-check after changing any colour.
