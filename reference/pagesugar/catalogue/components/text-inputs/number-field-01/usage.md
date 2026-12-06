# Number field

A text input that holds a number. It is the base for every numeric field: the quantity stepper,
currency, percentage and measurement inputs copy its parser, `source/parse-number.ts`.

```svelte
<NumberField label="Team size" name="team-size" min={1} max={10000} bind:value={teamSize} />
```

## Why not `type="number"`

A native number input changes when someone scrolls past it, empties `value` when the text is not
a number (so `12a` silently becomes nothing), ignores the page's locale and announces itself as a
spin button with buttons that are hard to hit. This field is `type="text"` with
`inputmode="numeric"` or `"decimal"`, so the right keyboard still appears and the text someone
typed stays put until they fix it.

## Value and text

`value` is a number or `null`. It is `null` while the field is empty and while the text cannot be
accepted: not a number, outside the bounds, or off the step grid. `text` is the raw text. Bind it
to keep a draft; pass it when the field mounts to restore one, and the field checks it straight away. Changes from outside after that go through `value`. A native form reset restores what the field was mounted with.

The field shows `value` formatted (`1,234.5`, or `1.234,5` in `de-DE`) and swaps in plain digits
(`1234.5`) while it has focus, so editing never fights the group separators.

## Parsing

Separators and digits come from `Intl.NumberFormat` for the locale:

| Typed in `de-DE` | Reads as |
| ---------------- | -------- |
| `1.234,5`        | 1234.5   |
| `1234,5`         | 1234.5   |
| `2.5`            | 2.5      |
| `1.234`          | 1234     |
| `12a`            | an error |

A group separator followed by groups of three digits is grouping; a single one followed by
anything else is a decimal point, because a phone keyboard often offers only its own region's
separator. Spaces of every width, the locale's own digits, Arabic-Indic digits and the Unicode
minus sign are all accepted.

## Bounds, errors and clamping

`min` and `max` become a sentence after the hint ("Between 1 and 10,000."). On blur, text that
cannot be accepted keeps its place and gets an error, and `onInvalid` is called with the reason.
With `clamp`, an out-of-range or off-step number moves to the nearest accepted value instead,
with a note under the field ("Changed to 20 cards, the highest allowed.") that is also announced.
Use clamp for settings, not for orders or bookings, where the person should decide.

Set `error` to show your own message; it wins over the field's. Rewrite the field's sentences
with `messages`:

```svelte
<NumberField
	label="Beckenvolumen"
	locale="de-DE"
	unit="m³"
	min={1}
	max={5000}
	step={0.5}
	messages={{ between: 'Zwischen {min} und {max} {unit}.', aboveMax: 'Höchstens {max} {unit}.' }}
/>
```

## Keyboard

Up and Down add or take one `step`; Page Up and Page Down ten. Steps land on the grid that starts
at `min` and never leave the bounds. The wheel does nothing. Home and End move the caret, as in any
text field.

## Submitting

A hidden input carries `name` and the canonical value: dot decimal, no grouping, ASCII minus
(`1234.5`, `-3`). It is empty when the field is empty or invalid, and the visible input reports a
custom validity message while invalid, so a native submit stops on it. Check the bounds on the
server again.
