# Custom select

Use it where an option needs more than a word to choose well: a workspace with its size, a
delivery method with its price and arrival, a region with its code. For a plain list of words,
a native `<select>` is lighter; to let people type and filter, use a combobox.

## Options with icons

Icons are snippets, so they can be any inline SVG. Draw them at 16 px with `currentColor`:

```svelte
{#snippet truck()}
	<svg viewBox="0 0 16 16" fill="none" aria-hidden="true"><path d="…" stroke="currentColor" /></svg>
{/snippet}

<CustomSelect label="Delivery" options={[{ value: 'standard', label: 'Standard', icon: truck }]} />
```

When any option has an icon, every row keeps the icon column, so labels share one edge.

## Forms and validation

Pass `name` and the value posts with the form. `required` adds native validation to that input
and `aria-required` to the trigger. The component does not show its own message: after a
failed submit, pass `error` with what to do ("Choose how you would like your order to arrive").

## Groups

Give consecutive options the same `group` and they sit under one small heading. Options
without a group render without one, so a list can start ungrouped.

## Width

The field fills its container; constrain it with `class="max-w-sm"` or a grid column. The
listbox is always exactly the trigger's width, so keep a compact select wide enough for its
longest label, and it flips above the trigger when there is no room below.

## Descriptions

The trigger shows the chosen option's description after its label and truncates it from the
end, so lead with the fact people decide on: `£7.50 · Next working day`, not
`Next working day · £7.50`.
