<!--
	A number field: a labelled text input that reads and writes a JavaScript number. It parses the
	locale's own separators and digits, states its bounds in the hint, formats the value when the
	field loses focus and shows plain editable digits while it has it. Arrow keys step within the
	bounds; the wheel does nothing. Text it cannot accept stays in the field with an error, or, with
	clamp, is moved into range with a note saying so. A hidden input submits the value as a
	canonical dot-decimal string.

	Sized to the number it holds: the input is as wide as its longest bound, so an age field looks
	like an age field and a field for 10,000 looks like one.
-->
<script lang="ts" module>
	export type NumberFieldInvalidReason = 'not-a-number' | 'below-min' | 'above-max' | 'step';
	export type NumberFieldSize = 'sm' | 'md' | 'lg';
	export type NumberFieldRequiredIndicator = 'required' | 'optional' | 'none';
	/**
	 * Copy the field writes itself. {min}, {max}, {step} and {value} are formatted for the locale;
	 * {unit} is the unit prop, dropped with its space when there is none. In the step error {value}
	 * is the nearest accepted value; in the clamp notes it is the value the field moved to.
	 */
	export interface NumberFieldMessages {
		/** Bounds in the hint when both are set. */
		between: string;
		/** Bounds in the hint when only min is set. */
		atLeast: string;
		/** Bounds in the hint when only max is set. */
		atMost: string;
		notANumber: string;
		belowMin: string;
		aboveMax: string;
		/** Step error when the step is 1. */
		wholeNumber: string;
		/** Step error for any other step. */
		step: string;
		/** Clamp notes. */
		clampedMin: string;
		clampedMax: string;
		rounded: string;
	}

	export const defaultNumberFieldMessages: NumberFieldMessages = {
		between: 'Between {min} and {max} {unit}.',
		atLeast: '{min} {unit} or more.',
		atMost: 'Up to {max} {unit}.',
		notANumber: 'Enter a number without letters or units.',
		belowMin: 'Enter {min} {unit} or more.',
		aboveMax: 'Enter {max} {unit} or less.',
		wholeNumber: 'Enter a whole number.',
		step: 'Use steps of {step}, such as {value}.',
		clampedMin: 'Changed to {value} {unit}, the lowest allowed.',
		clampedMax: 'Changed to {value} {unit}, the highest allowed.',
		rounded: 'Rounded to {value} {unit}.'
	};
</script>

