<!--
	A single-line text field: a visible label with an optional Required or Optional marker, an
	optional hint, the input with optional prefix and suffix adornments, and a consumer-supplied
	error. The adornments sit inside the field's one border, so prefix, input and suffix read and
	focus as a single shape. It is a plain native <input name>, so it submits with a form before
	any script runs; it never validates on its own.
-->
<script lang="ts" module>
	export type TextFieldSize = 'sm' | 'md' | 'lg';
	export type TextFieldLabelPosition = 'top' | 'start';
	export type TextFieldRequiredIndicator = 'required' | 'optional' | 'none';
	export type TextFieldAdornmentStyle = 'inline' | 'attached';
	/** The text-like input types; number, date and file inputs are their own controls. */
	export type TextFieldType = 'text' | 'email' | 'tel' | 'url' | 'search' | 'password';
</script>

<script lang="ts">
	import type { Snippet } from 'svelte';
	import type { HTMLInputAttributes } from 'svelte/elements';

	type Passthrough = Omit<
		HTMLInputAttributes,
		| 'type'
		| 'value'
		| 'id'
		| 'name'
		| 'size'
		| 'required'
		| 'autocomplete'
		| 'class'
		| 'children'
		| 'aria-invalid'
		| 'prefix'
		| 'suffix'
	>;

	interface Props extends Passthrough {
		/** Visible label. Always shown; the placeholder never stands in for it. */
		label: string;
		/** Bindable value. */
		value?: string;
		/** Form field name for native submission. */
		name?: string;
		/** Help text under the label, linked with aria-describedby. */
		hint?: string;
		/** Validation message from the consumer. Sets aria-invalid; the component never validates. */
		error?: string | null;
		/** Autofill token, such as 'name', 'organization' or 'email'. */
		autocomplete?: HTMLInputAttributes['autocomplete'];
		/** Native type. Text-like types only. */
		type?: TextFieldType;
		/** Native required attribute. Shows the Required marker unless requiredIndicator says otherwise. */
		required?: boolean;
		/** Which marker follows the label. Defaults to 'required' for required fields, otherwise 'none'. */
		requiredIndicator?: TextFieldRequiredIndicator;
		/** Marker text for required fields, for other languages. */
		requiredLabel?: string;
		/** Marker text for optional fields, for other languages. */
		optionalLabel?: string;
		/** Read before the error by screen readers only, for other languages. */
		errorPrefix?: string;
		/** sm 32 px, md 36 px, lg 40 px tall, matching action buttons; 44 px on touch screens. */
		size?: TextFieldSize;
		/** 'start' puts the label and hint in a rail beside the input once the field is 32rem wide. */
		labelPosition?: TextFieldLabelPosition;
		/** Leading adornment inside the border: an icon, '@' or 'https://'. */
		prefix?: Snippet;
		/** Trailing adornment inside the border: a unit, a domain or a small button. */
		suffix?: Snippet;
		/** 'inline' sets adornments in the field's own fill; 'attached' gives fixed text its own tinted segment. */
		adornmentStyle?: TextFieldAdornmentStyle;
		/** Hold one line under the field for the error, so setting it moves nothing below. */
		reserveError?: boolean;
		/** Input id. Defaults to one generated per instance. */
		id?: string;
		/** Extra classes on the outer wrapper, for placement. */
		class?: string;
	}

	let {
		label,
		value = $bindable(),
		name,
		hint,
		error = null,
		autocomplete,
		type = 'text',
		required = false,
		requiredIndicator,
		requiredLabel = 'Required',
		optionalLabel = 'Optional',
		errorPrefix = 'Error:',
		size = 'md',
		labelPosition = 'top',
		prefix,
		suffix,
		adornmentStyle = 'inline',
		reserveError = false,
		id,
		class: className,
		...rest
	}: Props = $props();

	const uid = $props.id();
	const inputId = $derived(id ?? `${uid}-input`);
	/* Hint and error ids come from the instance, so a supplied input id can never collide with them. */
	const hintId = `${uid}-hint`;
	const errorId = `${uid}-error`;

	const invalid = $derived(!!error);
	const marker = $derived(requiredIndicator ?? (required ? 'required' : 'none'));
	/* Hint first, then the error, then anything the consumer attached (a character counter). */
	const describedBy = $derived(
		[
			...new Set(
				[
					hint && hintId,
					invalid && errorId,
					...(rest['aria-describedby'] ?? '').split(/\s+/)
				].filter(Boolean)
			)
		].join(' ') || undefined
	);

	let input: HTMLInputElement | undefined = $state();

	/*
	 * A press on an adornment or the border focuses the input, as a press inside one box should.
	 * Presses on a button or link inside an adornment are left alone.
	 */
	function focusInput(event: PointerEvent) {
		if (!input || event.button !== 0 || event.target === input) return;
		const control = event.currentTarget as HTMLElement;
		const hit = (event.target as Element).closest('button, a, input, select, textarea, [tabindex]');
		if (hit && control.contains(hit)) return;
		if (input.matches(':disabled')) return;
		event.preventDefault();
		input.focus();
	}
