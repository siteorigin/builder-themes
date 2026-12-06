/**
 * Locale-aware number parsing and formatting for text inputs, built on Intl.NumberFormat alone.
 * Self-contained so a currency, percentage or measurement field can copy it as is.
 *
 * Parsing is deliberately forgiving about how a number was typed and strict about what it means:
 * it accepts the locale's own digits and separators, Latin digits, any minus sign and any space,
 * and it rejects anything left over ('12a', '1.2.3', '5 kg').
 */

export interface NumberSymbols {
	/** The locale's decimal separator, such as '.' in en-GB or ',' in de-DE. */
	decimal: string;
	/** The locale's group separator: ',' in en-GB, '.' in de-DE, a narrow space in fr-FR. */
	group: string;
	/** Digits in the last group and in the groups before it: 3 and 3, or 3 and 2 in en-IN. */
	grouping: [primary: number, secondary: number];
	/** Maps each of the locale's own digits (Arabic-Indic, for example) to its Latin digit. */
	digits: Map<string, string>;
}

export type ParseResult =
	{ kind: 'empty' } | { kind: 'number'; value: number } | { kind: 'invalid' };

const symbolCache = new Map<string, NumberSymbols>();

/** The locale's separators and digits, read from Intl.NumberFormat's own output. */
export function numberSymbols(locale: string): NumberSymbols {
	const cached = symbolCache.get(locale);
	if (cached) return cached;
	const format = new Intl.NumberFormat(locale, { useGrouping: true });
	const parts = format.formatToParts(12345.6);
	const digits = new Map<string, string>();
	const nativeDigits = new Intl.NumberFormat(locale, { useGrouping: false }).format(9876543210);
	[...nativeDigits].forEach((d, i) => digits.set(d, String(9 - i)));
	const groups = format
		.formatToParts(1234567890)
		.filter((p) => p.type === 'integer')
		.map((p) => p.value.length);
	const primary = groups.at(-1) ?? 3;
	const symbols: NumberSymbols = {
		decimal: parts.find((p) => p.type === 'decimal')?.value ?? '.',
		group: parts.find((p) => p.type === 'group')?.value ?? ',',
		grouping: [primary, groups.length > 2 ? groups.at(-2)! : primary],
		digits
	};
	symbolCache.set(locale, symbols);
	return symbols;
}

/** Spaces of every width: NBSP, narrow NBSP (fr-FR's group separator), figure and thin spaces. */
const SPACES = /[\s\u00a0\u2007\u2009\u202f]/gu;
/** Bidi marks and other invisible format characters that Intl puts around Arabic numbers. */
const FORMAT_CHARS = /\p{Cf}/gu;
/** Hyphen-minus, the minus sign, and the dashes people paste in their place. */
const MINUS = /^[-\u2212\u2012\u2013\ufe63\uff0d]/u;
/** Arabic-Indic and extended Arabic-Indic digits, accepted in every locale. */
const ARABIC_DIGITS = /[\u0660-\u0669\u06f0-\u06f9]/gu;

function latinDigits(text: string, symbols: NumberSymbols): string {
	let out = '';
	for (const ch of text) out += symbols.digits.get(ch) ?? ch;
	return out.replace(ARABIC_DIGITS, (d) => String((d.codePointAt(0)! - 0x0660) % 0x90));
}

/** Whether chunks split at the group separator follow the locale's grouping, as 12,34,567 does in en-IN. */
function grouped(chunks: string[], [primary, secondary]: [number, number]): boolean {
	if (chunks.length < 2) return true;
	const [first, ...rest] = chunks;
	const last = rest.pop()!;
	const lead = rest.length ? secondary : primary;
	return (
		new RegExp(`^\\d{1,${lead}}$`).test(first) &&
		new RegExp(`^\\d{${primary}}$`).test(last) &&
		rest.every((c) => new RegExp(`^\\d{${secondary}}$`).test(c))
	);
}

