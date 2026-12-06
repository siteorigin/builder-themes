<script lang="ts">
	import type { Snippet } from 'svelte';
	import NavGroup from './parts/NavGroup.svelte';
	import {
		isCurrentPath,
		isGroup,
		renderableItems,
		type NavGroup as Group,
		type NavItem,
		type OpenReason
	} from './types';

	interface Props {
		/** Top-level links, and groups whose children open in a panel. */
		items: NavItem[];
		/** Current URL pathname, for example page.url.pathname. Marks the current link and its group. */
		currentPath?: string;
		/** Also open a group after the mouse rests on it for 150 ms; click and keyboard still work. */
		openOnHover?: boolean;
		/** Text of a group's overview link, the first row of its panel, when the group has an href. */
		overviewLabel?: (groupLabel: string) => string;
		/** Content for the shelf at the foot of each panel; render nothing to leave a group without one. */
		panelFooter?: Snippet<[Group]>;
		/** Visually hidden suffix on a group button whose section holds the current page. */
		currentSectionLabel?: string;
		/** Accessible name of the nav landmark. */
		label?: string;
	}

	let {
		items: givenItems,
		currentPath,
		openOnHover = false,
		overviewLabel = (groupLabel: string) => `${groupLabel} overview`,
		panelFooter,
		currentSectionLabel = 'current section',
		label = 'Main'
	}: Props = $props();

	const uid = $props.id();
	const items = $derived(renderableItems(givenItems));

	/* One panel at a time: opening a group closes whichever was open. */
	let openIndex = $state<number | null>(null);
	let openKey = $state<string | null>(null);
	let reason = $state<OpenReason | null>(null);

	const keyOf = (item: NavItem | undefined) =>
		item && isGroup(item) ? (item.id ?? item.label) : null;

	/* Items can change under an open panel; it stays open only while the same group is in that place. */
	$effect(() => {
		if (openIndex === null) return;
		if (keyOf(items[openIndex]) !== openKey) {
			openIndex = null;
			openKey = null;
			reason = null;
		}
	});

	function openGroup(index: number, why: OpenReason) {
		openIndex = index;
		openKey = keyOf(items[index]);
		reason = why;
	}

	function closeGroup(index: number) {
		if (openIndex !== index) return;
		openIndex = null;
		openKey = null;
		reason = null;
	}

	/*
	 * The optional arrow keys of the APG disclosure navigation example, on the top-level row only:
	 * Left and Right move between items in reading order (mirrored right to left), Home and End jump
	 * to the ends. Tab is never trapped.
	 */
	function onRowKeydown(event: KeyboardEvent) {
		const target = event.target;
		if (!(target instanceof HTMLElement) || !target.hasAttribute('data-top-level')) return;
		const list = event.currentTarget as HTMLElement;
		const controls = Array.from(list.querySelectorAll<HTMLElement>('[data-top-level]'));
		const index = controls.indexOf(target);
		const rtl = getComputedStyle(list).direction === 'rtl';
		const forward = rtl ? 'ArrowLeft' : 'ArrowRight';
		const back = rtl ? 'ArrowRight' : 'ArrowLeft';
		let next: HTMLElement | undefined;
		if (event.key === forward) next = controls[Math.min(index + 1, controls.length - 1)];
		else if (event.key === back) next = controls[Math.max(index - 1, 0)];
		else if (event.key === 'Home') next = controls[0];
		else if (event.key === 'End') next = controls[controls.length - 1];
		else return;
		event.preventDefault();
		next?.focus();
	}

	const linkClass =
		'relative inline-flex min-h-9 items-center rounded-lg px-3 text-sm font-medium break-words transition-colors duration-150 ease-(--_ease) hover:bg-(--_hover) active:bg-(--_fill-pressed) active:duration-80 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--_accent) pointer-coarse:min-h-11';
</script>

