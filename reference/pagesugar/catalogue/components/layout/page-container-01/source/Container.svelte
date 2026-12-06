<!--
	Page container: one element that centres content at a named width and keeps a gutter between
	it and the screen edge. It adds no vertical space and paints nothing.

	The named width is the maximum width of the content, not of the box. The box is content-box, so
	the gutter sits outside the measure: `default` holds up to 72rem of content, the same edge a
	PageSugar section's inner column uses, and `prose` up to 65ch.
-->
<script lang="ts" module>
	export type ContainerSize = 'prose' | 'narrow' | 'default' | 'wide' | 'full';
	export type ContainerElement = 'div' | 'section' | 'header' | 'footer' | 'main' | 'article';
</script>

<script lang="ts">
	import type { Snippet } from 'svelte';
	import type { HTMLAttributes } from 'svelte/elements';

	interface Props extends Omit<HTMLAttributes<HTMLElement>, 'class' | 'children'> {
		/** Content width: prose 65ch, narrow 48rem, default 72rem, wide 80rem, full none. */
		size?: ContainerSize;
		/** The element to render. Name a section with aria-labelledby if it should be a landmark. */
		as?: ContainerElement;
		/** Extra classes on the root. Added after the container's own, not a guaranteed override. */
		class?: string;
		/** The content. */
		children: Snippet;
	}

	let { size = 'default', as = 'div', class: className, children, ...rest }: Props = $props();

	/* Complete class strings, so Tailwind finds every one of them in this file. */
	const widths: Record<ContainerSize, string> = {
		prose: 'max-w-prose',
		narrow: 'max-w-3xl',
		default: 'max-w-6xl',
		wide: 'max-w-7xl',
		full: 'max-w-none'
	};
</script>

<!--
	--_inline is the gutter in force at this breakpoint. --_width takes both gutters off the
	parent, so the box fills it inside a flex or grid parent too, where auto margins would
	otherwise shrink it to its content.
-->
<svelte:element
	this={as}
	{...rest}
	class={[
		'page-container mx-auto box-content w-(--_width) px-(--_inline)',
		'[--_inline:var(--_gutter)] sm:[--_inline:var(--_gutter-sm)] lg:[--_inline:var(--_gutter-lg)]',
		widths[size],
		className
	]}
>
	{@render children?.()}
</svelte:element>

<style>
	/* One public variable sets the gutter at every width. Unset, it steps 16, 24 and 32 px. */
	.page-container {
		--_gutter: var(--page-container-gutter, 1rem);
		--_gutter-sm: var(--page-container-gutter, 1.5rem);
		--_gutter-lg: var(--page-container-gutter, 2rem);

		/* Formula, read by w-(--_width): the parent's width less both gutters. */
		--_width: calc(100% - (var(--_inline) * 2));
	}

	/* A container anywhere inside another is already clear of the screen edge; its gutter would
	   double. Close the outer container before a band that breaks out to the viewport edge. */
	.page-container :global(.page-container) {
		--_inline: 0px;
	}
</style>
