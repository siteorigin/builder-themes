/**
 * Local filtering for the combobox: accent- and case-insensitive matching on an option's label,
 * then its keywords, ranked so a match at the start of the label comes first, then one at the
 * start of a word, then one inside a word. Each result carries the label split into matched and
 * unmatched runs, so the popup can set the typed text in a heavier weight.
 */

export interface ComboboxOption {
	/** What the form posts and what `value` holds. Unique within the list. */
	value: string;
	/** What the person reads and what the field shows once chosen. */
	label: string;
	/** Other names that should find this option: 'Deutschland' for Germany, 'NZ' for New Zealand. */
	keywords?: string[];
	/** One short muted line under the label: a role, a region, opening hours. */
	description?: string;
	/** Listed but not selectable. */
	disabled?: boolean;
}

export interface ComboboxSegment {
	text: string;
	match: boolean;
}

export interface ComboboxMatch {
	option: ComboboxOption;
	/** The label in matched and unmatched runs. */
	label: ComboboxSegment[];
	/** Set when only a keyword matched: that keyword, split the same way, shown beside the label. */
	keyword?: ComboboxSegment[];
}

interface Folded {
	text: string;
	/** For each folded code unit, the index of the original character it came from, plus the end. */
	map: number[];
}

/** Lower-cases and strips accents character by character, keeping a map back to the original. */
function fold(source: string): Folded {
	let text = '';
	const map: number[] = [];
	let index = 0;
	for (const char of source) {
		const folded = char
			.normalize('NFD')
			.replace(/\p{M}/gu, '')
			.toLocaleLowerCase()
			// Final sigma folds to the medial form, so ΟΣ and ος match.
			.replace(/ς/g, 'σ');
		for (let i = 0; i < folded.length; i++) map.push(index);
		text += folded;
		index += char.length;
	}
	map.push(source.length);
	return { text, map };
}

/** The query as it is compared: folded, trimmed, inner whitespace collapsed. */
export function normalizeQuery(query: string): string {
	return fold(query.trim().replace(/\s+/g, ' ')).text;
}

const WORD_CHAR = /[\p{L}\p{N}]/u;

/**
 * The best occurrence of the query in a text: rank 0 at its start, 1 at the start of a later
 * word, 2 inside a word. Returns null when the text does not contain the query.
 */
function find(source: string, query: string): { rank: number; start: number; end: number } | null {
	const { text, map } = fold(source);
	let best: { rank: number; start: number; end: number } | null = null;
	for (let at = text.indexOf(query); at !== -1; at = text.indexOf(query, at + 1)) {
		// The whole character before the match, so a letter outside the BMP is not read as half a pair.
		const before = at === 0 ? '' : ([...text.slice(Math.max(0, at - 2), at)].at(-1) ?? '');
		const rank = at === 0 ? 0 : WORD_CHAR.test(before) ? 2 : 1;
		if (!best || rank < best.rank) {
			const start = map[at];
			const end = Math.max(map[at + query.length] ?? source.length, start + 1);
			best = { rank, start, end };
			if (rank === 0) break;
		}
	}
	return best;
}

function split(source: string, range?: { start: number; end: number } | null): ComboboxSegment[] {
	if (!range) return [{ text: source, match: false }];
	return [
		{ text: source.slice(0, range.start), match: false },
		{ text: source.slice(range.start, range.end), match: true },
		{ text: source.slice(range.end), match: false }
	].filter((segment) => segment.text);
}

/** Every option, unranked and unmarked, for an empty query. */
export function allOptions(options: ComboboxOption[]): ComboboxMatch[] {
	return options.map((option) => ({ option, label: split(option.label) }));
}

/**
 * The options that match the query, best first. Label matches outrank keyword matches; ties keep
 * the order the options were given in.
 */
export function filterOptions(options: ComboboxOption[], query: string): ComboboxMatch[] {
	const needle = normalizeQuery(query);
	if (!needle) return allOptions(options);

	const ranked: { rank: number; match: ComboboxMatch }[] = [];
	for (const option of options) {
		const inLabel = find(option.label, needle);
		if (inLabel) {
			ranked.push({ rank: inLabel.rank, match: { option, label: split(option.label, inLabel) } });
			continue;
		}
		// The keyword with the strongest match speaks for the option, not merely the first one.
		let best: { rank: number; keyword: string; range: { start: number; end: number } } | null =
			null;
		for (const keyword of option.keywords ?? []) {
			const inKeyword = find(keyword, needle);
			if (inKeyword && (!best || inKeyword.rank < best.rank))
				best = { rank: inKeyword.rank, keyword, range: inKeyword };
		}
		if (best) {
			ranked.push({
				rank: 3 + Math.min(best.rank, 1),
				match: { option, label: split(option.label), keyword: split(best.keyword, best.range) }
			});
		}
	}
	// Array.prototype.sort is stable, so equal ranks keep the given order.
	return ranked.sort((a, b) => a.rank - b.rank).map((entry) => entry.match);
}

/** Marks the query inside options that came back from a search, without filtering or reordering. */
export function markOptions(options: ComboboxOption[], query: string): ComboboxMatch[] {
	const needle = normalizeQuery(query);
	return options.map((option) => ({
		option,
		label: split(option.label, needle ? find(option.label, needle) : null)
	}));
}
