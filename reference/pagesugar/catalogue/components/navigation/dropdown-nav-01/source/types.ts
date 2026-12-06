/** A destination: a top-level link, or a row inside a group's panel. */
export interface NavLink {
	label: string;
	href: string;
	/** One line under the label, shown inside a panel only. */
	description?: string;
}

/** A top-level item that opens a panel of related links. */
export interface NavGroup {
	label: string;
	/** The section's own landing page, listed first in the panel as the overview link. */
	href?: string;
	/** One line under the overview link. */
	description?: string;
	/** Optional stable key, for a panelFooter that switches on the group rather than its label. */
	id?: string;
	children: NavLink[];
}

export type NavItem = NavLink | NavGroup;

/** Why a panel is open: a panel the pointer opened closes when it leaves; click and key panels stay. */
export type OpenReason = 'click' | 'key' | 'hover';

export const isGroup = (item: NavItem): item is NavGroup =>
	'children' in item && Array.isArray(item.children);

/**
 * Items as rendered. A link or group with a blank label has no accessible name and is dropped;
 * a group with no children becomes a plain link when it has an href and is dropped otherwise,
 * so nothing renders as a button over an empty panel.
 */
export const renderableItems = (items: NavItem[]): NavItem[] =>
	items.flatMap((item): NavItem[] => {
		if (item.label.trim() === '') return [];
		if (!isGroup(item)) return [item];
		const children = item.children.filter((child) => child.label.trim() !== '');
		if (children.length > 0) return [{ ...item, children }];
		return item.href ? [{ label: item.label, href: item.href }] : [];
	});

/** Pathname only: no query, no hash, no trailing slash (except the root). */
export const normalizePath = (path: string): string => {
	const bare = path.split(/[?#]/, 1)[0];
	return bare.length > 1 ? bare.replace(/\/+$/, '') : bare;
};

/** True when an href names the current pathname, ignoring query, hash and a trailing slash. */
export const isCurrentPath = (href: string | undefined, currentPath: string | undefined) =>
	Boolean(href && currentPath) && normalizePath(href!) === normalizePath(currentPath!);

/** True when the group's overview page or one of its children is the current page. */
export const isCurrentGroup = (group: NavGroup, currentPath: string | undefined) =>
	isCurrentPath(group.href, currentPath) ||
	group.children.some((child) => isCurrentPath(child.href, currentPath));
