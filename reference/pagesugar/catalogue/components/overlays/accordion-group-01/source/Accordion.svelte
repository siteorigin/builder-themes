<script module lang="ts">
	import type { Snippet } from 'svelte';

	export interface AccordionItem {
		/** Stable key, unique within one accordion. `value` holds these. */
		id: string;
		title: string;
		/** Short current value or summary set on the row, such as "Team · 14 seats". */
		meta?: string;
		/** Plain text (line breaks are kept) or a snippet for rich content. */
		content: Snippet | string;
		/** Shown but not operable; announced as unavailable and skipped by the arrow keys. */
		disabled?: boolean;
	}
</script>

<script lang="ts">
	import { flushSync, tick, untrack } from 'svelte';

	interface Props {
		items: AccordionItem[];
		/** `single` keeps at most one panel open; `multiple` opens them independently. */
		type?: 'single' | 'multiple';
		/** Single mode only: whether the open panel can be closed again. */
		collapsible?: boolean;
		/** Ids of the open panels. Bindable. */
		value?: string[];
		/** Called with the new open ids whenever the visitor opens or closes a panel. */
		onValueChange?: (ids: string[]) => void;
		/** Heading level wrapping each trigger, to continue the page's outline. */
		headingLevel?: 2 | 3 | 4 | 5 | 6;
		/** `bordered` is one hairline panel of rows; `separated` gives each item its own card. */
		variant?: 'bordered' | 'separated';
		/** A chevron that turns over, or a plus that becomes a minus. */
		icon?: 'chevron' | 'plus';
		/** Up, Down, Home and End move focus between triggers. */
		arrowNavigation?: boolean;
	}

	let {
		items,
		type = 'single',
		collapsible = true,
		value = $bindable([]),
		onValueChange,
		headingLevel = 3,
		variant = 'bordered',
		icon = 'chevron',
		arrowNavigation = true
	}: Props = $props();

	const uid = $props.id();
	const heading = $derived(`h${headingLevel}`);
	/* The APG keeps region landmarks for accordions of six panels or fewer. */
	const regions = $derived(items.length <= 6);

	/** Known ids only, each once; single mode keeps the first. */
	const open = $derived.by(() => {
		const known = new Set(items.map((item) => item.id));
		const ids = [...new Set(value ?? [])].filter((id) => known.has(id));
		return type === 'single' ? ids.slice(0, 1) : ids;
	});

	/** Panels still visible while their close animation runs. */
	let closing = $state<string[]>([]);
	/* State, so bind:this has a reactive target; nothing in the markup reads them. */
	const triggers = $state<HTMLButtonElement[]>([]);
	const panels = $state<HTMLElement[]>([]);
	/** Animations in flight by item id, with a null prototype so an id like "constructor" is safe. */
	const running: Record<string, { animation: Animation; panel: HTMLElement } | undefined> =
		Object.create(null);
	/** The open set the last visitor action produced, so a change from outside can be recognised. */
	let committed = '';
	let destroyed = false;

	const ENTER = 'cubic-bezier(0.16, 1, 0.3, 1)';
	const EXIT = 'cubic-bezier(0.4, 0, 1, 1)';

	const panelFor = (id: string) => panels[items.findIndex((item) => item.id === id)];
	const signature = () => JSON.stringify([open, items.map((item) => item.id), type]);

	/*
	 * Find-in-page can reveal a closed panel before hydration, when no beforematch handler exists
	 * yet. Hydration would hide it again, so adopt what the server markup shows. On the server and
	 * on a fresh mount there is nothing to read, and this finds nothing.
	 */
	function adoptRevealed() {
		if (typeof document === 'undefined') return;
		const revealed = items.flatMap((item, index) => {
			const panel = document.getElementById(`${uid}-panel-${index}`);
			return panel && !panel.hidden && !item.disabled && !open.includes(item.id) ? [item.id] : [];
		});
		if (revealed.length > 0)
			value = type === 'single' ? revealed.slice(0, 1) : [...open, ...revealed];
	}

	adoptRevealed();

	/*
	 * A change that did not come from a visitor (a new value, new items, a new type) settles every
	 * panel at once: no animation is left running against state it no longer matches.
	 */
	$effect.pre(() => {
		const current = signature();
		if (current === committed) return;
		committed = current;
		untrack(() => {
			for (const id of Object.keys(running)) stop(id);
			if (closing.length > 0) closing = [];
		});
	});

	$effect(() => () => {
		destroyed = true;
		for (const id of Object.keys(running)) stop(id);
	});

	function motion(): 'height' | 'fade' | 'none' {
		if (typeof window === 'undefined' || typeof Element.prototype.animate !== 'function')
			return 'none';
		return window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ? 'fade' : 'height';
	}

	function toggle(index: number) {
		const item = items[index];
		if (!item || item.disabled) return;
		const expanded = open.includes(item.id);
		if (expanded && type === 'single' && !collapsible) return;
		const next = expanded
			? open.filter((id) => id !== item.id)
			: type === 'single'
				? [item.id]
				: [...open, item.id];
		commit(next, motion());
	}

	/** Find-in-page revealed a closed panel: the browser has already shown it, so no animation. */
	function reveal(index: number) {
		const item = items[index];
		if (!item || item.disabled || open.includes(item.id)) return;
		commit(type === 'single' ? [item.id] : [...open, item.id], 'none');
	}

	function commit(next: string[], mode: 'height' | 'fade' | 'none') {
		const opened = next.filter((id) => !open.includes(id));
		const closed = open.filter((id) => !next.includes(id));

		// Measure before anything changes, so a reversal starts from where the panel is now.
		const from: Record<string, number> = Object.create(null);
		for (const id of [...opened, ...closed]) {
			const panel = panelFor(id);
			from[id] = panel && !panel.hidden ? panel.getBoundingClientRect().height : 0;
			stop(id);
		}

		const settled = closing.filter((id) => !opened.includes(id) && !closed.includes(id));
		closing = mode === 'height' ? [...settled, ...closed] : settled;
		value = next;
		committed = signature();
		onValueChange?.(next);
		if (mode === 'none') return;

		void tick().then(() => {
			if (destroyed) return;
			// A later action may have reversed a panel before this ran; animate only what still holds.
			for (const id of opened) if (open.includes(id)) animate(id, from[id] ?? 0, true, mode);
			if (mode === 'height')
				for (const id of closed) if (closing.includes(id)) animate(id, from[id] ?? 0, false, mode);
		});
	}

	/** Stop one panel's animation without running its callbacks, and release its clipping. */
	function stop(id: string) {
		const entry = running[id];
		if (!entry) return;
		delete running[id];
		entry.animation.onfinish = null;
		entry.animation.cancel();
		entry.panel.style.overflow = '';
	}

	function animate(id: string, from: number, opening: boolean, mode: 'height' | 'fade') {
		stop(id);
		const panel = panelFor(id);
		if (!panel) {
			if (!opening) closing = closing.filter((c) => c !== id);
			return;
		}

		// Reduced motion: nothing moves; an opening panel fades in and a closing one goes at once.
		if (mode === 'fade') {
			const fade = panel.animate([{ opacity: 0 }, { opacity: 1 }], {
				duration: 150,
				easing: 'cubic-bezier(0.2, 0, 0, 1)'
			});
			running[id] = { animation: fade, panel };
			fade.onfinish = () => stop(id);
			return;
		}

		const to = opening ? panel.getBoundingClientRect().height : 0;
		panel.style.overflow = 'hidden';
		const animation = panel.animate([{ height: `${from}px` }, { height: `${to}px` }], {
			duration: opening ? 220 : 160,
			easing: opening ? ENTER : EXIT,
			fill: opening ? 'none' : 'forwards'
		});
		running[id] = { animation, panel };
		animation.onfinish = () => {
			if (running[id]?.animation !== animation) return;
			// Hide before the held frame is released, so the panel never flashes open again.
			if (!opening) flushSync(() => (closing = closing.filter((c) => c !== id)));
			stop(id);
		};
	}

	/** Up, Down, Home and End move between enabled triggers and wrap, per the APG pattern. */
	function onKeydown(event: KeyboardEvent, index: number) {
		if (!arrowNavigation || event.defaultPrevented) return;
		if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
		const enabled = items.flatMap((item, i) => (item.disabled ? [] : [i]));
		if (enabled.length === 0) return;
		const at = enabled.indexOf(index);
		let next: number | undefined;
		if (event.key === 'ArrowDown')
			next =
				at === -1
					? (enabled.find((i) => i > index) ?? enabled[0])
					: enabled[(at + 1) % enabled.length];
		else if (event.key === 'ArrowUp')
			next =
				at === -1
					? ([...enabled].reverse().find((i) => i < index) ?? enabled[enabled.length - 1])
					: enabled[(at - 1 + enabled.length) % enabled.length];
		else if (event.key === 'Home') next = enabled[0];
		else if (event.key === 'End') next = enabled[enabled.length - 1];
		else return;
		event.preventDefault();
		triggers[next]?.focus();
	}
