/**
 * The mask grammar and the edits MaskedField makes with it. Pure functions, no DOM, so the
 * behaviour can be tested and reused on a server.
 *
 * A mask is a string where `9` is a digit slot, `A` a letter slot (A to Z), `*` a letter or digit
 * slot, and every other character a literal: `99-99-99`, `(999) 999-9999`, `AAAA-9999-****`.
 * The raw value holds only what was typed into slots; literals are added by `format`.
 */

export type SlotKind = 'digit' | 'letter' | 'alphanumeric';
export type MaskToken = { slot: SlotKind } | { literal: string };

export interface CompiledMask {
	/** The mask string it was compiled from. */
	source: string;
	tokens: MaskToken[];
	/** The kind of each slot, in order. */
	slots: SlotKind[];
	/** Formatted length when complete, for maxlength. */
	length: number;
}

export interface FitResult {
	/** The characters that landed in slots, normalised. */
	raw: string;
	/** Characters that fit no slot and are not a separator. */
	rejected: number;
	/** The slot the first rejected character was aimed at. */
	rejectedKind?: SlotKind;
}

export interface EditResult extends FitResult {
	/** Raw index the caret sits before after the edit. */
	caret: number;
	/** Characters already in the field that no longer fit a slot after the edit and were lost. */
	dropped?: number;
}

const SLOT_CHARS: Record<string, SlotKind> = { '9': 'digit', A: 'letter', '*': 'alphanumeric' };

