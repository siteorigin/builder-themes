# Metric display

One headline number with its label, an optional unit, a comparison and a footnote. Use it alone
on a card, or several in a row for a stat band, a dashboard header or a case study.

## Values and changes

- `value` is the raw number. Formatting is `Intl.NumberFormat(locale, format)`, with the locale
  passed explicitly so the server render and the browser agree.
- `change.value` is a signed fraction under the default percent format: `0.12` prints `12%`,
  `-0.3` prints `30%` with the word Down. For an absolute change pass `change.format`, for
  example `{ style: 'unit', unit: 'millisecond', unitDisplay: 'short' }` with `value: 40`.
- The direction follows the rounded figure. A change that prints as `0%` says No change in the
  muted tone, whatever `goodWhen` says.
- `goodWhen: 'down'` is for figures where less is better: wait times, error rates, cost, churn.
  With `goodWhen` set, the change ends with `better` or `worse`, so the judgement is in words and
  not only in the green or red tone.

## In a row

```svelte
<ul class="grid border-t border-black/10 sm:grid-cols-3">
	{#each metrics as metric, i}
		<li
			class={[
				'py-8 sm:px-8 sm:first:ps-0',
				i > 0 && 'border-t border-black/10 sm:border-s sm:border-t-0'
			]}
		>
			<MetricDisplay {...metric} locale="en-US" size="lg" />
		</li>
	{/each}
</ul>
```

Keep every metric in a row at the same size, and the same period wording, so they compare.

## Other languages

Pass `text` with the six phrases. `{value}` marks where the magnitude goes, so word order can
change: `{ up: '{value}増', down: '{value}減', none: '変化なし', better: '改善', worse: '悪化', unavailable: 'データなし' }`.
