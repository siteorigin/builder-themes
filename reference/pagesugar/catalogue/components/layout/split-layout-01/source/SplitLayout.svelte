<!--
	Two regions on proportional grid tracks. The markup is always primary, then secondary; every
	visual change (reverse, stack order) is CSS placement, so reading and focus order never move.
	The breakpoint is a container query on the root, so the split measures the column it sits in,
	not the viewport: md is 42rem and lg 56rem, which a 768 px or 1024 px screen's content column
	clears once page gutters are taken off.
-->
<script lang="ts">
	import type { Snippet } from 'svelte';

	type SplitRatio = '1:1' | '2:1' | '1:2' | '3:2' | '2:3';

	interface Props {
		/** Main content. Always first in the DOM, so it is read and focused first. */
		primary: Snippet;
		/** Complementary content: media, details, a form or a summary. */
		secondary: Snippet;
		/** Width of primary to secondary once side by side. */
		ratio?: SplitRatio;
		/** Put the secondary region on the start side (left in LTR) once side by side. */
		reverse?: boolean;
		/** Which region comes first when stacked. Visual only; see the accessibility notes. */
		stackOrder?: 'primary-first' | 'secondary-first';
		/**
		 * Width of the component at which the regions go side by side: md at 42rem (672 px at the
		 * default root size), lg at 56rem (896 px), so md splits in a 768 px screen's content column.
		 */
		breakpoint?: 'md' | 'lg';
		/** Vertical alignment of the two regions once side by side. */
		align?: 'start' | 'center' | 'stretch';
		/** Space between the regions. The side-by-side gutter is wider than the stacked gap. */
		gap?: 'md' | 'lg' | 'xl';
		/** Extra classes for the root element. */
		class?: string;
	}

	let {
		primary,
		secondary,
		ratio = '1:1',
		reverse = false,
		stackOrder = 'primary-first',
		breakpoint = 'md',
		align = 'center',
		gap = 'lg',
		class: className
	}: Props = $props();

	/*
	 * Column templates by breakpoint, keyed start:end. minmax(0, …) stops a region's content from
	 * widening its track; wrapping long words and sizing media stays the job of the snippets.
	 * Every key needs its reciprocal, because reverse looks up the swapped pair.
	 */
	const TRACKS = {
		md: {
			'1:1': '@2xl:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]',
			'2:1': '@2xl:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]',
			'1:2': '@2xl:grid-cols-[minmax(0,1fr)_minmax(0,2fr)]',
			'3:2': '@2xl:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]',
			'2:3': '@2xl:grid-cols-[minmax(0,2fr)_minmax(0,3fr)]'
		},
		lg: {
			'1:1': '@4xl:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]',
			'2:1': '@4xl:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]',
			'1:2': '@4xl:grid-cols-[minmax(0,1fr)_minmax(0,2fr)]',
			'3:2': '@4xl:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]',
			'2:3': '@4xl:grid-cols-[minmax(0,2fr)_minmax(0,3fr)]'
		}
	} as const;

	/* Both regions are placed explicitly on one row, so stack order never leaks into the split. */
	const START = {
		md: '@2xl:col-start-1 @2xl:row-start-1',
		lg: '@4xl:col-start-1 @4xl:row-start-1'
	} as const;
	const END = {
		md: '@2xl:col-start-2 @2xl:row-start-1',
		lg: '@4xl:col-start-2 @4xl:row-start-1'
	} as const;

	const ALIGN = {
		start: 'items-start',
		center: 'items-center',
		stretch: 'items-stretch'
	} as const;

	/* Stacked gap, then gutter: the gutter is the wider of the two at every size. */
	const GAP = {
		md: 'gap-y-8 gap-x-12',
		lg: 'gap-y-10 gap-x-16',
		xl: 'gap-y-12 gap-x-24'
	} as const;

	const RATIOS: readonly SplitRatio[] = ['1:1', '2:1', '1:2', '3:2', '2:3'];

	// Unknown values fall back to the defaults rather than rendering an unstyled grid.
	const bp = $derived(breakpoint === 'lg' ? 'lg' : 'md');
	const shares = $derived((RATIOS.includes(ratio) ? ratio : '1:1').split(':'));
	const tracks = $derived(
		TRACKS[bp][(reverse ? `${shares[1]}:${shares[0]}` : `${shares[0]}:${shares[1]}`) as SplitRatio]
	);
	const alignClass = $derived(Object.hasOwn(ALIGN, align) ? ALIGN[align] : ALIGN.center);
	const gapClass = $derived(Object.hasOwn(GAP, gap) ? GAP[gap] : GAP.lg);
</script>

<!-- Inline-size containment ignores content width, so the root claims its parent's width. -->
<div class={['@container w-full min-w-0', className]} data-split-layout>
	<div class={['grid grid-cols-1', tracks, alignClass, gapClass]}>
		<div class={['min-w-0', reverse ? END[bp] : START[bp]]} data-split-region="primary">
			{@render primary()}
		</div>
		<div
			class={[
				'min-w-0',
				reverse ? START[bp] : END[bp],
				stackOrder === 'secondary-first' && 'order-first'
			]}
			data-split-region="secondary"
		>
			{@render secondary()}
		</div>
	</div>
</div>
