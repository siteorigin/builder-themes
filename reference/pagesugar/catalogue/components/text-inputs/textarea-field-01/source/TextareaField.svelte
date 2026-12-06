<!--
	A multi-line plain-text field: a visible label with an optional Required or Optional marker, an
	optional hint (which states the limit when maxlength is set), a native <textarea> that opens at
	a set number of rows and resizes vertically by default, and a footer row under it holding a
	consumer-set error at the start edge and an optional footer snippet, such as a character
	counter, at the end edge. It is a plain native <textarea name>, so it submits with a form before
	any script runs; it never validates on its own.
-->
<script lang="ts" module>
	export type TextareaFieldSize = 'sm' | 'md';
	export type TextareaFieldResize = 'none' | 'vertical' | 'both';
	export type TextareaFieldRequiredIndicator = 'required' | 'optional' | 'none';
	/** What the footer snippet receives, so a counter can read the length without binding value. */
	export interface TextareaFieldFooterContext {
		/** Characters in the current value. */
		length: number;
		/** The maxlength prop, when set. */
		maxlength?: number;
	}
</script>

<script lang="ts">
	import type { Snippet } from 'svelte';
	import type { HTMLTextareaAttributes } from 'svelte/elements';

	type Passthrough = Omit<
		HTMLTextareaAttributes,
		| 'value'
		| 'id'
		| 'name'
		| 'rows'
		| 'required'
		| 'maxlength'
		| 'class'
		| 'children'
		| 'aria-invalid'
	>;

	interface Props extends Passthrough {
		/** Visible label. Always shown; the placeholder never stands in for it. */
		label: string;
		/** Bindable value. */
		value?: string;
		/** Form field name for native submission. */
		name?: string;
		/** Visible rows when the field opens, and the least it can be resized to. */
		rows?: number;
		/** Which way the person can drag the field's corner. */
		resize?: TextareaFieldResize;
		/** Native hard limit. The hint states it; for long text prefer a soft limit with a counter. */
		maxlength?: number;
		/** The sentence the hint adds when maxlength is set; false only when your footer states the limit. */
		limitHint?: ((max: number) => string) | false;
		/** Help text under the label, linked with aria-describedby. */
		hint?: string;
		/** Validation message from the consumer. Sets aria-invalid; the component never validates. */
		error?: string | null;
		/** Under the field at the end edge: a character counter or a formatting note. */
		footer?: Snippet<[TextareaFieldFooterContext]>;
		/** Native required attribute. Shows the Required marker unless requiredIndicator says otherwise. */
		required?: boolean;
		/** Which marker follows the label. Defaults to 'required' for required fields, otherwise 'none'. */
		requiredIndicator?: TextareaFieldRequiredIndicator;
		/** Marker text for required fields, for other languages. */
		requiredLabel?: string;
		/** Marker text for optional fields, for other languages. */
		optionalLabel?: string;
		/** Read before the error by screen readers only, for other languages. */
		errorPrefix?: string;
		/** sm for dense panels (13 px), md for forms (14 px); 16 px text on touch screens. */
		size?: TextareaFieldSize;
		/** Hold lines under the field for the error (true is one), so setting it moves nothing below. */
		reserveError?: boolean | number;
		/** Textarea id. Defaults to one generated per instance. */
		id?: string;
		/** Extra classes on the outer wrapper, for placement. */
		class?: string;
	}

	let {
		label,
		value = $bindable(),
		name,
		rows = 4,
		resize = 'vertical',
		maxlength,
		limitHint = (max: number) => `Up to ${max.toLocaleString('en-US')} characters.`,
		hint,
		error = null,
		footer,
		required = false,
		requiredIndicator,
		requiredLabel = 'Required',
		optionalLabel = 'Optional',
		errorPrefix = 'Error:',
		size = 'md',
		reserveError = false,
		id,
		class: className,
		...rest
	}: Props = $props();

	const uid = $props.id();
	const fieldId = $derived(id ?? `${uid}-textarea`);
	/* Hint, error and footer ids come from the instance, so a supplied id can never collide. */
	const hintId = `${uid}-hint`;
	const errorId = `${uid}-error`;
	const footerId = `${uid}-footer`;

	const invalid = $derived(!!error);
	const marker = $derived(requiredIndicator ?? (required ? 'required' : 'none'));
	const length = $derived(value?.length ?? 0);
	const limit = $derived(maxlength != null && limitHint ? limitHint(maxlength) : '');
	/* At the limit the browser stops accepting input, so the sentence that says why steps up a tone. */
	const full = $derived(maxlength != null && length >= maxlength);
	/* Lines held for the error: true is one; a number is for copy you know wraps. */
	const reserveLines = $derived(
		reserveError === true ? 1 : Math.max(0, Math.round(Number(reserveError) || 0))
	);
	const describedBy = $derived(
		[
			...new Set(
				[
					(hint || limit) && hintId,
					invalid && errorId,
					footer && footerId,
					...(rest['aria-describedby'] ?? '').split(/\s+/)
				].filter(Boolean)
			)
		].join(' ') || undefined
	);
</script>

<div
	class={['textarea-field min-w-0', className]}
	data-size={size}
	data-invalid={invalid ? '' : undefined}
	style:--_rows={Math.max(1, Math.round(rows))}
	style:--_reserve={reserveLines || undefined}
