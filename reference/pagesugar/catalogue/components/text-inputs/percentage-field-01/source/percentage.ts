/**
 * Parsing, rounding and storage conversion for PercentageField. Pure functions, no DOM, so the
 * same rules run on the server, in the browser and in your own code.
 *
 * Every conversion goes through a whole number of display steps ("units"): 12.5% with one
 * fraction digit is 125 units. Converting between units and storage moves the decimal point in
 * the number's text instead of multiplying floats, so 12.5% stores as exactly 0.125, 12.5 or
 * 1250, never 0.12500000000000001.
 */

/** How a percentage is stored: 12.5% is 0.125 as a ratio, 12.5 as a percent, 1250 in basis points. */
export type PercentageStorage = 'ratio' | 'percent' | 'basis-points';

/** The result of reading what someone typed. */
export type PercentageParse =
	{ kind: 'empty' } | { kind: 'invalid' } | { kind: 'number'; units: number };

/** Digits from scripts that write their own numerals, mapped to 0 to 9. */
const DIGIT_BLOCKS = [0x0660, 0x06f0, 0x0966, 0xff10];

/** Moves the decimal point of a finite number by `places` without floating-point arithmetic. */
export function shift(value: number, places: number): number {
	const [mantissa, exponent = '0'] = String(value).toLowerCase().split('e');
	return Number(`${mantissa}e${Number(exponent) + places}`);
}

/** Rounds half away from zero, so 12.25 at one digit is 12.3 and -12.25 is -12.3. */
function roundHalfAway(value: number): number {
	return Math.sign(value) * Math.round(Math.abs(value));
}

/** Fraction digits clamped to the supported 0 to 2. */
export function clampDigits(fractionDigits: number): number {
	return Math.min(2, Math.max(0, Math.trunc(fractionDigits) || 0));
}

/** A stored value as whole display units, or null when it is missing or not finite. */
export function storedToUnits(
	value: number | null | undefined,
	storage: PercentageStorage,
	fractionDigits: number
): number | null {
	if (value == null || !Number.isFinite(value)) return null;
	const places = fractionDigits + (storage === 'ratio' ? 2 : storage === 'basis-points' ? -2 : 0);
	const units = roundHalfAway(shift(value, places));
	return Number.isSafeInteger(units) ? units : null;
}

/** Whole display units as the stored value, in the storage's own unit. */
export function unitsToStored(
	units: number,
	storage: PercentageStorage,
	fractionDigits: number
): number {
	const places = -fractionDigits - (storage === 'ratio' ? 2 : storage === 'basis-points' ? -2 : 0);
	/* Basis points are whole by definition: 12.345% is 1235, not 1234.5. */
	const stored = shift(units, places);
	return storage === 'basis-points' ? roundHalfAway(stored) : stored;
}

/** A displayed percent (12.5) as whole display units, rounded to the field's digits. */
export function percentToUnits(percent: number, fractionDigits: number): number {
	return roundHalfAway(shift(percent, fractionDigits));
}

/** Whole display units back to a displayed percent (125 units at one digit is 12.5). */
export function unitsToPercent(units: number, fractionDigits: number): number {
	return shift(units, -fractionDigits);
}

/**
 * Reads typed text as a displayed percent. Accepts a dot or a comma as the decimal mark in any
 * locale (people type the one on their keyboard), the locale's own digits, a leading sign, and
 * one percent sign before or after the number with optional space beside it. Rejects thousands
 * separators, more than one decimal mark, spaces inside the number and anything else, rather
 * than guessing: the other mark followed by exactly three digits (1,000 in English, 1.000 in
 * German) reads as grouping, so it is refused. The result is rounded to `fractionDigits` in the
 * text itself, half away from zero, so no float conversion ever decides the rounding.
 */
