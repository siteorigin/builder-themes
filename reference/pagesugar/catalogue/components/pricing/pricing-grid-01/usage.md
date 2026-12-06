## Connecting the plan links

Copy `PricingGrid.svelte` into `src/lib/components/pricing-grid-01/`. Replace the example plans, prices, features and destinations with your real offer. Each `cta.href` is an ordinary link; the grid does not create a subscription or process a payment.

`PricingPlan` is exported from the component’s module script. Its shape is `{ label, price, period?, description?, features, cta: { label, href }, recommended? }`.

## Layout

The grid never holds more than three plans a row:

| Plans   | Layout                                                                         |
| ------- | ------------------------------------------------------------------------------ |
| 0       | The heading and description render; the plan list is omitted.                  |
| 1       | One card, `max-w-md`, centred.                                                 |
| 2 or 4  | Two columns from `sm`, so four plans sit two by two rather than three and one. |
| 3       | Three columns from `lg`; stacked below it, so no tablet row holds one card.    |
| 5, 6, … | Two columns from `sm`, three from `lg`. Five plans leave two on the last row.  |

Below those breakpoints the cards stack at `max-w-md`. Each card is a four-row subgrid (header, price, features, button), so across one row of cards the prices start at the same height and the buttons share a baseline, even when descriptions or feature lists differ in length.

## Retoning

Seven variables, set on any ancestor, cover every colour the component draws:

| Variable                        | Default   | Draws                                                   |
| ------------------------------- | --------- | ------------------------------------------------------- |
| `--pricing-grid-accent`         | `#18181b` | Recommended button, recommended hairline, checks, focus |
| `--pricing-grid-on-accent`      | `#ffffff` | Text on the recommended button                          |
| `--pricing-grid-ink`            | `#18181b` | Title, plan names, prices, badge text                   |
| `--pricing-grid-muted`          | `#52525b` | Description, periods, features, eyebrow                 |
| `--pricing-grid-hairline`       | `#e4e4e7` | Card and badge outlines                                 |
| `--pricing-grid-control-border` | `#d4d4d8` | Secondary button outline                                |
| `--pricing-grid-surface`        | `#ffffff` | Card fill                                               |

A brand accent only needs the first two:

```svelte
<div style="--pricing-grid-accent: #1d4ed8; --pricing-grid-on-accent: #ffffff;">
	<PricingGrid title="Plans and pricing" {plans} />
</div>
```

A worked retone for a dark page:

```svelte
<div
	class="bg-zinc-950"
	style="
		--pricing-grid-surface: #18181b;
		--pricing-grid-ink: #fafafa;
		--pricing-grid-muted: #a1a1aa;
		--pricing-grid-hairline: rgb(255 255 255 / 0.1);
		--pricing-grid-control-border: rgb(255 255 255 / 0.2);
		--pricing-grid-accent: #fafafa;
		--pricing-grid-on-accent: #18181b;
	"
>
	<PricingGrid title="Plans and pricing" {plans} />
</div>
```

The featured shadow is black, so on a dark page it disappears and the accent hairline carries the recommended plan on its own. That is intended; add an inset top highlight to `--_shadow-featured` if you want more.

White on-accent text measures about 17.7:1 on the neutral accent (`#18181b`) and 6.7:1 on the blue accent (`#1d4ed8`), using the WCAG relative-luminance formula. These figures describe those pairs only. Re-check contrast after any colour changes.
