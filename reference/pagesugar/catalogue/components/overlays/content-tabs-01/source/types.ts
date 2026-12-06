import type { Snippet } from 'svelte';

export interface ContentTab {
	/** Stable, unique identifier; also the selected value. */
	id: string;
	/** Short text on the tab. */
	label: string;
	/** The panel shown while this tab is selected. */
	content: Snippet;
	/** Optional 16 px icon before the label, such as an inline SVG. It is hidden from assistive technology. */
	icon?: Snippet;
	/** Optional short count or tag after the label, such as "12" or "New". */
	badge?: string;
	/**
	 * What the badge means, read in place of it, such as "12 updates". Without it the badge
	 * text itself is part of the tab's accessible name.
	 */
	badgeLabel?: string;
	/** A disabled tab stays visible but cannot be focused or selected. */
	disabled?: boolean;
}

export type ContentTabsOrientation = 'horizontal' | 'vertical';
export type ContentTabsActivationMode = 'automatic' | 'manual';
export type ContentTabsVariant = 'underline' | 'pills';
