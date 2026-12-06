<script lang="ts">
	import { untrack } from 'svelte';
	import { Tabs } from 'bits-ui';
	import type {
		ContentTab,
		ContentTabsActivationMode,
		ContentTabsOrientation,
		ContentTabsVariant
	} from './types';

	interface Props {
		/** Tabs in display order. Each id must be unique. */
		tabs: ContentTab[];
		/** Accessible name for the tab list, such as "Card details". */
		ariaLabel: string;
		/** Selected tab id. Bindable. */
		value?: string;
		/** Called with the new id when the visitor selects a different tab. */
		onValueChange?: (id: string) => void;
		/** Row of tabs above the panel, or a rail beside it. A rail becomes a row in narrow containers. */
		orientation?: ContentTabsOrientation;
		/** Select on focus (automatic), or only on click, Enter or Space (manual). */
		activationMode?: ContentTabsActivationMode;
		/** An accent bar on a hairline, or a recessed track with a raised selected segment. */
		variant?: ContentTabsVariant;
	}

	let {
		tabs,
		ariaLabel,
		value = $bindable(),
		onValueChange,
		orientation = 'horizontal',
		activationMode = 'automatic',
		variant = 'underline'
	}: Props = $props();

	const uid = $props.id();
	const vertical = $derived(orientation === 'vertical');
	const pills = $derived(variant === 'pills');

	/*
	 * The tab actually shown. A value that names no enabled tab (missing, mistyped, disabled,
	 * or removed) falls back to the first enabled tab. When every tab is disabled, none is.
	 */
	const selected = $derived.by(() => {
		const enabled = tabs.filter((tab) => !tab.disabled);
		if (enabled.some((tab) => tab.id === value)) return value!;
		return enabled[0]?.id ?? '';
	});

	/* Keep a bound value in step with what is shown. A correction, not a choice: no onValueChange. */
	$effect(() => {
		if (value !== selected) value = selected;
	});

	/* Panels settle in only after a visitor switches, never on first paint. */
	let switched = $state(false);

	function select(next: string) {
		if (next === selected) return;
		switched = true;
		value = next;
		onValueChange?.(next);
	}

	let root = $state<HTMLElement | null>(null);
	let list = $state<HTMLElement | null>(null);
	let panels = $state<HTMLElement | null>(null);

	/*
	 * A vertical rail turns into a scrolling row when its container is narrower than 42rem. The
	 * arrow keys follow what is on screen, so the list reads its own layout rather than a
	 * breakpoint the component would have to repeat.
	 */
	let stacked = $state(false);
	const keyOrientation = $derived(vertical && !stacked ? 'vertical' : 'horizontal');

	/* The row scrolls when its tabs are wider than the container; mark the edges with more behind them. */
	let overflowStart = $state(false);
	let overflowEnd = $state(false);

	function measure() {
		if (!list) return;
		stacked = vertical && getComputedStyle(list).flexDirection !== 'column';
		const hidden = list.scrollWidth - list.clientWidth;
		// scrollLeft runs from 0 towards negative values in right-to-left layouts.
		const travelled = Math.abs(list.scrollLeft);
		overflowStart = hidden > 1 && travelled > 1;
		overflowEnd = hidden > 1 && travelled < hidden - 1;
	}

	/* Bring the selected tab into view, scrolling the row only (never the page) by the least distance. */
	function reveal() {
		const index = tabs.findIndex((tab) => tab.id === selected);
		const tab = list?.querySelector<HTMLElement>(`[data-tab-index="${index}"]`);
		if (!list || !tab || list.scrollWidth <= list.clientWidth) return;
		const row = list.getBoundingClientRect();
		const box = tab.getBoundingClientRect();
		if (box.left < row.left) list.scrollBy({ left: box.left - row.left - 32 });
		else if (box.right > row.right) list.scrollBy({ left: box.right - row.right + 32 });
	}

	/*
	 * Re-measure when the container, the row or any tab changes size (a rail folding into a row,
	 * a label or badge changing), and keep the selected tab in view through it.
	 */
	$effect(() => {
		void tabs.length;
		if (!list || !root) return;
		const row = list;
		const settle = () => {
			measure();
			reveal();
			measure();
		};
		const observer = typeof ResizeObserver === 'undefined' ? null : new ResizeObserver(settle);
		observer?.observe(root);
		observer?.observe(row);
		row.querySelectorAll('[role="tab"]').forEach((tab) => observer?.observe(tab));
		row.addEventListener('scroll', measure, { passive: true });
		settle();
		return () => {
			observer?.disconnect();
			row.removeEventListener('scroll', measure);
		};
	});

	$effect(() => {
		void selected;
		reveal();
		measure();
	});

	/*
	 * A panel keeps its own Tab stop unless its first meaningful content is a control (the APG
	 * rule), so keyboard users can reach and scroll a panel that opens with text. Server markup
	 * makes every panel focusable. The check reruns when a panel's content changes.
	 */
	const candidates =
		'a[href],button,input,select,textarea,summary,iframe,[contenteditable="true"],[tabindex]';
	function tabbable(el: HTMLElement) {
		return (
			el.matches(candidates) &&
			el.tabIndex >= 0 &&
			!(el as HTMLButtonElement).disabled &&
			!(el instanceof HTMLInputElement && el.type === 'hidden') &&
			!el.closest('[hidden]') &&
			!el.parentElement?.closest('[inert]:not([role="tabpanel"])')
		);
	}
	function opensWithControl(panel: Element) {
		const walker = document.createTreeWalker(panel, NodeFilter.SHOW_ELEMENT | NodeFilter.SHOW_TEXT);
		for (let node = walker.nextNode(); node; node = walker.nextNode()) {
			if (node instanceof HTMLElement && tabbable(node)) return true;
			if (node.nodeType === Node.TEXT_NODE && node.textContent?.trim()) return false;
		}
		return false;
	}
	let interactive = $state<boolean[]>([]);
	$effect(() => {
		void tabs.length;
		if (!panels) return;
		const container = panels;
		const check = () => {
			const next = Array.from(container.children, opensWithControl);
			const current = untrack(() => interactive);
			if (next.length !== current.length || next.some((item, index) => item !== current[index]))
				interactive = next;
		};
		check();
		if (typeof MutationObserver === 'undefined') return;
		const observer = new MutationObserver(check);
		observer.observe(container, {
			childList: true,
			subtree: true,
			characterData: true,
			attributes: true,
			attributeFilter: [
				'disabled',
				'href',
				'hidden',
				'type',
				'contenteditable',
				'inert',
				'tabindex'
			]
		});
		return () => observer.disconnect();
	});

	const tabClass = $derived([
		'content-tabs__tab group relative inline-flex shrink-0 cursor-pointer items-center gap-2 text-sm leading-5 font-medium whitespace-nowrap text-(--_muted) transition-[color,background-color,box-shadow,transform] duration-150 ease-(--_ease) active:duration-[80ms] disabled:cursor-not-allowed disabled:opacity-50 data-[state=active]:text-(--_ink) enabled:hover:text-(--_ink)',
		pills
			? 'h-9 rounded-lg px-3 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-(--_accent) enabled:hover:bg-(--_hover) enabled:active:scale-[.98] data-[state=active]:bg-(--_raised) data-[state=active]:shadow-(--_shadow-raised) motion-reduce:enabled:active:scale-100 pointer-coarse:h-11'
			: // The ring is drawn on the label (below), so it never covers the bar on the hairline.
				'h-11 rounded-lg px-2 focus-visible:outline-none',
		vertical &&
			'@2xl:h-auto @2xl:min-h-10 @2xl:w-full @2xl:justify-start @2xl:py-2 @2xl:text-start @2xl:whitespace-normal pointer-coarse:@2xl:min-h-11',
		vertical && !pills && '@2xl:ps-3'
	]);
	const labelClass = $derived([
		'inline-flex min-w-0 items-center gap-2 rounded-lg',
		!pills &&
			'outline-offset-4 group-focus-visible:outline-2 group-focus-visible:outline-(--_accent)',
		vertical && '@2xl:flex-1'
	]);