</script>

{#if items.length > 0}
	<div
		class={[
			'accordion-group h-fit w-full',
			variant === 'separated'
				? 'grid gap-3'
				: 'overflow-hidden rounded-xl border border-(--_hairline) bg-(--_surface)'
		]}
		data-variant={variant}
	>
		{#each items as item, index (index)}
			{@const expanded = open.includes(item.id)}
			{@const visible = expanded || closing.includes(item.id)}
			{@const locked = expanded && type === 'single' && !collapsible}
			{@const inert = item.disabled || locked}
			{@const first = variant === 'separated' || index === 0}
			{@const last = variant === 'separated' || index === items.length - 1}
			<div
				class={[
					variant === 'separated'
						? 'accordion-group__card overflow-hidden rounded-xl border border-(--_hairline) bg-(--_surface) transition-shadow duration-[220ms] ease-(--_ease) data-open:shadow-(--_shadow-open)'
						: index > 0 && 'border-t border-(--_hairline)'
				]}
				data-open={expanded ? '' : undefined}
			>
				<svelte:element this={heading} class="m-0">
					<!-- The focus ring is drawn inset: rows sit edge to edge inside a clipped, rounded frame,
					     so an outset ring would be cut off by the frame or cross the neighbouring row. -->
					<button
						bind:this={triggers[index]}
						type="button"
						id="{uid}-trigger-{index}"
						aria-expanded={expanded}
						aria-controls="{uid}-panel-{index}"
						aria-disabled={inert ? 'true' : undefined}
						data-disabled={item.disabled ? '' : undefined}
						onclick={() => toggle(index)}
						onkeydown={(event) => onKeydown(event, index)}
						class={[
							'accordion-group__trigger flex w-full items-start gap-4 px-4 py-3 text-start focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-(--_accent) sm:px-5',
							'transition-[background-color] duration-150 ease-(--_ease) not-aria-disabled:hover:bg-(--_hover) active:duration-[80ms] not-aria-disabled:active:bg-(--_press)',
							item.disabled ? 'cursor-not-allowed' : locked ? 'cursor-default' : 'cursor-pointer',
							first && 'rounded-t-[11px]',
							last && !visible && 'rounded-b-[11px]'
						]}
					>
						<!-- A value short enough sits at the end of the title's line; a long one wraps beneath it. -->
						<span
							class="flex min-w-0 flex-1 flex-col gap-1 sm:flex-row sm:flex-wrap sm:items-baseline sm:justify-between sm:gap-x-4"
						>
							<span
								class={[
									'accordion-group__title text-base leading-6 font-medium tracking-[-0.011em] text-pretty wrap-anywhere sm:min-w-0 sm:flex-auto',
									item.disabled ? 'text-(--_muted)' : 'text-(--_ink)'
								]}
							>
								{item.title}
							</span>
							{#if item.meta}
								<span
									class="text-sm leading-5 wrap-anywhere text-(--_muted) tabular-nums sm:min-w-0"
								>
									{item.meta}
								</span>
							{/if}
						</span>
						<!-- One line tall, so the mark stays level with the first line of a wrapping title. -->
						<span
							class={['flex h-6 shrink-0 items-center', item.disabled && 'opacity-40']}
							aria-hidden="true"
						>
							{#if icon === 'plus'}
								<svg class="accordion-group__icon size-4" viewBox="0 0 16 16" fill="none">
									<path
										d="M3.5 8h9"
										stroke="currentColor"
										stroke-width="1.75"
										stroke-linecap="round"
									/>
									<path
										class="accordion-group__bar"
										d="M8 3.5v9"
										stroke="currentColor"
										stroke-width="1.75"
										stroke-linecap="round"
									/>
								</svg>
							{:else}
								<svg
									class="accordion-group__icon accordion-group__chevron size-4"
									viewBox="0 0 16 16"
									fill="none"
								>
									<path
										d="M4 6l4 4 4-4"
										stroke="currentColor"
										stroke-width="1.75"
										stroke-linecap="round"
										stroke-linejoin="round"
									/>
								</svg>
							{/if}
						</span>
					</button>
				</svelte:element>
				<!-- until-found keeps closed panels searchable with find-in-page; disabled ones stay shut. -->
				<div
					bind:this={panels[index]}
					id="{uid}-panel-{index}"
					role={regions ? 'region' : undefined}
					aria-labelledby={regions ? `${uid}-trigger-${index}` : undefined}
					hidden={visible ? undefined : item.disabled ? true : 'until-found'}
					inert={!expanded && visible}
					onbeforematch={() => reveal(index)}
				>
					<div class="px-4 pb-4 sm:px-5">
						{#if typeof item.content === 'string'}
							<p
								class="accordion-group__body max-w-[30em] text-sm leading-[1.6] text-pretty wrap-anywhere whitespace-pre-line text-(--_muted)"
							>
								{item.content}
							</p>
						{:else}
							<div class="accordion-group__body text-sm leading-[1.6] text-(--_muted)">
								{@render item.content()}
							</div>
						{/if}
					</div>
				</div>
			</div>
		{/each}
	</div>
{/if}

<style>
	/* Public tokens: set --accordion-group-* on this element or any ancestor to retone it. */
	.accordion-group {
		--_accent: var(--accordion-group-accent, #18181b);
		--_ink: var(--accordion-group-ink, #18181b);
		--_muted: var(--accordion-group-muted, #52525b);
		--_hairline: var(--accordion-group-hairline, rgb(0 0 0 / 0.1));
		--_surface: var(--accordion-group-surface, #ffffff);
		/* Hover and press fills are steps of the ink, so a retone carries them along. */
		--_hover: color-mix(in srgb, var(--_ink) 4%, transparent);
		--_press: color-mix(in srgb, var(--_ink) 7%, transparent);
		/* The state-change curve, shared by every hover, press and lift. */
		--_ease: cubic-bezier(0.2, 0, 0, 1);
		/* Separated cards: the open card is the one lifted surface, lit from above. */
		--_shadow-open: 0 1px 2px rgb(0 0 0 / 0.04), 0 8px 24px rgb(0 0 0 / 0.06);
	}

	/*
	 * Other scripts, which have no utility variant: Arabic and Hebrew are never letter-spaced, and
	 * Japanese has no spaces, so it breaks at phrase boundaries rather than mid-word (Chromium 119+).
	 */
	.accordion-group__title:dir(rtl) {
		letter-spacing: 0;
	}

	.accordion-group__title:lang(ja),
	.accordion-group__body:lang(ja) {
		word-break: auto-phrase;
	}

	/* The mark follows its trigger's state, a relation between two elements. */
	.accordion-group__icon {
		color: var(--_muted);
		transition: color 150ms var(--_ease);
	}

	@media (hover: hover) {
		.accordion-group__trigger:not([aria-disabled='true']):not([aria-expanded='true']):hover
			.accordion-group__icon {
			color: var(--_ink);
		}
	}

	[aria-expanded='true'] .accordion-group__icon {
		color: var(--_accent);
	}

	/*
	 * The mark turns with its trigger's aria-expanded, and its reduced-motion override sits beside
	 * it. Closing uses the exit curve at 160 ms; opening uses the enter curve at 220 ms.
	 */
	.accordion-group__chevron,
	.accordion-group__bar {
		transform-box: fill-box;
		transform-origin: center;
		transition:
			transform 160ms cubic-bezier(0.4, 0, 1, 1),
			color 150ms var(--_ease);
	}

	[aria-expanded='true'] .accordion-group__chevron {
		transform: rotate(180deg);
	}

	/* The plus loses its upright stroke by turning it flat onto the other one. */
	[aria-expanded='true'] .accordion-group__bar {
		transform: rotate(90deg);
	}

	[aria-expanded='true'] .accordion-group__chevron,
	[aria-expanded='true'] .accordion-group__bar {
		transition:
			transform 220ms cubic-bezier(0.16, 1, 0.3, 1),
			color 150ms var(--_ease);
	}

	@media (prefers-reduced-motion: reduce) {
		.accordion-group__chevron,
		.accordion-group__bar,
		[aria-expanded='true'] .accordion-group__chevron,
		[aria-expanded='true'] .accordion-group__bar {
			transition: none;
		}
	}
</style>