/* Typed separators are skipped quietly rather than reported, so pasting 12 34 56 or 12.34.56 works. */
const SEPARATOR = /[\s\-‐‑‒–—_./\\()[\]+#:,]/u;

export function compileMask(source: string): CompiledMask {
	const tokens: MaskToken[] = [...source].map((ch) =>
		SLOT_CHARS[ch] ? { slot: SLOT_CHARS[ch] } : { literal: ch }
	);
	const slots = tokens.flatMap((t) => ('slot' in t ? [t.slot] : []));
	return { source, tokens, slots, length: tokens.length };
}

/**
 * The character as it is stored if it fits a slot of this kind, otherwise null. Digits from other
 * scripts (Arabic-Indic, Persian, full-width) are stored as 0 to 9.
 */
export function acceptChar(kind: SlotKind, ch: string): string | null {
	const digit = toAsciiDigit(ch);
	const letter = /^[A-Za-z]$/.test(ch);
	if (kind === 'digit') return digit;
	if (kind === 'letter') return letter ? ch : null;
	return digit ?? (letter ? ch : null);
}

function toAsciiDigit(ch: string): string | null {
	if (/^[0-9]$/.test(ch)) return ch;
	if (!/^\p{Nd}$/u.test(ch)) return null;
	const code = ch.codePointAt(0)!;
	/* The zero of each script people commonly type digits in: Arabic-Indic, Persian, Devanagari,
	   Bengali and full-width. Each block runs 0 to 9 from there. */
	for (const zero of [0x0660, 0x06f0, 0x0966, 0x09e6, 0xff10]) {
		if (code >= zero && code <= zero + 9) return String(code - zero);
	}
	return null;
}

function isSeparator(mask: CompiledMask, ch: string) {
	return SEPARATOR.test(ch) || mask.tokens.some((t) => 'literal' in t && t.literal === ch);
}

/**
 * The formatted display for a raw value. Literals appear only once the slot after them has a
 * character, so `1234` shows as `12-34`, never `12-34-`, and an empty value shows nothing.
 * Literals after the last slot appear once every slot is filled.
 */
export function format(mask: CompiledMask, raw: string): string {
	let out = '';
	let i = 0;
	for (const token of mask.tokens) {
		if ('slot' in token) {
			if (i >= raw.length) break;
			out += raw[i++];
		} else if (i < raw.length || i === mask.slots.length) {
			out += token.literal;
		} else break;
	}
	return out;
}

/**
 * Fits characters into slots starting at slot `from`, ignoring literals: what a typed or pasted
 * insertion contributes. Separators are skipped; anything else that fits no slot is rejected.
 * Stops when the slots run out.
 */
export function fit(mask: CompiledMask, text: string, from = 0): FitResult {
	let raw = '';
	let rejected = 0;
	let rejectedKind: SlotKind | undefined;
	for (const ch of text) {
		const slot = from + raw.length;
		if (slot >= mask.slots.length) break;
		const kind = mask.slots[slot];
		const stored = acceptChar(kind, ch);
		if (stored) raw += stored;
		else if (!isSeparator(mask, ch)) {
			rejected++;
			rejectedKind ??= kind;
		}
	}
	return { raw, rejected, rejectedKind };
}

/**
 * Reads a whole value, formatted or not, back to raw: an initial value, autofill, or what the
 * browser left after an edit it handled itself. Literals in the text line up with the mask's
 * literals, so `(555) 010-0142` and `5550100142` read the same.
 */
export function parse(mask: CompiledMask, text: string): FitResult {
	let raw = '';
	let rejected = 0;
	let rejectedKind: SlotKind | undefined;
	let t = 0;
	for (const ch of text) {
		let matchedLiteral = false;
		while (t < mask.tokens.length) {
			const token = mask.tokens[t];
			if (!('literal' in token)) break;
			t++;
			if (token.literal === ch) {
				matchedLiteral = true;
				break;
			}
		}
		if (matchedLiteral) continue;
		if (t >= mask.tokens.length) break;
		const kind = (mask.tokens[t] as { slot: SlotKind }).slot;
		const stored = acceptChar(kind, ch);
		if (stored) {
			raw += stored;
			t++;
		} else if (!isSeparator(mask, ch)) {
			rejected++;
			rejectedKind ??= kind;
		}
	}
	return { raw, rejected, rejectedKind };
}

/**
 * Reads a value that may be raw or formatted. Text whose every character lands in a slot is raw
 * and kept as it is, so a raw 155 under the mask '+1 999' is not mistaken for the literal 1;
 * anything else is read as formatted text.
 */
export function normalise(mask: CompiledMask, text: string): FitResult {
	const asRaw = fit(mask, text);
	return asRaw.raw.length === [...text].length ? asRaw : parse(mask, text);
}

/** How many slot characters sit before this position in a formatted value. */
export function slotsBefore(mask: CompiledMask, position: number): number {
	let count = 0;
	for (let i = 0; i < position && i < mask.tokens.length; i++) {
		if ('slot' in mask.tokens[i]) count++;
	}
	return count;
}

/**
 * The position in the formatted value for a raw caret index: just before slot `index` when that
 * slot holds a character (so the caret sits after any literal in front of it), else the end.
 */
export function caretPosition(mask: CompiledMask, raw: string, index: number): number {
	const formatted = format(mask, raw);
	if (index >= raw.length) return formatted.length;
	let seen = 0;
	for (let i = 0; i < mask.tokens.length; i++) {
		if ('slot' in mask.tokens[i]) {
			if (seen === index) return i;
			seen++;
		}
	}
	return formatted.length;
}

/**
 * Replaces raw[start, end) with typed or pasted text. When the field is full the insertion is
 * dropped, as maxlength would. Characters after the edit are refitted; in a mixed mask any that
 * no longer fit their new slot are counted in `dropped`, so the caller can refuse the edit.
 */
export function insertText(
	mask: CompiledMask,
	raw: string,
	start: number,
	end: number,
	text: string
): EditResult {
	const head = raw.slice(0, start);
	const tail = raw.slice(end);
	/* Text pasted at the start may be a whole formatted value with the mask's own literals. */
	const typed = start === 0 ? normalise(mask, text) : fit(mask, text, start);
	const room = Math.max(0, mask.slots.length - head.length - tail.length);
	const inserted = typed.raw.slice(0, room);
	const rest = fit(mask, inserted + tail, start).raw;
	return {
		raw: head + rest,
		rejected: typed.rejected,
		rejectedKind: typed.rejectedKind,
		caret: start + inserted.length,
		dropped: inserted.length + tail.length - rest.length
	};
}

/**
 * Deletes from a formatted selection. A collapsed backspace or delete next to a literal removes
 * the slot character beyond it, so the caret never sticks on a separator. Characters after the
 * deletion are refitted, as for an insertion.
 */
export function deleteText(
	mask: CompiledMask,
	raw: string,
	selectionStart: number,
	selectionEnd: number,
	direction: 'backward' | 'forward'
): EditResult {
	let start = slotsBefore(mask, selectionStart);
	let end = slotsBefore(mask, selectionEnd);
	if (start === end) {
		if (direction === 'backward') start = Math.max(0, start - 1);
		else end = Math.min(raw.length, end + 1);
	}
	const tail = raw.slice(end);
	const rest = fit(mask, tail, start).raw;
	return {
		raw: raw.slice(0, start) + rest,
		rejected: 0,
		caret: start,
		dropped: tail.length - rest.length
	};
}