{#if items.length > 0}
	<nav aria-label={label} class="dropdown-nav">
		<!-- The row pulls out by the item padding, so label text shares the header's start edge. -->
		<!-- svelte-ignore a11y_no_noninteractive_element_interactions -->
		<ul role="list" class="-mx-3 flex flex-wrap items-center gap-1" onkeydown={onRowKeydown}>
			{#each items as item, index (index)}
				{#if isGroup(item)}
					<NavGroup
						group={item}
						id="{uid}-panel-{index}"
						open={openIndex === index}
						reason={openIndex === index ? reason : null}
						{currentPath}
						{openOnHover}
						{overviewLabel}
						{currentSectionLabel}
						{panelFooter}
						onOpen={(why) => openGroup(index, why)}
						onClose={() => closeGroup(index)}
					/>
				{:else}
					{@const active = isCurrentPath(item.href, currentPath)}
					<li class="flex items-center">
						<a
							href={item.href}
							data-top-level
							aria-current={active ? 'page' : undefined}
							class={[linkClass, active ? 'text-(--_ink)' : 'text-(--_muted) hover:text-(--_ink)']}
						>
							<!-- Same mark as a current section: semibold, width reserved, a 4 px accent dot under the label. -->
							<span
								data-label={item.label}
								class="grid justify-items-start before:invisible before:col-start-1 before:row-start-1 before:h-0 before:font-semibold before:content-[attr(data-label)]"
							>
								<span
									class={[
										'relative col-start-1 row-start-1',
										active &&
											"font-semibold after:absolute after:inset-x-0 after:-bottom-1 after:mx-auto after:size-1 after:rounded-full after:border-2 after:border-(--_accent) after:content-['']"
									]}>{item.label}</span
								>
							</span>
						</a>
					</li>
				{/if}
			{/each}
		</ul>
	</nav>
{/if}

<style>
	/* Public tokens: set --dropdown-nav-* on the nav or any ancestor to retone it. */
	.dropdown-nav {
		--_accent: var(--dropdown-nav-accent, #18181b);
		--_ink: var(--dropdown-nav-ink, #18181b);
		--_muted: var(--dropdown-nav-muted, #52525b);
		--_hairline: var(--dropdown-nav-hairline, rgb(0 0 0 / 0.08));
		--_surface: var(--dropdown-nav-surface, #ffffff);
		--_hover: var(--dropdown-nav-hover, rgb(0 0 0 / 0.05));
		/* Current, pressed and shelf fills are mixed from the ink, so a retone carries them along. */
		--_fill-current: color-mix(in oklab, var(--_ink) 7%, transparent);
		--_fill-pressed: color-mix(in oklab, var(--_ink) 10%, transparent);
		--_shelf: color-mix(in oklab, var(--_ink) 3%, var(--_surface));
		/* A white top edge: invisible on a light panel, the lit rim of a dark one, retoned or not. */
		--_highlight: rgb(255 255 255 / 0.08);
		/* The state-change curve shared by the links, the triggers and the panel rows. */
		--_ease: cubic-bezier(0.2, 0, 0, 1);
		/* The popover elevation, lit from above; its ring is the hairline so a dark retone keeps an edge. */
		--_shadow-popover:
			0 0 0 1px var(--_hairline), 0 4px 6px -1px rgb(0 0 0 / 0.07),
			0 10px 15px -3px rgb(0 0 0 / 0.05), inset 0 1px 0 var(--_highlight);
	}

	:global(.dark) .dropdown-nav {
		--_accent: var(--dropdown-nav-accent, #fafafa);
		--_ink: var(--dropdown-nav-ink, #fafafa);
		--_muted: var(--dropdown-nav-muted, #a1a1aa);
		--_hairline: var(--dropdown-nav-hairline, rgb(255 255 255 / 0.1));
		--_surface: var(--dropdown-nav-surface, #18181b);
		--_hover: var(--dropdown-nav-hover, rgb(255 255 255 / 0.07));
		/* Black shadows vanish on dark; the panel is lifted by its light ring and an inset top edge. */
	}
</style>
