# Feature card

## Placing it

Copy `FeatureCard.svelte` into `src/lib/components/feature-card-01/`. The card lays out one capability; the grid around it is yours. Put each card in a list item of any grid:

```svelte
<ul class="grid gap-6 sm:grid-cols-2 lg:grid-cols-3" role="list">
	{#each features as feature (feature.title)}
		<li><FeatureCard {...feature} /></li>
	{/each}
</ul>
```

The card is `h-full` and a flex column, so every card in a row takes the row's height and the links sit on one line at the bottom, however long each description runs.

`FeatureCardImage`, `FeatureCardLink` and `FeatureCardVariant` are exported from the component's module script.

## Content order

| Part        | When it renders                                                                         |
| ----------- | --------------------------------------------------------------------------------------- |
| Image       | `image` is set. Cropped to 3:2, framed 8 px inside a contained card.                    |
| Icon        | `icon` is set and `image` is not. Drawn at 24 px in the ink colour.                     |
| Title       | Always. The heading level comes from `headingLevel` (3 or 4).                           |
| Badge       | `badge` is set. Beside the title, level with its first line; below it in a narrow card. |
| Description | Always.                                                                                 |
| Link        | `link` is set. Pinned to the bottom of the card.                                        |

With neither an image nor an icon, the card starts at the title; no empty media box renders.

## Variants

- `bordered` (default): white surface, one-pixel hairline, 16 px corners.
- `filled`: a raised zinc fill with no hairline, for cards on a white page with nothing else bordered nearby.
- `plain`: no container or padding. Use it in dense grids that separate items with space or dividers.

## Link names

A link labelled "Learn more" is meaningless in a screen reader's list of links. When the label does not contain the title, the card appends the title as visually hidden text, so "Learn more" is announced as "Learn more: Board templates". A specific label ("See cake sizes") is still better for everyone.

## Retoning

Seven variables, set on the card or any ancestor, cover every colour it draws:

| Variable                   | Default             | Draws                                    |
| -------------------------- | ------------------- | ---------------------------------------- |
| `--feature-card-accent`    | `#18181b`           | Link, focus ring, badge fill             |
| `--feature-card-on-accent` | `#ffffff`           | Badge text                               |
| `--feature-card-ink`       | `#18181b`           | Title, icon                              |
| `--feature-card-muted`     | `#52525b`           | Description                              |
| `--feature-card-hairline`  | `rgb(0 0 0 / 0.08)` | Bordered card edge, image frame          |
| `--feature-card-surface`   | `#ffffff`           | Bordered card background, link hover mix |
| `--feature-card-fill`      | `#f4f4f5`           | Filled card background                   |

A dark page:

```svelte
<div
	style="--feature-card-surface: #18181b; --feature-card-fill: #27272a; --feature-card-ink: #fafafa; --feature-card-muted: #a1a1aa; --feature-card-hairline: rgb(255 255 255 / 0.1); --feature-card-accent: #fafafa; --feature-card-on-accent: #18181b;"
>
	<FeatureCard title="Order by 2 pm, collect tomorrow" description="…" />
</div>
```
