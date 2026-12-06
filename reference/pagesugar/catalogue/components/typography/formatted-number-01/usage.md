# Formatted number

One value in, one piece of locale text out. The locale is required on purpose: a formatter
left to pick its own locale uses the server's on the server and the visitor's in the browser,
and the page changes under the reader during hydration.

```svelte
<script lang="ts">
	import FormattedNumber from '$lib/components/formatted-number-01/FormattedNumber.svelte';

	let { data } = $props(); // data.locale comes from the user's settings or Accept-Language
</script>

<FormattedNumber value={0.256} locale={data.locale} options={{ style: 'percent' }} />
<FormattedNumber
	value={1234.5}
	locale={data.locale}
	options={{ style: 'currency', currency: 'EUR' }}
/>
<FormattedNumber
	value={42}
	locale={data.locale}
	options={{ style: 'unit', unit: 'kilometer-per-hour' }}
/>
<FormattedNumber value={1500000} locale={data.locale} options={{ notation: 'compact' }} />
```

## What it renders

```html
<data value="1500000" lang="en-US" dir="auto" class="formatted-number …">
	<span aria-hidden="true">1.5M</span><span class="sr-only">1,500,000</span>
</data>
```

The hidden full value appears only when the visible text is abbreviated: compact or scientific
notation, or a short or narrow unit. Everything else renders the formatted text alone. Keep the `parts` snippet non-interactive:
when the hidden expansion is added, the visible copy is `aria-hidden`.

## Styling parts

The `parts` snippet receives `formatToParts` output. Keep every part's value and change only
how it looks, so the text a screen reader hears and the text a visitor copies stay the same.

```svelte
<FormattedNumber
	value={12}
	locale="en-US"
	options={{ style: 'currency', currency: 'USD', minimumFractionDigits: 2 }}
	class="text-5xl font-semibold tracking-tight"
>
	{#snippet parts(list)}
		{#each list as part, i (i)}
			{#if part.type === 'currency' || part.type === 'decimal' || part.type === 'fraction'}
				<span class="text-zinc-500">{part.value}</span>
			{:else}
				{part.value}
			{/if}
		{/each}
	{/snippet}
</FormattedNumber>
```

## Missing values

`NaN`, `null`, `undefined` and anything that is not a number or a bigint render the fallback.
So do a malformed currency code or unit, options Intl rejects, and a locale the runtime has no
data for, because a dash reads better than a page that throws, and a guessed locale is the
mismatch the required prop exists to prevent. The default dash is announced as "Not available"; translate it
with `fallbackLabel`, or pass a word as `fallback` and it is read as written.