<script lang="ts">
	import { untrack } from 'svelte';
	import type { HTMLInputAttributes } from 'svelte/elements';
	import {
		decimalsOf,
		formatEditable,
		onStep,
		parseNumber,
		roundTo,
		toCanonical
	} from './parse-number';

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
		| 'onfocus'
		| 'onblur'
		| 'oninput'
		| 'onkeydown'
	>;

	interface Props extends Passthrough {
		/** Visible label. Always shown; the placeholder never stands in for it. */
		label: string;
		/** Bindable parsed value. Null when the field is empty or its text cannot be accepted. */
		value?: number | null;
		/** Bindable raw text in the field. Set it to restore a draft; read it to see what was typed. */
		text?: string;
		/** Form field name. A hidden input submits the value as a dot-decimal string. */
		name?: string;
		/** Help text under the label. The bounds sentence gets its own line below it. */
		hint?: string;
		/** Error from your own validation. Wins over the field's own message while set. */
		error?: string | null;
		/** Lowest accepted value. */
		min?: number;
		/** Highest accepted value. */
		max?: number;
		/** Step for arrow keys and the accepted grid, counted from min (or 0). */
		step?: number;
		/** 'integer' accepts whole steps only; 'decimal' takes a decimal separator. Follows step by default. */
		mode?: 'integer' | 'decimal';
		/** BCP 47 locale for parsing and formatting, such as 'de-DE' for 1.234,5. */
		locale?: string;
		/** Display formatting applied when the field loses focus. Plain decimal styles only. */
		formatOptions?: Intl.NumberFormatOptions;
		/** Move out-of-range or off-step values into range on blur, with a note, instead of an error. */
		clamp?: boolean;
		/** Unit shown inside the field's end edge and read out with the bounds, such as 'kg'. */
		unit?: string;
		/** Text alignment inside the input. */
		align?: 'start' | 'end';
		/** 'fit' sizes the input to its longest bound; 'full' fills the container. */
		width?: 'fit' | 'full';
		/** Native required attribute. Shows the Required marker unless requiredIndicator says otherwise. */
		required?: boolean;
		/** Which marker follows the label. Defaults to 'required' for required fields, otherwise 'none'. */
		requiredIndicator?: NumberFieldRequiredIndicator;
		/** Marker text for required fields, for other languages. */
		requiredLabel?: string;
		/** Marker text for optional fields, for other languages. */
		optionalLabel?: string;
		/** Read before the error by screen readers only, for other languages. */
		errorPrefix?: string;
		/** Replace any of the field's own sentences, for tone or another language. */
		messages?: Partial<NumberFieldMessages>;
		/** sm 32 px, md 36 px, lg 40 px tall, matching action buttons; 44 px on touch screens. */
		size?: NumberFieldSize;
		/** Hold one line under the field for the error or clamp note, so neither moves what is below. */
		reserveError?: boolean | number;
		/** Called on blur when the text cannot be accepted. Not called when clamp fixes it. */
		onInvalid?: (reason: NumberFieldInvalidReason) => void;
		onfocus?: HTMLInputAttributes['onfocus'];
		onblur?: HTMLInputAttributes['onblur'];
		oninput?: HTMLInputAttributes['oninput'];
		onkeydown?: HTMLInputAttributes['onkeydown'];
		/** Input id. Defaults to one generated per instance. */
		id?: string;
		/** Extra classes on the outer wrapper, for placement. */
		class?: string;
	}

	let {
		label,
		value = $bindable(null),
		text = $bindable(),
		name,
		hint,
		error = null,
		min,
		max,
		step = 1,
		mode,
		locale = 'en-GB',
		formatOptions,
		clamp = false,
		unit,
		align = 'start',
		width = 'fit',
		required = false,
		requiredIndicator,
		requiredLabel = 'Required',
		optionalLabel = 'Optional',
		errorPrefix = 'Error:',
		messages,
		size = 'md',
		reserveError = false,
		onInvalid,
		onfocus,
		onblur,
		oninput,
		onkeydown,
		id,
		class: className,
		...rest
	}: Props = $props();

	const uid = $props.id();
	const inputId = $derived(id ?? `${uid}-input`);
	const hintId = `${uid}-hint`;
	const boundsId = `${uid}-bounds`;
	const unitId = `${uid}-unit`;
	const errorId = `${uid}-error`;
	const noteId = `${uid}-note`;

	const integer = $derived(
		(mode ?? (Number.isInteger(step) ? 'integer' : 'decimal')) === 'integer'
	);
	const base = $derived(min ?? 0);
	const copy = $derived({ ...defaultNumberFieldMessages, ...messages });

	const display = $derived(
		new Intl.NumberFormat(locale, { maximumFractionDigits: 20, ...formatOptions })
	);
	const formatDisplay = (n: number) => display.format(n);

	/** Fill a message template, dropping {unit} and its space when there is no unit. */
	function say(template: string, vars: { value?: number } = {}): string {
		const values: Record<string, string> = {
			min: min === undefined ? '' : formatDisplay(min),
			max: max === undefined ? '' : formatDisplay(max),
			step: formatDisplay(step),
			value: vars.value === undefined ? '' : formatDisplay(vars.value),
			unit: unit ?? ''
		};
		return template
			.replace(/\{(min|max|step|value|unit)\}/g, (_, key: string) => values[key])
			.replace(/\s+/g, ' ')
			.replace(/\s+([.,;:!?،])/g, '$1')
			.trim();
	}

	type Check = { value: number | null; reason: NumberFieldInvalidReason | null };

	/** Why a number cannot be accepted, if it cannot. */
	function checkValue(n: number | null): Check {
		if (n === null) return { value: null, reason: null };
		if (min !== undefined && n < min) return { value: n, reason: 'below-min' };
		if (max !== undefined && n > max) return { value: n, reason: 'above-max' };
		if ((integer && !Number.isInteger(n)) || !onStep(n, step, base)) {
			return { value: n, reason: 'step' };
		}
		return { value: n, reason: null };
	}

	function checkText(t: string): Check {
		const parsed = parseNumber(t, locale);
		if (parsed.kind === 'empty') return { value: null, reason: null };
		if (parsed.kind === 'invalid') return { value: null, reason: 'not-a-number' };
		return checkValue(parsed.value);
	}

	function message({ reason, value: n }: Check): string {
		if (reason === 'not-a-number') return say(copy.notANumber);
		if (reason === 'below-min') return say(copy.belowMin);
		if (reason === 'above-max') return say(copy.aboveMax);
		if (integer && step === 1) return say(copy.wholeNumber);
		return say(copy.step, { value: n === null ? undefined : fit(n) });
	}

	/* The first render shows what it was given: a draft's raw text, or the value formatted. */
	const draft = text !== undefined;
	if (text === undefined) text = value === null ? '' : formatDisplay(value);
	const given = draft ? checkText(text) : checkValue(value);
	const givenText = text ?? '';
	let result: Check = $state(given);
	/* What it was given is checked at once; what is typed afterwards is checked on blur. */
	let shown: Check | null = $state(given.reason ? given : null);
	let note = $state('');
	let announcement = $state('');
	let focused = false;
	/** The value this field last wrote or was given, to tell a consumer's change from its own. */
	let written: number | null = value;

	const accepted = $derived(result.reason ? null : result.value);
	const shownError = $derived(error || (shown ? message(shown) : null));
	const invalid = $derived(!!shownError);
	const marker = $derived(requiredIndicator ?? (required ? 'required' : 'none'));
	const bounds = $derived(
		min !== undefined && max !== undefined
			? say(copy.between)
			: min !== undefined
				? say(copy.atLeast)
				: max !== undefined
					? say(copy.atMost)
					: ''
	);
	/* Narrow keyboards: digits only when nothing negative or fractional is accepted. */
	const inputmode = $derived<HTMLInputAttributes['inputmode']>(
		min === undefined || min < 0 ? 'text' : integer ? 'numeric' : 'decimal'
	);
	/*
	 * As wide as the longest bound's whole part plus the step's decimals, so the unit sits just
	 * after the value and the padding holds the caret. With no max there is nothing to measure, so
	 * it is wider. Text longer than that (a draft such as 12a, a value past max) widens the slot
	 * rather than being clipped, up to the container.
	 */
	const stepPlaces = $derived(decimalsOf(step));
	const chars = $derived(
		Math.max(
			2,
			[...(text ?? '')].length,
			...[min, max]
				.filter((n): n is number => n !== undefined)
				.map((n) => formatDisplay(Math.trunc(n)).length + (stepPlaces ? stepPlaces + 1 : 0))
		) + (max === undefined ? 4 : 0)
	);
	const reserveLines = $derived(reserveError === true ? 1 : reserveError || 0);
	const describedBy = $derived(
		[
			...new Set(
				[
					hint && hintId,
					bounds && boundsId,
					unit && !bounds && unitId,
					invalid && errorId,
					note && !invalid && noteId,
					...(rest['aria-describedby'] ?? '').split(/\s+/)
				].filter(Boolean)
			)
		].join(' ') || undefined
	);

	let input: HTMLInputElement | undefined = $state();
	let announceTimer: ReturnType<typeof setTimeout> | undefined;

	/* Native submission is blocked while the text cannot be accepted, even by Enter before blur. */
	$effect(() => {
		const blank = required && result.value === null && !result.reason && (text ?? '') !== '';
		input?.setCustomValidity(result.reason ? message(result) : blank ? say(copy.notANumber) : '');
	});

	/* A value set from outside replaces the text; one this field wrote is already showing. */
	$effect(() => {
		const next = value;
		if (Object.is(next, written)) return;
		written = next;
		text = next === null ? '' : focused ? formatEditable(next, locale) : formatDisplay(next);
		result = checkValue(next);
		shown = result.reason ? result : null;
		note = '';
	});

	/* New bounds, step or locale re-check the number held and reformat it for the locale. */
	const constraintKey = () => `${min}|${max}|${step}|${integer}|${locale}`;
	let constraints = untrack(constraintKey);
	$effect(() => {
		const next = constraintKey();
		if (next === constraints) return;
		constraints = next;
		const held = untrack(() => result);
		if (held.reason === 'not-a-number') return;
		const check = checkValue(held.value);
		write(check);
		shown = check.reason ? check : null;
		if (check.value !== null && !focused) text = formatDisplay(check.value);
	});

	/* A native form reset puts back what the field was given. */
	$effect(() => {
		const form = input?.form;
		if (!form) return;
		const reset = () =>
			queueMicrotask(() => {
				text = givenText;
				if (input) input.value = givenText;
				write(given);
				shown = given.reason ? given : null;
				note = '';
			});
		form.addEventListener('reset', reset);
		return () => form.removeEventListener('reset', reset);
	});

	$effect(() => () => clearTimeout(announceTimer));

	function write(check: Check) {
		result = check;
		const next = check.reason ? null : check.value;
		if (!Object.is(next, written)) {
			written = next;
			value = next;
		}
	}

	/* Clear then set, so the same sentence twice is still announced. */
	function announce(sentence: string) {
		announcement = '';
		clearTimeout(announceTimer);
		announceTimer = setTimeout(() => (announcement = sentence), 60);
	}

	/** The nearest value on the step grid that sits within the bounds. */
	function fit(n: number): number {
		const places = Math.max(decimalsOf(step), decimalsOf(base));
		const at = (k: number) => roundTo(base + k * step, places);
		let k = Math.round((n - base) / step);
		if (max !== undefined) {
			k = Math.min(k, Math.ceil((max - base) / step));
			while (at(k) > max) k--;
		}
		if (min !== undefined) k = Math.max(k, 0);
		return at(k);
	}

	function handleInput(event: Event & { currentTarget: EventTarget & HTMLInputElement }) {
		oninput?.(event);
		text = event.currentTarget.value;
		const check = checkText(text);
		write(check);
		note = '';
		/* Errors appear on blur, but a fix clears one at once. */
		if (shown && !check.reason) shown = null;
	}

	function handleFocus(event: FocusEvent & { currentTarget: EventTarget & HTMLInputElement }) {
		onfocus?.(event);
		focused = true;
		if (result.value !== null) text = formatEditable(result.value, locale);
	}

	function handleBlur(event: FocusEvent & { currentTarget: EventTarget & HTMLInputElement }) {
		focused = false;
		commit();
		onblur?.(event);
	}

	function commit() {
		if (rest.readonly) {
			if (result.value !== null) text = formatDisplay(result.value);
			return;
		}
		const check = checkText(text ?? '');
		if (!check.reason) {
			write(check);
			shown = null;
			text = check.value === null ? '' : formatDisplay(check.value);
			return;
		}
		const fitted = clamp && check.value !== null ? checkValue(fit(check.value)) : null;
		if (fitted && !fitted.reason && fitted.value !== null) {
			const next = fitted.value;
			write(fitted);
			text = formatDisplay(next);
			shown = null;
			const template =
				check.reason === 'below-min'
					? copy.clampedMin
					: check.reason === 'above-max'
						? copy.clampedMax
						: copy.rounded;
			note = say(template, { value: next });
			announce(note);
			return;
		}
		write(check);
		shown = check;
		onInvalid?.(check.reason);
	}

	/* Up and Down step by one step, Page Up and Page Down by ten, always landing inside the bounds. */
	function handleKeydown(event: KeyboardEvent & { currentTarget: EventTarget & HTMLInputElement }) {
		onkeydown?.(event);
		if (event.defaultPrevented || event.altKey || event.ctrlKey || event.metaKey) return;
		const by = ({ ArrowUp: 1, ArrowDown: -1, PageUp: 10, PageDown: -10 } as const)[
			event.key as 'ArrowUp'
		];
		if (!by || rest.readonly || rest.disabled) return;
		const parsed = parseNumber(text ?? '', locale);
		if (parsed.kind === 'invalid') return;
		event.preventDefault();

		let next: number;
		if (parsed.kind === 'empty') {
			next = fit(min ?? (max !== undefined && max < 0 ? max : 0));
		} else {
			const places = Math.max(decimalsOf(step), decimalsOf(base));
			const k = roundTo((parsed.value - base) / step, Math.max(places, 6));
			const from = by > 0 ? Math.floor(k) : Math.ceil(k);
			next = roundTo(base + (from + by) * step, places);
			if (max !== undefined && next > max) next = fit(max);
			if (min !== undefined && next < min) next = fit(min);
		}
		const check = checkValue(next);
		/* A grid the bounds or integer mode rule out entirely: leave the text alone. */
		if (check.reason) return;
		text = formatEditable(next, locale);
		write(check);
		shown = null;
		note = '';
		announce(say('{value} {unit}', { value: next }));
	}

	/* A press on the unit or the border focuses the input, as a press inside one box should. */
	function focusInput(event: PointerEvent) {
		if (!input || event.button !== 0 || event.target === input) return;
		if (input.matches(':disabled')) return;
		event.preventDefault();
		input.focus();
	}
