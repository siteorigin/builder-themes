<!--
	Pins one block to the top or bottom of the viewport while its parent is on screen, with
	position: sticky and nothing else: no scroll listeners, no measuring. A top region clears a
	sticky header through one shared height variable; a bottom region paints a bar with a hairline
	edge and safe-area padding, and lifts only while it is actually stuck (scroll-state queries,
	where supported). Below enableAt it is an ordinary block in the flow.
-->
<script lang="ts">
	import type { Snippet } from 'svelte';

	type Offset = 'none' | 'header' | 'sm' | 'md';
	type EnableAt = 'always' | 'md' | 'lg';

	interface Props {
		/** The block that sticks: a table of contents, an order summary, an action row. */
		children: Snippet;
		/** Edge of the viewport to stick to. */
		position?: 'top' | 'bottom';
		/**
		 * Gap above a top region: none (0), sm (16 px), md (32 px), or header, which is the
		 * header height (--sticky-region-header-height) plus 16 px. Ignored for bottom.
		 */
		offset?: Offset;
		/** Viewport width from which the region sticks: always, md (768 px) or lg (1024 px). */
		enableAt?: EnableAt;
		/**
		 * Cap the region at the viewport height (less its offset) and scroll inside it. A bottom
		 * bar caps at half the viewport. The scroller is focusable so keyboard users can scroll it.
		 */
		maxHeight?: boolean;
		/** Accessible name for the scroller when maxHeight is set, for example "On this page". */
		label?: string;
		/** Extra classes for the root element. */
		class?: string;
	}

	let {
		children,
		position = 'top',
		offset = 'sm',
		enableAt = 'always',
		maxHeight = false,
		label,
		class: className
	}: Props = $props();

	/* Sticky only from the breakpoint; below it the region stays in the flow. */
	const STICK = {
		always: 'sticky',
		md: 'static md:sticky',
		lg: 'static lg:sticky'
	} as const;

	/*
	 * The internal scroller exists only while the region sticks, so phones never nest a scroll,
	 * and never on paper, where a cap would cut the content off.
	 */
	const SCROLL = {
		always: 'max-h-(--_max) overflow-y-auto overscroll-contain',
		md: 'md:max-h-(--_max) md:overflow-y-auto md:overscroll-contain',
		lg: 'lg:max-h-(--_max) lg:overflow-y-auto lg:overscroll-contain'
	} as const;
	const UNCAPPED = 'print:max-h-none print:overflow-visible';

	const OFFSETS: readonly Offset[] = ['none', 'header', 'sm', 'md'];

	// Unknown values fall back to the defaults rather than rendering a region that never sticks.
	const bottom = $derived(position === 'bottom');
	const at = $derived(Object.hasOwn(STICK, enableAt) ? enableAt : 'always');
	const gap = $derived(OFFSETS.includes(offset) ? offset : 'sm');
</script>

