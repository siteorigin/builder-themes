/** A single destination in the primary navigation. */
export interface NavLink {
	label: string;
	href: string;
	/** Optional one-line description shown under the label inside a dropdown. */
	description?: string;
}

/** A top-level item that opens a dropdown of related links. */
export interface NavGroup {
	label: string;
	/** Optional overview page for the group, listed first inside the dropdown. */
	href?: string;
	children: NavLink[];
}

export type NavItem = NavLink | NavGroup;

export interface Brand {
	/** Site name; the brand link's accessible name and its fallback text. */
	name: string;
	href: string;
}

export interface HeaderLink {
	label: string;
	href: string;
}

export interface HeaderLabels {
	/** Text of the small-screen menu button. */
	menu: string;
	/** Accessible name of the drawer's close button. */
	close: string;
	/** Visually hidden suffix on a dropdown whose links include the current page. */
	currentSection: string;
}

export const isGroup = (item: NavItem): item is NavGroup =>
	'children' in item && Array.isArray(item.children);

/**
 * Items as rendered: a group with no children becomes a plain link when it has an href and
 * is dropped otherwise, so nothing renders as a button with an empty panel.
 */
export const renderableItems = (items: NavItem[]): NavItem[] =>
	items.flatMap((item) => {
		if (!isGroup(item) || item.children.length > 0) return [item];
		return item.href ? [{ label: item.label, href: item.href }] : [];
	});

const normalizePath = (path: string) => {
	const bare = path.split(/[?#]/, 1)[0];
	return bare.length > 1 ? bare.replace(/\/+$/, '') : bare;
};

/** True when a link href names the current pathname, ignoring query, hash and a trailing slash. */
export const isCurrentPath = (href: string | undefined, currentPath: string | undefined) =>
	Boolean(href && currentPath) && normalizePath(href!) === normalizePath(currentPath!);

/** True when the group's own page or one of its children is the current page. */
export const isCurrentGroup = (group: NavGroup, currentPath: string | undefined) =>
	isCurrentPath(group.href, currentPath) ||
	group.children.some((child) => isCurrentPath(child.href, currentPath));
