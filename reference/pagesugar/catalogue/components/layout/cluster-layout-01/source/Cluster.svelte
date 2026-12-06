<script lang="ts">
	import type { Snippet } from 'svelte';
	import type { ClassValue, HTMLAttributes } from 'svelte/elements';

	interface Props extends Omit<HTMLAttributes<HTMLElement>, 'class' | 'children'> {
		/** Space between items, sized for what the cluster holds. */
		gap?: 'xs' | 'sm' | 'md' | 'lg';
		/** Where items sit along the row. `between` spreads a short last line; see usage. */
		justify?: 'start' | 'center' | 'end' | 'between';
		/** How items of different heights line up within a line. */
		align?: 'start' | 'center' | 'baseline';
		/** `ul` for a list of items; children are then `li` elements. */
		as?: 'div' | 'ul';
		/** Extra classes on the cluster element, for margins or a width cap. */
		class?: ClassValue;
		/** The items. Each direct child is one item. */
		children: Snippet;
	}

	let {
		gap = 'md',
		justify = 'start',
		align = 'center',
		as = 'div',
		class: className,
		children,
		...rest
	}: Props = $props();

	/*
	 * Each preset is tuned to what it usually holds, and the row gap never falls below what
	 * separates items within a line, so wrapped lines read as one set:
	 * xs 4 px for avatars and icon buttons, sm 8 px for tags and chips, md 12 px for buttons,
	 * lg 24 px across and 12 px down for text links and meta, which need air between items but
	 * only a line's worth between lines.
	 */
	const GAP = {
		xs: 'gap-1',
		sm: 'gap-2',
		md: 'gap-3',
		lg: 'gap-x-6 gap-y-3'
	} as const;

	/* Logical by nature: start is the right edge in a right-to-left page. */
	const JUSTIFY = {
		start: 'justify-start',
		center: 'justify-center',
		end: 'justify-end',
		between: 'justify-between'
	} as const;

	const ALIGN = {
		start: 'items-start',
		center: 'items-center',
		baseline: 'items-baseline'
	} as const;
</script>

<!--
	Items keep DOM order (no row-reverse, no order utilities), so reading, tab and visual order
	match, and right-to-left pages mirror the row on their own. `*:min-w-0 *:max-w-full` lets a
	long tag or URL shrink to the line instead of pushing past it; `break-words` then wraps it.
	`list-none` with `role="list"`: Safari drops list semantics from an unstyled ul otherwise.
-->
<svelte:element
	this={as}
	{...rest}
	role={as === 'ul' ? 'list' : rest.role}
	class={[
		'cluster-layout flex flex-wrap break-words *:max-w-full *:min-w-0',
		as === 'ul' && 'list-none',
		GAP[gap],
		JUSTIFY[justify],
		ALIGN[align],
		className
	]}
>
	{@render children?.()}
</svelte:element>
