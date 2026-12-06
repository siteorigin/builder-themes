# Textarea field

The multi-line sibling of the text field: the same label, marker, hint and error wiring, around a
native `<textarea>` that opens at a set number of rows.

```svelte
<TextareaField
	label="Message"
	name="message"
	rows={5}
	required
	hint="Your team size and what you plan today help us bring the right examples."
	bind:value={message}
	{error}
/>
```

## Height and resizing

`rows` sets the opening height, and the field never resizes below it. Text past those rows
scrolls inside the field; nothing is clipped. `resize` controls the corner: `'vertical'` (the
default) keeps the column intact, `'none'` fixes the height for a tight panel, and `'both'` lets
the corner drag sideways too, never wider than the field's container. The field does not grow
with its content; that is the autosizing textarea.

## Limits

`maxlength` is the browser's hard limit. Typing stops at it and a paste that runs over it is
trimmed, so the field adds the limit to its hint ("Up to 500 characters.") before anyone starts,
and that sentence steps up to the ink tone once the limit is reached. Translate it with
`limitHint`, or pass `false` when your footer counter already states the limit:

```svelte
<TextareaField label="Message" maxlength={500} limitHint={(max) => `Jusqu'à ${max} caractères.`} />
```

For long text a soft limit is kinder: leave `maxlength` off, show a counter in the footer, and set
`error` when your own check finds the text too long. Nothing the person typed or pasted is lost.

## Footer

`footer` renders under the field at the end edge, on the same row as the error, which sits at the
start. It receives `{ length, maxlength }`, so a counter needs no binding of its own:

```svelte
{#snippet counter({ length }: { length: number })}
	{length} / 2,000
{/snippet}

<TextareaField label="Message" name="message" footer={counter} {error} />
```

On a right-to-left page, give the counter `dir="ltr"` so "59 / 200" keeps its order.

The footer is described by the field after the hint and the error, and it is not a live region.
If your counter announces itself, give it a separate polite status that updates when typing
pauses, not on every key. While a footer is present the row is always there, so a short error
appearing beside it moves nothing below. For copy you know wraps at narrow widths, pass
`reserveError={2}` (or more) to hold that many lines; anything longer still grows the field.

## Validation is yours

The field never validates. Set `error` when your check or your server rejects the value, and
clear it (`null`) when it passes. Keep the text the person wrote; never clear a field because it
failed. When a submit fails, move focus to the first invalid field or an error summary.

## Native attributes

Anything else you pass (`placeholder`, `readonly`, `disabled`, `spellcheck`, `autocomplete`,
`wrap`, `minlength`, event handlers) goes straight to the `<textarea>`. Keep instructions in the
label and hint; a placeholder is an example, not an instruction.

## Retoning

On a `#09090b` band:

```css
.band {
	background: #09090b;
	color-scheme: dark;
	--textarea-field-accent: #fafafa;
	--textarea-field-ink: #fafafa;
	--textarea-field-muted: #a1a1aa;
	--textarea-field-placeholder: #a1a1aa;
	--textarea-field-hairline: rgb(255 255 255 / 0.35);
	--textarea-field-surface: #18181b;
	--textarea-field-danger: #f87171;
}
```
