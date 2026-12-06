# Currency amount field

A money field that keeps the stored value apart from what the person sees. The value is an
integer in the currency's minor unit plus its ISO 4217 code:

```ts
{ amountMinor: 1250, currency: 'GBP' } // £12.50
{ amountMinor: 1500, currency: 'JPY' } // ¥1,500, yen has no minor unit
```

```svelte
<CurrencyAmountField
	label="Your donation"
	currency="GBP"
	locale="en-GB"
	size="lg"
	minMinor={500}
	bind:value={gift}
/>
```

## What it reads

Text is read as digit strings, never through a float, so 19.99 stores 1999. The mark, the code
and spaces are ignored, so pasted `£1,234.50`, `GBP 12` and `1.234,56 €` all read. The locale's
decimal separator always means decimals; the other separator means decimals only when it appears
once with one or two digits after it (`12,5` in en-GB is £12.50, `1,250` is £1,250.00). Grouping
is added when the person leaves the field, never while they type.

Decimal places come from `Intl.NumberFormat(...).resolvedOptions().maximumFractionDigits`: two for
GBP, none for JPY, three for KWD. For a currency with none, typing a decimal separator does
nothing, and pasted fractions get an error. Trailing zeros are fine (`1500.00` yen is 1500).

## Submitting

The visible input has no name. The value submits as two hidden fields, `amount_minor` and
`currency` (rename with `amountName` and `currencyName`), which update on blur, on Enter and on
a currency change. With a select, the select itself carries `currency`.

The field's own errors (unreadable text, too many decimals, below `minMinor`, above `maxMinor`)
set a custom validity message on the input, so a native submit stops on them. Your own `error`
replaces the message but does not block submission; do that in your submit handler.

Every editable field holds one 20 px line under the border for its messages, so an error or the
currency note appears without pushing the rest of the form down. Pass `reserveMessage={false}` to
drop it in a dense table.

## Choosing a currency

`currencies` adds a select as the field's last segment, inside the same border, with its own
visible label above it. Changing it keeps the figures and never converts them; a note under the
field says so and a polite status region announces it. Between currencies with the same decimal
places `amountMinor` does not change. From GBP to JPY, 25.00 becomes ¥25.

## Bounds

`minMinor` and `maxMinor` are in minor units and appear after the hint as money in the field's
locale: "Minimum £5.00.", "Maximum $2,400.00.", "£5.00 to £10,000.00.".

## Other languages

Pass `locale` and translate the sentences the field writes with `messages`:

```svelte
<CurrencyAmountField
	label="Rechnungsbetrag"
	currency="EUR"
	locale="de-DE"
	errorPrefix="Fehler:"
	messages={{ invalid: 'Geben Sie einen Betrag in Ziffern ein, zum Beispiel {example}.' }}
/>
```

`{currency}` is the currency's name from `Intl.DisplayNames` in that locale, `{code}` the ISO
code, `{min}`, `{max}` and `{example}` formatted amounts, `{digits}` the decimal places.

## Retoning

On a `#09090b` band:

```css
.band {
	background: #09090b;
	color-scheme: dark;
	--currency-amount-field-accent: #fafafa;
	--currency-amount-field-ink: #fafafa;
	--currency-amount-field-muted: #a1a1aa;
	--currency-amount-field-placeholder: #a1a1aa;
	--currency-amount-field-hairline: rgb(255 255 255 / 0.35);
	--currency-amount-field-surface: #18181b;
	--currency-amount-field-danger: #f87171;
}
```

## The parsing helper

`money.ts` holds the parsing and formatting (`currencyFormat`, `parseAmount`, `formatAmount`,
`formatMoney`) with no Svelte in it, so a number or percentage field can reuse it.
