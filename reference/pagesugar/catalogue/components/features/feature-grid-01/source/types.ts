import type { Snippet } from 'svelte';

export type FeatureGridColumns = 2 | 3 | 4;

/**
 * The card surface. `bordered` sets every card as a cell of one hairline-ruled panel, `filled`
 * sets them as cells of one panel on the surface fill, and `plain` puts a single rule above each.
 */
export type FeatureCardVariant = 'plain' | 'bordered' | 'filled';

export interface FeatureImage {
	src: string;
	/** Describe what the image shows, or pass an empty string when the copy already says it. */
	alt: string;
	width: number;
	height: number;
}

export interface FeatureLink {
	/** Visible link text. The feature title is added to its accessible name. */
	label: string;
	href: string;
}

export interface Feature {
	/** Card heading. */
	title: string;
	/** One to three sentences of plain text. */
	description: string;
	/** A 24 px inline SVG drawn in currentColor, set in the accent above the title. */
	icon?: Snippet;
	/** Media across the top of the card. Takes the place of the icon when both are given. */
	image?: FeatureImage;
	/** Makes the whole card a link; the label is shown at the foot of the card. */
	link?: FeatureLink;
	/** A short label on the line above the title, at the end, such as a plan name or "New". */
	badge?: string;
}
