# Masked field

A text field for one fixed format. It adds the separators as the person types, keeps the caret
where they are editing, and keeps the raw value apart from what is shown.

```svelte
<MaskedField
	label="Sort code"
	mask="99-99-99"
	name="sort-code"
	hint="6 digits, like 30-94-12."
	bind:value={sortCode}
	{error}
/>
```

## When to mask, and when not to

Mask a format that is fixed and well known to the person typing it: a UK sort code, a US
national phone number, a product key printed on a card. Do not mask:

- names, which have apostrophes, hyphens, spaces and any length;
- email addresses;
- international phone numbers, which run from 7 to 15 digits in many groupings;
- payment card numbers, which belong in your payment provider's hosted fields;
- anything whose length varies. Use a plain text field and normalise on the server.

## The mask

| Character | Slot                            |
| --------- | ------------------------------- |
| `9`       | a digit                         |
| `A`       | a letter, A to Z                |
| `*`       | a letter or a digit             |
| any other | a literal, added for the person |

Literals appear only once the slot after them has a character, so `1234` shows as `12-34` and an
empty field shows nothing. There is deliberately no `__-__-__` placeholder: screen readers read
it as underscores and in forced-colours mode it looks already filled. Put the format in `hint`
instead, in words and with an example.

## Values

- `value` is the raw value, `309412`. Bind it; it is also what submits under `name`.
- `formattedValue` is what is shown, `30-94-12`. Bind it to read it; pass `formattedName` to
  submit it too.
- An initial `value` may be raw or formatted. It is read back through the mask either way.
- `onComplete(raw)` runs whenever an edit fills the last slot, for example to move on or to
  look up a bank name.

Before the page hydrates the field is a plain text input carrying `name`, so a form posted
without script still sends what was typed, separators and all. Normalise on the server.

## Editing behaviour

- Backspace beside a separator deletes the character before the separator; delete removes the
  one after it. The caret never sticks on a literal.
- Typing or deleting in the middle keeps the caret after the same character.
- Pasted text is stripped of spaces, dashes, dots, brackets and the mask's own literals, then
  re-masked: `123456`, `12 34 56` and `12-34-56` all give the raw value `123456`.
- A character that fits no slot is refused, and a muted notice under the field says what does
  fit. A second refusal in a row is also announced through a polite status. Translate the
  sentences with `rejectMessages`.

## Validation is yours

The field only checks that each character fits its slot. Whether a sort code exists or a phone
number is in service is your server's question. Set `error` when your check fails and clear it
(`null`) when it passes.

## Retoning

On a `#09090b` band:

```css
.band {
	background: #09090b;
	color-scheme: dark;
	--masked-field-accent: #fafafa;
	--masked-field-ink: #fafafa;
	--masked-field-muted: #a1a1aa;
	--masked-field-hairline: rgb(255 255 255 / 0.35);
	--masked-field-surface: #18181b;
	--masked-field-danger: #f87171;
}
```