>
	<div class="grid gap-2">
		<div class="min-w-0">
			<label
				for={fieldId}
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
			{#if hint || limit}
				<p id={hintId} class="mt-1 text-[13px] leading-5 text-pretty break-words text-(--_muted)">
					{hint}{hint && limit ? ' ' : ''}{#if limit}<span
							class={[
								'tabular-nums transition-colors duration-150 ease-(--_ease) motion-reduce:transition-none',
								full && 'font-medium text-(--_ink)'
							]}>{limit}</span
						>{/if}
				</p>
			{/if}
		</div>

		<div class="min-w-0">
			<textarea
				{...rest}
				bind:value
				{name}
				{required}
				{maxlength}
				rows={Math.max(1, Math.round(rows))}
				id={fieldId}
				aria-describedby={describedBy}
				aria-invalid={invalid ? 'true' : undefined}
				class={[
					'textarea-field__input block w-full max-w-full min-w-0 border px-3 py-2 leading-normal',
					'min-h-(--_min-h) border-(--_edge) bg-(--_surface) text-(--_ink)',
					'placeholder:text-(--_placeholder) pointer-coarse:text-base',
					/* Colour only, so reduced motion keeps it: nothing moves. */
					'transition-[border-color,box-shadow,background-color] duration-150 ease-(--_ease)',
					/* Hover only where typing is possible: one step darker edge. */
					'hover:not-read-only:not-focus-visible:border-(--_edge-hover)',
					/* Focus: a two-pixel edge (border plus ring) and a soft halo. outline-hidden keeps
					   an outline in forced-colours mode, where shadows are dropped. */
					'focus-visible:border-(--_ring) focus-visible:shadow-(--_focus) focus-visible:outline-hidden',
					/* Read-only and disabled: a raised fill. Disabled also steps the value down to the
					   muted tone (not the placeholder's), quiets the edge and drops the grip. */
					'read-only:bg-(--_fill-raised) disabled:cursor-not-allowed disabled:resize-none',
					'disabled:border-(--_edge-disabled) disabled:text-(--_muted)',
					size === 'sm' ? 'rounded-md text-[13px]' : 'rounded-lg text-sm',
					resize === 'none' && 'resize-none',
					resize === 'vertical' && 'resize-y',
					resize === 'both' && 'resize'
				]}></textarea>

			{#if invalid || footer || reserveLines}
				<div class="mt-1 flex min-h-(--_footer-h) flex-wrap items-start gap-x-4">
					{#if invalid}
						<p
							id={errorId}
							class="flex min-w-0 flex-[1_1_12rem] items-start gap-1 text-[13px] leading-5 text-(--_danger)"
						>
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
					{/if}
					{#if footer}
						<div
							id={footerId}
							class="ms-auto min-w-0 text-end text-[13px] leading-5 text-pretty break-words text-(--_muted) tabular-nums"
						>
							{@render footer({ length, maxlength })}
						</div>
					{/if}
				</div>
			{/if}
		</div>
	</div>
</div>

<style>
	/* Public tokens: set --textarea-field-* on the field or any ancestor to retone it. */
	.textarea-field {
		--_accent: var(--textarea-field-accent, #18181b);
		--_danger: var(--textarea-field-danger, #b91c1c);
		--_ink: var(--textarea-field-ink, #18181b);
		--_muted: var(--textarea-field-muted, #52525b);
		--_placeholder: var(--textarea-field-placeholder, #71717a);
		/* 3:1 against white: the edge is the only thing marking an empty field (WCAG 1.4.11). */
		--_hairline: var(--textarea-field-hairline, rgb(0 0 0 / 0.44));
		--_surface: var(--textarea-field-surface, #ffffff);

		--_ease: cubic-bezier(0.2, 0, 0, 1);
		--_edge: var(--_hairline);
		--_edge-hover: color-mix(in oklab, var(--_hairline), var(--_ink) 25%);
		--_ring: var(--_accent);
		--_focus: 0 0 0 1px var(--_ring), 0 0 0 4px color-mix(in oklab, var(--_ring) 14%, transparent);
		--_fill-raised: color-mix(in oklab, var(--_surface), var(--_ink) 4%);
		--_edge-disabled: color-mix(in oklab, var(--_hairline) 45%, transparent);
		/*
		 * The least the field can be, in its own lines: rows of text plus the padding and the border.
		 * 1lh resolves on the textarea, so it follows the size and the touch-screen text step.
		 */
		--_min-h: calc(var(--_rows) * 1lh + 1rem + 2px);
		/* The footer row holds one 20 px line, or as many as reserveError asks for. */
		--_footer-h: calc(var(--_reserve, 1) * 1.25rem);
	}

	/* Invalid: the edge and the focus ring both carry the error colour. */
	.textarea-field[data-invalid] {
		--_edge: var(--_danger);
		--_edge-hover: var(--_danger);
		--_ring: var(--_danger);
	}

	/* No utility spells a scrollbar colour: a quiet one for long content, in the muted tone. */
	.textarea-field__input {
		scrollbar-color: color-mix(in oklab, var(--_muted) 45%, transparent) transparent;
	}
</style>
