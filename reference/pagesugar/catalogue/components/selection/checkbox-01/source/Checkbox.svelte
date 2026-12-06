<!--
	One checkbox: a native input under a drawn box, a label, and an optional description and error.
	The box sits in a column one line tall, so it stays level with the label's first line however
	far the text wraps, and the label, description and error share one text edge beside it. The
	input stays a real form control (it posts name=value without JavaScript); only the indeterminate
	state needs the browser, since it is a DOM property, and the dash is drawn from the prop so the
	server render already shows it.
-->
<script lang="ts">
	import type { Snippet } from 'svelte';

	interface Props {
		/** Bindable checked state. */
		checked?: boolean;
		/** Bindable mixed state for a select-all row. Cleared when the visitor toggles. */
		indeterminate?: boolean;
		/** Visible label; clicking it toggles the box. */
		label: string;
		/** Help text under the label, outside the click target. A snippet when it holds a link. */
		description?: string | Snippet;
		/** Form field name. */
		name?: string;
		/** Submitted value. The browser sends 'on' when omitted. */
		value?: string;
		/** Native required. */
		required?: boolean;
		/** Native disabled. */
		disabled?: boolean;
		/** Validation message. Set, the input gets aria-invalid and the message joins its description. */
		error?: string;
		/** Read before the error by assistive technology. */
		errorPrefix?: string;
		/** 'sm' for dense rows and settings, 'md' for forms. */
		size?: 'sm' | 'md';
		/** The input's id. Generated per instance when omitted. */
		id?: string;
		/** Called with the new state after the visitor toggles. */
		onCheckedChange?: (checked: boolean) => void;
		/** Extra classes for the root, such as a width or a margin. */
		class?: string;
	}

	let {
		checked = $bindable(false),
		indeterminate = $bindable(false),
		label,
		description,
		name,
		value,
		required = false,
		disabled = false,
		error,
		errorPrefix = 'Error:',
		size = 'md',
		id,
		onCheckedChange,
		class: className
	}: Props = $props();

	const uid = $props.id();
	const inputId = $derived(id || `${uid}-input`);
	const descriptionId = $derived(`${inputId}-description`);
	const errorId = $derived(`${inputId}-error`);
	const hasDescription = $derived(typeof description === 'function' || Boolean(description));
	const describedBy = $derived(
		[hasDescription && descriptionId, error && errorId].filter(Boolean).join(' ') || undefined
	);

	let input: HTMLInputElement | undefined = $state();

	/* indeterminate is a property, not an attribute, so it can only be set in the browser. */
	$effect(() => {
		if (input) input.indeterminate = indeterminate;
	});

	/* bind:checked keeps the state in step through hydration and form resets; this reports a toggle. */
	function change(event: Event & { currentTarget: HTMLInputElement }) {
		checked = event.currentTarget.checked;
		indeterminate = false;
		onCheckedChange?.(checked);
	}

	const sm = $derived(size === 'sm');

	/*
	 * The box's tone, one class set per state so no two variants fight over a property. Checked
	 * follows the input through peer-checked, so it is right before hydration too; indeterminate
	 * and disabled come from props.
	 */
	const boxTone = $derived(
		disabled
			? indeterminate
				? 'border-transparent bg-(--_disabled-fill)'
				: 'border-(--_hairline) bg-(--_raised) peer-checked:border-transparent peer-checked:bg-(--_disabled-fill)'
			: indeterminate
				? 'border-(--_fill) bg-(--_fill)'
				: [
						error
							? 'border-(--_error) bg-(--_surface) shadow-(--_error-edge)'
							: 'border-(--_edge) bg-(--_box)',
						'peer-checked:border-(--_fill) peer-checked:bg-(--_fill) peer-checked:shadow-none'
					].join(' ')
	);
</script>

<div
	class={[
		'checkbox grid grid-cols-[auto_minmax(0,1fr)] text-start',
		sm ? 'gap-x-2 text-sm/5' : 'gap-x-3 text-base/6',
		className
	]}
	data-disabled={disabled ? '' : undefined}
