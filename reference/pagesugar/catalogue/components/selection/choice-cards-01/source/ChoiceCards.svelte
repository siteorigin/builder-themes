<!--
	Radio or checkbox choices set as cards in a fieldset. Each card is a <label> around a visually
	hidden native input, so a click anywhere on it chooses, the arrow keys move between radios and
	the form submits the values without JavaScript. Cards in a row share their internal lines
	through subgrid: titles, descriptions and the price at the foot sit level whatever the copy
	length. The chosen card takes a two-pixel accent edge, a filled mark in its corner and the
	component's one elevation; the edge is drawn above the card, so nothing changes size.
-->
<script lang="ts" module>
	import type { Snippet } from 'svelte';

	export interface ChoiceCardsImage {
		/** Image URL. */
		src: string;
		/** Alternative text. Empty (the default) when the title already says what it shows. */
		alt?: string;
	}

	export interface ChoiceCardsOption {
		/** Submitted value. Unique within the group. */
		value: string;
		/** The input's accessible name and the card's heading. */
		title: string;
		/** Supporting sentence under the title, read after the name. */
		description?: string;
		/** Price or short fact at the foot of the card, such as "£7.50" or "30 min". */
		meta?: string;
		/** Short tag after the title, such as "Recommended". Read after the name. */
		badge?: string;
		/** Image above the text (stacked) or beside it (row). */
		image?: ChoiceCardsImage;
		/** Shown but not selectable; say why in the description. */
		disabled?: boolean;
	}

	export type ChoiceCardsType = 'radio' | 'checkbox';
	export type ChoiceCardsLayout = 'stacked' | 'row';
	export type ChoiceCardsColumns = 1 | 2 | 3 | 4;
</script>

<script lang="ts">
	import { tick, untrack } from 'svelte';
	import type { ClassValue } from 'svelte/elements';

	interface Props {
		/** The question, rendered as the fieldset's legend. */
		legend: string;
		/** Guidance under the legend. */
		hint?: string;
		/** 'radio' for one choice, 'checkbox' for any number. */
		type?: ChoiceCardsType;
		/** The cards, in reading order. */
		options: ChoiceCardsOption[];
		/** The chosen value (radio) or values (checkbox). Bindable. */
		value?: string | string[];
		/** Called with the new value after every change. */
		onValueChange?: (value: string | string[]) => void;
		/** The inputs' name, so the choice submits with the form. */
		name: string;
		/** Most columns the cards reflow up to as the container widens. */
		columns?: ChoiceCardsColumns;
		/** Radio: native required. Checkbox: shown in the legend only. */
		required?: boolean;
		/** Marker after the legend when required. Empty for none. */
		requiredLabel?: string;
		/** The current validation message. Set, the group is invalid. */
		error?: string;
		/** Read before the error by assistive technology. */
		errorPrefix?: string;
		/** 'stacked' puts media above the text; 'row' puts it beside. */
		layout?: ChoiceCardsLayout;
		/** Renders each card's media instead of option.image. */
		media?: Snippet<[ChoiceCardsOption]>;
		/** Extra classes on the fieldset, for width or placement. */
		class?: ClassValue;
	}

	let {
		legend,
		hint,
		type = 'radio',
		options,
		value = $bindable(),
		onValueChange,
		name,
		columns = 3,
		required = false,
		requiredLabel = '(required)',
		error,
		errorPrefix = 'Error:',
		layout = 'stacked',
		media,
		class: className
	}: Props = $props();

	const uid = $props.id();
	const hintId = `${uid}-hint`;
	const errorId = `${uid}-error`;

	const checkbox = $derived(type === 'checkbox');

	/* What is chosen, as a list for both types. A value of the wrong shape counts as none;
	   any string, '' included, is a radio value, so undefined is the only "nothing chosen". */
	const chosen = $derived<string[]>(
		checkbox ? (Array.isArray(value) ? value : []) : typeof value === 'string' ? [value] : []
	);

	let fieldset = $state<HTMLFieldSetElement>();
	const inputs = () => [...(fieldset?.querySelectorAll('input') ?? [])];

	/* The browser checks an input before onchange runs, so the inputs are set back from the
	   value afterwards: a parent that rejects or rewrites a change wins over the click. */
	async function reconcile() {
		await tick();
		for (const input of inputs()) input.checked = chosen.includes(input.value);
	}

	/* A form reset restores the value the component started with, inputs and state together. */
	$effect(() => {
		const form = fieldset?.form;
		if (!form) return;
		const initial = untrack(() => $state.snapshot(value));
		const onReset = () => {
			setTimeout(() => {
				value = initial;
				if (initial !== undefined) onValueChange?.(initial);
				reconcile();
			});
		};
		form.addEventListener('reset', onReset);
		return () => form.removeEventListener('reset', onReset);
	});

	const hasMedia = $derived(Boolean(media) || options.some((option) => option.image));
	const stackedMedia = $derived(hasMedia && layout === 'stacked');
	const rowMedia = $derived(hasMedia && layout === 'row');

	/* Complete class names per setting, so Tailwind finds every one of them. */
	const gridColumns: Record<ChoiceCardsColumns, string> = {
		1: '',
		2: '@md:grid-cols-2',
		3: '@md:grid-cols-2 @4xl:grid-cols-3',
		4: '@md:grid-cols-2 @4xl:grid-cols-4'
	};
	/* Never more columns than cards, so one or two options fill the width instead of
	   leaving empty tracks beside them. */
	const effectiveColumns = $derived(
		Math.max(1, Math.min(columns, options.length)) as ChoiceCardsColumns
	);

	function change(option: ChoiceCardsOption, on: boolean) {
		const next = checkbox
			? options
					.filter((o) => (o.value === option.value ? on : chosen.includes(o.value)))
					.map((o) => o.value)
			: option.value;
		value = next;
		onValueChange?.(next);
		reconcile();
	}
