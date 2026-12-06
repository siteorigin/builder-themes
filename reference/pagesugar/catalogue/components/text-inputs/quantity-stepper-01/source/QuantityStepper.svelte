<!--
	A quantity stepper: a decrease button, a directly editable whole number and an increase button
	joined into one shape, with an optional line under it: a hint in range, the bound's reason once a
	bound is reached, and the allowed range while a typed number is outside it.
	The value is an APG spinbutton (arrows, Page Up and Down, Home and End). Typing is free until
	the field is left or Enter is pressed, then the number is clamped and committed once. The
	buttons stay in the tab order and use aria-disabled at a bound, so focus is never lost and the
	reason is read with them. It holds no stock or cart logic; limits come from the consumer.
-->
<script lang="ts" module>
	export type QuantityStepperSize = 'sm' | 'md';
	export type QuantityStepperLabelVisibility = 'visible' | 'hidden';
	export type QuantityStepperButtonStyle = 'outline' | 'filled';
</script>

<script lang="ts">
	interface Props {
		/** Accessible label, such as 'Quantity' or 'Guests'. */
		label: string;
		/** Bindable whole number. */
		value: number;
		/** Lowest value. */
		min?: number;
		/** Highest value. Omitted, there is no upper bound. */
		max?: number;
		/** How far one press, or one arrow key, moves the value. */
		step?: number;
		/** Called once per committed change: a press, a key, or a typed value on blur or Enter. */
		onChange?: (value: number) => void;
		/** Shown, and announced, once the value reaches max: 'Limit 5 per order'. */
		maxMessage?: string;
		/** Shown, and announced, once the value reaches min: 'At least 1 adult per booking'. */
		minMessage?: string;
		/** Shown under the control while the value is in range: '1 to 10 seats per change'. */
		hint?: string;
		/** Shown while a typed number is outside the bounds. Defaults to 'Enter a number from 1 to 10'. */
		rangeMessage?: string;
		/** Announced when pending starts. */
		pendingLabel?: string;
		/** sm 32 px, md 40 px tall; both 44 px on touch screens. */
		size?: QuantityStepperSize;
		/** 'hidden' keeps the label for screen readers only, for a cart row that names the item. */
		labelVisibility?: QuantityStepperLabelVisibility;
		/** 'outline' divides the buttons from the value with hairlines; 'filled' tints them. */
		buttonStyle?: QuantityStepperButtonStyle;
		/** Names the buttons: 'Decrease quantity of Linen shirt'. */
		itemName?: string;
		/** Full name for the decrease button, replacing the one built from label and itemName. */
		decreaseLabel?: string;
		/** Full name for the increase button, replacing the one built from label and itemName. */
		increaseLabel?: string;
		/** Spoken form of the value: (n) => `${n} tickets`. */
		valueText?: (value: number) => string;
		/** Form field name, so the value submits with a form. */
		name?: string;
		/** Takes the whole control out of use and out of the tab order. */
		disabled?: boolean;
		/** Your update is in flight: the value and buttons hold, still focusable. */
		pending?: boolean;
		/** Input id. Defaults to one generated per instance. */
		id?: string;
		/** Extra classes on the outer wrapper, for placement. */
		class?: string;
	}

	let {
		label,
		value = $bindable(),
		min = 0,
		max,
		step = 1,
		onChange,
		maxMessage,
		minMessage,
		hint,
		rangeMessage,
		pendingLabel = 'Updating',
		size = 'md',
		labelVisibility = 'visible',
		buttonStyle = 'outline',
		itemName,
		decreaseLabel,
		increaseLabel,
		valueText,
		name,
		disabled = false,
		pending = false,
		id,
		class: className
	}: Props = $props();

	const uid = $props.id();
	const inputId = $derived(id ?? `${uid}-input`);
	const labelId = `${uid}-label`;
	const minId = `${uid}-min`;
	const maxId = `${uid}-max`;
	const hintId = `${uid}-hint`;
	const rangeId = `${uid}-range`;

	/* Bounds and step are whole, finite numbers whatever is passed; a max below min becomes min. */
	const LIMIT = Number.MAX_SAFE_INTEGER;
	const whole = (n: number | undefined, fallback: number) =>
		typeof n === 'number' && Number.isFinite(n)
			? Math.min(LIMIT, Math.max(-LIMIT, Math.round(n)))
			: fallback;
	const lower = $derived(whole(min, 0));
	const hasMax = $derived(typeof max === 'number' && Number.isFinite(max));
	const upper = $derived(hasMax ? Math.max(lower, whole(max, LIMIT)) : LIMIT);
	const stepSize = $derived(Math.max(1, Math.abs(whole(step, 1))));
	const clamp = (n: number) => Math.min(upper, Math.max(lower, Math.round(n)));
	/* The committed value, read as a whole number inside the bounds even if it was passed otherwise. */
	const current = $derived(clamp(whole(value, lower)));

	/* What the field shows. It follows value, and holds the typing until it is committed. */
	let draft = $derived(String(current));
	/* A long run of digits saturates at the safe limit instead of becoming Infinity. */
	const typed = $derived(/^-?\d+$/.test(draft) ? whole(Number(draft), 0) : null);
	/* The number the bounds, the message and aria-valuenow describe: the typing while there is one. */
	const shown = $derived(typed ?? current);
	const atMin = $derived(shown <= lower);
	const atMax = $derived(shown >= upper);
	const outOfRange = $derived(typed !== null && typed !== clamp(typed));
	const locked = $derived(disabled || pending);

	/* The field holds the longest bound in tabular digits, so 9 to 10 moves nothing. */
	const digits = $derived(Math.max(2, String(lower).length, hasMax ? String(upper).length : 3));

	/* 'Increase quantity of Linen shirt', and 'by 5' when a press moves more than one. */
	const lowerFirst = (text: string) => text.charAt(0).toLocaleLowerCase() + text.slice(1);
	const of = $derived(
		`${itemName ? ` of ${itemName}` : ''}${stepSize > 1 ? ` by ${stepSize}` : ''}`
	);
	const decreaseName = $derived(decreaseLabel ?? `Decrease ${lowerFirst(label)}${of}`);
	const increaseName = $derived(increaseLabel ?? `Increase ${lowerFirst(label)}${of}`);

	/*
	 * The buttons are square end caps of one shape: hover and press tone the fill (never opacity),
	 * and at a bound or while pending they stay focusable but read as out of reach.
	 */
	const button = $derived([
		'quantity-stepper__button grid w-(--_h) flex-none place-items-center text-(--_ink)',
		'transition-[background-color,color] duration-[120ms] ease-(--_ease) motion-reduce:transition-none',
		'hover:not-aria-disabled:enabled:bg-(--_fill-hover) active:not-aria-disabled:enabled:bg-(--_fill-press)',
		'aria-disabled:text-(--_ink-faint) disabled:text-(--_ink-faint) disabled:cursor-not-allowed',
		pending ? 'aria-disabled:cursor-progress' : 'aria-disabled:cursor-not-allowed',
		/* Focus draws the whole shape's edge (in the style block) and tints this end cap. */
		'focus-visible:bg-(--_fill-press) focus-visible:outline-hidden',
		'forced-colors:focus-visible:outline-2 forced-colors:focus-visible:-outline-offset-2',
		'forced-colors:aria-disabled:text-[GrayText]',
		buttonStyle === 'filled' ? 'bg-(--_fill)' : 'border-(--_divider)'
	]);

	const rangeText = $derived(
		rangeMessage ?? (hasMax ? `Enter a number from ${lower} to ${upper}` : `Enter ${lower} or more`)
	);
	/*
	 * One line under the control says one thing at a time: the bound's reason at a bound (in the
	 * danger colour while a typed number is past it), the range while a typed number is outside it
	 * and the bound has no message, otherwise the hint.
	 */
	const active = $derived.by(() => {
		if (atMax && maxMessage) return 'max';
		if (atMin && minMessage) return 'min';
		if (outOfRange) return 'range';
		return hint ? 'hint' : null;
	});
	/* A button out of reach at a bound is described by that bound's reason. */
	const minActive = $derived(active === 'min');
	const maxActive = $derived(active === 'max');
	const ids = $derived({ max: maxId, min: minId, range: rangeId, hint: hintId });
	/* The line is reserved whenever it can hold something, so reaching a bound moves nothing. */
	const reserved = $derived(!!(hint || minMessage || maxMessage));
	const describedBy = $derived(active ? ids[active] : undefined);

	/* Polite announcements for changes made away from the field, where the value is not read. */
	let announcement = $state('');
	function announce(next: number, withValue: boolean, corrected = false) {
		const bound =
			next >= upper && maxMessage
				? maxMessage
				: next <= lower && minMessage
					? minMessage
					: corrected
						? rangeText
						: '';
		const spoken = withValue ? (valueText?.(next) ?? String(next)) : '';
		announcement = [spoken, bound].filter(Boolean).join('. ');
	}

	/* Pending replaces the glyph of the button last pressed with a spinner, and is announced once. */
	let lastDirection: -1 | 1 = $state(1);
	let wasPending = false;
	$effect(() => {
		if (pending && !wasPending) announcement = pendingLabel;
		wasPending = pending;
	});

	/** Clamp, store and report one change. Returns the stored value. */
	function commit(next: number, withValue: boolean) {
		const clamped = clamp(next);
		if (clamped !== value) {
			value = clamped;
			onChange?.(clamped);
			announce(clamped, withValue);
		}
		draft = String(clamped);
		return clamped;
	}

	function stepBy(delta: number, withValue: boolean) {
		if (locked) return;
		commit(shown + delta, withValue);
	}

	function press(direction: -1 | 1) {
		if (locked || (direction < 0 ? atMin : atMax)) return;
		lastDirection = direction;
		stepBy(direction * stepSize, true);
	}

	function onkeydown(event: KeyboardEvent) {
		if (event.altKey || event.ctrlKey || event.metaKey || event.isComposing || composing) return;
		const moves: Record<string, () => void> = {
			ArrowUp: () => stepBy(stepSize, false),
			ArrowDown: () => stepBy(-stepSize, false),
			PageUp: () => stepBy(stepSize * 10, false),
			PageDown: () => stepBy(-stepSize * 10, false),
			Home: () => !locked && commit(lower, false),
			End: () => !locked && hasMax && commit(upper, false),
			Enter: () => settle()
		};
		const move = moves[event.key];
		if (!move) return;
		/* Enter commits the typing and still submits the form the field is in. */
		if (event.key !== 'Enter') event.preventDefault();
		move();
	}

	/*
	 * An edit that would not read as a whole number (a decimal point, a letter, a second minus) is
	 * refused rather than stripped, so a pasted 1.5 never becomes 15 and -2 still clamps to min.
	 * IME composition is left alone until it ends.
	 */
	let composing = false;
	function accept(field: HTMLInputElement) {
		const text = field.value.trim();
		if (/^-?\d*$/.test(text)) draft = text;
		else field.value = draft;
	}
	function oninput(event: Event & { currentTarget: HTMLInputElement }) {
		if (composing) return;
		accept(event.currentTarget);
	}
	function oncompositionstart() {
		composing = true;
	}
	function oncompositionend(event: CompositionEvent & { currentTarget: HTMLInputElement }) {
		composing = false;
		accept(event.currentTarget);
	}

	/*
	 * Leaving the field commits the typing; an empty field or a lone minus goes back to the value.
	 * While pending or disabled nothing commits, and the field shows the value again.
	 */
	function settle() {
		if (locked || typed === null) {
			draft = String(current);
			return;
		}
		/* A typed number outside the bounds is corrected, and the correction is said aloud. */
		const corrected = typed !== clamp(typed);
		const next = commit(typed, false);
		if (corrected) announce(next, true, true);
	}
