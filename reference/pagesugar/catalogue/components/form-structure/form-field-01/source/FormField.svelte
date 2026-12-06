<!--
	One form field in the GOV.UK order: label, hint, error, control, then an optional character
	count. It owns the ids and hands the control its id, aria-describedby (hint, then error, then the
	limit), aria-invalid (only while there is an error), required and the field's control styling,
	all through the `control` snippet. An error hangs a rule in the start gutter beside the whole
	field and adds a thicker edge, a mark and the words, so it never rests on colour alone and
	nothing inside the field moves sideways. It renders on the server and keeps no state of its
	own; only the count's announcement needs the browser.
-->
<script lang="ts">
	import type { Snippet } from 'svelte';
	import FieldCount from './parts/FieldCount.svelte';
	import FieldError from './parts/FieldError.svelte';
	import FieldHint from './parts/FieldHint.svelte';
	import FieldLabel from './parts/FieldLabel.svelte';
	import type {
		FormFieldControlAttributes,
		FormFieldCount,
		FormFieldCountMessages,
		FormFieldSize
	} from './types';

	interface Props {
		/** Visible label text: the question or the name of the value. */
		label: string;
		/** Guidance under the label. A snippet when it holds a link. */
		hint?: string | Snippet;
		/** The current validation message. Set, the field is invalid. */
		error?: string;
		/** Passes required to the control and shows requiredLabel. */
		required?: boolean;
		/** Marker shown after the label of a required field. Empty for none. */
		requiredLabel?: string;
		/** Marker shown after the label of a field that is not required, such as "(optional)". */
		optionalLabel?: string;
		/** The control's id. Generated per instance when omitted. */
		id?: string;
		/** Renders the control. Spread the attributes onto it. */
		control: Snippet<[FormFieldControlAttributes]>;
		/** Hide the label visually; it stays the control's accessible name. */
		labelHidden?: boolean;
		/** Wrap the label in an <h1> or <h2>, for a page that asks one question. */
		labelHeading?: 1 | 2;
		/** 'compact' sets 36 px controls and smaller text, for settings and dense panels. */
		size?: FormFieldSize;
		/** Read before the error by assistive technology. */
		errorPrefix?: string;
		/** Show the warning mark beside the error. */
		errorIcon?: boolean;
		/** Characters typed and the limit, for a count under the control. */
		count?: FormFieldCount;
		/** Show the count only once this many characters or fewer remain. */
		countThreshold?: number;
		/** The count's wording, for translation. */
		countMessages?: Partial<FormFieldCountMessages>;
		/** Extra classes for the field, such as a width. */
		class?: string;
	}

	let {
		label,
		hint,
		error,
		required = false,
		requiredLabel = '(required)',
		optionalLabel,
		id,
		control,
		labelHidden = false,
		labelHeading,
		size = 'default',
		errorPrefix = 'Error:',
		errorIcon = true,
		count,
		countThreshold,
		countMessages,
		class: className
	}: Props = $props();

	const uid = $props.id();

	const controlId = $derived(id || `${uid}-control`);
	const hintId = $derived(`${controlId}-hint`);
	const errorId = $derived(`${controlId}-error`);
	const limitId = $derived(`${controlId}-limit`);

	const hasHint = $derived(typeof hint === 'function' || Boolean(hint));
	const marker = $derived((required ? requiredLabel : optionalLabel) || undefined);
	/* With nothing visible above the control, the label leaves the flow so no gap is left behind. */
	const textBlock = $derived(!labelHidden || hasHint || Boolean(error));

	const plural = (n: number) => (n === 1 ? 'character' : 'characters');
	const messages = $derived<FormFieldCountMessages>({
		limit: countMessages?.limit ?? ((max) => `You can enter up to ${max} ${plural(max)}`),
		remaining: countMessages?.remaining ?? ((n) => `You have ${n} ${plural(n)} remaining`),
		over: countMessages?.over ?? ((n) => `You have ${n} ${plural(n)} too many`)
	});

	/*
	 * The control's styling travels with its attributes, so a plain <input {...attributes}> is
	 * finished. 16 px text on phones keeps iOS from zooming; 14 px from sm up. The edge is a real
	 * one-pixel border, so a textarea's scrollbar sits inside it; the error adds a second pixel as
	 * an inset shadow (see the style block), so the control's size never changes.
	 */
	const controlClass = $derived(
		[
			'form-field-control block w-full min-w-0 rounded-lg bg-(--_surface) px-3 py-2 text-(--_ink) placeholder:text-(--_placeholder)',
			'outline-offset-2 outline-(--_accent) focus-visible:outline-2 pointer-coarse:min-h-11',
			'disabled:cursor-not-allowed disabled:bg-(--_raised) disabled:text-(--_muted) [&[readonly]]:bg-(--_raised) [&:is(textarea)]:resize-y',
			/* 22 px lines, 8 px padding and the border make 40 px; compact's 18 px lines make 36 px. */
			size === 'compact'
				? 'text-base/[22px] sm:text-sm/[18px]'
				: 'text-base/[22px] sm:text-sm/[22px]'
		].join(' ')
	);

	const attributes = $derived<FormFieldControlAttributes>({
		id: controlId,
		'aria-describedby':
			[hasHint && hintId, error && errorId, count && limitId].filter(Boolean).join(' ') ||
			undefined,
		'aria-invalid': error ? 'true' : undefined,
		required,
		class: controlClass
	});
</script>