{#snippet body()}
	{#if maxHeight}
		<!-- Focusable so a keyboard can scroll it (axe scrollable-region-focusable); named when labelled. -->
		<!-- svelte-ignore a11y_no_noninteractive_tabindex -->
		<div
			class={[
				'sticky-region__scroll rounded-[inherit] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--_accent)',
				SCROLL[at],
				UNCAPPED
			]}
			tabindex="0"
			role={label ? 'region' : undefined}
			aria-label={label}
		>
			{@render children()}
		</div>
	{:else}
		{@render children()}
	{/if}
{/snippet}

<div
	class={[
		'sticky-region print:static',
		STICK[at],
		bottom
			? 'sticky-region--bottom bottom-0 z-30'
			: 'sticky-region--top top-(--_top) z-10 self-start',
		className
	]}
	data-sticky-region={bottom ? 'bottom' : 'top'}
	data-offset={bottom ? undefined : gap}
	data-enable-at={at}
>
	{#if bottom}
		<div
			class="sticky-region__bar border-t border-(--_hairline) bg-(--_surface) px-4 pt-3 pb-(--_bar-end) text-(--_ink) shadow-(--_bar-shadow) transition-[box-shadow] duration-150 ease-(--_ease) motion-reduce:transition-none sm:px-6 lg:px-8"
		>
			{@render body()}
		</div>
	{:else}
		{@render body()}
	{/if}
</div>

<style>
	/* Public tokens: set --sticky-region-* on this element or any ancestor (often :root). */
	.sticky-region {
		--_accent: var(--sticky-region-accent, #18181b);
		--_ink: var(--sticky-region-ink, #18181b);
		--_hairline: var(--sticky-region-hairline, rgb(0 0 0 / 0.08));
		--_surface: var(--sticky-region-surface, #ffffff);
		--_shadow: var(--sticky-region-shadow, rgb(0 0 0 / 0.08));
		--_header: var(--sticky-region-header-height, 4rem);
		/* The scrollport's height: 100dvh for the page, or a pane's height inside an app layout. */
		--_viewport: var(--sticky-region-viewport, 100dvh);
		--_ease: cubic-bezier(0.2, 0, 0, 1);
		/* Even all round, so it reads as lift rather than a light source below the bar. */
		--_shadow-lift: 0 0 1px var(--_shadow), 0 0 24px var(--_shadow);
	}

	/* Formulas: where a top region stops, and how tall a capped one may grow below that line. */
	.sticky-region--top {
		--_top: 1rem;
		--_max: calc(var(--_viewport) - var(--_top) - 1rem);
	}
	.sticky-region[data-offset='none'] {
		--_top: 0px;
	}
	.sticky-region[data-offset='md'] {
		--_top: 2rem;
	}
	.sticky-region[data-offset='header'] {
		--_top: calc(var(--_header) + 1rem);
	}
	/*
	 * A bottom bar keeps the home indicator clear and, padding and safe area included, never takes
	 * more than half the screen.
	 */
	.sticky-region--bottom {
		--_bar-end: max(0.75rem, env(safe-area-inset-bottom, 0px));
		--_max: calc(var(--_viewport) * 0.5 - 0.75rem - var(--_bar-end) - 1px);
		--_bar-shadow: 0 0 #0000;
	}

	/*
	 * The bar lifts only while it is stuck over content; resting at the end of its parent it is a
	 * flat strip on its hairline. Browsers without scroll-state queries keep the flat strip.
	 */
	@supports (container-type: scroll-state) {
		.sticky-region--bottom {
			container-type: scroll-state;
		}
		@container scroll-state(stuck: bottom) {
			.sticky-region__bar {
				--_bar-shadow: var(--_shadow-lift);
			}
		}
	}

	/*
	 * A capped scroller fades its trailing edge while there is more below, and loses the fade at
	 * the end. Scroll-driven, so it is position, not motion; an unsupported browser shows no fade.
	 * A mask clips everything outside the box, focus rings included, so it is only there while
	 * the scroller scrolls and nothing inside it has focus.
	 */
	@property --_sticky-region-fade {
		syntax: '<length>';
		inherits: false;
		initial-value: 0px;
	}
	@supports (animation-timeline: scroll()) {
		.sticky-region__scroll:not(:focus-within) {
			mask-image: linear-gradient(
				to bottom,
				#000 calc(100% - var(--_sticky-region-fade)),
				transparent
			);
			animation: sticky-region-fade linear both;
			animation-timeline: scroll(self);
		}
	}
	@media (width < 48rem) {
		.sticky-region[data-enable-at='md'] .sticky-region__scroll {
			mask-image: none;
		}
	}
	@media (width < 64rem) {
		.sticky-region[data-enable-at='lg'] .sticky-region__scroll {
			mask-image: none;
		}
	}
	@media print {
		.sticky-region .sticky-region__scroll {
			mask-image: none;
		}
	}
	@keyframes sticky-region-fade {
		from {
			--_sticky-region-fade: 2rem;
		}
		95% {
			--_sticky-region-fade: 2rem;
		}
		to {
			--_sticky-region-fade: 0px;
		}
	}
</style>
