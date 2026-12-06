# Password field

The password input for sign-in, sign-up and reset forms. It shares the label, hint and error
structure of `text-field-01` and adds what a password needs: the right autocomplete token, a
Show/Hide button and a Caps Lock notice.

```svelte
{#snippet forgot()}<a href="/reset-password">Forgot password?</a>{/snippet}

<PasswordField
	label="Password"
	purpose="current"
	name="password"
	required
	labelAction={forgot}
	bind:value={password}
	{error}
/>
```

## Purpose

`purpose` is required because the wrong token breaks password managers. `'current'` sets
`autocomplete="current-password"` so a saved password fills; `'new'` sets `new-password` so the
manager offers to generate one and saves it on submit. A change-password form uses one of each:

```svelte
<PasswordField label="Current password" purpose="current" name="current-password" />
<PasswordField
	label="New password"
	purpose="new"
	name="new-password"
	hint="At least 12 characters."
/>
```

Keep a username or email field in the same form (with `autocomplete="username"`) so the manager
knows whose password it is.

## Show and Hide

The button appears once the page has hydrated. Without JavaScript the field is a plain password
input with no dead button. Pressing it switches the input between `password` and `text` and
keeps the caret where it was; a pointer press leaves focus in the input. On the form's `submit`
and `reset` events the field goes back to hidden, so the browser offers to save the password and
never keeps it in its plain-text form history.

The button is an ordinary action button whose name says what it will do (Show password, Hide
password), followed by a polite "Password shown" or "Password hidden". It has no `aria-pressed`:
a toggle state on top of a changing name is read as "Hide password, pressed".

Bind `revealed` to show two fields together, for example a new password and its confirmation:

```svelte
<PasswordField label="New password" purpose="new" bind:revealed />
<PasswordField label="Confirm new password" purpose="new" bind:revealed />
```

## Caps Lock

While someone types with Caps Lock on, a small chip appears inside the field beside the button
and a polite live region says "Caps Lock is on". The page can only learn the state from a key
event in the field, so the chip appears on the first keypress and goes on blur. It takes space
inside the field, never below it, so the form does not move.

## Errors

Set `error` when your own check or your server rejects the password; the field shows it under
the input with an icon and sets `aria-invalid`. On a sign-in form, pass `reserveError` so the
field holds one line for it from the start and the submit button does not jump when a sign-in
fails.

## Strength feedback

The field never validates or scores. Render your requirements or strength feedback beside it and
pass its id through `describedBy` so it is read after the hint and error.

## Retoning

On a `#09090b` band:

```css
.band {
	background: #09090b;
	color-scheme: dark;
	--password-field-accent: #fafafa;
	--password-field-ink: #fafafa;
	--password-field-muted: #a1a1aa;
	--password-field-placeholder: #a1a1aa;
	--password-field-hairline: rgb(255 255 255 / 0.35);
	--password-field-surface: #18181b;
	--password-field-danger: #f87171;
}
```
