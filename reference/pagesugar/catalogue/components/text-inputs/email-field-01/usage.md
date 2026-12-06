# Email field

The text field's label, hint and error structure with the email-specific parts set for you:
`type="email"`, `autocomplete="email"`, `inputmode="email"`, spellcheck and autocapitalize off,
and an optional typo suggestion for common webmail domains.

```svelte
<EmailField
	label="Email address"
	name="email"
	required
	hint="We'll send your receipt here."
	bind:value={email}
	{error}
/>
```

## The typo suggestion

When the field loses focus, the domain is compared with `suggestDomains`. If it is one edit away
from a short domain (`aol.com`, `me.com`) or two from a longer one (`gmial.com`, `hotmial.com`),
a line appears under the field:

> Did you mean sam@**gmail.com**?

The address is a button. Pressing it writes the address into the field, fires `input` and
`change`, and puts focus back in the field. Nothing happens unless it is pressed: the order
or sign-up still submits with what was typed. Typing again hides the line until the next blur.

The local part (before the `@`) keeps the case it was typed in. Only the domain is compared, in
lower case.

Turn it off with `suggestDomains={false}`, which suits sign-in forms where the account already
exists. Extend it for your audience:

```svelte
<script lang="ts">
	import EmailField, {
		COMMON_EMAIL_DOMAINS
	} from '$lib/components/email-field-01/EmailField.svelte';
	const domains = ['gmx.de', 'web.de', 't-online.de', ...COMMON_EMAIL_DOMAINS];
</script>

<EmailField
	label="E-Mail-Adresse"
	name="email"
	suggestDomains={domains}
	suggestionText="Meinten Sie {email}?"
	suggestionAction="{email} verwenden"
/>
```

`suggestEmail(value, domains, multiple)` is exported too, if you want the same check on the
server or in a confirmation step.

## What it does not do

It never tells anyone an address is real. Format checking is the browser's `type="email"` rule;
whether the address exists, receives mail or is already registered is for your backend to find
out, usually by sending a confirmation email. Keep the copy around the field honest to that:
"We'll send your receipt here", not "Verified".

## Sign-in forms

Use `autocomplete="username"` (or `"username webauthn"` with passkeys) so password managers pair
the field with the password below it, and switch suggestions off.

## Several addresses

`multiple` sets the native attribute: the browser accepts comma-separated addresses and checks
each one. Say "Separate addresses with commas" in the hint, because nothing else tells a screen
reader user. On blur the bound value is tidied to `a, b, c` and empty entries are dropped; the
browser submits the list without the spaces (`a,b,c`).

## Keeping the layout still

The error and the suggestion each add a line under the field. Set `reserveFeedback` to hold space
for them, so a suggestion appearing as someone tabs on doesn't push the next field down: one line,
or two when the field is under 22rem wide, where "Did you mean …?" usually wraps. A longer
suggestion, or an error and a suggestion together, still grow the field.

## Retoning

On a `#09090b` band:

```css
.band {
	background: #09090b;
	color-scheme: dark;
	--email-field-accent: #fafafa;
	--email-field-ink: #fafafa;
	--email-field-muted: #a1a1aa;
	--email-field-placeholder: #a1a1aa;
	--email-field-hairline: rgb(255 255 255 / 0.35);
	--email-field-surface: #18181b;
	--email-field-danger: #f87171;
}
```
