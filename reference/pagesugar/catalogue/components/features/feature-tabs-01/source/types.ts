import type { Snippet } from 'svelte';

export type HeadingLevel = 2 | 3 | 4 | 5;

export interface FeatureTab {
	/** Stable, unique identifier for the tab; also used as the selected value. */
	value: string;
	/** Short text shown on the tab trigger. */
	label: string;
	/** Heading shown inside the panel. */
	title: string;
	/** Plain-text paragraph shown inside the panel. */
	description: string;
	/** Optional supporting points. Beside the copy without media, under it with media. */
	points?: string[];
	/**
	 * Optional media for this tab: a screenshot, video or product surface. It fills a framed
	 * area in the panel's wider column. Give images real alt text, or mark decorative ones.
	 */
	media?: Snippet;
}