export function parsePercent(text: string, fractionDigits: number, locale = 'en'): PercentageParse {
	let s = '';
	for (const char of text) {
		const code = char.codePointAt(0)!;
		const block = DIGIT_BLOCKS.find((start) => code >= start && code <= start + 9);
		s += block === undefined ? char : String(code - block);
	}
	s = s
		.replace(/[\u200e\u200f\u061c]/g, '')
		.replace(/\u2212/g, '-')
		.trim()
		/* One percent sign at either end, with any space between it and the number. */
		.replace(/^[%\u066a\uff05]\s*|\s*[%\u066a\uff05]$/, '');
	if (s === '') return { kind: 'empty' };

	const match = /^([+-]?)(\d*)(?:[.,\u066b](\d*))?$/.exec(s);
	if (!match || (match[2] === '' && !match[3])) return { kind: 'invalid' };
	const [, sign, whole, fraction = ''] = match;
	const mark = s.match(/[.,\u066b]/)?.[0];
	if (mark && mark !== decimalMark(locale) && fraction.length === 3) return { kind: 'invalid' };

	/* Keep fractionDigits digits, then carry one if the first dropped digit is 5 or more. */
	const kept = `${whole}${fraction.slice(0, fractionDigits).padEnd(fractionDigits, '0')}`;
	const carry = (fraction[fractionDigits] ?? '0') >= '5' ? 1 : 0;
	const magnitude = Number(kept.replace(/^0+(?=\d)/, '') || '0') + carry;
	if (!Number.isSafeInteger(magnitude)) return { kind: 'invalid' };
	const units = sign === '-' ? -magnitude : magnitude;
	return { kind: 'number', units: units === 0 ? 0 : units };
}

/** Where the locale puts the percent sign, the glyph it uses, and whether a space precedes it. */
export interface PercentSign {
	symbol: string;
	position: 'prefix' | 'suffix';
	spaced: boolean;
}

/** Reads the percent sign's glyph, side and spacing from the locale (Turkish writes %12). */
export function percentSign(locale: string): PercentSign {
	const parts = safeFormat(locale, { style: 'percent' }).formatToParts(0.5);
	const signAt = parts.findIndex((part) => part.type === 'percentSign');
	const numberAt = parts.findIndex((part) => part.type === 'integer');
	if (signAt < 0) return { symbol: '%', position: 'suffix', spaced: false };
	const position = signAt < numberAt ? 'prefix' : 'suffix';
	const between = parts.slice(Math.min(signAt, numberAt) + 1, Math.max(signAt, numberAt));
	const spaced = between.some((part) => /\s/.test(part.value));
	return { symbol: parts[signAt].value.trim(), position, spaced };
}

/** Units as the text the field shows while not being edited: 12.5, or 12,5 in French. */
export function formatUnits(units: number, fractionDigits: number, locale: string): string {
	return safeFormat(locale, {
		minimumFractionDigits: 0,
		maximumFractionDigits: fractionDigits,
		useGrouping: false
	}).format(unitsToPercent(units, fractionDigits));
}

/**
 * The bounds as a range with the sign on both ends: 0%–100%, 0 %–100 % in French, %0–%100 in
 * Turkish. Built from two formatted percents rather than Intl's formatRange, whose output and
 * availability vary by engine, so the server and the browser always agree.
 */
export function formatRange(
	min: number,
	max: number,
	fractionDigits: number,
	locale: string
): string {
	return `${formatPercent(min, fractionDigits, locale)}–${formatPercent(max, fractionDigits, locale)}`;
}

/** A single percent with its sign, for messages: 12.5%, or 12,5 % in French. */
export function formatPercent(percent: number, fractionDigits: number, locale: string): string {
	return safeFormat(locale, {
		style: 'percent',
		minimumFractionDigits: 0,
		maximumFractionDigits: fractionDigits
	}).format(shift(percent, -2));
}

/** The widest text the field has to hold, in characters, so it can be sized to fit. */
export function widestText(
	min: number,
	max: number,
	fractionDigits: number,
	locale: string
): number {
	const wide = (n: number) =>
		safeFormat(locale, {
			minimumFractionDigits: fractionDigits,
			maximumFractionDigits: fractionDigits,
			useGrouping: false
		}).format(n).length;
	return Math.max(wide(min), wide(max));
}

/** The locale's own decimal mark: . in English, , in French and German. */
function decimalMark(locale: string): string {
	const parts = safeFormat(locale, {}).formatToParts(1.5);
	return parts.find((part) => part.type === 'decimal')?.value ?? '.';
}

/** Intl with a fallback to English when the locale tag is malformed. */
function safeFormat(locale: string, options: Intl.NumberFormatOptions): Intl.NumberFormat {
	try {
		return new Intl.NumberFormat(locale, { numberingSystem: 'latn', ...options });
	} catch {
		return new Intl.NumberFormat('en', { numberingSystem: 'latn', ...options });
	}
}
