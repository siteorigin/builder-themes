<!--
	A percentage field with a declared storage convention. People always type the percent they
	see (12.5); the bound value holds it in the unit you chose: 0.125 as a ratio, 12.5 as a
	percent, or 1250 in basis points. The field is sized to the widest value its bounds allow,
	the digits sit hard against the percent sign in tabular numerals, and the allowed range is
	set beside it. Conversion moves the decimal point in text, so no float artefacts reach you.
-->
<script lang="ts" module>
	import type { PercentageStorage as Storage } from './percentage';

	/** How a percentage is stored: 12.5% is 0.125 as a ratio, 12.5 as a percent, 1250 in basis points. */
	export type PercentageStorage = Storage;
	export type PercentageFieldSize = 'sm' | 'md';
	/** Why the field holds no value, or 'valid' when it does. */
	export type PercentageFieldStatus = 'empty' | 'valid' | 'out-of-range' | 'invalid';
</script>

<script lang="ts">
	import { untrack } from 'svelte';
	import type { HTMLInputAttributes } from 'svelte/elements';
	import {
		clampDigits,
		formatPercent,
		formatRange,
		formatUnits,
		parsePercent,
		percentSign,
		shift,
		storedToUnits,
		unitsToStored,
		widestText
	} from './percentage';

	type Passthrough = Omit<
		HTMLInputAttributes,
		| 'type'
		| 'value'
		| 'id'
		| 'name'
		| 'size'
		| 'min'
		| 'max'
		| 'step'
		| 'required'
		| 'class'
		| 'children'
		| 'inputmode'
		| 'aria-invalid'
	>;

	interface Props extends Passthrough {
		/** Visible label. Always shown. */
		label: string;
		/**
		 * Bindable stored value in the storage unit: 0.125, 12.5 or 1250 for 12.5%. Null while the
		 * field is empty, unreadable or out of range; status says which.
		 */
		value?: number | null;
		/** How value is stored: 'ratio' (0.125), 'percent' (12.5) or 'basis-points' (1250). */
		storage: PercentageStorage;
		/** Lowest allowed percent, in displayed units. */
		min?: number;
		/** Highest allowed percent, in displayed units. Raise it for growth rates above 100. */
		max?: number;
		/** Decimals shown and kept, 0 to 2. Typed digits beyond it round half away from zero. */
		fractionDigits?: number;
		/** Arrow Up and Down change the value by this many percent; Shift multiplies it by ten. */
		step?: number;
		/** BCP 47 tag for the decimal mark, the sign's side and spacing, and the range text. */
		locale?: string;
		/** Form field name. A hidden input submits the stored value under it. */
		name?: string;
		/** Help text under the label. */
		hint?: string;
		/** Validation message from your code. Takes the place of the field's own messages. */
		error?: string | null;
		/** Native required attribute on the visible input, with a visible Required marker. */
		required?: boolean;
		/** Marker text for required fields. */
		requiredLabel?: string;
		/** Read before the range by screen readers, naming the unit: "Percentage, allowed range". */
		rangePrefix?: string;
		/** Message when the text is not a number. {example} becomes a sample such as 12.5. */
		invalidMessage?: string;
		/** Message when the value is outside the bounds. {min} and {max} become 0% and 100%. */
		rangeMessage?: string;
		/** Read before any error by screen readers only. */
		errorPrefix?: string;
		/** sm 32 px or md 36 px tall, matching buttons; 44 px on touch screens. */
		size?: PercentageFieldSize;
		/** Hold one line under the field for messages, so showing one moves nothing below. On by default. */
		reserveError?: boolean;
		/** Bindable, read-only: whether the field holds a value, and if not, why. */
		status?: PercentageFieldStatus;
		/** Input id. Defaults to one generated per instance. */
		id?: string;
		/** Extra classes on the outer wrapper, for placement. */
		class?: string;
	}

	let {
		label,
		value = $bindable(null),
		storage,
		min = 0,
		max = 100,
		fractionDigits = 0,
		step = 1,
		locale = 'en',
		name,
		hint,
		error = null,
		required = false,
		requiredLabel = 'Required',
		rangePrefix = 'Percentage, allowed range',
		invalidMessage = 'Enter the percentage as a number, such as {example}.',
		rangeMessage = 'Enter a percentage from {min} to {max}.',
		errorPrefix = 'Error:',
		size = 'md',
		reserveError = true,
		// eslint-disable-next-line no-useless-assignment -- a bindable output, read by the parent
		status = $bindable(),
		id,
		class: className,
		...rest
	}: Props = $props();

	const uid = $props.id();
	const inputId = $derived(id ?? `${uid}-input`);
	const hintId = `${uid}-hint`;
	const rangeId = `${uid}-range`;
	const errorId = `${uid}-error`;

	const digits = $derived(clampDigits(fractionDigits));
	const sign = $derived(percentSign(locale));
	const range = $derived(formatRange(min, max, digits, locale));
	/* Room for the widest allowed value, plus one character for the caret. */
	const chars = $derived(widestText(min, max, digits, locale) + 1);

	/** The text for a stored value, or empty when there is none. */
	function textFor(stored: number | null | undefined): string {
		const units = storedToUnits(stored, storage, digits);
		return units === null ? '' : formatUnits(units, digits, locale);
	}

	let text = $state(untrack(() => textFor(value)));

	const parsed = $derived(parsePercent(text, digits, locale));
	/* A sign typed into the text stands in for the fixed one until blur tidies it away. */
	const typedSign = $derived(/[%\u066a\uff05]/.test(text));
	const current: PercentageFieldStatus = $derived.by(() => {
		if (parsed.kind !== 'number') return parsed.kind;
		const percent = shift(parsed.units, -digits);
		return percent < min || percent > max ? 'out-of-range' : 'valid';
	});
	const faulty = (s: PercentageFieldStatus) => s === 'invalid' || s === 'out-of-range';

	/*
	 * The field's own message appears once someone leaves a field they got wrong, and clears as
	 * soon as the text is right again. A value that arrives out of range is flagged at once.
	 */
	let flagged = $state(untrack(() => faulty(current)));
	/* What is wrong with the text, whether or not it is showing yet. */
	const verdict = $derived.by(() => {
		if (!faulty(current)) return null;
		if (current === 'invalid') {
			const example = formatUnits(digits ? 125 * 10 ** (digits - 1) : 15, digits, locale);
			return invalidMessage.replaceAll('{example}', example);
		}
		return rangeMessage
			.replaceAll('{min}', formatPercent(min, digits, locale))
			.replaceAll('{max}', formatPercent(max, digits, locale));
	});
	const ownMessage = $derived(flagged ? verdict : null);
	const message = $derived(error || ownMessage);
	const invalid = $derived(!!message);

	const describedBy = $derived(
		[
			...new Set(
				[
					hint && hintId,
					rangeId,
					invalid && errorId,
					...(rest['aria-describedby'] ?? '').split(/\s+/)
				].filter(Boolean)
			)
		].join(' ')
	);

	/* The value last written or received, so an outside change can be told from our own. */
	let known = untrack(() => value);

	$effect.pre(() => {
		const next = value;
		if (Object.is(next, known)) return;
		known = next;
		untrack(() => {
			text = textFor(next);
			flagged = faulty(current);
		});
	});

	/* Set now, so a parent reading the bound status renders the same on the server. */
	// eslint-disable-next-line no-useless-assignment -- a bindable output, read by the parent
	status = untrack(() => current);
	$effect.pre(() => {
		status = current;
	});

	/* A new storage, precision or locale redraws the text from the value it has to show. */
	let format = untrack(() => `${storage}|${digits}|${locale}`);
	$effect.pre(() => {
		const next = `${storage}|${digits}|${locale}`;
		if (next === format) return;
		format = next;
		untrack(() => {
			text = textFor(value);
			flagged = faulty(current);
		});
	});

	/* New bounds re-judge what is typed, so value follows: a number only while it is in range. */
	let bounds = untrack(() => `${min}|${max}`);
	$effect.pre(() => {
		const next = `${min}|${max}`;
		if (next === bounds) return;
		bounds = next;
		untrack(() => {
			if (parsed.kind === 'number') commit();
		});
	});

	/* The value the form submits: only one the text currently shows as valid. */
	const submitted = $derived(
		current === 'valid' && value != null && Number.isFinite(value) ? String(value) : ''
	);

	/** Writes the stored value for the current text: a number only when it is valid. */
	function commit() {
		const next =
			current === 'valid' && parsed.kind === 'number'
				? unitsToStored(parsed.units, storage, digits)
				: null;
		known = next;
		value = next;
		if (!faulty(current)) flagged = false;
	}

	function oninput(event: Event) {
		commit();
		rest.oninput?.(event as Event & { currentTarget: EventTarget & HTMLInputElement });
	}

	/* Leaving the field tidies valid text into the locale's form (12.50 becomes 12.5). */
	function onblur(event: FocusEvent) {
		if (current === 'valid' && parsed.kind === 'number')
			text = formatUnits(parsed.units, digits, locale);
		else if (faulty(current)) flagged = true;
		rest.onblur?.(event as FocusEvent & { currentTarget: EventTarget & HTMLInputElement });
	}

	/* Arrow Up and Down step within the bounds; Shift steps ten times as far. */
	function onkeydown(event: KeyboardEvent) {
		rest.onkeydown?.(event as KeyboardEvent & { currentTarget: EventTarget & HTMLInputElement });
		if (event.defaultPrevented || (event.key !== 'ArrowUp' && event.key !== 'ArrowDown')) return;
		const target = event.currentTarget as HTMLInputElement;
		if (target.readOnly || target.disabled || parsed.kind === 'invalid') return;
		event.preventDefault();
		const delta = Math.max(1, Math.round(shift(step, digits))) * (event.shiftKey ? 10 : 1);
		const low = Math.ceil(shift(min, digits));
		const high = Math.floor(shift(max, digits));
		const from =
			parsed.kind === 'number'
				? parsed.units
				: event.key === 'ArrowUp'
					? low - delta
					: high + delta;
		const next = Math.min(high, Math.max(low, from + (event.key === 'ArrowUp' ? delta : -delta)));
		text = formatUnits(next, digits, locale);
		commit();
	}

	let input: HTMLInputElement | undefined = $state();

	/* Native constraint validation follows the field's own verdict, so a form will not submit it. */
	$effect(() => {
		input?.setCustomValidity(verdict ?? '');
	});

	/* A form reset puts back the input's default text without an input event, so follow it. */
	$effect(() => {
		const form = input?.form;
		if (!form) return;
		const onreset = () =>
			queueMicrotask(() => {
				if (!input) return;
				text = input.value;
				commit();
				flagged = false;
			});
		form.addEventListener('reset', onreset);
		return () => form.removeEventListener('reset', onreset);
	});

	/* A press on the sign or the border focuses the input, as a press inside one box should. */
	function focusInput(event: PointerEvent) {
		if (!input || event.button !== 0 || event.target === input || input.disabled) return;
		event.preventDefault();
		input.focus();
	}
