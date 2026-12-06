# Native select

A labelled `<select>` that keeps the browser's own picker. On a phone it opens the platform
sheet or wheel, on a desktop the system list with type-ahead, and it submits with its form
before any script runs. Only the closed control is styled: the same edge, heights and radius
as `text-field-01`, with the chevron in a reserved gutter at the inline end.

```svelte
<NativeSelect
	label="Country"
	name="country"
	autocomplete="country"
	required
	placeholder="Choose a country"
	options={countries}
	bind:value={country}
	{error}
/>
```

## Options and groups

`options` takes plain options and groups in display order. A group renders as an
`<optgroup>`; a disabled option or group stays visible in the list but cannot be chosen.

```ts
const zones = [
	{ value: 'UTC', label: 'UTC' },
	{
		group: 'Europe',
		options: [
			{ value: 'Europe/London', label: 'London (UTC+00:00)' },
			{ value: 'Europe/Berlin', label: 'Berlin (UTC+01:00)' }
		]
	}
];
```

Values must be unique across the whole list, groups included.

## Placeholder

`placeholder` adds a first option with an empty value that is disabled and hidden. The closed
select shows it in the placeholder tone until a choice is made, and `value` is `''` meanwhile.
With `required`, a select left on the placeholder fails the browser's validation, so the form
will not submit. The placeholder cannot be chosen again once something else is, so for an
optional field that someone may want to clear, add a real option such as
`{ value: 'none', label: 'No preference' }`.

## Validation is yours

The field never validates. Set `error` when your check or your server rejects the value, and
clear it (`null`) when it passes. While it is set the field shows the message with an icon,
turns its edge and focus ring to the danger colour, sets `aria-invalid` and adds the error to
`aria-describedby` after the hint. The error is not a live region: when a submit fails, move
focus to the first invalid field or to an error summary.

## When to reach for something else

- Fewer than five options: a radio group shows them all without a click.
- A list people search rather than scroll (a few hundred products, people): a combobox.
- Several values, or options with icons and descriptions: a multi-select or custom select.

A country list is the classic exception: long, but well known, and the platform picker's
type-ahead finds "Germany" in two keystrokes.

## Dark surfaces

The browser paints the open list. Set `--native-select-scheme: dark` alongside the dark
retone in the sidecar's customisation guide, or the list opens white on a dark page.
