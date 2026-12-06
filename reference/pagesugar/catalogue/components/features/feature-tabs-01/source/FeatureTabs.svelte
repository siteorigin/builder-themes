<script lang="ts">
	import { Tabs } from 'bits-ui';
	import FeaturePanel from './parts/FeaturePanel.svelte';
	import type { FeatureTab, HeadingLevel } from './types';

	interface Props {
		features: FeatureTab[];
		title: string;
		eyebrow?: string;
		description?: string;
		headingLevel?: HeadingLevel;
		value?: string;
		onValueChange?: (value: string) => void;
	}

	let {
		features,
		title,
		eyebrow,
		description,
		headingLevel = 2,
		value = $bindable(),
		onValueChange
	}: Props = $props();

	const uid = $props.id();
	const sectionHeading = $derived(`h${headingLevel}`);
	const panelHeadingLevel = $derived((headingLevel + 1) as 3 | 4 | 5 | 6);

	/*
	 * The tab actually shown. A value that matches no feature (missing, mistyped, or the
	 * selected feature was removed) falls back to the first feature, so exactly one tab is
	 * always selected and in the Tab order. An empty list selects nothing.
	 */
	const selected = $derived(
		features.some((feature) => feature.value === value) ? value! : (features[0]?.value ?? '')
	);

	/*
	 * Keep a bound value in step with what is shown. This is a correction, not a user
	 * choice, so onValueChange does not fire for it.
	 */
	$effect(() => {
		if (value !== selected) value = selected;
	});

	/*
	 * The tab row scrolls when its labels are wider than the section. Keep the selected tab
	 * in view, and mark which edges have more tabs behind them so the row can fade there.
	 */
	let list = $state<HTMLElement | null>(null);
	let overflowStart = $state(false);
	let overflowEnd = $state(false);

	function measure() {
		if (!list) return;
		const hidden = list.scrollWidth - list.clientWidth;
		// scrollLeft runs from 0 towards negative values in right-to-left layouts.
		const travelled = Math.abs(list.scrollLeft);
		overflowStart = hidden > 1 && travelled > 1;
		overflowEnd = hidden > 1 && travelled < hidden - 1;
	}

	$effect(() => {
		if (!list) return;
		const observer = typeof ResizeObserver === 'undefined' ? null : new ResizeObserver(measure);
		observer?.observe(list);
		list.addEventListener('scroll', measure, { passive: true });
		measure();
		return () => {
			observer?.disconnect();
			list?.removeEventListener('scroll', measure);
		};
	});

	$effect(() => {
		const index = features.findIndex((feature) => feature.value === selected);
		const tab = list?.querySelector<HTMLElement>(`#${CSS.escape(`${uid}-tab-${index}`)}`);
		if (!list || !tab) return;
		// Scroll the row only, never the page, and by the smallest distance that shows the tab.
		const row = list.getBoundingClientRect();
		const box = tab.getBoundingClientRect();
		if (box.left < row.left) list.scrollBy({ left: box.left - row.left - 48 });
		else if (box.right > row.right) list.scrollBy({ left: box.right - row.right + 48 });
		measure();
	});

	function select(next: string) {
		if (next === selected) return;
		value = next;
		onValueChange?.(next);
	}
</script>

<section
	class="feature-tabs bg-(--_surface) px-4 py-16 sm:px-6 sm:py-24 lg:px-8 lg:py-32"
	aria-labelledby="{uid}-title"