</script>

<div
	class={['text-field @container min-w-0', className]}
	data-size={size}
	data-adornment={adornmentStyle}
	data-invalid={invalid ? '' : undefined}
>
	<div
		class={[
			'grid gap-2',
			labelPosition === 'start' && '@lg:grid-cols-[minmax(0,1fr)_minmax(0,2fr)] @lg:gap-x-6'
		]}
	>
		<div class={['min-w-0', labelPosition === 'start' && '@lg:pt-(--_rail-offset)']}>
			<label
				for={inputId}
				class={[
					'block leading-5 font-medium text-pretty break-words text-(--_ink)',
					size === 'sm' ? 'text-[13px]' : 'text-sm'
				]}
			>
				{label}{#if marker === 'required'}
					<!-- The native required attribute already says so to assistive technology. The en
					     space is a break point, so a marker that wraps starts on the label's edge. -->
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
		</div>

		<div class="min-w-0">
			<!-- svelte-ignore a11y_no_static_element_interactions -->
			<div
				class={[
					'text-field__control flex min-h-(--_h) items-stretch border',
					'border-(--_edge) bg-(--_surface) text-(--_ink)',
					size === 'sm' ? 'rounded-md' : 'rounded-lg'
				]}
				onpointerdown={focusInput}
			>
				{#if prefix}
					<span
						class={[
							'text-field__adornment text-field__adornment--start flex shrink-0 items-center gap-2 ps-3 whitespace-nowrap text-(--_muted)',
							'pointer-coarse:text-base',
							size === 'sm' && 'text-[13px] leading-5',
							size === 'md' && 'text-sm leading-5',
							size === 'lg' && 'text-base leading-6'
						]}
					>
						{@render prefix()}
					</span>
				{/if}
				<input
					bind:this={input}
					{...rest}
					bind:value
					{type}
					{name}
					{autocomplete}
					{required}
					id={inputId}
					aria-describedby={describedBy}
					aria-invalid={invalid ? 'true' : undefined}
					class={[
						'text-field__input min-w-20 flex-1 bg-transparent text-(--_ink) outline-none',
						'placeholder:text-(--_placeholder) disabled:cursor-not-allowed',
						'pointer-coarse:text-base',
						size === 'sm' && 'text-[13px] leading-5',
						size === 'md' && 'text-sm leading-5',
						size === 'lg' && 'text-base leading-6',
						/* Inline text adornments run straight into the value (halcyon.app/northwind); an
						   attached segment has its own edge, so the value gets the full padding back. */
						prefix && adornmentStyle === 'inline' ? 'ps-1' : 'ps-3',
						suffix && adornmentStyle === 'inline' ? 'pe-2' : 'pe-3'
					]}
				/>
				{#if suffix}
					<span
						class={[
							'text-field__adornment text-field__adornment--end flex shrink-0 items-center gap-2 pe-3 whitespace-nowrap text-(--_muted)',
							'pointer-coarse:text-base',
							size === 'sm' && 'text-[13px] leading-5',
							size === 'md' && 'text-sm leading-5',
							size === 'lg' && 'text-base leading-6'
						]}
					>
						{@render suffix()}
					</span>
				{/if}
			</div>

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
						><span class="sr-only">{`${errorPrefix} `}</span>{error}</span
					>
				</p>
			{:else if reserveError}
				<div class="mt-1 h-5" aria-hidden="true"></div>
			{/if}
		</div>
	</div>
</div>

<style>
	/* Public tokens: set --text-field-* on the field or any ancestor to retone it. */
	.text-field {
		--_accent: var(--text-field-accent, #18181b);
		--_danger: var(--text-field-danger, #b91c1c);
		--_ink: var(--text-field-ink, #18181b);
		--_muted: var(--text-field-muted, #52525b);
		--_placeholder: var(--text-field-placeholder, #71717a);
		/* 3:1 against white: the edge is the only thing marking an empty field (WCAG 1.4.11). */
		--_hairline: var(--text-field-hairline, rgb(0 0 0 / 0.44));
		--_surface: var(--text-field-surface, #ffffff);

		/* The field's height per size; the rail offset centres the label's first line on it. */
		--_h: 2.25rem;
		--_edge: var(--_hairline);
		--_ring: var(--_accent);
		--_rail-offset: calc((var(--_h) - 1.25rem) / 2);
	}
	.text-field[data-size='sm'] {
		--_h: 2rem;
	}
	.text-field[data-size='lg'] {
		--_h: 2.5rem;
	}
	@media (pointer: coarse) {
		.text-field[data-size] {
			--_h: 2.75rem;
		}
	}

	/* Invalid: the edge and the focus ring both carry the error colour. */
	.text-field[data-invalid] {
		--_edge: var(--_danger);
		--_ring: var(--_danger);
	}

	/*
	 * The edge, fill and halo change through the rules below, which follow the input inside, so the
	 * transition that animates them lives here with them.
	 */
	.text-field__control {
		transition-property: border-color, box-shadow, background-color;
		transition-duration: 150ms;
		transition-timing-function: cubic-bezier(0.2, 0, 0, 1);
	}

	/* Hover only where typing is possible: one step darker edge. */
	@media (hover: hover) {
		.text-field__control:hover:not(:has(input:disabled, input[readonly])) {
			--_edge: color-mix(in oklab, var(--_hairline), var(--_ink) 25%);
		}
		.text-field[data-invalid] .text-field__control:hover {
			--_edge: var(--_danger);
		}
	}

	/* Focus: a two-pixel edge in the accent (one border plus one ring), with a soft halo outside. */
	.text-field__control:has(input:focus-visible) {
		border-color: var(--_ring);
		box-shadow:
			0 0 0 1px var(--_ring),
			0 0 0 4px color-mix(in oklab, var(--_ring) 14%, transparent);
	}

	/* Read-only: a raised fill, full-strength text, still focusable and selectable. */
	.text-field__control:has(input[readonly]) {
		background-color: color-mix(in oklab, var(--_surface), var(--_ink) 4%);
	}

	/* Disabled: raised fill, faded, and not interactive. */
	.text-field__control:has(input:disabled) {
		background-color: color-mix(in oklab, var(--_surface), var(--_ink) 4%);
		opacity: 0.55;
		cursor: not-allowed;
	}

	/*
	 * Autofill: the browser paints its own fill on the input alone. Keep the input transparent and
	 * ink-coloured, and tint the whole shape instead, so the adornments share the autofilled look.
	 */
	.text-field__input:autofill {
		-webkit-text-fill-color: var(--_ink);
		transition: background-color 0s 86400s;
	}
	.text-field__control:has(input:autofill) {
		background-color: color-mix(in oklab, var(--_surface), var(--_accent) 6%);
	}

	/* An icon in an inline prefix needs the gap that text runs through. */
	.text-field__adornment--start:has(:global(svg)) {
		padding-inline-end: 0.25rem;
	}

	/*
	 * Attached adornments: fixed text (.com, kg, https://) in its own raised segment, one divider
	 * from the value, inside the same border and focus edge.
	 */
	.text-field[data-adornment='attached'] .text-field__control {
		overflow: hidden;
	}
	.text-field[data-adornment='attached'] .text-field__adornment {
		align-self: stretch;
		padding-inline: 0.75rem;
		background-color: color-mix(in oklab, var(--_surface), var(--_ink) 4%);
	}
	.text-field[data-adornment='attached'] .text-field__adornment--start {
		border-inline-end: 1px solid color-mix(in oklab, var(--_hairline) 50%, transparent);
	}
	.text-field[data-adornment='attached'] .text-field__adornment--end {
		border-inline-start: 1px solid color-mix(in oklab, var(--_hairline) 50%, transparent);
	}

	/*
	 * An icon you pass as an adornment is your markup, so its 16 px default sits in the components
	 * layer under :where(), and a size utility on the icon wins.
	 */
	@layer components {
		.text-field__adornment :global(:where(svg)) {
			width: 1rem;
			height: 1rem;
			flex: none;
		}
	}

	/* Forced colours drop shadows and repaint borders, so focus becomes a system-colour outline. */
	@media (forced-colors: active) {
		.text-field__control:has(input:focus-visible) {
			outline: 2px solid Highlight;
			outline-offset: 2px;
		}
	}
</style>