>
	<!-- One line tall, so the box centres on the label's first line. -->
	<span class="checkbox__control relative grid h-lh place-items-center">
		<input
			bind:this={input}
			id={inputId}
			type="checkbox"
			class={[
				'checkbox__input peer absolute m-0 cursor-pointer appearance-none opacity-0 disabled:cursor-not-allowed',
				/*
				 * The hit area outgrows the drawn box: 24 px or more, and 44 px or more on a coarse
				 * pointer, where it grows into the start gutter and stops at the text column.
				 */
				'-inset-1 pointer-coarse:-inset-y-3',
				sm
					? 'pointer-coarse:-start-5 pointer-coarse:-end-2'
					: 'pointer-coarse:-start-4 pointer-coarse:-end-3'
			]}
			bind:checked
			{name}
			{value}
			{required}
			{disabled}
			aria-describedby={describedBy}
			aria-invalid={error ? 'true' : undefined}
			data-indeterminate={indeterminate ? '' : undefined}
			onchange={change}
		/>
		<span
			class={[
				'checkbox__box col-start-1 row-start-1 rounded-sm border',
				sm ? 'size-4' : 'size-4.5',
				boxTone,
				'outline-offset-2 outline-(--_accent) peer-focus-visible:outline-2',
				'transition-[background-color,border-color,box-shadow,scale] duration-150 ease-(--_ease)',
				/* The press lands in 80 ms; the release and every tone change take 150. */
				!disabled && 'peer-active:duration-[80ms]',
				!disabled && 'peer-active:scale-90 motion-reduce:peer-active:scale-100',
				'motion-reduce:transition-none'
			]}
			aria-hidden="true"
		></span>
		<svg
			class={[
				'checkbox__mark pointer-events-none col-start-1 row-start-1',
				sm ? 'size-4' : 'size-4.5',
				disabled ? 'text-(--_surface)' : 'text-(--_on-accent)',
				indeterminate
					? 'opacity-100'
					: 'scale-50 opacity-0 peer-checked:scale-100 peer-checked:opacity-100 motion-reduce:scale-100',
				'transition-[opacity,scale] duration-150 ease-(--_ease)'
			]}
			viewBox="0 0 16 16"
			fill="none"
			stroke="currentColor"
			stroke-width="2"
			stroke-linecap="round"
			stroke-linejoin="round"
			aria-hidden="true"
		>
			{#if indeterminate}
				<path d="M4.5 8h7" />
			{:else}
				<path d="M4 8.25 6.75 11 12 5" />
			{/if}
		</svg>
	</span>

	<label
		for={inputId}
		class={[
			'checkbox__label text-pretty break-words',
			'font-medium',
			disabled ? 'cursor-not-allowed text-(--_muted)' : 'cursor-pointer text-(--_ink)'
		]}
	>
		{label}
	</label>

	{#if hasDescription}
		<div
			id={descriptionId}
			class={[
				'checkbox__description col-start-2 mt-1 text-pretty break-words',
				disabled ? 'text-(--_faint)' : 'text-(--_muted)',
				sm ? 'text-xs/4' : 'text-sm/5'
			]}
		>
			{#if typeof description === 'function'}
				{@render description()}
			{:else}
				{description}
			{/if}
		</div>
	{/if}

	{#if error}
		<p
			id={errorId}
			class={[
				'checkbox__error col-start-2 mt-1 flex gap-2 font-medium text-(--_error)',
				sm ? 'text-xs/4' : 'text-sm/5'
			]}
		>
			<span class="grid h-lh shrink-0 place-items-center" aria-hidden="true">
				<svg
					class={sm ? 'size-3.5' : 'size-4'}
					viewBox="0 0 16 16"
					fill="none"
					stroke="currentColor"
					stroke-width="1.75"
					stroke-linecap="round"
					stroke-linejoin="round"
				>
					<circle cx="8" cy="8" r="6.25" />
					<path d="M8 4.75v3.75" />
					<path d="M8 11.25h.01" />
				</svg>
			</span>
			<span class="min-w-0 text-pretty break-words">
				<span class="sr-only">{errorPrefix}</span>
				{error}
			</span>
		</p>
	{/if}
</div>

<style>
	/* Public tokens: set --checkbox-* on the checkbox or any ancestor to retone it. */
	.checkbox {
		--_accent: var(--checkbox-accent, #18181b);
		--_on-accent: var(--checkbox-on-accent, #ffffff);
		--_ink: var(--checkbox-ink, #18181b);
		--_muted: var(--checkbox-muted, #52525b);
		/* The disabled box's edge: lighter than the border, still enough to find the box. */
		--_hairline: var(--checkbox-hairline, rgb(0 0 0 / 0.24));
		/* A control boundary, not a hairline: 3:1 against white. */
		--_border: var(--checkbox-border, rgb(0 0 0 / 0.44));
		--_surface: var(--checkbox-surface, #ffffff);
		--_error: var(--checkbox-error, #b91c1c);

		/* Formulas: hover and disabled tones mixed from the tokens, so a retone carries them. */
		--_edge: var(--_border);
		--_box: var(--_surface);
		--_fill: var(--_accent);
		--_raised: color-mix(in oklab, var(--_ink) 4%, var(--_surface));
		/* Disabled: a fill part-way to the page, and help text a step below its label. */
		--_disabled-fill: color-mix(in oklab, var(--_ink) 28%, var(--_surface));
		--_faint: color-mix(in oklab, var(--_muted) 78%, var(--_surface));
		--_error-edge: inset 0 0 0 1px var(--_error);
		--_ease: cubic-bezier(0.2, 0, 0, 1);
	}

	/*
	 * Hover darkens the edge, or the fill once checked, whether the pointer is on the box or the
	 * label: both toggle it. A relation between siblings, so it lives here, inside the hover guard.
	 */
	@media (hover: hover) {
		.checkbox:not([data-disabled]):has(.checkbox__input:hover, .checkbox__label:hover) {
			--_edge: color-mix(in oklab, var(--_border), var(--_ink) 70%);
			--_box: var(--_raised);
			--_fill: color-mix(in oklab, var(--_accent) 90%, var(--_surface));
		}
	}

	/* Help text is consumer content: links in it read as links and keep their own focus ring. */
	@layer components {
		.checkbox__description :global(:where(a)) {
			color: var(--_ink);
			font-weight: 500;
			text-decoration-line: underline;
			text-decoration-thickness: 1px;
			text-underline-offset: 3px;
			text-decoration-color: color-mix(in oklab, var(--_ink) 35%, transparent);
			border-radius: 2px;
			transition: text-decoration-color 150ms var(--_ease);
		}

		.checkbox__description :global(:where(a:focus-visible)) {
			outline: 2px solid var(--_accent);
			outline-offset: 2px;
		}

		@media (hover: hover) {
			.checkbox__description :global(:where(a:hover)) {
				text-decoration-color: currentColor;
			}
		}
	}

	/* Forced colours drop the drawn fill; paint a checked or mixed box in system colours instead. */
	@media (forced-colors: active) {
		.checkbox__box {
			border-color: CanvasText;
		}

		.checkbox__input:is(:checked, [data-indeterminate]) + .checkbox__box {
			forced-color-adjust: none;
			border-color: Highlight;
			background-color: Highlight;
		}

		/* Adjustment is off on that box, so its focus ring needs a system colour of its own. */
		.checkbox__input:focus-visible + .checkbox__box {
			outline-color: CanvasText;
		}

		.checkbox__input:is(:checked, [data-indeterminate]) ~ .checkbox__mark {
			forced-color-adjust: none;
			color: HighlightText;
		}

		.checkbox__input:disabled + .checkbox__box,
		.checkbox__input:disabled:is(:checked, [data-indeterminate]) + .checkbox__box {
			border-color: GrayText;
			background-color: Canvas;
		}

		.checkbox__input:disabled ~ .checkbox__mark,
		.checkbox[data-disabled] :is(.checkbox__label, .checkbox__description) {
			color: GrayText;
		}
	}
</style>