</script>

{#snippet glyph(direction: -1 | 1)}
	{#if pending && direction === lastDirection}
		<svg
			class={[
				'animate-spin text-(--_ink) motion-reduce:animate-none',
				size === 'sm' ? 'size-3.5' : 'size-4'
			]}
			viewBox="0 0 16 16"
			fill="none"
			aria-hidden="true"
		>
			<circle
				cx="8"
				cy="8"
				r="5.75"
				stroke="currentColor"
				stroke-opacity="0.25"
				stroke-width="1.75"
			/>
			<path
				d="M13.75 8A5.75 5.75 0 0 0 8 2.25"
				stroke="currentColor"
				stroke-width="1.75"
				stroke-linecap="round"
			/>
		</svg>
	{:else}
		<svg
			class={['quantity-stepper__glyph', size === 'sm' ? 'size-3.5' : 'size-4']}
			viewBox="0 0 16 16"
			fill="none"
			aria-hidden="true"
		>
			<path d="M3.5 8h9" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" />
			{#if direction > 0}
				<path d="M8 3.5v9" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" />
			{/if}
		</svg>
	{/if}
{/snippet}

<div
	class={['quantity-stepper grid min-w-0 justify-items-start gap-2', className]}
	data-size={size}
	data-style={buttonStyle}
	data-invalid={outOfRange ? '' : undefined}
	data-pending={pending ? '' : undefined}
	style:--_digits={digits}
>
	<label
		id={labelId}
		for={inputId}
		class={[
			'leading-5 font-medium text-pretty break-words text-(--_ink)',
			size === 'sm' ? 'text-[13px]' : 'text-sm',
			labelVisibility === 'hidden' && 'sr-only'
		]}>{label}</label
	>

	<div
		class="quantity-stepper__control flex h-(--_h) items-stretch overflow-hidden rounded-(--_radius) border border-(--_edge) bg-(--_surface)"
	>
		<button
			type="button"
			class={[button, 'rounded-s-(--_inner-radius)', buttonStyle === 'outline' && 'border-e']}
			aria-label={decreaseName}
			aria-controls={inputId}
			aria-describedby={minActive ? minId : undefined}
			aria-disabled={!disabled && (pending || atMin) ? 'true' : undefined}
			{disabled}
			onclick={() => press(-1)}
		>
			{@render glyph(-1)}
		</button>
		<input
			id={inputId}
			type="text"
			role="spinbutton"
			inputmode={lower < 0 ? 'text' : 'numeric'}
			autocomplete="off"
			spellcheck="false"
			enterkeyhint="done"
			{name}
			value={draft}
			{disabled}
			readonly={pending}
			aria-valuenow={shown}
			aria-valuemin={lower}
			aria-valuemax={hasMax ? upper : undefined}
			aria-valuetext={valueText?.(shown)}
			aria-invalid={outOfRange ? 'true' : undefined}
			aria-busy={pending ? 'true' : undefined}
			aria-describedby={describedBy}
			class={[
				'quantity-stepper__input w-(--_field) min-w-0 bg-transparent text-center font-semibold tabular-nums outline-none',
				'text-(--_value)',
				/* The number is the control's focal point; 16 px and up also keeps iOS from zooming. */
				size === 'sm' ? 'text-sm pointer-coarse:text-base' : 'text-lg'
			]}
			{oninput}
			{onkeydown}
			{oncompositionstart}
			{oncompositionend}
			onblur={settle}
		/>
		<button
			type="button"
			class={[button, 'rounded-e-(--_inner-radius)', buttonStyle === 'outline' && 'border-s']}
			aria-label={increaseName}
			aria-controls={inputId}
			aria-describedby={maxActive ? maxId : undefined}
			aria-disabled={!disabled && (pending || atMax) ? 'true' : undefined}
			{disabled}
			onclick={() => press(1)}
		>
			{@render glyph(1)}
		</button>
	</div>

	{#if reserved || active}
		<!-- Every message shares one cell, so the line holds its height whichever one is showing. -->
		<div class="grid text-[13px] leading-5">
			{#if hint}
				<p
					id={hintId}
					class={[
						'col-start-1 row-start-1 text-pretty break-words text-(--_muted)',
						active !== 'hint' && 'invisible'
					]}
				>
					{hint}
				</p>
			{/if}
			{#each [['min', minMessage], ['max', maxMessage], ['range', reserved || active === 'range' ? rangeText : undefined]] as const as [kind, text] (kind)}
				{#if text}
					<p
						id={ids[kind]}
						class={[
							'col-start-1 row-start-1 flex items-start gap-1 text-(--_message)',
							active !== kind && 'invisible'
						]}
					>
						{@render mark()}<span class="min-w-0 text-pretty break-words">{text}</span>
					</p>
				{/if}
			{/each}
		</div>
	{/if}

	<span class="sr-only" role="status">{announcement}</span>
</div>

{#snippet mark()}
	<span class="grid h-lh shrink-0 place-items-center" aria-hidden="true">
		<svg class="size-3.5" viewBox="0 0 16 16" fill="none">
			<circle cx="8" cy="8" r="6.25" stroke="currentColor" stroke-width="1.5" />
			<path d="M8 7.25v3.5" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" />
			<circle cx="8" cy="5" r="1" fill="currentColor" />
		</svg>
	</span>
{/snippet}

<style>
	/* Public tokens: set --quantity-stepper-* on the stepper or any ancestor to retone it. */
	.quantity-stepper {
		--_accent: var(--quantity-stepper-accent, #18181b);
		--_ink: var(--quantity-stepper-ink, #18181b);
		--_muted: var(--quantity-stepper-muted, #52525b);
		/* 3:1 against white: the edge is what marks the field (WCAG 1.4.11). */
		--_hairline: var(--quantity-stepper-hairline, rgb(0 0 0 / 0.44));
		--_surface: var(--quantity-stepper-surface, #ffffff);
		--_danger: var(--quantity-stepper-danger, #b91c1c);

		/* Height per size; the buttons are square, so it is their width too. */
		--_h: 2.5rem;
		--_radius: 0.5rem;
		/* Inner corners share the shape's centre: the outer radius less its one-pixel edge. */
		--_inner-radius: calc(var(--_radius) - 1px);
		/* Tabular digits are 1ch wide each, plus the field's own inline padding. */
		--_field: calc(var(--_digits) * 1ch + 1.5rem);
		--_edge: var(--_hairline);
		--_ring: var(--_accent);
		--_value: var(--_ink);
		--_message: var(--_muted);
		--_divider: color-mix(in oklab, var(--_hairline) 45%, transparent);
		--_ink-faint: color-mix(in oklab, var(--_ink) 32%, var(--_surface));
		--_fill: color-mix(in oklab, var(--_surface), var(--_ink) 5%);
		--_fill-hover: color-mix(in oklab, var(--_surface), var(--_accent) 7%);
		--_fill-press: color-mix(in oklab, var(--_surface), var(--_accent) 12%);
		--_ease: cubic-bezier(0.2, 0, 0, 1);
	}
	.quantity-stepper[data-size='sm'] {
		--_h: 2rem;
		--_radius: 0.375rem;
	}
	@media (pointer: coarse) {
		/* The edge sits outside the targets: 44 px buttons and field inside a 46 px shape. */
		.quantity-stepper[data-size] {
			--_h: calc(2.75rem + 2px);
		}
	}
	.quantity-stepper[data-style='filled'] {
		--_fill-hover: color-mix(in oklab, var(--_surface), var(--_accent) 11%);
		--_fill-press: color-mix(in oklab, var(--_surface), var(--_accent) 16%);
	}

	/* A typed value outside the bounds: the edge, ring and message carry the danger colour. */
	.quantity-stepper[data-invalid] {
		--_edge: var(--_danger);
		--_ring: var(--_danger);
		--_message: var(--_danger);
	}
	.quantity-stepper[data-pending] {
		--_value: var(--_muted);
	}

	/*
	 * The press shrinks the glyph inside an enabled button: a relation between two elements, so
	 * its transition and reduced-motion override live here together.
	 */
	.quantity-stepper__glyph {
		transition: scale 80ms var(--_ease);
	}
	.quantity-stepper__button:not([aria-disabled], :disabled):active .quantity-stepper__glyph {
		scale: 0.86;
	}
	@media (prefers-reduced-motion: reduce) {
		.quantity-stepper__glyph {
			transition: none;
		}
		.quantity-stepper__button:not([aria-disabled], :disabled):active .quantity-stepper__glyph {
			scale: none;
		}
	}

	/*
	 * Focus anywhere in the shape draws a two-pixel edge round all of it, with a soft halo; a
	 * focused button also tints its own end cap, so the edge and the part it belongs to read as one.
	 */
	.quantity-stepper__control {
		transition-property: border-color, box-shadow;
		transition-duration: 150ms;
		transition-timing-function: var(--_ease);
	}
	.quantity-stepper__control:has(input:focus-visible, button:focus-visible) {
		border-color: var(--_ring);
		box-shadow:
			0 0 0 1px var(--_ring),
			0 0 0 4px color-mix(in oklab, var(--_ring) 14%, transparent);
	}
	@media (prefers-reduced-motion: reduce) {
		.quantity-stepper__control {
			transition: none;
		}
	}

	/* Disabled: faded and inert as one piece. */
	.quantity-stepper__control:has(input:disabled) {
		opacity: 0.55;
		cursor: not-allowed;
	}

	@media (forced-colors: active) {
		.quantity-stepper__control:has(input:focus-visible) {
			outline: 2px solid Highlight;
			outline-offset: 2px;
		}
	}
</style>
