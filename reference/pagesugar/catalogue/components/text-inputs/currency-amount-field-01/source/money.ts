/**
 * Money helpers for the currency amount field. Amounts are integers in the currency's minor unit
 * (1250 GBP is £12.50, 1500 JPY is ¥1,500), and every conversion between text and minor units
 * works on digit strings, so 19.99 becomes 1999 and never 1998.9999999999998.
 */

/** How one currency is written in one locale. */
export interface CurrencyFormat {
	/** ISO 4217 code, upper case. */
	code: string;
	locale: string;
	/** Decimal places in the minor unit: 2 for GBP, 0 for JPY, 3 for KWD. */
	digits: number;
	/** What the adornment shows: the locale's symbol (£, US$, ¥) or the code. */
	mark: string;
	/** Whether the locale writes the mark before or after the number. */
	position: 'before' | 'after';
	/** The locale's decimal separator: '.', ',' or the Arabic decimal mark. */
	decimal: string;
	/** Every way the currency may be written in this locale (symbol, narrow symbol, code), for parsing. */
	signs: string[];
	/** The locale's currency name in words, such as "British Pound". */
	name: string;
}

export type ParseResult =
	{ ok: true; minor: number | null } | { ok: false; reason: 'invalid' | 'decimals' | 'too-large' };

const cache = new Map<string, CurrencyFormat>();

/** Reads the currency's decimal places, mark, mark position and name from Intl. */
export function currencyFormat(
	locale: string,
	currency: string,
	display: 'symbol' | 'code' = 'symbol'
): CurrencyFormat {
	const code = currency.toUpperCase();
	const key = `${locale}|${code}|${display}`;
	const hit = cache.get(key);
	if (hit) return hit;

	const money = new Intl.NumberFormat(locale, {
		style: 'currency',
		currency: code,
		currencyDisplay: display
	});
	const parts = money.formatToParts(1);
	const markAt = parts.findIndex((p) => p.type === 'currency');
	const numberAt = parts.findIndex((p) => p.type === 'integer');
	const decimal =
		new Intl.NumberFormat(locale).formatToParts(1.5).find((p) => p.type === 'decimal')?.value ??
		'.';
	const sign = (currencyDisplay: 'symbol' | 'narrowSymbol' | 'code') =>
		new Intl.NumberFormat(locale, { style: 'currency', currency: code, currencyDisplay })
			.formatToParts(1)
			.find((p) => p.type === 'currency')?.value ?? code;
	const format: CurrencyFormat = {
		code,
		locale,
		digits: money.resolvedOptions().maximumFractionDigits ?? 2,
		mark: parts[markAt]?.value ?? code,
		position: markAt > numberAt ? 'after' : 'before',
		decimal,
		/* Longest first, so "US$" goes before "$" can leave "US" behind. */
		signs: [...new Set([sign('symbol'), sign('narrowSymbol'), code])].sort(
			(a, b) => b.length - a.length
		),
		name: new Intl.DisplayNames([locale], { type: 'currency' }).of(code) ?? code
	};
	cache.set(key, format);
	return format;
}

/** Minor units as an exact decimal string: 1999 with 2 digits is "19.99". */
export function toDecimalString(minor: number, digits: number): string {
	const raw = String(Math.trunc(Math.abs(minor))).padStart(digits + 1, '0');
	if (digits === 0) return raw;
	return `${raw.slice(0, -digits)}.${raw.slice(-digits)}`;
}

/**
 * The number as the field shows it, without the mark: "1,234.56" in en, "1.234,56" in de-DE,
 * "1,500" for yen. The decimal string goes to Intl as a string, so no float is involved.
 */
export function formatAmount(minor: number, format: CurrencyFormat): string {
	const formatter = new Intl.NumberFormat(format.locale, {
		minimumFractionDigits: format.digits,
		maximumFractionDigits: format.digits
	});
	return formatter.format(
		toDecimalString(minor, format.digits) as unknown as Parameters<typeof formatter.format>[0]
	);
}

/** The amount with its mark, as the locale writes money: "£5.00", "1.234,56 €". */
export function formatMoney(minor: number, format: CurrencyFormat): string {
	const formatter = new Intl.NumberFormat(format.locale, {
		style: 'currency',
		currency: format.code,
		minimumFractionDigits: format.digits,
		maximumFractionDigits: format.digits
	});
	return formatter.format(
		toDecimalString(minor, format.digits) as unknown as Parameters<typeof formatter.format>[0]
	);
}

