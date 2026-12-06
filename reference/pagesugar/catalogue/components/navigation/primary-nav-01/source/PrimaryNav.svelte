<script lang="ts">
	import { onMount, tick, untrack } from 'svelte';
	import {
		currentIndex,
		currentState,
		type NavIndicator,
		type NavLink,
		type NavMatch
	} from './types';

	interface Props {
		/** Top-level destinations in priority order; trailing items are the first to move into More. */
		items: NavLink[];
		/** Current URL pathname, for example page.url.pathname. */
		currentPath?: string;
		/** `prefix` also marks a section current for any page below it. */
		match?: NavMatch;
		/** How the current page is marked in the row. */
		indicator?: NavIndicator;
		/** Collect the items that do not fit into a More disclosure. Off, the row wraps. */
		overflow?: boolean;
		/** Text of the overflow button. */
		moreLabel?: string;
		/** Hidden suffix on the overflow button while the current page is inside it. */
		moreCurrentHint?: string;
		/** Accessible name of the nav landmark. */
		label?: string;
	}

	let {
		items: givenItems,
		currentPath,
		match = 'exact',
		indicator = 'underline',
		overflow = true,
		moreLabel = 'More',
		moreCurrentHint = 'includes the current page',
		label = 'Main'
	}: Props = $props();

	const uid = $props.id();
	const panelId = `${uid}-more`;

	/* A link with no text has no accessible name, so an item with a blank label is not rendered. */
	const items = $derived(givenItems.filter((item) => item.label.trim() !== ''));
	const current = $derived(currentIndex(items, currentPath, match));

	/*
	 * How many items fit on the row, or null before the first measurement. The server and the
	 * first client frame render every item in a wrapping row, so nothing is hidden before
	 * hydration; the measurement then collects the trailing items that do not fit into More.
	 */
	let fitCount = $state<number | null>(null);
	const count = $derived(
		overflow && fitCount !== null ? Math.min(fitCount, items.length) : items.length
	);
	const inline = $derived(items.slice(0, count));
	const collected = $derived(items.slice(count));
	const currentInMore = $derived(current >= count);

	let hydrated = $state(false);
	let open = $state(false);
	let placement = $state<'end' | 'start'>('end');

	let list = $state<HTMLUListElement>();
	let ruler = $state<HTMLDivElement>();
	let moreItem = $state<HTMLLIElement>();
	let moreButton = $state<HTMLButtonElement>();
	let panel = $state<HTMLDivElement>();

	onMount(() => {
		hydrated = true;
	});

	/*
	 * Widths come from the ruler, an invisible copy of every label set at the weight it renders
	 * at, never from the row itself. The row's width does not depend on how many items it holds,
	 * so the count is a pure function of two measurements and cannot oscillate at a boundary.
	 */
	function measure() {
		if (!list || !ruler) return;
		const available = list.clientWidth;
		const marks = Array.from(ruler.children) as HTMLElement[];
		const widths = marks.slice(0, items.length).map((mark) => mark.getBoundingClientRect().width);
		const moreWidth = marks[items.length]?.getBoundingClientRect().width ?? 0;
		const gap = parseFloat(getComputedStyle(list).columnGap) || 0;
		const all =
			widths.reduce((sum, width) => sum + width, 0) + gap * Math.max(0, widths.length - 1);
		let next = widths.length;
		if (all > available + 0.5) {
			let used = 0;
			next = 0;
			for (const width of widths) {
				const withItem = used + (next > 0 ? gap : 0) + width;
				if (withItem + gap + moreWidth > available + 0.5) break;
				used = withItem;
				next += 1;
			}
		}
		if (next === fitCount) return;
		// Focus follows its destination between the row and the panel, so a resize never drops it.
		const active = document.activeElement;
		const focusedMore = active === moreButton;
		const focusedItem =
			active instanceof HTMLElement && list.contains(active) && active.dataset.itemIndex
				? Number(active.dataset.itemIndex)
				: -1;
		const before = count;
		fitCount = next;
		if (focusedItem === -1 && !focusedMore) return;
		tick().then(() => {
			if (!list || list.contains(document.activeElement)) return;
			// A collected link lands on More; More itself, gone, hands focus to the first item it held.
			const target =
				focusedItem !== -1 && focusedItem < next ? focusedItem : focusedMore ? before : -1;
			const link =
				target === -1
					? null
					: list.querySelector<HTMLElement>(`:scope > li > a[data-item-index="${target}"]`);
			(link ?? moreButton)?.focus();
		});
	}

	$effect(() => {
		// The current item is set heavier, so the fit changes with it even when the ruler's total does not.
		void current;
		void items;
		if (!overflow || !list || !ruler) return;
		// Measure on the next frame: changing the row inside the observer's own callback loops it.
		let frame = 0;
		const schedule = () => {
			cancelAnimationFrame(frame);
			frame = requestAnimationFrame(measure);
		};
		// The ruler resizes when a web font lands or a label changes; the list when its column does.
		const observer = new ResizeObserver(schedule);
		observer.observe(list);
		observer.observe(ruler);
		untrack(measure);
		return () => {
			cancelAnimationFrame(frame);
			observer.disconnect();
		};
	});

	/* Nothing left to collect, nothing to show. */
	$effect(() => {
		if (collected.length === 0) open = false;
	});

	/*
	 * The panel hangs from More's end edge. When that would cross the viewport's gutter it hangs
	 * from the start edge instead, and when both would, from whichever crosses less.
	 */
	function place() {
		if (!panel || !moreItem) return;
		const gutter = 8;
		const viewport = document.documentElement.clientWidth;
		const anchor = moreItem.getBoundingClientRect();
		const width = panel.offsetWidth;
		const rtl = getComputedStyle(panel).direction === 'rtl';
		// Left edges of the panel for each placement, in physical pixels.
		const endLeft = rtl ? anchor.left : anchor.right - width;
		const startLeft = rtl ? anchor.right - width : anchor.left;
		const spill = (left: number) =>
			Math.max(0, gutter - left) + Math.max(0, left + width - (viewport - gutter));
		placement = spill(endLeft) <= spill(startLeft) ? 'end' : 'start';
	}

	$effect(() => {
		if (open && panel) untrack(place);
		else placement = 'end';
	});

	const panelLinks = () =>
		panel ? Array.from(panel.querySelectorAll<HTMLAnchorElement>('a[href]')) : [];

	function close(returnFocus: boolean) {
		open = false;
		if (returnFocus) moreButton?.focus();
	}

	async function onButtonKeydown(event: KeyboardEvent) {
		if (event.key !== 'ArrowDown') return;
		event.preventDefault();
		open = true;
		await tick();
		panelLinks()[0]?.focus();
	}

	/* Escape from anywhere, and the optional arrow keys of the APG disclosure navigation pattern. */
	function onWindowKeydown(event: KeyboardEvent) {
		if (event.key === 'Escape') {
			event.preventDefault();
			close(true);
			return;
		}
		if (!(event.target instanceof Node) || !panel?.contains(event.target)) return;
		const links = panelLinks();
		const index = links.indexOf(document.activeElement as HTMLAnchorElement);
		let next: HTMLAnchorElement | undefined;
		if (event.key === 'ArrowDown') next = links[Math.min(index + 1, links.length - 1)];
		else if (event.key === 'ArrowUp') next = index <= 0 ? undefined : links[index - 1];
		else if (event.key === 'Home') next = links[0];
		else if (event.key === 'End') next = links[links.length - 1];
		else return;
		event.preventDefault();
		if (next) next.focus();
		else moreButton?.focus();
	}

	/* Focus or a press anywhere outside the More item closes it. */
	function onOutside(event: Event) {
		if (event.target instanceof Node && moreItem && !moreItem.contains(event.target)) open = false;
	}

	/*
	 * Spacing set: 4, 8 and 12 px. Rows are 48 px and links 32 px, so a focus ring clears the current
	 * bar under them; under a coarse pointer, 56 px rows hold 44 px links for the same clearance.
	 */
	const focusClass =
		'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--_accent)';
	const itemClass = $derived([
		'inline-flex min-h-8 items-center px-3 text-sm whitespace-nowrap transition-[color,background-color,box-shadow] duration-150 ease-[cubic-bezier(.2,0,0,1)] active:duration-80 pointer-coarse:min-h-11',
		indicator === 'pill' ? 'rounded-full' : 'rounded-lg',
		focusClass
	]);
	const restClass =
		'font-medium text-(--_muted) hover:bg-(--_fill) hover:text-(--_ink) active:bg-(--_fill-pressed)';
	const currentClass = $derived(
		indicator === 'pill'
			? // Hover and press darken the pill from above; with a light label on the accent, contrast rises.
				'bg-(--_accent) font-semibold text-(--_on-accent) hover:shadow-[inset_0_0_0_999px_rgb(0_0_0/0.1)] active:shadow-[inset_0_0_0_999px_rgb(0_0_0/0.18)]'
			: 'font-semibold text-(--_ink) hover:bg-(--_fill) active:bg-(--_fill-pressed)'
	);
	/* The current page in the underline row: a 2 px accent bar resting on the row's hairline. A border, so forced colours keep it. */
	const barClass =
		"after:absolute after:inset-x-3 after:-bottom-px after:border-b-2 after:border-(--_accent) after:content-['']";