>
	<div class="mx-auto max-w-6xl">
		<div class="max-w-2xl">
			{#if eyebrow}
				<p
					class="text-xs leading-none font-medium tracking-[0.06em] text-balance text-(--_muted) uppercase rtl:tracking-normal"
				>
					{eyebrow}
				</p>
			{/if}
			<svelte:element
				this={sectionHeading}
				id="{uid}-title"
				class={[
					'text-3xl leading-[1.15] font-semibold tracking-[-0.02em] text-balance break-words text-(--_ink) sm:text-4xl rtl:tracking-normal',
					eyebrow && 'mt-2'
				]}
			>
				{title}
			</svelte:element>
			{#if description}
				<!-- Arabic and Hebrew set more characters per line, so the measure tightens to stay near 70. -->
				<p
					class="mt-4 max-w-xl text-base leading-6 text-pretty text-(--_muted) sm:text-lg sm:leading-7 rtl:max-w-[30rem]"
				>
					{description}
				</p>
			{/if}
		</div>

		{#if features.length > 0}
			<Tabs.Root value={selected} onValueChange={select} class="mt-12">
				<Tabs.List
					bind:ref={list}
					aria-labelledby="{uid}-title"
					data-overflow-start={overflowStart ? '' : undefined}
					data-overflow-end={overflowEnd ? '' : undefined}
					class="feature-tabs__list -mx-4 flex gap-4 overflow-x-auto ps-2 pe-6 sm:-mx-2 sm:ps-0 sm:pe-0"
				>
					{#each features as feature, index (feature.value)}
						<!-- The label's colour eases over 150 ms and the press over 80 ms; under reduced motion the press does not move. -->
						<Tabs.Trigger
							value={feature.value}
							id="{uid}-tab-{index}"
							class="feature-tabs__tab relative min-h-11 shrink-0 cursor-pointer rounded-md px-2 text-sm font-medium whitespace-nowrap text-(--_muted) transition-[color,translate] duration-[150ms,80ms] ease-(--_ease) after:absolute after:inset-x-2 after:bottom-0 after:h-0.5 after:rounded-full after:bg-transparent after:transition-[background-color] after:duration-150 after:ease-(--_ease) hover:text-(--_ink) hover:after:bg-(--_indicator-hover) focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-(--_accent) active:translate-y-px data-[state=active]:text-(--_ink) data-[state=active]:after:bg-(--_accent) motion-reduce:active:translate-none sm:min-h-12"
						>
							{#snippet child({ props })}
								<!-- Explicit relationships and roving tabindex, so server-rendered markup is complete before hydration. -->
								<button
									{...props}
									aria-controls="{uid}-panel-{index}"
									tabindex={feature.value === selected ? 0 : -1}
								>
									{feature.label}
								</button>
							{/snippet}
						</Tabs.Trigger>
					{/each}
				</Tabs.List>
				<!-- Every panel shares one grid cell, so the section keeps the height of its tallest panel and switching tabs never moves the page below. -->
				<div class="feature-tabs__panels mt-12 grid">
					{#each features as feature, index (feature.value)}
						<Tabs.Content
							value={feature.value}
							id="{uid}-panel-{index}"
							class="feature-tabs__panel rounded-md focus-visible:outline-2 focus-visible:outline-offset-8 focus-visible:outline-(--_accent)"
						>
							{#snippet child({ props })}
								<div {...props} aria-labelledby="{uid}-tab-{index}">
									<FeaturePanel {feature} headingLevel={panelHeadingLevel} />
								</div>
							{/snippet}
						</Tabs.Content>
					{/each}
				</div>
			</Tabs.Root>
		{/if}
	</div>
</section>

<style>
	/* Public tokens: set --feature-tabs-* on this section or any ancestor to retone it. */
	.feature-tabs {
		--_accent: var(--feature-tabs-accent, #18181b);
		--_on-accent: var(--feature-tabs-on-accent, #ffffff);
		--_ink: var(--feature-tabs-ink, #18181b);
		--_muted: var(--feature-tabs-muted, #52525b);
		--_hairline: var(--feature-tabs-hairline, rgb(0 0 0 / 0.1));
		--_frame: var(--feature-tabs-frame, #fafafa);
		--_surface: var(--feature-tabs-surface, transparent);
		--_indicator-hover: color-mix(in srgb, var(--_ink) 25%, transparent);
		/* The one elevation in the section: the framed media, lit from above. */
		--_shadow-frame: 0 1px 2px rgb(0 0 0 / 0.05), 0 12px 40px rgb(0 0 0 / 0.08);
		/* State-change easing for the tabs. */
		--_ease: cubic-bezier(0.2, 0, 0, 1);
	}

	/* The hairline under the tabs is drawn inside the scroller, so the active underline sits on it. */
	.feature-tabs :global(.feature-tabs__list) {
		box-shadow: inset 0 -1px 0 var(--_hairline);
		scrollbar-width: none;
	}
	.feature-tabs :global(.feature-tabs__list::-webkit-scrollbar) {
		display: none;
	}
	/* When tabs run past an edge, that edge fades, so a clipped label reads as more to scroll. */
	.feature-tabs :global(.feature-tabs__list) {
		--_fade-start: #000;
		--_fade-end: #000;
		mask-image: linear-gradient(
			to right,
			var(--_fade-start),
			#000 1.5rem,
			#000 calc(100% - 1.5rem),
			var(--_fade-end)
		);
	}
	.feature-tabs :global(.feature-tabs__list:dir(rtl)) {
		mask-image: linear-gradient(
			to left,
			var(--_fade-start),
			#000 1.5rem,
			#000 calc(100% - 1.5rem),
			var(--_fade-end)
		);
	}
	.feature-tabs :global(.feature-tabs__list[data-overflow-start]) {
		--_fade-start: transparent;
	}
	.feature-tabs :global(.feature-tabs__list[data-overflow-end]) {
		--_fade-end: transparent;
	}

	/* Inactive panels keep their place in the shared cell but are invisible, unfocusable and hidden from assistive technology. */
	.feature-tabs :global(.feature-tabs__panels > .feature-tabs__panel) {
		grid-area: 1 / 1;
		min-width: 0;
	}
	.feature-tabs :global(.feature-tabs__panels > .feature-tabs__panel[hidden]) {
		display: block;
		visibility: hidden;
	}

	/* A newly selected panel settles in; with reduced motion it only fades. */
	.feature-tabs :global(.feature-tabs__panel[data-state='active']) {
		animation: feature-tabs-enter 220ms cubic-bezier(0.16, 1, 0.3, 1);
	}
	@keyframes feature-tabs-enter {
		from {
			opacity: 0;
			transform: translateY(4px);
		}
	}
	@media (prefers-reduced-motion: reduce) {
		.feature-tabs :global(.feature-tabs__panel[data-state='active']) {
			animation-name: feature-tabs-fade;
		}
	}
	@keyframes feature-tabs-fade {
		from {
			opacity: 0;
		}
	}
</style>
