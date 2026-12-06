# Key-value display

A description list of label and value pairs: order summaries, product specs, account details,
booking confirmations. It renders `dl > div > dt + dd` and nothing around it, so put it in your
own panel or under your own heading.

## Layouts

- `inline` (default): a label column and a value column. Every row shares the list's column
  tracks through subgrid, so all values start on one edge and each label sits on its value's
  first baseline. When the list's container is narrower than 28rem the rows stack.
- `stacked`: label above value, for narrow columns and mobile-first panels.
- `grid`: pairs in one, two or three columns by container width. Pairs in one row share their
  label and value lines, so a wrapped label does not knock its neighbours' values out of line.

## Missing values

`value` that is missing, `null` or blank renders `emptyValue` (an em dash) hidden from screen
readers, with `emptyLabel` ("Not provided") as visually hidden text. Translate `emptyLabel`
with your labels.

## Custom values

```svelte
<KeyValueList {items}>
	{#snippet value(item, plain)}
		{#if item.status}
			<Badge tone="success" dot>{item.value}</Badge>
		{:else}
			{@render plain(item)}
		{/if}
	{/snippet}
</KeyValueList>
```

Items can carry extra fields (`status` above); the snippet receives them typed. The snippet
only renders present values: a row without a value always shows the empty marker.

## Empty list

An empty `items` array renders nothing at all. Show your own sentence in its place.
