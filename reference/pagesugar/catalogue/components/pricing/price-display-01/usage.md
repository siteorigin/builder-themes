# Price display

Pass a number, not a string. The locale decides where the symbol goes, which separators are
used and which digits are drawn, so the markup never hard-codes a `$` on the left.

```svelte
<script lang="ts">
	import PriceDisplay from '$lib/components/price-display-01/PriceDisplay.svelte';
</script>

<!-- A plan card: large, the symbol raised to the cap height. -->
<PriceDisplay amount={12} currency="USD" locale="en-US" unit="per seat per month" size="lg" />

<!-- A German shop: 49,50 € pro Monat zzgl. MwSt. -->
<PriceDisplay
	amount={49.5}
	currency="EUR"
	locale="de-DE"
	unit="pro Monat"
	qualifier="zzgl. MwSt."
/>

<!-- A free tier. -->
<PriceDisplay
	amount={0}
	freeLabel="Free"
	currency="USD"
	locale="en-US"
	unit="for up to three people"
/>
```

## Choosing the locale

Pass the locale your page is written in, from your own routing or content, and pass the same
value on the server and in the browser. The component never reads `navigator.language`, so
the server render and the hydrated page print the same characters. Spaces are pinned (a
no-break space in literals, a narrow no-break space in group separators) because different
ICU versions disagree about them.

## Sizes

| Size | Amount     | Symbol                   | Notes | Use                         |
| ---- | ---------- | ------------------------ | ----- | --------------------------- |
| `sm` | 18 px      | full size, on baseline   | 14 px | inside a line, a price list |
| `md` | 36 px      | half size, raised to cap | 14 px | comparison rows, tiles      |
| `lg` | 48 · 60 px | half size, raised to cap | 16 px | plan cards, a single offer  |

## Fraction digits

- `'auto'` (default): `$12` for a whole amount, `$12.50` otherwise.
- `2`: always the currency's minor units: `$12.00`, but `￥1,500` because yen has none.
- `0`: rounds to whole units. `12.5` becomes `$13`, so use it only where that is acceptable.

## What it does not do

It does not convert currencies, calculate tax or detect the visitor's region. The qualifier is
plain text. The amount is a display value; never charge from it.