</script>

<div
	class={['number-field min-w-0', className]}
	data-size={size}
	data-invalid={invalid ? '' : undefined}
>
	<label
		for={inputId}
		class={[
			'block leading-5 font-medium text-pretty break-words text-(--_ink)',
			size === 'sm' ? 'text-[13px]' : 'text-sm'
		]}
	>
		{label}{#if marker === 'required'}
			<!-- The native required attribute already says so to assistive technology. -->
			<span class="text-[13px] font-normal text-(--_muted)" aria-hidden="true"
				>&ensp;{requiredLabel}</span
			>{:else if marker === 'optional'}
			<span class="text-[13px] font-normal text-(--_muted)">&ensp;{optionalLabel}</span>{/if}
	</label>
	{#if hint}
		<p id={hintId} class="mt-1 text-[13px] leading-5 text-pretty break-words text-(--_muted)">
			{hint}
		</p>
	{/if}
	<!-- The bounds get a line of their own, directly over the slot they size. -->
	{#if bounds}
		<p
			id={boundsId}
			class="number-field__bounds mt-1 text-[13px] leading-5 text-pretty break-words text-(--_muted) tabular-nums"
		>
			{bounds}
		</p>
	{/if}
	{#if unit && !bounds}
		<span id={unitId} class="sr-only">{unit}</span>
	{/if}

	<!-- svelte-ignore a11y_no_static_element_interactions -->
	<div
		class={[
			'number-field__control mt-2 min-h-(--_h) max-w-full items-stretch border',
			'border-(--_edge) bg-(--_surface) text-(--_ink)',
			width === 'fit' ? 'inline-flex' : 'flex',
			size === 'sm' ? 'rounded-md' : 'rounded-lg'
		]}
		style:--_chars={chars}
		onpointerdown={focusInput}
	>
		<input
			bind:this={input}
			autocomplete="off"
			spellcheck={false}
			{...rest}
			value={text}
			type="text"
			{inputmode}
			{required}
			id={inputId}
			aria-describedby={describedBy}
			aria-invalid={invalid ? 'true' : undefined}
			oninput={handleInput}
			onfocus={handleFocus}
			onblur={handleBlur}
			onkeydown={handleKeydown}
			class={[
				'number-field__input min-w-0 bg-transparent text-(--_ink) tabular-nums outline-none',
				'placeholder:text-(--_placeholder) disabled:cursor-not-allowed',
				'pointer-coarse:text-base',
				width === 'fit' ? 'box-content w-[calc(var(--_chars)*1ch)]' : 'flex-1',
				align === 'end' ? 'text-end' : 'text-start',
				size === 'sm' && 'text-[13px] leading-5',
				size === 'md' && 'text-sm leading-5',
				size === 'lg' && 'text-base leading-6',
				'ps-3',
				unit ? 'pe-2' : 'pe-3'
			]}
		/>
		{#if unit}
			<!-- Read with the bounds in the hint, or alone when there are none. -->
			<span
				class={[
					'flex shrink-0 items-center pe-3 whitespace-nowrap text-(--_muted) select-none',
					'pointer-coarse:text-base',
					size === 'sm' && 'text-[13px] leading-5',
					size === 'md' && 'text-sm leading-5',
					size === 'lg' && 'text-base leading-6'
				]}
				aria-hidden="true">{unit}</span
			>
		{/if}
	</div>
	{#if name}
		<input
			type="hidden"
			{name}
			value={accepted === null ? '' : toCanonical(accepted)}
			disabled={rest.disabled}
			form={rest.form}
		/>
	{/if}

	<!-- Feedback: an error, or a clamp note, in a region that can hold its lines in advance. -->
	{#if invalid || note || reserveLines}
		<div class="mt-1" style:min-height={reserveLines ? `${reserveLines * 1.25}rem` : undefined}>
			{@render feedback()}
		</div>
	{/if}
	<span class="sr-only" role="status">{announcement}</span>
</div>

{#snippet feedback()}
	{#if invalid}
		<p
			id={errorId}
			class="flex items-start gap-1 text-[13px] leading-5 text-(--_danger) tabular-nums"
		>
			<span class="grid h-lh shrink-0 place-items-center" aria-hidden="true">
				<svg class="size-4" viewBox="0 0 16 16" fill="none">
					<circle cx="8" cy="8" r="6.25" stroke="currentColor" stroke-width="1.75" />
					<path d="M8 4.75v3.5" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" />
					<circle cx="8" cy="11" r="1" fill="currentColor" />
				</svg>
			</span>
			<span class="min-w-0 text-pretty break-words"
				><span class="sr-only">{`${errorPrefix} `}</span>{shownError}</span
			>
		</p>
	{:else if note}
		<p
			id={noteId}
			class="text-[13px] leading-5 text-pretty break-words text-(--_muted) tabular-nums"
		>
			{note}
		</p>
	{/if}
{/snippet}

<style>
	/* Public tokens: set --number-field-* on the field or any ancestor to retone it. */
	.number-field {
		--_accent: var(--number-field-accent, #18181b);
		--_danger: var(--number-field-danger, #b91c1c);
		--_ink: var(--number-field-ink, #18181b);
		--_muted: var(--number-field-muted, #52525b);
		--_placeholder: var(--number-field-placeholder, #71717a);
		/* 3:1 against white: the edge is the only thing marking an empty field (WCAG 1.4.11). */
		--_hairline: var(--number-field-hairline, rgb(0 0 0 / 0.44));
		--_surface: var(--number-field-surface, #ffffff);

		--_h: 2.25rem;
		--_edge: var(--_hairline);
		--_ring: var(--_accent);
	}
	.number-field[data-size='sm'] {
		--_h: 2rem;
	}
	.number-field[data-size='lg'] {
		--_h: 2.5rem;
	}
	@media (pointer: coarse) {
		.number-field[data-size] {
			--_h: 2.75rem;
		}
	}

	/* Invalid: the edge and the focus ring both carry the error colour. */
	.number-field[data-invalid] {
		--_edge: var(--_danger);
		--_ring: var(--_danger);
	}

	/*
	 * The edge, fill and halo change through the rules below, which follow the input inside, so the
	 * transition that animates them lives here with them.
	 */
	.number-field__control {
		transition-property: border-color, box-shadow, background-color;
		transition-duration: 150ms;
		transition-timing-function: cubic-bezier(0.2, 0, 0, 1);
	}
	@media (prefers-reduced-motion: reduce) {
		.number-field__control {
			transition-duration: 0s;
		}
	}

	/* Hover only where typing is possible: one step darker edge. */
	@media (hover: hover) {
		.number-field__control:hover:not(:has(input:disabled, input[readonly])) {
			--_edge: color-mix(in oklab, var(--_hairline), var(--_ink) 25%);
		}
		.number-field[data-invalid] .number-field__control:hover {
			--_edge: var(--_danger);
		}
	}

	/* Focus: a two-pixel edge in the accent (one border plus one ring), with a soft halo outside. */
	.number-field__control:has(input:focus-visible) {
		border-color: var(--_ring);
		box-shadow:
			0 0 0 1px var(--_ring),
			0 0 0 4px color-mix(in oklab, var(--_ring) 14%, transparent);
	}

	/* Read-only: a raised fill, full-strength text, still focusable and selectable. */
	.number-field__control:has(input[readonly]) {
		background-color: color-mix(in oklab, var(--_surface), var(--_ink) 4%);
	}

	/* Disabled: raised fill, faded, and not interactive. */
	.number-field__control:has(input:disabled) {
		background-color: color-mix(in oklab, var(--_surface), var(--_ink) 4%);
		opacity: 0.55;
		cursor: not-allowed;
	}

	/* Forced colours drop shadows and repaint borders, so focus becomes a system-colour outline. */
	@media (forced-colors: active) {
		.number-field__control:has(input:focus-visible) {
			outline: 2px solid Highlight;
			outline-offset: 2px;
		}
	}
</style>
