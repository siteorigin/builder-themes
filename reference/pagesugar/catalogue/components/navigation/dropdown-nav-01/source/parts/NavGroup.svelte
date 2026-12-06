<script lang="ts">
	import { flushSync, untrack, type Snippet } from 'svelte';
	import { isCurrentGroup, isCurrentPath, type NavGroup, type OpenReason } from '../types';

	interface Props {
		group: NavGroup;
		/** DOM id of the panel; the button gets `${id}-button`. */
		id: string;
		open: boolean;
		reason: OpenReason | null;
		currentPath?: string;
		openOnHover: boolean;
		overviewLabel: (groupLabel: string) => string;
		currentSectionLabel: string;
		panelFooter?: Snippet<[NavGroup]>;
		onOpen: (reason: OpenReason) => void;
		onClose: () => void;
	}

	let {
		group,
		id,
		open,
		reason,
		currentPath,
		openOnHover,
		overviewLabel,
		currentSectionLabel,
		panelFooter,
		onOpen,
		onClose
	}: Props = $props();

	let root = $state<HTMLLIElement>();
	let button = $state<HTMLButtonElement>();
	let panel = $state<HTMLDivElement>();
	let scroller = $state<HTMLDivElement>();

	const current = $derived(isCurrentGroup(group, currentPath));

	/*
	 * Placement. The panel hangs from the trigger's start edge, pulled out by its own padding so row
	 * text starts under the trigger's label. After opening it measures itself: when it would cross the
	 * viewport's 8 px gutter it hangs from the end edge instead, and when both edges cross, it is
	 * clamped inside the gutter. Logical sides, so right-to-left mirrors on its own. The result is
	 * computed from the trigger alone and kept through the closing fade, so a closing panel never jumps.
	 */
	let side = $state<'start' | 'end'>('start');
	let clampStart = $state<number | null>(null);

	function place() {
		if (!panel || !root) return;
		const gutter = 8;
		const viewport = document.documentElement.clientWidth;
		const anchor = root.getBoundingClientRect();
		const width = panel.offsetWidth;
		const rtl = getComputedStyle(panel).direction === 'rtl';
		const pull = 8;
		// Physical left edge of the panel for each logical side.
		const startLeft = rtl ? anchor.right + pull - width : anchor.left - pull;
		const endLeft = rtl ? anchor.left - pull : anchor.right + pull - width;
		const fits = (left: number) => left >= gutter && left + width <= viewport - gutter;
		if (fits(startLeft)) {
			side = 'start';
			clampStart = null;
		} else if (fits(endLeft)) {
			side = 'end';
			clampStart = null;
		} else {
			const left = Math.min(Math.max(startLeft, gutter), viewport - gutter - width);
			// Stored as an offset from the item's inline-start edge, so the style stays logical.
			clampStart = Math.round(rtl ? anchor.right - (left + width) : left - anchor.left);
		}
		// The panel's top depends on where the row sits, so its room below is measured too; the list
		// scrolls inside whatever is left, never less than 120 px.
		const top = anchor.bottom + 8;
		const room = document.documentElement.clientHeight - top - gutter;
		panel.style.maxHeight = `${Math.max(120, Math.floor(room))}px`;
	}

	$effect(() => {
		if (open) untrack(place);
	});

	/* The viewport can change while the panel is open; one placement per frame, the latest resize wins. */
	let placeFrame = 0;
	function onWindowResize() {
		cancelAnimationFrame(placeFrame);
		placeFrame = requestAnimationFrame(place);
	}

	/* The navigable rows: the overview link and the children. Footer controls keep their own keys. */
	const panelLinks = () =>
		scroller ? Array.from(scroller.querySelectorAll<HTMLAnchorElement>('a[href]')) : [];

	/* A click opens, or closes an open panel. A panel the pointer opened is kept by the click that confirms it. */
	function onClick() {
		clearTimers();
		if (!open) onOpen('click');
		else if (reason === 'hover') onOpen('click');
		else onClose();
	}

	/* Down Arrow opens the panel and moves into it; the panel is shown before focus moves. */
	function onButtonKeydown(event: KeyboardEvent) {
		if (event.key !== 'ArrowDown') return;
		event.preventDefault();
		if (!open) {
			onOpen('key');
			flushSync();
		}
		panelLinks()[0]?.focus();
	}

	/* Escape, and the optional arrow keys the APG disclosure navigation example allows. */
	function onWindowKeydown(event: KeyboardEvent) {
		// One Escape closes one panel: a nav that handled it first marks it handled.
		if (event.defaultPrevented) return;
		if (event.key === 'Escape') {
			// Focus returns to the button when it was inside the item, or dropped on the body (WebKit's click).
			const active = document.activeElement;
			const inside = !active || active === document.body || Boolean(root?.contains(active));
			event.preventDefault();
			onClose();
			if (inside) button?.focus();
			return;
		}
		if (!(event.target instanceof Node) || !root?.contains(event.target)) return;
		const links = panelLinks();
		const index = links.indexOf(event.target as HTMLAnchorElement);
		if (index === -1) return;
		let next: HTMLElement | undefined;
		if (event.key === 'ArrowDown') next = links[Math.min(index + 1, links.length - 1)];
		else if (event.key === 'ArrowUp') next = index <= 0 ? button : links[index - 1];
		else if (event.key === 'Home') next = links[0];
		else if (event.key === 'End') next = links[links.length - 1];
		else return;
		event.preventDefault();
		next?.focus();
	}

	/* Any key inside the item makes an open panel the keyboard's: a hover panel stops closing when the pointer leaves. */
	function onItemKeydown() {
		if (open && reason === 'hover') onOpen('key');
	}

	/* Focus leaving the item, for example by tabbing past the last link, closes it. */
	function onDocumentFocusIn(event: FocusEvent) {
		if (event.target instanceof Node && root && !root.contains(event.target)) onClose();
	}

	/*
	 * Tabbing past the last control on the page sends focus to the browser itself, where no element
	 * receives it. A focus loss with no destination closes the panel only once the document has lost
	 * focus, so a WebKit link click (which also blurs to nothing) still lands.
	 */
	function onItemFocusOut(event: FocusEvent) {
		if (event.relatedTarget !== null) return;
		clearTimeout(blurTimer);
		blurTimer = window.setTimeout(() => {
			if (open && !document.hasFocus()) onClose();
		}, 0);
	}

	/* A press outside the item closes it; presses inside reach the links first. */
	function onDocumentPointerDown(event: PointerEvent) {
		if (event.target instanceof Node && root && !root.contains(event.target)) onClose();
	}

	/*
	 * Hover intent, for a mouse only: the panel opens after the pointer has rested 150 ms on the
	 * item, and a panel it opened closes 200 ms after the pointer leaves both trigger and panel.
	 * Touch and pen skip this and use the click.
	 */
	let enterTimer = 0;
	let leaveTimer = 0;
	let blurTimer = 0;
	function clearTimers() {
		clearTimeout(enterTimer);
		clearTimeout(leaveTimer);
		clearTimeout(blurTimer);
	}

	function onPointerEnter(event: PointerEvent) {
		if (!openOnHover || event.pointerType !== 'mouse') return;
		clearTimers();
		if (!open) enterTimer = window.setTimeout(() => onOpen('hover'), 150);
	}

	function onPointerLeave(event: PointerEvent) {
		if (!openOnHover || event.pointerType !== 'mouse') return;
		clearTimers();
		if (open && reason === 'hover') leaveTimer = window.setTimeout(onClose, 200);
	}

	/* Any change of state (a click, a key, Escape, another group opening) cancels pending intent. */
	$effect(() => {
		void open;
		void reason;
		untrack(clearTimers);
	});
	$effect(() => () => {
		clearTimers();
		cancelAnimationFrame(placeFrame);
	});

	const focusClass =
		'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--_accent)';
	const rowClass =
		'block min-h-9 rounded-sm px-3 py-2 transition-colors duration-150 ease-(--_ease) active:bg-(--_fill-pressed) active:duration-80 pointer-coarse:min-h-11';
