<script lang="ts" module>
	import type { Snippet } from 'svelte';

	export interface DrawerLink {
		label: string;
		href: string;
	}

	/** Compare pathnames only: query, hash and a trailing slash never decide the current page. */
	export function isCurrentPath(href: string, currentPath: string | undefined): boolean {
		if (!currentPath || !href.startsWith('/')) return false;
		const clean = (path: string) => path.split(/[?#]/)[0].replace(/(.)\/+$/, '$1');
		return clean(href) === clean(currentPath);
	}

	/*
	 * One scroll lock per document, shared by every open drawer: the page's own overflow and
	 * gutter are saved when the first drawer opens and restored when the last one lets go.
	 */
	let lockHolders = 0;
	let savedStyles = { overflow: '', gutter: '' };

	function lockScroll() {
		const html = document.documentElement;
		if (lockHolders++ > 0) return;
		savedStyles = { overflow: html.style.overflow, gutter: html.style.scrollbarGutter };
		const hadScrollbar = window.innerWidth > html.clientWidth;
		html.style.overflow = 'hidden';
		// Hold the scrollbar's gutter so nothing shifts, unless the page already reserves one.
		if (hadScrollbar && getComputedStyle(html).scrollbarGutter === 'auto') {
			html.style.scrollbarGutter = 'stable';
		}
	}

	function unlockScroll() {
		if (lockHolders === 0 || --lockHolders > 0) return;
		const html = document.documentElement;
		html.style.overflow = savedStyles.overflow;
		html.style.scrollbarGutter = savedStyles.gutter;
	}
</script>

<script lang="ts">
	import { onMount } from 'svelte';

	interface Props {
		/** Primary destinations, set large. Omit when the content snippet supplies the body. */
		items?: DrawerLink[];
		/** Smaller links under the primary list: sign in, help, contact. */
		secondaryItems?: DrawerLink[];
		/** The one primary action, pinned to the foot of the panel. */
		cta?: DrawerLink;
		/** Custom body in place of items, such as an accordion; receives close for its own links. */
		content?: Snippet<[{ close: () => void }]>;
		/** Extra footer content above the call to action: a language chooser, a phone number. */
		footer?: Snippet;
		/** The site's mark in the panel header. Without it the title shows there instead. */
		brand?: Snippet;
		/** Current URL pathname; the matching link gets aria-current="page". */
		currentPath?: string;
		/** Whether the drawer is open. Bindable for external control. */
		open?: boolean;
		/** Inline side the panel enters from; follows the text direction. */
		side?: 'start' | 'end';
		/** A 360 px panel over a dimmed page, or the full width of the screen. */
		width?: 'panel' | 'full';
		/** Accessible name of the dialog, shown in the header when there is no brand. */
		title?: string;
		/** Text of the menu button. */
		triggerLabel?: string;
		/** Accessible name of the close button. */
		closeLabel?: string;
		/** Accessible name of the nav landmark inside the drawer. */
		navLabel?: string;
	}

	let {
		items = [],
		secondaryItems = [],
		cta,
		content,
		footer,
		brand,
		currentPath,
		open = $bindable(false),
		side = 'end',
		width = 'panel',
		title = 'Menu',
		triggerLabel = 'Menu',
		closeLabel = 'Close menu',
		navLabel = 'Main'
	}: Props = $props();

	const uid = $props.id();
	const dialogId = `${uid}-drawer`;
	const titleId = `${uid}-title`;
	const fallbackId = `${uid}-menu`;

	/* Nothing to show means no menu button at all, rather than a button that opens an empty panel. */
	const hasContent = $derived(
		items.length > 0 || secondaryItems.length > 0 || Boolean(cta || content || footer)
	);

	let hydrated = $state(false);
	let dialog = $state<HTMLDialogElement>();
	let toggle = $state<HTMLButtonElement>();
	let closeButton = $state<HTMLButtonElement>();
	let body = $state<HTMLElement>();
	let bodyContent = $state<HTMLElement>();

	/* Hairlines under the header and over the footer appear only while the list runs beneath them. */
	let scrolledPast = $state(false);
	let moreBelow = $state(false);

	/* Opened from the keyboard, the close button shows its ring; opened by a tap or a prop, it does not. */
	let openedByKeyboard = false;

	function close() {
		open = false;
	}

	function measureScroll() {
		if (!body) return;
		scrolledPast = body.scrollTop > 0;
		moreBelow = body.scrollTop + body.clientHeight < body.scrollHeight - 1;
	}

	onMount(() => {
		hydrated = true;
		// A visitor who opened the no-script list before hydration lands in the open drawer.
		if (location.hash === `#${fallbackId}`) {
			history.replaceState(history.state, '', location.pathname + location.search);
			open = true;
		}
	});

	/* With nothing left to show, the drawer cannot stay open: there would be no way to close it. */
	$effect(() => {
		if (open && !hasContent) open = false;
	});

	/* Native modal dialog: the page behind is inert, Escape closes it, focus starts on close. */
	$effect(() => {
		const element = dialog;
		if (!element) return;
		if (open && !element.open) {
			element.showModal();
			// showModal() may already have focused close as visible; refocus so the hint decides.
			// focusVisible is a hint; browsers without it fall back to their own heuristic.
			if (closeButton && document.activeElement === closeButton) closeButton.blur();
			closeButton?.focus({ focusVisible: openedByKeyboard });
			openedByKeyboard = false;
			if (body) body.scrollTop = 0;
			measureScroll();
		} else if (!open && element.open) {
			element.close();
		}
	});

	/* Keep the page still behind the drawer while a rendered dialog is open, and on destroy. */
	$effect(() => {
		if (!open || !dialog) return;
		lockScroll();
		return unlockScroll;
	});

	/* The list resizing with the viewport, or its content growing (an accordion), re-checks the hairlines. */
	$effect(() => {
		const elements = [body, bodyContent].filter((element) => element !== undefined);
		if (!elements.length || typeof ResizeObserver === 'undefined') return;
		const observer = new ResizeObserver(measureScroll);
		for (const element of elements) observer.observe(element);
		return () => observer.disconnect();
	});

	/*
	 * Any link chosen inside the drawer closes it, including links from the snippets, so a
	 * client-side navigation never leaves it open. A press on the backdrop closes it too, but
	 * only one that starts and ends outside the panel, never a drag out of it.
	 */
	let pressedOutside = false;
	function outside(event: MouseEvent) {
		if (!dialog || event.target !== dialog) return false;
		const rect = dialog.getBoundingClientRect();
		return (
			event.clientX < rect.left ||
			event.clientX > rect.right ||
			event.clientY < rect.top ||
			event.clientY > rect.bottom
		);
	}
	function onpointerdown(event: PointerEvent) {
		pressedOutside = outside(event);
	}
	function onclick(event: MouseEvent) {
		const target = event.target instanceof Element ? event.target : null;
		if (target?.closest('a[href]')) close();
		else if (pressedOutside && outside(event)) close();
		pressedOutside = false;
	}

	/*
	 * Escape, the close button, the backdrop and a link all end here; focus goes back to Menu.
	 * The close event is queued, so one that arrives after the drawer was reopened is ignored,
	 * and focus a router has since placed somewhere else on the page is left where it is.
	 */
	function onclose() {
		if (dialog?.open) return;
		open = false;
		const active = document.activeElement;
		const unclaimed = !active || active === document.body || Boolean(dialog?.contains(active));
		if (unclaimed && toggle?.isConnected) toggle.focus({ preventScroll: true });
	}

	/* In full screen the content keeps a readable column instead of stretching across a desktop. */
	const column = $derived(width === 'full' ? 'mx-auto w-full max-w-2xl' : 'w-full');

	/*
	 * 48 px rows: large enough for a thumb, and the size that makes the list the panel's anchor.
	 * Text starts 16 px from the panel edge (the list's 8 px plus the row's 8 px), the gutter a
	 * site header usually has, so the brand and each row do not jump sideways when a full-width
	 * drawer opens over that header.
	 */
	const primaryClass =
		'flex min-h-12 w-full items-center rounded-lg px-2 py-2 text-start text-xl leading-7 tracking-[-0.015em] break-words rtl:tracking-normal text-(--_ink) transition-colors duration-150 ease-(--_ease) hover:bg-(--_fill) focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--_accent) active:bg-(--_fill-pressed) active:duration-80';
	const secondaryClass =
		'flex min-h-11 w-full items-center rounded-lg px-2 py-2 text-start text-base leading-6 break-words transition-colors duration-150 ease-(--_ease) hover:bg-(--_fill) hover:text-(--_ink) focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--_accent) active:bg-(--_fill-pressed) active:duration-80';
	/* The current page is marked by a fill and a heavier weight, never by colour alone. */
	const currentClass = 'bg-(--_fill-current) font-semibold text-(--_ink)';
	const ctaClass =
		'inline-flex min-h-12 w-full items-center justify-center rounded-lg bg-(--_accent) px-4 py-2 text-center text-base leading-6 font-medium tracking-[-0.011em] text-(--_on-accent) transition-[background-color,scale] duration-150 ease-(--_ease) hover:bg-(--_accent-hover) focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--_accent) active:scale-[.98] active:duration-80 motion-reduce:active:scale-100 rtl:tracking-normal';
	const toggleClass =
		'inline-flex min-h-11 items-center gap-2 rounded-lg px-3 text-base leading-6 font-medium transition-colors duration-150 ease-(--_ease) hover:bg-(--_toggle-fill) focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-current active:bg-(--_toggle-pressed) active:duration-80';
	const closeClass =
		'inline-flex size-11 shrink-0 items-center justify-center rounded-lg text-(--_ink) transition-colors duration-150 ease-(--_ease) hover:bg-(--_fill) focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--_accent) active:bg-(--_fill-pressed) active:duration-80';
</script>

{#snippet menuIcon()}
	<svg class="size-5 shrink-0" viewBox="0 0 20 20" fill="none" aria-hidden="true">
		<path
			d="M3 6h14M3 10h14M3 14h14"
			stroke="currentColor"
			stroke-width="1.5"
			stroke-linecap="round"
		/>
	</svg>
{/snippet}

{#snippet closeIcon()}
	<svg class="size-5" viewBox="0 0 20 20" fill="none" aria-hidden="true">
		<path
			d="M5 5l10 10M15 5L5 15"
			stroke="currentColor"
			stroke-width="1.5"
			stroke-linecap="round"
		/>
	</svg>
{/snippet}

{#snippet header(closeControl: Snippet)}
	<div
		class={[
			'shrink-0 border-b transition-colors duration-150',
			scrolledPast ? 'border-(--_hairline)' : 'border-transparent'
		]}
	>
		<div class={[column, 'flex min-h-16 items-center justify-between gap-4 ps-4 pe-3']}>
			<h2
				id={titleId}
				class={brand ? 'sr-only' : 'text-base leading-6 font-semibold text-(--_ink)'}
			>
				{title}
			</h2>
			{#if brand}
				<div class="flex min-w-0 items-center text-(--_ink)">{@render brand()}</div>
			{/if}
			{@render closeControl()}
		</div>
	</div>
{/snippet}

{#snippet links()}
	{#if content}
		{@render content({ close })}
	{:else}
		{#if items.length}
			<ul role="list" class="flex flex-col gap-1">
				{#each items as item, index (index)}
					{@const current = isCurrentPath(item.href, currentPath)}
					<li>
						<a
							href={item.href}
							aria-current={current ? 'page' : undefined}
							class={[primaryClass, current ? currentClass : 'font-medium']}
						>
							{item.label}
						</a>
					</li>
				{/each}
			</ul>
		{/if}
		{#if secondaryItems.length}
			<ul role="list" class={['flex flex-col', items.length && 'mt-4']}>
				{#each secondaryItems as item, index (index)}
					{@const current = isCurrentPath(item.href, currentPath)}
					<li>
						<a
							href={item.href}
							aria-current={current ? 'page' : undefined}
							class={[secondaryClass, current ? currentClass : 'text-(--_muted)']}
						>
							{item.label}
						</a>
					</li>
				{/each}
			</ul>
		{/if}
	{/if}
{/snippet}

{#snippet foot()}
	{#if footer || cta}
		<div
			class={[
				'shrink-0 border-t transition-colors duration-150',
				moreBelow ? 'border-(--_hairline)' : 'border-transparent'
			]}
		>
			<div
				class={[column, 'flex flex-col gap-3 px-4 pt-4 pb-[max(1rem,env(safe-area-inset-bottom))]']}
			>
				{#if footer}
					<!-- An oversized footer scrolls on its own, so the call to action below it stays in reach. -->
					<div class="max-h-[40dvh] overflow-y-auto text-base leading-6 text-(--_muted)">
						{@render footer()}
					</div>
				{/if}
				{#if cta}
					<a href={cta.href} class={ctaClass}>{cta.label}</a>
				{/if}
			</div>
		</div>
	{/if}
{/snippet}

{#if hasContent}
	<div class="mobile-nav-drawer contents">
		{#if hydrated}
			<button
				bind:this={toggle}
				type="button"
				aria-expanded={open}
				aria-controls={dialogId}
				onclick={(event) => {
					// A keyboard activation of a button is a click with no pointer detail.
					openedByKeyboard = event.detail === 0;
					open = true;
				}}
				class={toggleClass}
			>
				{@render menuIcon()}
				<span>{triggerLabel}</span>
			</button>

			<dialog
				bind:this={dialog}
				id={dialogId}
				aria-labelledby={titleId}
				data-side={side}
				data-width={width}
				{onclose}
				{onclick}
				{onpointerdown}
				class={[
					'mobile-nav-drawer__panel fixed inset-y-0 m-0 h-dvh max-h-none w-full flex-col overflow-hidden bg-(--_surface) p-0 text-(--_ink) open:flex',
					side === 'start'
						? 'start-0 end-auto forced-colors:border-e'
						: 'start-auto end-0 forced-colors:border-s',
					width === 'full' ? 'max-w-none' : 'max-w-90 shadow-(--_shadow)'
				]}
			>
				{#snippet closeControl()}
					<button bind:this={closeButton} type="button" onclick={close} class={closeClass}>
						{@render closeIcon()}
						<span class="sr-only">{closeLabel}</span>
					</button>
				{/snippet}
				{@render header(closeControl)}
				<nav
					bind:this={body}
					aria-label={navLabel}
					onscroll={measureScroll}
					class="min-h-0 flex-1 overflow-y-auto overscroll-contain pt-1 pb-4"
				>
					<div bind:this={bodyContent} class={[column, 'px-2']}>{@render links()}</div>
				</nav>
				{@render foot()}
			</dialog>
		{:else}
			<!-- Before hydration the menu button is a link to a list the browser reveals with :target. -->
			<a id="{uid}-toggle" href="#{fallbackId}" class={toggleClass}>
				{@render menuIcon()}
				<span>{triggerLabel}</span>
			</a>
			<div
				id={fallbackId}
				class="mobile-nav-drawer__fallback fixed inset-0 z-50 hidden flex-col bg-(--_surface) text-(--_ink) target:flex"
			>
				{#snippet closeControl()}
					<!-- Targeting the Menu link hides the list and puts the reader back where they opened it. -->
					<a href="#{uid}-toggle" class={closeClass}>
						{@render closeIcon()}
						<span class="sr-only">{closeLabel}</span>
					</a>
				{/snippet}
				{@render header(closeControl)}
				<nav aria-label={navLabel} class="min-h-0 flex-1 overflow-y-auto pt-1 pb-4">
					<div class={[column, 'px-2']}>{@render links()}</div>
				</nav>
				{@render foot()}
			</div>
		{/if}
	</div>
{/if}

<style>
	/* Public tokens: set --mobile-nav-drawer-* on any ancestor to retone the panel. */
	.mobile-nav-drawer {
		--_surface: var(--mobile-nav-drawer-surface, #ffffff);
		--_ink: var(--mobile-nav-drawer-ink, #18181b);
		--_muted: var(--mobile-nav-drawer-muted, #52525b);
		--_hairline: var(--mobile-nav-drawer-hairline, rgb(0 0 0 / 0.08));
		--_accent: var(--mobile-nav-drawer-accent, #18181b);
		--_on-accent: var(--mobile-nav-drawer-on-accent, #ffffff);
		--_backdrop: var(--mobile-nav-drawer-backdrop, rgb(9 9 11 / 0.4));
		/* Row fills are mixed from the ink, so a retoned surface keeps quiet, visible states. */
		--_fill: color-mix(in oklab, var(--_ink) 5%, transparent);
		--_fill-current: color-mix(in oklab, var(--_ink) 7%, transparent);
		--_fill-pressed: color-mix(in oklab, var(--_ink) 10%, transparent);
		--_accent-hover: color-mix(in oklab, var(--_accent) 86%, var(--_surface));
		/* The menu button sits in the consumer's header, so it takes that header's text colour. */
		--_toggle-fill: color-mix(in oklab, currentColor 6%, transparent);
		--_toggle-pressed: color-mix(in oklab, currentColor 11%, transparent);
		/* The dialog elevation, lit from above; its ring is the hairline so it reads on dark too. */
		--_shadow:
			0 0 0 1px var(--_hairline), 0 10px 15px -3px rgb(0 0 0 / 0.08),
			0 25px 50px -12px rgb(0 0 0 / 0.18);
		/* The state-change curve every row and button eases on. */
		--_ease: cubic-bezier(0.2, 0, 0, 1);
	}

	/*
	 * The panel slides in from its side: open over 250 ms on the enter curve, closed faster on
	 * the exit curve. --_from is where it rests while closed, flipped for the start side and for
	 * right-to-left text, so an end-side drawer enters from the left in Arabic. CSS, because the
	 * side flip, the ::backdrop, @starting-style and the reduced-motion fade are one rule set.
	 */
	.mobile-nav-drawer__panel {
		--_from: 100%;
		translate: var(--_from) 0;
		transition:
			translate 180ms cubic-bezier(0.4, 0, 1, 1),
			display 180ms allow-discrete,
			overlay 180ms allow-discrete;
	}
	.mobile-nav-drawer__panel[data-side='start'],
	.mobile-nav-drawer__panel:dir(rtl) {
		--_from: -100%;
	}
	.mobile-nav-drawer__panel[data-side='start']:dir(rtl) {
		--_from: 100%;
	}
	.mobile-nav-drawer__panel[open] {
		translate: 0 0;
		transition-duration: 250ms;
		transition-timing-function: cubic-bezier(0.16, 1, 0.3, 1);
	}
	@starting-style {
		.mobile-nav-drawer__panel[open] {
			translate: var(--_from) 0;
		}
	}

	.mobile-nav-drawer__panel::backdrop {
		background-color: var(--_backdrop, rgb(9 9 11 / 0.4));
		opacity: 0;
		transition:
			opacity 180ms cubic-bezier(0.4, 0, 1, 1),
			display 180ms allow-discrete,
			overlay 180ms allow-discrete;
	}
	.mobile-nav-drawer__panel[open]::backdrop {
		opacity: 1;
		transition-duration: 250ms;
		transition-timing-function: cubic-bezier(0.16, 1, 0.3, 1);
	}
	@starting-style {
		.mobile-nav-drawer__panel[open]::backdrop {
			opacity: 0;
		}
	}

	/* Under reduced motion the panel fades in place instead of travelling. */
	@media (prefers-reduced-motion: reduce) {
		.mobile-nav-drawer__panel {
			translate: none;
			opacity: 0;
			transition:
				opacity 150ms cubic-bezier(0.4, 0, 1, 1),
				display 150ms allow-discrete,
				overlay 150ms allow-discrete;
		}
		.mobile-nav-drawer__panel[open] {
			translate: none;
			opacity: 1;
		}
		@starting-style {
			.mobile-nav-drawer__panel[open] {
				translate: none;
				opacity: 0;
			}
		}
	}
</style>
