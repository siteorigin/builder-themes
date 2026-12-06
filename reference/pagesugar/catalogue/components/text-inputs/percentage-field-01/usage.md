# Percentage field

## The storage contract

People always type the percent they see. `storage` decides what `value` holds (shown with
`fractionDigits={2}`):

| Typed | `ratio` | `percent` | `basis-points` |
| ----- | ------- | --------- | -------------- |
| 12.5  | 0.125   | 12.5      | 1250           |
| 100   | 1       | 100       | 10000          |
| 0.07  | 0.0007  | 0.07      | 7              |

`min`, `max` and `step` are always in displayed percent, whatever the storage.

`value` is `null` while the field is empty, unreadable or out of range. Bind `status` when you
need to know which:

```svelte
<PercentageField label="Commission" storage="basis-points" bind:value bind:status />
{#if status === 'out-of-range'}…{/if}
```

## Why the numbers come back clean

The field rounds what was typed to `fractionDigits` first, as a whole number of display steps
(12.5% at one digit is 125 steps), and then moves the decimal point in the number's text to
reach the storage unit. `0.07 / 100` in floating point is `0.0007000000000000001`; the field
returns `0.0007`. The same helpers are exported from `percentage.ts` if your own code needs to
convert stored values for display:

```ts
import { storedToUnits, formatUnits } from './percentage';

const units = storedToUnits(0.125, 'ratio', 1); // 125
formatUnits(units!, 1, 'fr-FR'); // "12,5"
```

## Locales

`locale` decides the decimal mark shown, which side the sign sits on and whether a space
precedes it (`12,5 %` in French, `%12,5` in Turkish), and the range text. A dot or a comma is
accepted as the decimal mark in every locale, because people type the one on their keyboard.
The locale's other mark followed by exactly three digits (`1,000` in English, `1.000` in
German) is refused instead of being guessed at.

## What it does not do

It does not apply the percentage to any amount, explain tax rules, or clamp what someone typed.
A value outside the bounds is shown and flagged, and `value` stays `null` until it is fixed.
