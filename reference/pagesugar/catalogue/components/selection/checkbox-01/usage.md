# Checkbox

One checkbox: a native `<input type="checkbox">` under a drawn box, a label, and optional help
text and error. The box sits in a column one line tall, so it stays level with the label's
first line however far the label wraps, and the label, help text and error share one text edge.

## In a form

The input is a real form control. With `name` and `value` it posts `name=value` when ticked and
nothing when not, with or without JavaScript.

```svelte
<Checkbox label="Email me the weekly digest" name="digest" value="weekly" />
```

## Select all

Compute the mixed state from the rows and pass it. The checkbox draws the dash, sets the input's
`indeterminate` property, and clears it when the visitor toggles; `onCheckedChange` then reports
the new state so you can select or clear every row.

```svelte
<script lang="ts">
	let rows = $state([
		{ id: 'a', selected: true },
		{ id: 'b', selected: false }
	]);
	const count = $derived(rows.filter((r) => r.selected).length);
</script>

<Checkbox
	label="Select all"
	size="sm"
	checked={count === rows.length}
	indeterminate={count > 0 && count < rows.length}
	onCheckedChange={(value) => rows.forEach((r) => (r.selected = value))}
/>
```

## Help text with a link

Pass a snippet. The help text is outside the label, so the link opens without toggling the box.

```svelte
{#snippet help()}
	Guests can download every card. <a href="/docs/guests">What guests can see</a>
{/snippet}

<Checkbox label="Let guests export this board" description={help} />
```

## Errors

Set `error` after your own validation, usually on submit, and clear it once the box is ticked.
The message renders under the help text with a mark and a hidden "Error:" prefix (translate it
with `errorPrefix`), the box takes a two-pixel edge and the input gets `aria-invalid`.

## Spacing a stack

Stack checkboxes with a gap rather than margins: 20 px (`gap-5`) when they carry help text,
12 px (`gap-3`) when they do not. Several related checkboxes belong in a `<fieldset>` with a
`<legend>`.