</script>

<div
	class={['percentage-field min-w-0', className]}
	data-size={size}
	data-invalid={invalid ? '' : undefined}
>
	<div class="grid gap-2">
		<div class="min-w-0">
			<label
				for={inputId}
				class={[
					'block leading-5 font-medium text-pretty break-words text-(--_ink)',
					size === 'sm' ? 'text-[13px]' : 'text-sm'
				]}
			>
				{label}{#if required}
					<!-- The native required attribute already says so to assistive technology. -->
					<span class="text-[13px] font-normal text-(--_muted)" aria-hidden="true"
						>&ensp;{requiredLabel}</span
					>{/if}
			</label>
			{#if hint}
				<p id={hintId} class="mt-1 text-[13px] leading-5 text-pretty break-words text-(--_muted)">
					{hint}
				</p>
			{/if}
		</div>

		<div class="min-w-0">
			<div class="flex flex-wrap items-center gap-x-3 gap-y-1">
				<!-- Digits and the sign always run left to right, as numbers do in RTL text. -->
				<!-- svelte-ignore a11y_no_static_element_interactions -->
				<div
					class={[
						'percentage-field__control flex h-(--_h) max-w-full min-w-24 items-stretch border',
						'border-(--_edge) bg-(--_surface) text-(--_ink)',
						'pointer-coarse:text-base',
						size === 'sm' ? 'rounded-md text-[13px]' : 'rounded-lg text-base'
					]}
					dir="ltr"
					data-sign={sign.position}
					onpointerdown={focusInput}
				>
					{#if sign.position === 'prefix'}
						<span
							class={[
								'percentage-field__sign flex shrink-0 items-center ps-3 text-(--_muted)',
								sign.spaced && 'pe-1',
								typedSign && 'invisible'
							]}
							aria-hidden="true">{sign.symbol}</span
						>
					{/if}
					<input
						bind:this={input}
						{...rest}
						bind:value={text}
						type="text"
						inputmode="decimal"
						autocomplete="off"
						spellcheck={false}
						{required}
						id={inputId}
						dir="ltr"
						aria-describedby={describedBy}
						aria-invalid={invalid ? 'true' : undefined}
						style:--_chars={chars}
						{oninput}
						{onblur}
						{onkeydown}
						class={[
							'percentage-field__input w-[calc(var(--_chars)*1ch)] min-w-0 flex-1 bg-transparent font-medium text-(--_ink) tabular-nums outline-none',
							'placeholder:text-(--_placeholder) disabled:cursor-not-allowed',
							'pointer-coarse:text-base',
							size === 'sm' ? 'text-[13px] leading-5' : 'text-base leading-6',
							sign.position === 'suffix' ? 'ps-3 text-end' : 'pe-3 text-start'
						]}
					/>
					{#if sign.position === 'suffix'}
						<span
							class={[
								'percentage-field__sign flex shrink-0 items-center pe-3 text-(--_muted)',
								sign.spaced && 'ps-1',
								typedSign && 'invisible'
							]}
							aria-hidden="true">{sign.symbol}</span
						>
					{/if}
				</div>
				<p id={rangeId} class="text-[13px] leading-5 text-(--_muted) tabular-nums">
					<span class="sr-only">{`${rangePrefix} `}</span><bdi dir="ltr">{range}</bdi>
				</p>
			</div>

			{#if name}
				<input type="hidden" {name} value={submitted} disabled={rest.disabled} form={rest.form} />
			{/if}

			{#if invalid}
				<p id={errorId} class="mt-1 flex items-start gap-1 text-[13px] leading-5 text-(--_danger)">
					<span class="grid h-lh shrink-0 place-items-center" aria-hidden="true">
						<svg class="size-3.5" viewBox="0 0 16 16" fill="none">
							<circle cx="8" cy="8" r="6.25" stroke="currentColor" stroke-width="1.75" />
							<path
								d="M8 4.75v3.5"
								stroke="currentColor"
								stroke-width="1.75"
								stroke-linecap="round"
							/>
							<circle cx="8" cy="11" r="1" fill="currentColor" />
						</svg>
					</span>
					<span class="min-w-0 text-pretty break-words"
						><span class="sr-only">{`${errorPrefix} `}</span>{message}</span
					>
				</p>
			{:else if reserveError}
				<div class="mt-1 h-5" aria-hidden="true"></div>
			{/if}
		</div>
	</div>
</div>

<style>
	/* Public tokens: set --percentage-field-* on the field or any ancestor to retone it. */
	.percentage-field {
		--_accent: var(--percentage-field-accent, #18181b);
		--_danger: var(--percentage-field-danger, #b91c1c);
		--_ink: var(--percentage-field-ink, #18181b);
		--_muted: var(--percentage-field-muted, #52525b);
		--_placeholder: var(--percentage-field-placeholder, #71717a);
		/* 3:1 against white: the edge is the only thing marking an empty field (WCAG 1.4.11). */
		--_hairline: var(--percentage-field-hairline, rgb(0 0 0 / 0.44));
		--_surface: var(--percentage-field-surface, #ffffff);

		--_h: 2.25rem;
		--_edge: var(--_hairline);
		--_ring: var(--_accent);
	}
	.percentage-field[data-size='sm'] {
		--_h: 2rem;
	}
	@media (pointer: coarse) {
		.percentage-field[data-size] {
			--_h: 2.75rem;
		}
	}

	/* Invalid: the edge carries the error colour; focus keeps the accent ring (below). */
	.percentage-field[data-invalid] {
		--_edge: var(--_danger);
	}

	/*
	 * The edge, fill and halo change through the rules below, which follow the input inside, so
	 * the transition that animates them lives here with them.
	 */
	.percentage-field__control {
		transition-property: border-color, box-shadow, background-color;
		transition-duration: 150ms;
		transition-timing-function: cubic-bezier(0.2, 0, 0, 1);
	}
	@media (prefers-reduced-motion: reduce) {
		.percentage-field__control {
			transition-duration: 0ms;
		}
	}

	/* Hover only where typing is possible: one step darker edge. */
	@media (hover: hover) {
		.percentage-field__control:hover:not(:has(input:disabled, input[readonly])) {
			--_edge: color-mix(in oklab, var(--_hairline), var(--_ink) 25%);
		}
		.percentage-field[data-invalid] .percentage-field__control:hover {
			--_edge: var(--_danger);
		}
	}

	/* Focus: a two-pixel edge in the accent (one border plus one ring), with a soft halo outside. */
	.percentage-field__control:has(input:focus-visible) {
		border-color: var(--_ring);
		box-shadow:
			0 0 0 1px var(--_ring),
			0 0 0 4px color-mix(in oklab, var(--_ring) 14%, transparent);
	}
	/* Focused while invalid: the danger edge stays, and the accent ring sits two pixels outside it. */
	.percentage-field[data-invalid] .percentage-field__control:has(input:focus-visible) {
		border-color: var(--_danger);
		box-shadow:
			0 0 0 2px var(--_surface),
			0 0 0 4px var(--_ring);
	}

	/* Read-only: a raised fill, full-strength text, still focusable and selectable. */
	.percentage-field__control:has(input[readonly]) {
		background-color: color-mix(in oklab, var(--_surface), var(--_ink) 4%);
	}

	/* Disabled: raised fill, faded, and not interactive. */
	.percentage-field__control:has(input:disabled) {
		background-color: color-mix(in oklab, var(--_surface), var(--_ink) 4%);
		opacity: 0.55;
		cursor: not-allowed;
	}

	/* Forced colours drop shadows and repaint borders, so focus becomes a system-colour outline. */
	@media (forced-colors: active) {
		.percentage-field__control:has(input:focus-visible) {
			outline: 2px solid Highlight;
			outline-offset: 2px;
		}
	}
</style>
