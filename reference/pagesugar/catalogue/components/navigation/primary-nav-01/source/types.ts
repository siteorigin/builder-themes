/** One top-level destination. */
export interface NavLink {
	label: string;
	href: string;
}

/** How currentPath is compared with each href. */
export type NavMatch = 'exact' | 'prefix';

/** What marks the current page in the row. */
export type NavIndicator = 'underline' | 'pill';

/** The aria-current value for a link: the page itself, a section containing it, or neither. */
export type CurrentState = 'page' | 'true' | undefined;

/** Pathname only: no query, no hash, no trailing slash (except the root). */
export const normalizePath = (path: string): string => {
	const bare = path.split(/[?#]/, 1)[0];
	return bare.length > 1 ? bare.replace(/\/+$/, '') : bare;
};

/**
 * Index of the item that is current, or -1. An exact match always wins. With `prefix`, the
 * item whose href is the longest leading segment of the path is current as a section, so
 * `/blog` is current for `/blog/planning-in-quarters`; the root `/` only ever matches itself.
 */
export function currentIndex(
	items: NavLink[],
	currentPath: string | undefined,
	match: NavMatch
): number {
	if (!currentPath) return -1;
	const path = normalizePath(currentPath);
	const exact = items.findIndex((item) => normalizePath(item.href) === path);
	if (exact !== -1 || match === 'exact') return exact;
	let best = -1;
	let bestLength = 0;
	items.forEach((item, index) => {
		const href = normalizePath(item.href);
		if (href === '/' || !href.startsWith('/')) return;
		if (path.startsWith(`${href}/`) && href.length > bestLength) {
			best = index;
			bestLength = href.length;
		}
	});
	return best;
}

/** aria-current for the item at `index`, given the current index from currentIndex. */
export const currentState = (
	items: NavLink[],
	index: number,
	current: number,
	currentPath: string | undefined
): CurrentState => {
	if (index !== current || !currentPath) return undefined;
	return normalizePath(items[index].href) === normalizePath(currentPath) ? 'page' : 'true';
};