/**
 * Parse what a person typed. '1.234,5' in de-DE is 1234.5, '1,234.5' in en-GB is 1234.5.
 *
 * Group separators must sit where the locale puts them, so '1,23.4' is rejected rather than
 * read as 123.4. Without a decimal separator, a single group separator that does not group is
 * read as a decimal point, because phone keyboards often offer only the separator of the
 * device's region ('2.5' typed into a de-DE field means 2,5). The other of '.' and ',' is
 * accepted as a decimal point too, unless the locale groups with it.
 */
export function parseNumber(text: string, locale: string): ParseResult {
	const symbols = numberSymbols(locale);
	let s = latinDigits(text.replace(FORMAT_CHARS, ''), symbols).trim();
	if (s === '') return { kind: 'empty' };

	let sign = '';
	if (MINUS.test(s)) {
		sign = '-';
		s = s.slice(1);
	} else if (s.startsWith('+')) {
		s = s.slice(1);
	}

	/* Spaces group digits in many locales and are harmless in the rest, so they all go. */
	const groupIsSpace = symbols.group.replace(SPACES, '') === '';
	s = s.replace(SPACES, '');

	const group = groupIsSpace ? null : symbols.group;
	const alternate = symbols.decimal === ',' ? '.' : ',';
	const decimals = [symbols.decimal, ...(alternate !== group ? [alternate] : [])];

	let whole = s;
	let fraction = '';
	const decimalAt = decimals.map((d) => s.indexOf(d)).find((i) => i >= 0);
	if (decimalAt !== undefined) {
		whole = s.slice(0, decimalAt);
		fraction = s.slice(decimalAt + 1);
	}

	if (group && whole.includes(group)) {
		const chunks = whole.split(group);
		if (grouped(chunks, symbols.grouping)) {
			whole = chunks.join('');
		} else if (decimalAt === undefined && chunks.length === 2) {
			[whole, fraction] = chunks;
		} else {
			return { kind: 'invalid' };
		}
	}

	if (!/^\d*$/.test(whole) || !/^\d*$/.test(fraction)) return { kind: 'invalid' };
	if (whole === '' && fraction === '') return { kind: 'invalid' };

	const value = Number(`${sign}${whole || '0'}.${fraction || '0'}`);
	return Number.isFinite(value)
		? { kind: 'number', value: value === 0 ? 0 : value }
		: { kind: 'invalid' };
}

/** Digits after the point in a step such as 0.25, used to round away floating-point noise. */
export function decimalsOf(n: number): number {
	if (Number.isInteger(n)) return 0;
	const [, fraction = '', exponent] = /^-?\d*\.?(\d*)(?:e-(\d+))?$/i.exec(String(n)) ?? [];
	return fraction.length + Number(exponent ?? 0);
}

/** Round to a number of decimals without 0.1 + 0.2 drift. */
export function roundTo(n: number, decimals: number): number {
	const factor = 10 ** decimals;
	return Math.round(n * factor) / factor;
}

/** Whether the value sits on the step grid that starts at base (min, or 0). */
export function onStep(value: number, step: number, base: number): boolean {
	const steps = (value - base) / step;
	/* Tolerance scaled to the quotient: absorbs 0.3 / 0.1 = 2.9999999999999996, nothing more. */
	return Math.abs(steps - Math.round(steps)) <= 1e-10 * Math.max(1, Math.abs(steps));
}

/** The nearest value on the step grid, preferring the larger one on a tie. */
export function snapToStep(value: number, step: number, base: number): number {
	const places = Math.max(decimalsOf(step), decimalsOf(base));
	return roundTo(base + Math.round((value - base) / step) * step, places);
}

/** The text a person edits: the locale's decimal separator, no grouping, every digit kept. */
export function formatEditable(value: number, locale: string): string {
	return new Intl.NumberFormat(locale, { useGrouping: false, maximumFractionDigits: 20 }).format(
		value
	);
}

/** The value a form submits: dot decimal, ASCII minus, no grouping, no exponent. */
export function toCanonical(value: number): string {
	return new Intl.NumberFormat('en-US', {
		useGrouping: false,
		maximumFractionDigits: 20,
		numberingSystem: 'latn'
	})
		.format(value)
		.replace('−', '-');
}