/* Spaces, including the no-break and narrow no-break spaces some locales group with, and the
   direction marks Intl puts around Hebrew and Arabic amounts. */
const SPACES = /[\s\u00a0\u202f\u200e\u200f\u061c\u202a-\u202e\u2066-\u2069]/g;
/* Grouping and decimal characters any locale might use, Arabic's decimal and grouping marks included. */
const SEPARATORS = /[.,'’\u066b\u066c]/g;

/* Zeros of the decimal digit sets Intl formats with: Arabic-Indic, Persian, Devanagari, Bengali,
   Thai, Lao, Tibetan, Myanmar, Khmer, Mongolian and full-width. */
const ZEROS = [
	0x660, 0x6f0, 0x966, 0x9e6, 0xa66, 0xae6, 0xb66, 0xbe6, 0xc66, 0xce6, 0xd66, 0xe50, 0xed0, 0xf20,
	0x1040, 0x17e0, 0x1810, 0xff10
];

/** Non-Latin decimal digits read as 0 to 9. */
function latinDigits(text: string): string {
	return text.replace(/\p{Nd}/gu, (d) => {
		const code = d.codePointAt(0)!;
		const zero = ZEROS.find((z) => code >= z && code <= z + 9);
		return zero === undefined ? d : String(code - zero);
	});
}

/**
 * Reads what a person typed or pasted into minor units. Marks, codes and spaces are ignored, so
 * "£1,234.50", "1 234,50 €" and "EUR 12" all read, and non-Latin digits read as 0 to 9. The
 * locale's decimal separator always means decimals. A point or comma that is not the locale's
 * means decimals only when it appears once, with one or two digits after it and no other
 * separator before it, so "12,5" in en is 12.50 and "1,250" is one thousand two hundred and
 * fifty. Empty text is a valid null.
 */
export function parseAmount(text: string, format: CurrencyFormat): ParseResult {
	let cleaned = latinDigits(text.replace(SPACES, ''));
	if (!cleaned) return { ok: true, minor: null };

	/* Drop the currency's own signs and any currency symbol; anything else left is not a number. */
	for (const sign of format.signs) cleaned = cleaned.split(sign).join('');
	cleaned = cleaned.replace(new RegExp(format.code, 'gi'), '').replace(/\p{Sc}/gu, '');
	if (!/\d/.test(cleaned) || /[^\d.,'’\u066b\u066c]/.test(cleaned)) {
		return { ok: false, reason: 'invalid' };
	}

	let whole = cleaned;
	let fraction = '';
	const at = cleaned.lastIndexOf(format.decimal);
	if (at !== -1) {
		if (cleaned.indexOf(format.decimal) !== at) return { ok: false, reason: 'invalid' };
		whole = cleaned.slice(0, at);
		fraction = cleaned.slice(at + format.decimal.length);
	} else {
		for (const other of ['.', ','].filter((c) => c !== format.decimal)) {
			const first = cleaned.indexOf(other);
			const tail = cleaned.slice(first + 1);
			if (
				first !== -1 &&
				first === cleaned.lastIndexOf(other) &&
				/^\d{1,2}$/.test(tail) &&
				!/[.,'’\u066b\u066c]/.test(cleaned.slice(0, first))
			) {
				whole = cleaned.slice(0, first);
				fraction = tail;
				break;
			}
		}
	}

	/* Grouping separators may sit anywhere in the whole part; a separator in the fraction may not. */
	whole = whole.replace(SEPARATORS, '');
	if (!/^\d*$/.test(fraction)) return { ok: false, reason: 'invalid' };
	if (!whole && !fraction) return { ok: false, reason: 'invalid' };

	/* Trailing zeros are not precision: 25.00 is fine for pounds, 1500.0 for yen. */
	const significant = fraction.replace(/0+$/, '');
	if (significant.length > format.digits) return { ok: false, reason: 'decimals' };

	const digits = `${whole || '0'}${significant.padEnd(format.digits, '0')}`.replace(
		/^0+(?=\d)/,
		''
	);
	const minor = Number(digits);
	if (!Number.isSafeInteger(minor)) return { ok: false, reason: 'too-large' };
	return { ok: true, minor };
}
