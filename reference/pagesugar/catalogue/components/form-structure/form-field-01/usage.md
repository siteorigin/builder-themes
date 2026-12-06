# Form field

One field in the GOV.UK order: label, hint, error, control, then an optional character count.
The field owns the ids. Your control receives them through the `control` snippet:

```svelte
<FormField label="Due date" hint="For example, 14 11 2026" {error} required>
	{#snippet control(attributes)}
		<input {...attributes} name="due" inputmode="numeric" bind:value={due} />
	{/snippet}
</FormField>
```

`attributes` is `{ id, 'aria-describedby', 'aria-invalid', required, class }`:

| Attribute          | What it holds                                                                 |
| ------------------ | ----------------------------------------------------------------------------- |
| `id`               | The `id` prop, or one generated per instance. The label's `for` points at it. |
| `aria-describedby` | The hint, then the error, then the count's limit, only for those that render. |
| `aria-invalid`     | `'true'` while `error` is set, otherwise absent (never `'false'`).            |
| `required`         | The `required` prop.                                                          |
| `class`            | The field's control styling for a native input, select or textarea.           |

## Styling the control

Spread everything and the control is finished: 40 px tall (36 px compact from `sm` up, at
least 44 px on coarse pointers), 16 px text below `sm` so iOS does not zoom, a drawn chevron in
the muted token on a single select, and
disabled, read-only, invalid and autofill states. To set a width, merge a class:

```svelte
<input {...attributes} class="{attributes.class} max-w-40" />
```

To use your own control component, spread every attribute except `class` and style it
yourself; the component must forward `id` and the `aria-*` attributes to its focusable element.

## Errors

The field shows the error you pass. It never validates and never decides when to show one:
validate on submit, set `error` to a message that says what to do ("Enter a date in the past",
not "Invalid"), and put an error summary at the top of the form that links to each field. The
message is not a live region, because it is read with the control when focus arrives.

An error hangs a two-pixel rule 12 px into the start gutter beside the whole field, so a
container with `overflow: hidden` needs at least that much padding on its start side.

## Markers

Pass `id` only when your own code needs it; the part ids add `-hint`, `-error` and `-limit` to
it, so keep it unique on the page.

`required` shows `requiredLabel` ('(required)') after the label; `optionalLabel` shows on
fields that are not required. GOV.UK recommends leaving required fields unmarked and marking the
optional ones: set `requiredLabel=""` and `optionalLabel="(optional)"`. Markers sit inside the
label, so they are part of the control's accessible name.

## Character count

Pass `count={{ value: text.length, max: 280 }}`. The limit sentence is read with the control,
the visible count follows the value, and a polite status repeats it one second after the value
stops changing. With `countThreshold`, the count appears only when that many characters or
fewer remain; its line is reserved until then. Nothing trims the value. Translate the wording
with `countMessages`:

```svelte
countMessages={{
	limit: (max) => `Vous pouvez saisir jusqu'à ${max} caractères`,
	remaining: (n) => `Il vous reste ${n} caractères`,
	over: (n) => `Vous avez ${n} caractères en trop`
}}
```

## Retoning

On a `#09090b` band:

```css
.band {
	background: #09090b;
	--form-field-accent: #fafafa;
	--form-field-ink: #fafafa;
	--form-field-muted: #a1a1aa;
	--form-field-border: rgb(255 255 255 / 0.4);
	--form-field-hairline: rgb(255 255 255 / 0.1);
	--form-field-surface: #18181b;
	--form-field-error: #f87171;
	--form-field-color-scheme: dark;
}
```
