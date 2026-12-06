# Password requirements

Feedback under a new-password field: your rules, listed up front and ticked as the password meets
them. It pairs with any password input; the field itself is a separate component.

```svelte
<PasswordRequirements id="password-rules" {password} {rules} showMeter />
```

## The rules are yours, and so is enforcement

Each rule is `{ id, label, test }`. The component calls `test(password)` on every change and
nothing else: no network, no stored value. Write the same checks on your server, because this
block blocks nothing. Lead with length; NIST SP 800-63B advises against composition rules, and a
long passphrase beats a short password with a symbol in it.

```ts
const rules: PasswordRule[] = [
	{ id: 'length', label: 'At least 12 characters', test: (p) => [...p].length >= 12 },
	{ id: 'max', label: 'No more than 64 characters', test: (p) => [...p].length <= 64 },
	{
		id: 'email',
		label: 'Something other than your email address',
		test: (p) => !p.toLowerCase().includes(email)
	}
];
```

Count characters with `[...p].length`, so an emoji counts as one, as most servers count it.

## The meter counts rules

`showMeter` adds one segment per rule, lit as rules are met, and a label beside the heading:
a short count, `3 of 4` (`meterCount`), or one of your `meterLabels`. The last label appears only
when every rule is met, so the meter can never call a password ready that a rule would reject.
It is not a strength estimate.

To add zxcvbn or another estimator, load it in your page and pass its verdict as one more rule,
for example `{ id: 'guess', label: 'Hard to guess', test: () => score >= 3 }`. The bundle stays
yours to choose.

## Server results

A breach check happens on your server. Say so up front with `note`, and when the server rejects
the password, pass its message with `noteTone="error"`:

```svelte
<PasswordRequirements
	{password}
	{rules}
	note="This password has appeared in a known data breach. Choose a different one."
	noteTone="error"
/>
```

The note is not announced on its own. After a failed submit, move focus to the field or to an
error summary, as the rest of your form does.

## Screen readers

The input reads the heading and every rule when it takes focus, through `aria-describedby`.
While typing, nothing is announced per keystroke. One polite summary is spoken after
`announceDelay` (1000 ms) of quiet. Translate it with `summary`, and `metLabel`, `unmetLabel`
and `errorPrefix` with it.