</script>

{#if tabs.length > 0}
	<div
		bind:this={root}
		class="content-tabs @container w-full min-w-0"
		data-variant={variant}
		data-switched={switched ? '' : undefined}
		data-layout={orientation}
	>
		<Tabs.Root
			value={selected}
			onValueChange={select}
			orientation={keyOrientation}
			{activationMode}
			loop
			class={[
				'flex flex-col gap-6',
				vertical && '@2xl:grid @2xl:grid-cols-[13rem_minmax(0,1fr)] @2xl:items-start @2xl:gap-10'
			]}
		>
			<!-- In a wide rail the first label lifts (8px, or 12px past the pill track's inset), so it sits level with the panel's first line. -->
			<div
				class={[
					'content-tabs__rail relative min-w-0',
					vertical && (pills ? '@2xl:-mt-3' : '@2xl:-mt-2')
				]}
			>
				<Tabs.List
					bind:ref={list}
					aria-label={ariaLabel}
					data-overflow-start={overflowStart ? '' : undefined}
					data-overflow-end={overflowEnd ? '' : undefined}
					class={[
						'content-tabs__list flex overflow-x-auto',
						pills ? 'w-fit max-w-full gap-1 rounded-xl bg-(--_track) p-1' : '-mx-2 gap-2',
						vertical && '@2xl:mx-0 @2xl:w-auto @2xl:flex-col @2xl:gap-1 @2xl:overflow-visible'
					]}
				>
					{#each tabs as tab, index (tab.id)}
						<Tabs.Trigger value={tab.id} disabled={tab.disabled} id="{uid}-tab-{index}">
							{#snippet child({ props })}
								<!-- Explicit ids, relationships and roving tabindex, so server markup is complete before hydration. -->
								<button
									{...props}
									class={tabClass}
									data-tab-index={index}
									aria-controls="{uid}-panel-{index}"
									tabindex={tab.id === selected ? 0 : -1}
									aria-label={tab.badge && tab.badgeLabel
										? `${tab.label}, ${tab.badgeLabel}`
										: undefined}
								>
									<span class={labelClass}>
										{#if tab.icon}
											<span
												class="flex size-4 shrink-0 items-center justify-center"
												aria-hidden="true"
											>
												{@render tab.icon()}
											</span>
										{/if}
										<span class="min-w-0 break-words">{tab.label}</span>
										{#if tab.badge}
											<span
												class={[
													'inline-flex h-5 min-w-5 shrink-0 items-center justify-center rounded-full bg-(--_badge) px-1 text-xs leading-none font-medium text-(--_muted) tabular-nums transition-[color,background-color] duration-150 ease-(--_ease) group-data-[state=active]:bg-(--_accent) group-data-[state=active]:text-(--_on-accent)',
													vertical && '@2xl:ms-auto'
												]}>{tab.badge}</span
											>
										{/if}
									</span>
								</button>
							{/snippet}
						</Tabs.Trigger>
					{/each}
				</Tabs.List>
			</div>

			<!-- Every panel shares one grid cell, so switching tabs never changes the height or moves the page below. -->
			<div bind:this={panels} class="content-tabs__panels grid min-w-0">
				{#each tabs as tab, index (tab.id)}
					<Tabs.Content value={tab.id} id="{uid}-panel-{index}">
						{#snippet child({ props })}
							<div
								{...props}
								role="tabpanel"
								hidden={undefined}
								inert={tab.id === selected ? undefined : true}
								aria-labelledby="{uid}-tab-{index}"
								tabindex={interactive[index] ? undefined : 0}
								class="content-tabs__panel min-w-0 rounded-lg outline-offset-4 focus-visible:outline-2 focus-visible:outline-(--_accent)"
							>
								{@render tab.content?.()}
							</div>
						{/snippet}
					</Tabs.Content>
				{/each}
			</div>
		</Tabs.Root>
	</div>
{/if}

<style>
	/* Public tokens: set --content-tabs-* on the component or any ancestor to retone it. */
	.content-tabs {
		--_accent: var(--content-tabs-accent, #18181b);
		--_on-accent: var(--content-tabs-on-accent, #ffffff);
		--_ink: var(--content-tabs-ink, #18181b);
		--_muted: var(--content-tabs-muted, #52525b);
		--_hairline: var(--content-tabs-hairline, rgb(0 0 0 / 0.1));
		--_track: var(--content-tabs-track, #f4f4f5);
		--_raised: var(--content-tabs-raised, #ffffff);
		/* Hover, badge and bar tints are mixed from the ink, so every retone gets them. */
		--_hover: color-mix(in oklab, var(--_ink) 6%, transparent);
		--_badge: color-mix(in oklab, var(--_ink) 7%, transparent);
		--_bar-hover: color-mix(in oklab, var(--_ink) 20%, transparent);
		--_bar-pressed: color-mix(in oklab, var(--_ink) 40%, transparent);
		/* The state-change curve, shared by the tabs, their badges and their bars. */
		--_ease: cubic-bezier(0.2, 0, 0, 1);
		/* The selected segment is the one raised surface, lit from above. */
		--_shadow-raised:
			0 0 0 1px rgb(0 0 0 / 0.04), 0 1px 2px rgb(0 0 0 / 0.06), 0 2px 6px -1px rgb(0 0 0 / 0.06);
	}

	:global(.dark) .content-tabs {
		--_accent: var(--content-tabs-accent, #fafafa);
		--_on-accent: var(--content-tabs-on-accent, #09090b);
		--_ink: var(--content-tabs-ink, #fafafa);
		--_muted: var(--content-tabs-muted, #a1a1aa);
		--_hairline: var(--content-tabs-hairline, rgb(255 255 255 / 0.1));
		--_track: var(--content-tabs-track, #18181b);
		--_raised: var(--content-tabs-raised, #27272a);
		/* Black shadows vanish on dark; the segment is lifted by a light ring and an inset top edge. */
		--_shadow-raised: 0 0 0 1px rgb(255 255 255 / 0.1), inset 0 1px 0 rgb(255 255 255 / 0.08);
	}

	/* The row scrolls without a scrollbar; an edge with more tabs behind it fades. */
	.content-tabs :global(.content-tabs__list) {
		--_fade-start: #000;
		--_fade-end: #000;
		scrollbar-width: none;
		mask-image: linear-gradient(
			to right,
			var(--_fade-start),
			#000 1.5rem,
			#000 calc(100% - 1.5rem),
			var(--_fade-end)
		);
	}
	.content-tabs :global(.content-tabs__list::-webkit-scrollbar) {
		display: none;
	}
	.content-tabs :global(.content-tabs__list:dir(rtl)) {
		mask-image: linear-gradient(
			to left,
			var(--_fade-start),
			#000 1.5rem,
			#000 calc(100% - 1.5rem),
			var(--_fade-end)
		);
	}
	.content-tabs :global(.content-tabs__list[data-overflow-start]) {
		--_fade-start: transparent;
	}
	.content-tabs :global(.content-tabs__list[data-overflow-end]) {
		--_fade-end: transparent;
	}

	/*
	 * Underline: one hairline runs under the row, and the selected tab's 2 px accent bar rests
	 * on it. Bars are borders, so forced-colours mode keeps them.
	 */
	.content-tabs[data-variant='underline'] .content-tabs__rail::before {
		content: '';
		position: absolute;
		inset-inline: 0;
		bottom: 0;
		height: 1px;
		background: var(--_hairline);
		pointer-events: none;
	}
	.content-tabs[data-variant='underline'] :global(.content-tabs__tab)::after {
		content: '';
		position: absolute;
		inset-inline: 0.5rem;
		bottom: 0;
		border: 0 solid transparent;
		border-bottom-width: 2px;
		transition: border-color 150ms var(--_ease);
	}
	@media (hover: hover) {
		.content-tabs[data-variant='underline']
			:global(.content-tabs__tab:enabled:hover:not([data-state='active']))::after {
			border-color: var(--_bar-hover);
		}
	}
	.content-tabs[data-variant='underline']
		:global(.content-tabs__tab:enabled:active:not([data-state='active']))::after {
		border-color: var(--_bar-pressed);
		transition-duration: 80ms;
	}
	.content-tabs[data-variant='underline'] :global(.content-tabs__tab[data-state='active'])::after {
		border-color: var(--_accent);
	}

	/*
	 * Pills: the raised segment carries a short accent mark as well, so the selected tab clears
	 * 3:1 against the track and does not rely on a faint surface change alone.
	 */
	.content-tabs[data-variant='pills'] :global(.content-tabs__tab)::after {
		content: '';
		position: absolute;
		inset-inline: 0.75rem;
		bottom: 0.25rem;
		border: 0 solid transparent;
		border-bottom-width: 2px;
		border-radius: 9999px;
		transition: border-color 150ms var(--_ease);
	}
	.content-tabs[data-variant='pills'] :global(.content-tabs__tab[data-state='active'])::after {
		border-color: var(--_accent);
	}

	/* In a wide container the vertical rail stands beside the panel, its hairline and bar on the start edge. */
	@container (min-width: 42rem) {
		.content-tabs[data-layout='vertical'][data-variant='underline'] .content-tabs__rail::before {
			inset-block: 0;
			inset-inline: 0 auto;
			width: 1px;
			height: auto;
		}
		.content-tabs[data-layout='vertical'][data-variant='underline']
			:global(.content-tabs__tab)::after {
			inset-block: 0.5rem;
			inset-inline: 0 auto;
			border-bottom-width: 0;
			border-inline-start-width: 2px;
		}
		.content-tabs[data-layout='vertical'][data-variant='pills'] :global(.content-tabs__tab)::after {
			inset-block: 0.5rem;
			inset-inline: 0.25rem auto;
			border-bottom-width: 0;
			border-inline-start-width: 2px;
		}
		.content-tabs[data-layout='vertical'] :global(.content-tabs__list) {
			mask-image: none;
		}
	}

	/*
	 * Inactive panels keep their place in the shared cell but are invisible, unfocusable and hidden
	 * from assistive technology. visibility, not the hidden attribute, which would collapse them.
	 */
	.content-tabs :global(.content-tabs__panels > .content-tabs__panel) {
		grid-area: 1 / 1;
	}
	.content-tabs :global(.content-tabs__panels > .content-tabs__panel[data-state='inactive']),
	.content-tabs :global(.content-tabs__panels > .content-tabs__panel[data-state='inactive'] *) {
		visibility: hidden !important;
	}

	/* A newly selected panel settles in; with reduced motion it only fades. */
	.content-tabs[data-switched] :global(.content-tabs__panel[data-state='active']) {
		animation: content-tabs-enter 200ms cubic-bezier(0.16, 1, 0.3, 1);
	}
	@keyframes content-tabs-enter {
		from {
			opacity: 0;
			transform: translateY(4px);
		}
	}
	@media (prefers-reduced-motion: reduce) {
		.content-tabs[data-switched] :global(.content-tabs__panel[data-state='active']) {
			animation-name: content-tabs-fade;
		}
	}
	@keyframes content-tabs-fade {
		from {
			opacity: 0;
		}
	}
</style>