</script>

<svelte:window
	onkeydown={open ? onWindowKeydown : undefined}
	onresize={open ? onWindowResize : undefined}
/>
<svelte:document
	onfocusin={open ? onDocumentFocusIn : undefined}
	onpointerdown={open ? onDocumentPointerDown : undefined}
/>

<!-- The item only listens: hover intent and keyboard ownership; its button and links are the controls. -->
<!-- svelte-ignore a11y_no_noninteractive_element_interactions -->
<li
	bind:this={root}
	class="relative flex items-center"
	onpointerenter={onPointerEnter}
	onpointerleave={onPointerLeave}
	onfocusout={onItemFocusOut}
	onkeydown={onItemKeydown}
>
	<button
		bind:this={button}
		type="button"
		id="{id}-button"
		data-top-level
		aria-expanded={open}
		aria-controls={id}
		onclick={onClick}
		onkeydown={onButtonKeydown}
		class={[
			'relative inline-flex min-h-9 items-center gap-x-1 rounded-lg px-3 text-start text-sm font-medium break-words transition-colors duration-150 ease-(--_ease) active:bg-(--_fill-pressed) active:duration-80 pointer-coarse:min-h-11',
			open
				? 'bg-(--_hover) text-(--_ink)'
				: current
					? 'text-(--_ink) hover:bg-(--_hover)'
					: 'text-(--_muted) hover:bg-(--_hover) hover:text-(--_ink)',
			focusClass
		]}
	>
		<!--
			The label reserves its semibold width, so marking a section current never moves the row. The
			current section is set semibold in ink with a 4 px accent dot under the label: no resting
			underline, and nothing between the trigger and its open panel. The dot is a border, so forced
			colours keep it.
		-->
		<span
			data-label={group.label}
			class="grid justify-items-start before:invisible before:col-start-1 before:row-start-1 before:h-0 before:font-semibold before:content-[attr(data-label)]"
		>
			<span
				class={[
					'relative col-start-1 row-start-1',
					current &&
						"font-semibold after:absolute after:inset-x-0 after:-bottom-1 after:mx-auto after:size-1 after:rounded-full after:border-2 after:border-(--_accent) after:content-['']"
				]}
				>{group.label}{#if current}<span class="sr-only">, {currentSectionLabel}</span>{/if}</span
			>
		</span>
		<svg
			class={[
				'size-4 shrink-0 transition-transform motion-reduce:transition-none',
				// The chevron keeps time with its panel: 200 ms in, 150 ms out.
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

	<!--
		The one elevated surface: 12 px radius, its rows inset 8 px so their 4 px radius shares its centre.
		It does not scroll itself, so its ::before can fill the 8 px gap under the trigger and a pointer
		crossing it never leaves the item; the rows scroll inside, above a shelf that stays put. Inert the
		moment it closes, so the closing fade can never take focus.
	-->
	<div
		bind:this={panel}
		{id}
		hidden={!open}
		inert={!open}
		style:inset-inline-start={clampStart === null ? undefined : `${clampStart}px`}
		style:inset-inline-end={clampStart === null ? undefined : 'auto'}
		class={[
			'absolute top-full z-30 mt-2 flex w-80 max-w-[calc(100vw-1rem)] flex-col rounded-xl bg-(--_surface) shadow-(--_shadow-popover)',
			"before:absolute before:inset-x-0 before:-top-2 before:h-2 before:content-['']",
			'transition-[opacity,translate,display] transition-discrete motion-reduce:transition-none',
			// Opens over 200 ms from 4 px above; closes faster, on the exit curve.
			open
				? 'duration-200 ease-[cubic-bezier(.16,1,.3,1)] starting:-translate-y-1 starting:opacity-0 motion-reduce:starting:translate-y-0'
				: '-translate-y-1 opacity-0 duration-150 ease-[cubic-bezier(.4,0,1,1)] motion-reduce:translate-y-0',
			side === 'end' ? '-end-2' : '-start-2'
		]}
	>
		<div bind:this={scroller} class="min-h-0 overflow-y-auto overscroll-contain p-2">
			{#if group.href}
				{@const active = isCurrentPath(group.href, currentPath)}
				<a
					href={group.href}
					aria-current={active ? 'page' : undefined}
					class={[rowClass, active ? 'bg-(--_fill-current)' : 'hover:bg-(--_hover)', focusClass]}
				>
					<span class="block text-sm font-semibold break-words text-(--_ink)"
						>{overviewLabel(group.label)}&#8288;<svg
							class="ms-1 inline-block size-4 align-[-3px] rtl:-scale-x-100"
							viewBox="0 0 16 16"
							fill="none"
							aria-hidden="true"
							><path
								d="M3.5 8h9m-3.5-3.5L12.5 8 9 11.5"
								stroke="currentColor"
								stroke-width="1.75"
								stroke-linecap="round"
								stroke-linejoin="round"
							/></svg
						></span
					>
					{#if group.description}
						<span class="mt-1 block text-xs leading-4 text-pretty break-words text-(--_muted)"
							>{group.description}</span
						>
					{/if}
				</a>
				<div class="mx-3 my-1 border-t border-(--_hairline)" aria-hidden="true"></div>
			{/if}

			<ul role="list" class="flex flex-col">
				{#each group.children as link, index (index)}
					{@const active = isCurrentPath(link.href, currentPath)}
					<li>
						<a
							href={link.href}
							aria-current={active ? 'page' : undefined}
							class={[
								rowClass,
								active ? 'bg-(--_fill-current)' : 'hover:bg-(--_hover)',
								focusClass
							]}
						>
							<span
								class={[
									'block text-sm break-words text-(--_ink)',
									active ? 'font-semibold' : 'font-medium'
								]}>{link.label}</span
							>
							{#if link.description}
								<span class="mt-1 block text-xs leading-4 text-pretty break-words text-(--_muted)"
									>{link.description}</span
								>
							{/if}
						</a>
					</li>
				{/each}
			</ul>
		</div>

		{#if panelFooter}
			<!-- The shelf runs flush to the panel's edges; its 20 px inset puts content on the rows' text edge. -->
			<div
				class="shrink-0 rounded-b-xl border-t border-(--_hairline) bg-(--_shelf) px-5 py-3 text-xs leading-4 text-(--_muted) empty:hidden"
			>
				{@render panelFooter(group)}
			</div>
		{/if}
	</div>
</li>
