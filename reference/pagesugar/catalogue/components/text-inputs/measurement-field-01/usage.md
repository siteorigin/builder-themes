# Measurement field

A number and its unit, read as one object. Pass one unit for a fixed segment (`kg`) or several
for a native select (`cm` / `in`). The value is always `{ amount, unit }`.

## Converting, or not

When the unit changes, the field calls your `convert(amount, from, to)` if you passed one and
writes its result back. Round inside it; the field shows what you return, up to 20 decimal
places. A result that is not a finite number is treated as no conversion.

```ts
const toCm: Record<string, number> = { cm: 1, in: 2.54 };
const convert = (amount: number, from: string, to: string) =>
	Math.round(((amount * toCm[from]) / toCm[to]) * 100) / 100;
```

Without `convert`, the amount is kept and the line under the field says it was not converted,
naming the new unit in full. That suits forms where the person probably measured in the unit
they meant to pick.

Either way the note goes into a polite status line. One line is always held under the field for
the note or an error, so the first message moves nothing below.

## Bounds per unit

`min` and `max` are in the current unit. Derive them from the bound value so they follow a
unit change:

```svelte
<MeasurementField
	bind:value={height}
	min={height.unit === 'cm' ? 50 : 20}
	max={height.unit === 'cm' ? 250 : 98}
	...
/>
```

The field's range message appears once the person leaves the field. Your `error` replaces it.

## Locale

`locale` sets the decimal mark the field reads and writes: `de-DE` takes `1,5`, `ar` takes
Arabic-Indic digits. The form submits the amount as typed, so parse `value.amount` (or the
locale string on the server). The unit submits as `unitName`, `${name}-unit` by default.

Translate every sentence the field writes through `messages`:

```ts
messages={{
	unit: 'Einheit',
	errorPrefix: 'Fehler:',
	notANumber: 'Geben Sie eine Zahl ein.',
	outOfRange: ({ min, max, unit }) => `Geben Sie ${min} bis ${max} ${unit} ein.`,
	converted: ({ amount, unit }) => `Umgerechnet aus ${amount} ${unit}.`,
	unchanged: (unit) => `Nicht umgerechnet. Prüfen Sie, ob der Wert in ${unit} ist.`
}}
```