</script>

<fieldset
	bind:this={fieldset}
	class={['choice-cards @container m-0 min-w-0 border-0 p-0', className]}
	aria-describedby={hint ? hintId : undefined}
	data-invalid={error ? '' : undefined}
>
	<legend
		class="p-0 text-base leading-6 font-semibold tracking-[-0.011em] text-balance text-(--_ink) rtl:tracking-normal"
	>
		{legend}{#if required && requiredLabel}
			<span class="font-normal text-(--_muted)">&nbsp;{requiredLabel}</span>
		{/if}
	</legend>
	{#if hint}
		<p id={hintId} class="mt-1 max-w-[32em] text-sm leading-5 text-pretty text-(--_muted)">
			{hint}
		</p>
	{/if}
	<!-- A required group can fail on submit, so its error line is held open from the first
	     render and the cards never move when a message arrives or clears. -->
	{#if error || required}
		<p
			id={errorId}
			class={[
				'mt-2 flex gap-2 text-sm leading-5 font-medium text-(--_error)',
				required && 'min-h-5'
			]}
		>
			{#if error}
				<span class="flex h-lh shrink-0 items-center" aria-hidden="true">
					<svg viewBox="0 0 16 16" class="size-4" fill="none" stroke="currentColor">
						<circle cx="8" cy="8" r="6.25" stroke-width="1.5" />
						<path d="M8 4.75v3.75" stroke-width="1.75" stroke-linecap="round" />
						<circle cx="8" cy="11.25" r="0.9" fill="currentColor" stroke="none" />
					</svg>
				</span>
				<span><span class="sr-only">{errorPrefix} </span>{error}</span>
			{/if}
		</p>
	{/if}

	{#if options.length}
		<div class={['mt-4 grid grid-cols-1 gap-3', gridColumns[effectiveColumns]]}>
			{#each options as option, i (option.value)}
				{@const id = `${uid}-${i}`}
				{@const on = chosen.includes(option.value)}
				<label
					data-type={type}
					class={[
						'choice-cards__card group relative grid grid-rows-subgrid gap-y-0 rounded-xl bg-(--_surface) p-4 select-none',
						stackedMedia ? 'row-span-4' : 'row-span-3',
						rowMedia && 'grid-cols-[6rem_minmax(0,1fr)] gap-x-4',
						'cursor-pointer has-disabled:cursor-not-allowed has-disabled:bg-(--_raised)',
						'outline-offset-2 outline-(--_accent) has-focus-visible:outline-2'
					]}
				>
					<input
						class="sr-only"
						{type}
						{name}
						value={option.value}
						checked={on}
						disabled={option.disabled}
						required={required && !checkbox ? true : undefined}
						aria-invalid={error ? 'true' : undefined}
						aria-labelledby="{id}-title"
						aria-describedby={[
							option.badge && `${id}-badge`,
							option.description && `${id}-description`,
							option.meta && `${id}-meta`,
							error && errorId
						]
							.filter(Boolean)
							.join(' ') || undefined}
						onchange={(event) => change(option, event.currentTarget.checked)}
					/>

					{#if hasMedia}
						<div
							class={[
								'overflow-hidden bg-(--_raised) group-has-disabled:opacity-60',
								stackedMedia
									? '-mx-4 -mt-4 mb-4 aspect-[16/9] rounded-t-xl'
									: 'row-span-3 aspect-[16/9] self-start rounded-sm'
							]}
						>
							{#if media}
								{@render media(option)}
							{:else if option.image}
								<img
									src={option.image.src}
									alt={option.image.alt ?? ''}
									loading="lazy"
									class="size-full object-cover"
								/>
							{/if}
						</div>
					{/if}

					<div class={['flex min-w-0 items-start gap-3', rowMedia && 'col-start-2']}>
						<span class="flex min-w-0 flex-1 flex-wrap items-center gap-x-2 gap-y-1">
							<span
								id="{id}-title"
								class="min-w-0 text-base leading-6 font-semibold tracking-[-0.011em] text-pretty break-words text-(--_ink) group-has-disabled:text-(--_muted) rtl:tracking-normal"
							>
								{option.title}
							</span>
							{#if option.badge}
								<span
									id="{id}-badge"
									class="rounded-full px-2 text-xs leading-5 font-medium whitespace-nowrap text-(--_ink) ring-1 ring-(--_hairline) ring-inset"
								>
									{option.badge}
								</span>
							{/if}
						</span>
						<!-- The mark: a ring at rest, filled with a tick when chosen. Square for checkboxes. -->
						<span class="flex h-6 shrink-0 items-center" aria-hidden="true">
							<span
								class={[
									'choice-cards__mark grid size-5 place-items-center text-(--_on-accent)',
									checkbox ? 'rounded-sm' : 'rounded-full'
								]}
							>
								<svg viewBox="0 0 16 16" class="choice-cards__tick size-3.5" fill="none">
									<path
										d="M3.75 8.25l2.75 2.75 5.75-6"
										stroke="currentColor"
										stroke-width="2"
										stroke-linecap="round"
										stroke-linejoin="round"
									/>
								</svg>
							</span>
						</span>
					</div>

					{#if option.description}
						<span
							id="{id}-description"
							class={[
								'pt-1 text-sm leading-5 text-pretty break-words text-(--_muted)',
								rowMedia && 'col-start-2'
							]}
						>
							{option.description}
						</span>
					{:else}
						<span class={[rowMedia && 'col-start-2']}></span>
					{/if}

					{#if option.meta}
						<span
							id="{id}-meta"
							class={[
								'pt-3 text-base leading-6 font-semibold text-(--_ink) tabular-nums group-has-disabled:text-(--_muted)',
								rowMedia && 'col-start-2'
							]}
						>
							{option.meta}
						</span>
					{:else}
						<span class={[rowMedia && 'col-start-2']}></span>
					{/if}
				</label>
			{/each}
		</div>
	{/if}
</fieldset>

<style>
	/* Public tokens: set --choice-cards-* on the fieldset or any ancestor to retone it. */
	.choice-cards {
		--_accent: var(--choice-cards-accent, #18181b);
		--_on-accent: var(--choice-cards-on-accent, #ffffff);
		--_ink: var(--choice-cards-ink, #18181b);
		--_muted: var(--choice-cards-muted, #52525b);
		--_hairline: var(--choice-cards-hairline, rgb(0 0 0 / 0.12));
		/* The mark's ring at rest: a control boundary, so 3:1 against the card. */
		--_border: var(--choice-cards-border, rgb(0 0 0 / 0.44));
		--_surface: var(--choice-cards-surface, #ffffff);
		--_error: var(--choice-cards-error, #b91c1c);

		--_raised: color-mix(in oklab, var(--_ink) 4%, var(--_surface));
		--_hairline-hover: color-mix(in oklab, var(--_hairline), var(--_ink) 20%);
		--_ease: cubic-bezier(0.2, 0, 0, 1);
		/* The chosen edge sits a step softer than the mark, which keeps the full accent. */
		--_accent-edge: color-mix(in oklab, var(--_accent) 84%, var(--_surface));
		--_shadow-chosen: 0 1px 2px rgb(0 0 0 / 0.05), 0 12px 40px rgb(0 0 0 / 0.08);
	}

	/*
	 * The card's edge is an inset ring on a box laid over the card, so it draws above full-bleed
	 * media and thickens to two pixels without moving anything. It reads the card's state through
	 * :has(), so the edge, the elevation and their transition live together here.
	 */
	.choice-cards__card {
		--_edge: var(--_hairline);
		--_edge-width: 1px;
		transition-property: box-shadow, scale;
		transition-duration: 150ms, 80ms;
		transition-timing-function: var(--_ease);
	}

	/* Press: a slight give on the whole card, never on a disabled one. */
	.choice-cards__card:active:not(:has(:disabled)) {
		scale: 0.99;
	}

	.choice-cards__card::after {
		content: '';
		position: absolute;
		inset: 0;
		border-radius: inherit;
		pointer-events: none;
		box-shadow: inset 0 0 0 var(--_edge-width) var(--_edge);
		transition: box-shadow 150ms var(--_ease);
	}

	@media (hover: hover) {
		.choice-cards__card:hover:not(:has(:disabled, :checked)) {
			--_edge: var(--_hairline-hover);
		}
	}

	.choice-cards[data-invalid] .choice-cards__card {
		--_edge: var(--_error);
	}

	.choice-cards .choice-cards__card:has(:checked) {
		--_edge: var(--_accent-edge);
		--_edge-width: 2px;
	}

	/* The one elevation belongs to the one chosen radio. Several chosen checkboxes stay flat
	   on their weighted edges and filled marks, so the group never holds more than one lift. */
	.choice-cards .choice-cards__card[data-type='radio']:has(:checked) {
		box-shadow: var(--_shadow-chosen);
	}

	/* An error outranks the accent: a chosen card that fails validation keeps its weight and
	   mark but takes the error colour. */
	.choice-cards[data-invalid] .choice-cards__card:has(:checked) {
		--_edge: var(--_error);
	}

	/* The mark: a 3:1 ring at rest, the accent fill and tick when chosen. */
	.choice-cards__mark {
		box-shadow: inset 0 0 0 1px var(--_border);
		transition:
			background-color 150ms var(--_ease),
			box-shadow 150ms var(--_ease);
	}

	.choice-cards__tick {
		opacity: 0;
		transition: opacity 150ms var(--_ease);
	}

	.choice-cards__card:has(:checked) .choice-cards__mark {
		background-color: var(--_accent);
		box-shadow: inset 0 0 0 1px var(--_accent);
	}

	.choice-cards__card:has(:checked) .choice-cards__tick {
		opacity: 1;
	}

	.choice-cards__card:has(:disabled) .choice-cards__mark {
		box-shadow: inset 0 0 0 1px color-mix(in oklab, var(--_border) 55%, transparent);
	}

	@media (prefers-reduced-motion: reduce) {
		.choice-cards__card,
		.choice-cards__card::after,
		.choice-cards__mark,
		.choice-cards__tick {
			transition: none;
		}

		.choice-cards__card:active:not(:has(:disabled)) {
			scale: none;
		}
	}

	/*
	 * Forced colours drop box-shadows, so the edges and the mark become real outlines: a thin
	 * system-colour edge at rest, a thick Highlight edge and a filled mark when chosen.
	 */
	@media (forced-colors: active) {
		.choice-cards__card::after {
			border: 1px solid CanvasText;
		}

		.choice-cards__card:has(:checked)::after {
			border: 3px solid Highlight;
		}

		.choice-cards__mark {
			border: 1px solid CanvasText;
		}

		.choice-cards__card:has(:checked) .choice-cards__mark {
			forced-color-adjust: none;
			background-color: Highlight;
			color: HighlightText;
		}
	}
</style>