<div
	class={[
		'form-field relative grid min-w-0',
		labelHeading && !labelHidden ? 'gap-4' : 'gap-2',
		className
	]}
	data-invalid={error ? '' : undefined}
>
	{#if error}
		<!-- The error rule hangs in the gutter, so the field's own left edge never moves. -->
		<span
			class="pointer-events-none absolute inset-y-0 -start-3 w-0.5 rounded-full bg-(--_error)"
			aria-hidden="true"
		></span>
	{/if}
	{#if textBlock}
		<div class={['grid min-w-0', labelHeading && !labelHidden ? 'gap-2' : 'gap-1']}>
			{@render fieldLabel()}
			{#if hint}
				<FieldHint id={hintId} {hint} {size} />
			{/if}
			<FieldError id={errorId} message={error} prefix={errorPrefix} showIcon={errorIcon} {size} />
		</div>
	{:else}
		{@render fieldLabel()}
	{/if}
	{@render control(attributes)}
	{#if count}
		<FieldCount {limitId} {count} threshold={countThreshold} {messages} {size} />
	{/if}
</div>

{#snippet fieldLabel()}
	<FieldLabel
		for={controlId}
		text={label}
		{marker}
		hidden={labelHidden}
		heading={labelHeading}
		{size}
	/>
{/snippet}

<style>
	/* Public tokens: set --form-field-* on the field or any ancestor to retone it. */
	.form-field {
		--_accent: var(--form-field-accent, #18181b);
		--_ink: var(--form-field-ink, #18181b);
		--_muted: var(--form-field-muted, #52525b);
		--_hairline: var(--form-field-hairline, rgb(0 0 0 / 0.1));
		/* A control boundary, not a hairline: 3:1 against white. */
		--_border: var(--form-field-border, rgb(0 0 0 / 0.44));
		--_surface: var(--form-field-surface, #ffffff);
		--_error: var(--form-field-error, #b91c1c);
		--_color-scheme: var(--form-field-color-scheme, light);

		--_border-hover: color-mix(in oklab, var(--_border), var(--_ink) 40%);
		--_placeholder: color-mix(in oklab, var(--_muted) 82%, var(--_surface));
		--_raised: color-mix(in oklab, var(--_ink) 4%, var(--_surface));
	}

	/*
	 * The control is your markup, rendered by the snippet, so its edge sits in the components layer
	 * under :where(): a border or shadow utility you put on the control wins. The rules tie on
	 * specificity, so order decides, and the transition lives here with the states it animates.
	 */
	@layer components {
		.form-field :global(:where(.form-field-control)) {
			--_edge: var(--_border);
			--_inset: 0 0 #0000;
			border: 1px solid var(--_edge);
			box-shadow: var(--_inset);
			color-scheme: var(--_color-scheme);
			transition-property: border-color, box-shadow;
			transition-duration: 150ms;
			transition-timing-function: cubic-bezier(0.2, 0, 0, 1);
		}

		@media (hover: hover) {
			.form-field
				:global(
					:where(.form-field-control:hover:not(:disabled, [readonly], [aria-invalid='true']))
				) {
				--_edge: var(--_border-hover);
			}
		}

		.form-field :global(:where(.form-field-control:disabled)),
		.form-field :global(:where(.form-field-control[readonly])) {
			--_edge: var(--_hairline);
		}

		/* Invalid: a two-pixel edge in the error colour, the second pixel inset so the size holds.
		   Last, so it outranks the disabled and read-only edges. */
		.form-field :global(:where(.form-field-control[aria-invalid='true'])) {
			--_edge: var(--_error);
			--_inset: inset 0 0 0 1px var(--_error);
		}

		/* Autofill keeps the field's own fill and ink, tinted one step toward the accent. */
		.form-field :global(:where(.form-field-control:-webkit-autofill)) {
			-webkit-text-fill-color: var(--_ink);
			box-shadow:
				var(--_inset),
				inset 0 0 0 100vmax color-mix(in oklab, var(--_accent) 6%, var(--_surface));
		}
	}

	/*
	 * A drawn chevron in place of the platform's: two strokes painted with gradients, so it takes
	 * the muted token, at the end of the row in either direction. Outside the layer, because its
	 * end padding has to beat the control's own px-3.
	 */
	.form-field :global(select.form-field-control:not([multiple], [size])) {
		--_stroke:
			transparent calc(50% - 0.8px), var(--_muted) calc(50% - 0.8px),
			var(--_muted) calc(50% + 0.8px), transparent calc(50% + 0.8px);
		appearance: none;
		padding-inline-end: 2.25rem;
		background-image:
			linear-gradient(45deg, var(--_stroke)), linear-gradient(-45deg, var(--_stroke));
		background-repeat: no-repeat;
		background-size: 5px 5px;
		background-position:
			right 1.25rem center,
			right calc(1.25rem - 4.5px) center;
	}

	.form-field :global(select.form-field-control:not([multiple], [size]):dir(rtl)) {
		background-image:
			linear-gradient(45deg, var(--_stroke)), linear-gradient(-45deg, var(--_stroke));
		background-position:
			left calc(1.25rem - 4.5px) center,
			left 1.25rem center;
	}

	/*
	 * Forced colours keep the border but drop the inset pixel, so the invalid edge stays thick.
	 * Outside the layer, because its offset has to beat the control's outline-offset-2.
	 */
	@media (forced-colors: active) {
		.form-field :global(.form-field-control[aria-invalid='true']:not(:focus-visible)) {
			outline: 1px solid CanvasText;
			outline-offset: -2px;
		}
	}
</style>
