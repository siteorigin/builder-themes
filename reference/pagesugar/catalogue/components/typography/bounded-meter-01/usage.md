# Bounded meter

A meter shows where one measurement sits inside a known range: storage against a plan limit, a
password score, a pool temperature. It is not a progress bar. Nothing is being completed, so
use a progress component for uploads and loading.

## Choosing low, high and optimum

The three numbers follow the HTML `<meter>` element, and the tone follows its algorithm:

| What you are measuring            | Set                    | Regions                                              |
| --------------------------------- | ---------------------- | ---------------------------------------------------- |
| A quota, where less is better     | `optimum` below `low`  | good up to `low`, warning to `high`, critical above  |
| A score, where more is better     | `optimum` above `high` | good from `high`, warning from `low`, critical below |
| A reading that should stay inside | `optimum` between them | good between `low` and `high`, warning at both ends  |

Values on a boundary count as the better region, as browsers do. With no `low` or `high`, the
whole range is one region and the meter stays in the good tone.

## Say it in words

Colour alone is not enough. Pass `valueText` with units in the reader's language, and a
`regionLabels` word for every region your thresholds can reach:

```svelte
<Meter
	label="Automation runs"
	value={4410}
	max={5000}
	low={4000}
	high={4750}
	optimum={0}
	valueText="4,410 of 5,000"
	regionLabels={{ suboptimal: 'Near limit', critical: 'Almost out' }}
	description="Resets on 1 November."
	markers
/>
```

If the value can exceed `max`, keep the true figure in `valueText` ("11.4 GB of 10 GB"); the bar
and `aria-valuenow` stop at `max`.

## Lists of meters

On a usage page, put each meter in a row of one bordered panel with hairline dividers between
rows. Use `size="thin"` and leave `markers` off when there are more than four or five.
