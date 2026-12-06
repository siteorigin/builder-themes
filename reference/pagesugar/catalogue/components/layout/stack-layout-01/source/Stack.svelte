<script lang="ts">
	import type { Snippet } from 'svelte';
	import type { ClassValue, HTMLAttributes } from 'svelte/elements';

	interface Props extends Omit<HTMLAttributes<HTMLElement>, 'class' | 'children'> {
		/** Space between children, from the proximity scale: 0, 4, 8, 16, 24 to 32, or 48 to 64 px. */
		gap?: '0' | 'xs' | 'sm' | 'md' | 'lg' | 'xl';
		/** Cross-axis alignment. `stretch` makes every child the stack's width. */
		align?: 'stretch' | 'start' | 'center' | 'end';
		/** Element to render. `ul` and `ol` drop their markers and keep list semantics. */
		as?: 'div' | 'ul' | 'ol' | 'section';
		/** Extra classes on the stack, for margins, a width cap or a height to push a child against. */
		class?: ClassValue;
		/** The children. Each direct child is one row of the stack. */
		children: Snippet;
	}

	let {
		gap = 'md',
		align = 'stretch',
		as = 'div',
		class: className,
		children,
		...rest
	}: Props = $props();

	/*
	 * The gap scale follows the proximity rule: each step is at least three times the step two
	 * below it, so a stack nested in a stack reads as a group. 4 and 8 px hold a label to its
	 * field or an eyebrow to its title; 16 px separates paragraphs and fields; 24 px parts a text
	 * block from its action; 48 px parts whole groups. The two larger steps open up from 640 px.
	 */
	const GAP = {
		'0': 'gap-0',
		xs: 'gap-1',
		sm: 'gap-2',
		md: 'gap-4',
		lg: 'gap-6 sm:gap-8',
		xl: 'gap-12 sm:gap-16'
	} as const;

	const ALIGN = {
		stretch: 'items-stretch',
		start: 'items-start',
		center: 'items-center',
		end: 'items-end'
	} as const;

	const list = $derived(as === 'ul' || as === 'ol');
</script>

<!--
	Flex gap rather than margins between siblings: a hidden or display: contents child leaves no
	phantom space, and nothing collapses. Children keep DOM order, so reading, tab and visual order
	match. Safari drops list semantics from a list without markers, so ul and ol carry role="list".
-->
<svelte:element
	this={as}
	{...rest}
	role={list ? 'list' : rest.role}
	class={['stack-layout flex flex-col', GAP[gap], ALIGN[align], list && 'list-none', className]}
>
	{@render children?.()}
</svelte:element>

<style>
	/*
	 * Children are your markup, so this sits in the components layer under :where(): any max-width
	 * utility you put on a child still wins. It keeps a start-, centre- or end-aligned child inside
	 * the stack when its content is wider than the column (a long URL, a wide table).
	 */
	@layer components {
		.stack-layout > :global(:where(*)) {
			max-inline-size: 100%;
		}
	}
</style>