</script>

<!--
	Every label reserves its semibold width, so marking a different page current never moves the
	labels after it, and the ruler can measure each one at a single weight.
-->
{#snippet labelText(text: string)}
	<span
		data-label={text}
		class="grid justify-items-start before:invisible before:col-start-1 before:row-start-1 before:h-0 before:font-semibold before:content-[attr(data-label)]"
		><span class="col-start-1 row-start-1">{text}</span></span
	>
{/snippet}

<svelte:window onkeydown={open ? onWindowKeydown : undefined} onresize={open ? place : undefined} />
<svelte:document
	onfocusin={open ? onOutside : undefined}
	onpointerdown={open ? onOutside : undefined}
/>

{#if items.length > 0}
	<nav
		aria-label={label}
		class={[
			'primary-nav relative min-w-0',
			indicator === 'underline' && 'border-b border-(--_hairline)'
		]}
	>
		<ul
			bind:this={list}
			role="list"
			class={[
				'flex min-h-12 gap-x-1 pointer-coarse:min-h-14',
				overflow && fitCount !== null ? 'flex-nowrap' : 'flex-wrap',
				// The row pulls out by the link padding, so label text shares the header's left edge.
				'-mx-3',
				indicator === 'underline' ? 'items-stretch' : 'items-center'
			]}
		>
			{#each inline as item, index (index)}
				{@const state = currentState(items, index, current, currentPath)}
				<li class={['relative flex items-center', state && indicator === 'underline' && barClass]}>
					<a
						href={item.href}
						aria-current={state}
						data-item-index={index}
						class={[itemClass, state ? currentClass : restClass]}
					>
						{@render labelText(item.label)}
					</a>
				</li>
			{/each}

			{#if collected.length > 0}
				<li
					bind:this={moreItem}
					class={[
						'relative flex items-center',
						currentInMore && indicator === 'underline' && barClass
					]}
				>
					<button
						bind:this={moreButton}
						type="button"
						aria-expanded={open}
						aria-controls={panelId}
						onclick={() => (open = !open)}
						onkeydown={onButtonKeydown}
						class={[
							itemClass,
							'gap-x-1',
							currentInMore
								? currentClass
								: open
									? 'bg-(--_fill) font-medium text-(--_ink) active:bg-(--_fill-pressed)'
									: restClass
						]}
					>
						{@render labelText(moreLabel)}
						{#if currentInMore}
							<span class="sr-only">, {moreCurrentHint}</span>
						{/if}
						<svg
							class={[
								'size-4 shrink-0 transition-transform motion-reduce:transition-none',
								// The chevron keeps time with the panel: 200 ms in, 150 ms out.
								open
									? 'rotate-180 duration-200 ease-[cubic-bezier(.16,1,.3,1)]'
									: 'duration-150 ease-[cubic-bezier(.4,0,1,1)]'
							]}
							viewBox="0 0 16 16"
							fill="none"
							aria-hidden="true"
						>
							<path
								d="M4 6l4 4 4-4"
								stroke="currentColor"
								stroke-width="1.75"
								stroke-linecap="round"
								stroke-linejoin="round"
							/>
						</svg>
					</button>

					<!-- The one elevated surface: 12 px radius, 8 px padding, so its 4 px rows share its centre. -->
					<div
						bind:this={panel}
						id={panelId}
						hidden={!open}
						class={[
							'absolute top-full z-30 mt-1 w-max max-w-[min(18rem,calc(100vw-2rem))] min-w-48 rounded-xl bg-(--_surface) p-2 shadow-(--_shadow-popover)',
							'transition-[opacity,translate,display] transition-discrete motion-reduce:transition-none',
							open
								? 'duration-200 ease-[cubic-bezier(.16,1,.3,1)] starting:-translate-y-1 starting:opacity-0'
								: '-translate-y-1 opacity-0 duration-150 ease-[cubic-bezier(.4,0,1,1)]',
							placement === 'end' ? 'end-0' : 'start-0'
						]}
					>
						<ul role="list" class="flex flex-col">
							{#each collected as item, offset (count + offset)}
								{@const state = currentState(items, count + offset, current, currentPath)}
								<li>
									<a
										href={item.href}
										aria-current={state}
										data-item-index={count + offset}
										onclick={() => close(false)}
										class={[
											'flex min-h-9 items-center rounded-sm px-3 py-2 text-sm break-words transition-colors duration-150 ease-[cubic-bezier(.2,0,0,1)] active:bg-(--_fill-pressed) active:duration-80 pointer-coarse:min-h-11',
											state
												? 'bg-(--_fill-current) font-semibold text-(--_ink)'
												: 'font-medium text-(--_muted) hover:bg-(--_fill) hover:text-(--_ink)',
											focusClass
										]}
									>
										{item.label}
									</a>
								</li>
							{/each}
						</ul>
					</div>
				</li>
			{/if}
		</ul>

		{#if overflow && hydrated}
			<!-- The ruler: every label at its rendered weight, plus More, invisible and out of the accessibility tree. -->
			<div
				bind:this={ruler}
				aria-hidden="true"
				inert
				class="pointer-events-none invisible absolute start-0 top-0 flex h-0 w-max overflow-hidden"
			>
				{#each items as item, index (index)}
					<span class="px-3 text-sm font-semibold whitespace-nowrap">{item.label}</span>
				{/each}
				<span class="inline-flex gap-x-1 px-3 text-sm font-semibold whitespace-nowrap"
					>{moreLabel}<span class="size-4 shrink-0"></span></span
				>
			</div>
		{/if}
	</nav>
{/if}

<style>
	/* Public tokens: set --primary-nav-* on the nav or any ancestor to retone it. */
	.primary-nav {
		--_accent: var(--primary-nav-accent, #18181b);
		--_on-accent: var(--primary-nav-on-accent, #ffffff);
		--_ink: var(--primary-nav-ink, #18181b);
		--_muted: var(--primary-nav-muted, #52525b);
		--_hairline: var(--primary-nav-hairline, rgb(0 0 0 / 0.08));
		--_surface: var(--primary-nav-surface, #ffffff);
		/* Hover, current and pressed fills are mixed from the ink, so every palette gets them. */
		--_fill: color-mix(in oklab, var(--_ink) 5%, transparent);
		--_fill-current: color-mix(in oklab, var(--_ink) 8%, transparent);
		--_fill-pressed: color-mix(in oklab, var(--_ink) 11%, transparent);
		--_shadow-popover:
			0 0 0 1px rgb(0 0 0 / 0.05), 0 4px 6px -1px rgb(0 0 0 / 0.07),
			0 10px 15px -3px rgb(0 0 0 / 0.05);
	}

	:global(.dark) .primary-nav {
		--_accent: var(--primary-nav-accent, #fafafa);
		--_on-accent: var(--primary-nav-on-accent, #09090b);
		--_ink: var(--primary-nav-ink, #fafafa);
		--_muted: var(--primary-nav-muted, #a1a1aa);
		--_hairline: var(--primary-nav-hairline, rgb(255 255 255 / 0.1));
		--_surface: var(--primary-nav-surface, #18181b);
		/* Black shadows vanish on dark; the panel is lifted by a light ring and an inset top edge. */
		--_shadow-popover: 0 0 0 1px rgb(255 255 255 / 0.1), inset 0 1px 0 rgb(255 255 255 / 0.08);
	}
</style>
