<script lang="ts" module>
	export type ResponsiveGridColumns = {
		/** Columns below the first breakpoint. Default 1. */
		base?: 1 | 2;
		/** From 40rem (640 px) of viewport, or of container width in container mode. */
		sm?: 1 | 2 | 3;
		/** From 48rem (768 px). */
		md?: 2 | 3 | 4;
		/** From 64rem (1024 px). */
		lg?: 2 | 3 | 4 | 6;
	};
</script>

<script lang="ts">
	import type { Snippet } from 'svelte';
	import type { ClassValue, HTMLAttributes } from 'svelte/elements';

	interface Props extends Omit<HTMLAttributes<HTMLElement>, 'class' | 'children'> {
		/** `auto` fits as many columns as the minimum item width allows; `columns` sets counts per breakpoint. */
		mode?: 'auto' | 'columns';
		/** Auto mode: the narrowest an item may get before the grid drops a column. */
		minItemWidth?: '12rem' | '16rem' | '20rem' | '24rem';
		/** Auto mode: `fit` collapses unused columns so fewer items widen to fill the row; `fill` keeps them. */
		repeat?: 'fit' | 'fill';
		/** Columns mode: column count per breakpoint. */
		columns?: ResponsiveGridColumns;
		/** Space between items; each preset steps up once the grid has room. */
		gap?: 'sm' | 'md' | 'lg';
		/** Respond to the width of the grid's own box instead of the viewport. */
		container?: boolean;
		/** Line each item's first N children up with its neighbours on shared rows (CSS subgrid). */
		itemRows?: 2 | 3 | 4 | 5;
		/** `ul` for a list of items; children are then `li` elements. */
		as?: 'div' | 'ul';
		/** Extra classes on the outermost element (the query wrapper in container mode), for margins or a width cap. */
		class?: ClassValue;
		/** The items. Each direct child is one grid item. */
		children: Snippet;
	}

	let {
		mode = 'auto',
		minItemWidth = '16rem',
		repeat = 'fit',
		columns,
		gap = 'md',
		container = false,
		itemRows,
		as = 'div',
		class: className,
		children,
		...rest
	}: Props = $props();

	/*
	 * Every class below is a complete static string so Tailwind can see it. `min(100%, …)` lets
	 * the minimum give way inside anything narrower than itself, so 24rem never overflows 360 px.
	 */
	const AUTO = {
		fit: {
			'12rem': 'grid-cols-[repeat(auto-fit,minmax(min(100%,12rem),1fr))]',
			'16rem': 'grid-cols-[repeat(auto-fit,minmax(min(100%,16rem),1fr))]',
			'20rem': 'grid-cols-[repeat(auto-fit,minmax(min(100%,20rem),1fr))]',
			'24rem': 'grid-cols-[repeat(auto-fit,minmax(min(100%,24rem),1fr))]'
		},
		fill: {
			'12rem': 'grid-cols-[repeat(auto-fill,minmax(min(100%,12rem),1fr))]',
			'16rem': 'grid-cols-[repeat(auto-fill,minmax(min(100%,16rem),1fr))]',
			'20rem': 'grid-cols-[repeat(auto-fill,minmax(min(100%,20rem),1fr))]',
			'24rem': 'grid-cols-[repeat(auto-fill,minmax(min(100%,24rem),1fr))]'
		}
	} as const;

	const BASE = { 1: 'grid-cols-1', 2: 'grid-cols-2' } as const;

	/* Viewport breakpoints, and the same widths measured against the grid's container. */
	const VIEWPORT = {
		sm: { 1: 'sm:grid-cols-1', 2: 'sm:grid-cols-2', 3: 'sm:grid-cols-3' },
		md: { 2: 'md:grid-cols-2', 3: 'md:grid-cols-3', 4: 'md:grid-cols-4' },
		lg: { 2: 'lg:grid-cols-2', 3: 'lg:grid-cols-3', 4: 'lg:grid-cols-4', 6: 'lg:grid-cols-6' }
	} as const;

	const CONTAINER = {
		sm: {
			1: '@min-[40rem]:grid-cols-1',
			2: '@min-[40rem]:grid-cols-2',
			3: '@min-[40rem]:grid-cols-3'
		},
		md: {
			2: '@min-[48rem]:grid-cols-2',
			3: '@min-[48rem]:grid-cols-3',
			4: '@min-[48rem]:grid-cols-4'
		},
		lg: {
			2: '@min-[64rem]:grid-cols-2',
			3: '@min-[64rem]:grid-cols-3',
			4: '@min-[64rem]:grid-cols-4',
			6: '@min-[64rem]:grid-cols-6'
		}
	} as const;

	/* 12 → 16, 16 → 24 and 24 → 32 px: tight on phones and in sidebars, roomier with width. */
	const GAP = {
		viewport: { sm: 'gap-3 sm:gap-4', md: 'gap-4 sm:gap-6', lg: 'gap-6 sm:gap-8' },
		container: {
			sm: 'gap-3 @min-[40rem]:gap-4',
			md: 'gap-4 @min-[40rem]:gap-6',
			lg: 'gap-6 @min-[40rem]:gap-8'
		}
	} as const;

	/*
	 * Each item spans N rows of the parent and adopts them, so its parts share lines across a row.
	 * This owns the item's display: wrap an item that needs its own flex layout in a plain element.
	 */
	const ROWS = {
		2: '*:row-span-2 *:grid *:grid-rows-subgrid',
		3: '*:row-span-3 *:grid *:grid-rows-subgrid',
		4: '*:row-span-4 *:grid *:grid-rows-subgrid',
		5: '*:row-span-5 *:grid *:grid-rows-subgrid'
	} as const;

	const DEFAULT_COLUMNS: ResponsiveGridColumns = { base: 1, sm: 2, lg: 3 };

	const tracks = $derived.by(() => {
		if (mode === 'auto') return AUTO[repeat][minItemWidth];
		const cols = columns ?? DEFAULT_COLUMNS;
		const steps = container ? CONTAINER : VIEWPORT;
		return [
			BASE[cols.base ?? 1],
			cols.sm && steps.sm[cols.sm],
			cols.md && steps.md[cols.md],
			cols.lg && steps.lg[cols.lg]
		];
	});
</script>

{#snippet grid()}
	<!--
		Items flow in DOM order (no dense packing), so reading and tab order match what is seen.
		`min-w-0` stops a long URL or filename widening its column past the track.
	-->
	<svelte:element
		this={as}
		{...rest}
		role={as === 'ul' ? 'list' : rest.role}
		class={[
			'responsive-grid grid *:min-w-0',
			tracks,
			GAP[container ? 'container' : 'viewport'][gap],
			itemRows && ROWS[itemRows],
			!container && className
		]}
	>
		{@render children?.()}
	</svelte:element>
{/snippet}

{#if container}
	<!--
		An element cannot query its own width, so container mode measures this wrapper. The
		consumer's classes land here, so a width cap or flex-1 sizes what is measured.
	-->
	<div class={['responsive-grid-container @container', className]}>
		{@render grid()}
	</div>
{:else}
	{@render grid()}
{/if}
