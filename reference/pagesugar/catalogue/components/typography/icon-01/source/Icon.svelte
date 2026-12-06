<script lang="ts" module>
	export type IconSize = 'xs' | 'sm' | 'md' | 'lg' | 'xl';
</script>

<script lang="ts">
	import type { Snippet } from 'svelte';

	interface Props {
		/**
		 * Accessible name, and it is required. null marks the icon decorative (hidden from
		 * assistive technology); a string makes it an image with that name.
		 */
		label: string | null;
		/** Path data for a single-path icon: the d attribute. */
		path?: string;
		/** SVG child elements for a multi-shape icon. Used when path is absent. */
		children?: Snippet;
		/** The icon's drawing grid. */
		viewBox?: string;
		/** A fixed square step. Omitted, the icon is 1em and follows the text around it. */
		size?: IconSize;
		/** Draw with a round-capped stroke and no fill, for outline icon sets. */
		strokeMode?: boolean;
		/** Mirror in right-to-left text, for directional icons such as arrows and chevrons. */
		mirror?: boolean;
		/** Extra classes on the svg: colour, margins. */
		class?: string;
	}

	let {
		label,
		path,
		children,
		viewBox = '0 0 24 24',
		size,
		strokeMode = false,
		mirror = false,
		class: className
	}: Props = $props();

	/*
	 * Fixed steps in pixels, written as width and height attributes rather than size classes so a
	 * size-* class passed in through class always wins.
	 */
	const PIXELS: Record<IconSize, number> = { xs: 12, sm: 16, md: 20, lg: 24, xl: 32 };

	/*
	 * Stroke weight on screen at each step. 16 px icons sit beside 13 and 14 px labels at weight
	 * 500, so they draw heavier relative to their size than the 20 and 24 px steps do. At 12 px a
	 * heavier line closes the counters, so xs steps back to 1.25.
	 */
	const STROKE: Record<IconSize, number> = { xs: 1.25, sm: 1.75, md: 1.5, lg: 1.5, xl: 2 };

	const step = $derived(size && size in PIXELS ? size : undefined);
	const name = $derived(typeof label === 'string' && label.trim() ? label.trim() : null);

	/*
	 * Stroke width is in viewBox units. A square viewport fits the grid by its longer side, so
	 * convert the on-screen weight through that side. A malformed viewBox falls back to 24.
	 */
	const grid = $derived.by(() => {
		const [, , w, h] = viewBox
			.trim()
			.split(/[\s,]+/)
			.map(Number);
		const side = Math.max(w, h);
		return Number.isFinite(side) && side > 0 ? side : 24;
	});
	const strokeWidth = $derived(
		+(step ? (STROKE[step] * grid) / PIXELS[step] : grid / 12).toPrecision(4)
	);
	const dimension = $derived(step ? PIXELS[step] : '1em');
</script>

<svg
	xmlns="http://www.w3.org/2000/svg"
	{viewBox}
	width={dimension}
	height={dimension}
	fill={strokeMode ? 'none' : 'currentColor'}
	stroke={strokeMode ? 'currentColor' : undefined}
	stroke-width={strokeMode ? strokeWidth : undefined}
	stroke-linecap={strokeMode ? 'round' : undefined}
	stroke-linejoin={strokeMode ? 'round' : undefined}
	role={name ? 'img' : undefined}
	aria-label={name ?? undefined}
	aria-hidden={name ? undefined : 'true'}
	focusable="false"
	class={[
		'inline-block shrink-0',
		// 1em icons drop by an eighth of the text so they centre on the capitals, not the baseline.
		step ? 'align-middle' : 'align-[-0.125em]',
		// :dir() reads the resolved direction, so an ltr island inside an rtl page is not flipped.
		mirror && '[&:dir(rtl)]:-scale-x-100',
		className
	]}
>
	{#if path}
		<path d={path} />
	{:else if children}
		{@render children()}
	{/if}
</svg>
