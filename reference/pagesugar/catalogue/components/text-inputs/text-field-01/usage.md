# Text field

The base single-line field. Every other text field (email, password, URL, a field with a
character counter) copies its label, hint and error structure.

```svelte
<TextField
	label="Company name"
	name="organization"
	autocomplete="organization"
	required
	hint="Printed on invoices and the guest sign-in page."
	bind:value={company}
	{error}
/>
```

## Validation is yours

The field never validates. Set `error` when your own check or your server rejects the value, and
clear it (`null`) when it passes. While it is set the field shows the message under the input
with an icon, turns its edge and focus ring to the danger colour, sets `aria-invalid` and adds
the error to `aria-describedby` after the hint. Keep the value the person typed; never clear a
field because it failed.

The error is not a live region. When a submit fails, move focus to the first invalid field or to
an error summary above the form.

## Required and optional

`required` sets the native attribute and, by default, a muted **Required** marker after the
label. When most of a form is required, mark only the exceptions:

```svelte
<TextField label="Full name" name="name" required requiredIndicator="none" />
<TextField label="Job title" name="job-title" requiredIndicator="optional" />
```

## Prefix and suffix

Both are snippets rendered inside the field's border, in the muted tone, so the adornment and
the input read as one shape and the focus edge wraps both. A press on an adornment focuses the
input unless it lands on a button or link.

```svelte
{#snippet at()}@{/snippet}
{#snippet copy()}<button type="button" onclick={copyLink}>Copy</button>{/snippet}

<TextField label="Username" name="username" prefix={at} />
<TextField label="Invite link" value={link} readonly suffix={copy} />
```

Keep adornments short. They are not part of the accessible name, so if one carries meaning
(".com is added for you"), say so in the label or hint.

## Label beside the field

`labelPosition="start"` puts the label and hint in a rail at one third of the field's width once
the field itself is 32rem wide (a container query, so it works in any column), with the label
level with the input's text. Narrower than that it stacks like the default.

## Native attributes

Anything else you pass (`inputmode`, `pattern`, `maxlength`, `placeholder`, `readonly`,
`disabled`, `spellcheck`, event handlers) goes straight to the `<input>`.

## Retoning

On a `#09090b` band:

```css
.band {
	background: #09090b;
	color-scheme: dark;
	--text-field-accent: #fafafa;
	--text-field-ink: #fafafa;
	--text-field-muted: #a1a1aa;
	--text-field-placeholder: #a1a1aa;
	--text-field-hairline: rgb(255 255 255 / 0.35);
	--text-field-surface: #18181b;
	--text-field-danger: #f87171;
}
```
