<!--
	An on-or-off setting that takes effect at once: Email notifications, Show weekends, Dark mode.
	A <button role="switch"> with aria-checked, named by a visible <label> that never changes. Off is
	an outlined track with a muted thumb carrying a cross; on fills the track with the accent and the
	thumb carries a check, so the state reads in shape and position as well as colour. If the
	callback returns a promise, the switch moves at once, shows a spinner in the thumb while it
	waits, and moves back with a message if the save fails.
-->
<script lang="ts" module>
	export type SwitchSize = 'sm' | 'md';
	export type SwitchLabelPosition = 'start' | 'end';
	export type SwitchResult = { ok: boolean; message?: string };
</script>

<script lang="ts">
	interface Props {
		/** Current state. Bind it with bind:checked, or pass it with onCheckedChange. */
		checked?: boolean;
		/** The visible label and accessible name. Name the setting, not the action. */
		label: string;
		/** Help text under the label, read as the switch's description. */
		description?: string;
		/**
		 * Called with the new state after every flip. Return a promise to save asynchronously: the
		 * switch shows pending until it settles and moves back if it resolves { ok: false } or rejects.
		 */
		onCheckedChange?: (checked: boolean) => void | Promise<SwitchResult>;
		/** Shown when a save fails without a message of its own. */
		errorMessage?: string;
		/** Form field name. When set, a hidden input posts value while the switch is on. */
		name?: string;
		/** The value posted while on. */
		value?: string;
		/** Native disabled. The state still shows, dimmed, and the callback is not called. */
		disabled?: boolean;
		/** sm is a 36 × 20 track with 13 px text, md a 44 × 24 track with 14 px text. */
		size?: SwitchSize;
		/** start puts the label first and the switch on the end edge (a settings row); end leads with the switch. */
		labelPosition?: SwitchLabelPosition;
		/** Extra classes on the row, for placement. */
		class?: string;
	}

	let {
		checked = $bindable(false),
		label,
		description,
		onCheckedChange,
		errorMessage = 'That change was not saved, so the switch has moved back.',
		name,
		value = 'on',
		disabled = false,
		size = 'md',
		labelPosition = 'start',
		class: className
	}: Props = $props();

	const uid = $props.id();
	const ids = {
		control: `${uid}-control`,
		label: `${uid}-label`,
		description: `${uid}-description`,
		error: `${uid}-error`
	};

	/* An unnamed switch is invisible to assistive technology, so a blank label is a bug. */
	const text = $derived.by(() => {
		if (!label?.trim()) throw new Error('Switch: label is required and must not be blank.');
		return label;
	});

	let pending = $state(false);
	let error = $state('');
	/* Only the latest flip may settle the switch; a save that settles after unmount is ignored. */
	let attempt = 0;
	$effect(() => () => {
		attempt++;
	});

	function fail(previous: boolean, message?: string) {
		checked = previous;
		error = message?.trim() || errorMessage;
	}

	async function toggle() {
		if (disabled || pending) return;
		const previous = checked;
		const next = !previous;
		checked = next;
		error = '';

		let result: ReturnType<NonNullable<Props['onCheckedChange']>>;
		try {
			result = onCheckedChange?.(next);
			if (!result || typeof result.then !== 'function') return;
		} catch {
			fail(previous);
			return;
		}

		const current = ++attempt;
		pending = true;
		let outcome: SwitchResult | undefined;
		try {
			outcome = await result;
		} catch {
			outcome = { ok: false };
		}
		if (current !== attempt) return;
		pending = false;
		/* The parent set checked itself while the save ran; its value wins over a revert. */
		if (outcome?.ok || checked !== next) return;
		fail(previous, outcome?.message);
	}

	const describedBy = $derived(
		[error && ids.error, description && ids.description].filter(Boolean).join(' ') || undefined
	);
	const sm = $derived(size === 'sm');
</script>

<div
	class={[
		'switch flex items-start gap-3',
		labelPosition === 'end' && 'flex-row-reverse justify-end',
		className
	]}
>
	<div class={['min-w-0', labelPosition === 'start' && 'flex-1', !sm && 'pt-0.5']}>
		<!-- A <label> on the button: clicking it toggles, and it is the switch's whole name. -->
		<label
			id={ids.label}
			for={ids.control}
			class={[
				'switch__label block font-medium text-pretty break-words text-(--_ink) select-none',
				sm ? 'text-[13px] leading-5' : 'text-sm leading-5',
				disabled ? 'cursor-not-allowed opacity-50' : pending ? 'cursor-progress' : 'cursor-pointer'
			]}>{text}</label
		>
		<!-- Description and error share one cell, so a failed save never pushes the rows below. -->
		<div class={['grid max-w-[35em]', sm ? 'text-xs leading-4' : 'text-[13px] leading-5']}>
			{#if description}
				<p
					id={ids.description}
					class={[
						'col-start-1 row-start-1 text-pretty break-words text-(--_muted)',
						disabled && 'opacity-50',
						error && 'invisible'
					]}
				>
					{description}
				</p>
			{/if}
			<p
				id={ids.error}
				class="col-start-1 row-start-1 flex items-start gap-2 text-pretty break-words text-(--_error)"
				role="status"
				aria-atomic="true"
			>
				{#if error}
					<span class={['grid shrink-0 place-items-center', sm ? 'h-4' : 'h-5']} aria-hidden="true">
						<svg class={sm ? 'size-3' : 'size-3.5'} viewBox="0 0 14 14" fill="none">
							<circle cx="7" cy="7" r="5.75" stroke="currentColor" stroke-width="1.5" />
							<path
								d="M7 4.25v3.25"
								stroke="currentColor"
								stroke-width="1.5"
								stroke-linecap="round"
							/>
							<circle cx="7" cy="9.75" r=".875" fill="currentColor" />
						</svg>
					</span>
					<span>{error}</span>
				{/if}
			</p>
		</div>
	</div>

	<button
		id={ids.control}
		type="button"
		role="switch"
		aria-checked={checked ? 'true' : 'false'}
		aria-labelledby={ids.label}
		aria-describedby={describedBy}
		aria-busy={pending ? 'true' : undefined}
		aria-disabled={pending ? 'true' : undefined}
		{disabled}
		class={[
			'switch__track group relative inline-flex shrink-0 items-center rounded-full p-1',
			'bg-(--_fill) shadow-(--_edge)',
			'transition-[background-color,box-shadow] duration-150 ease-(--_ease) motion-reduce:transition-none',
			'outline-offset-2 outline-(--_accent) focus-visible:outline-2',
			/* An invisible box around the track brings the target to 44 px tall without moving the row. */
			'before:absolute before:-inset-x-2 before:-inset-y-3 before:content-[""]',
			sm ? 'h-5 w-9' : 'h-6 w-11',
			disabled ? 'cursor-not-allowed opacity-50' : pending ? 'cursor-progress' : 'cursor-pointer'
		]}
		onclick={toggle}
	>
		<span
			class={[
				'switch__thumb grid place-items-center rounded-full bg-(--_thumb) text-(--_glyph)',
				'transition-[translate,scale,background-color] duration-200 ease-(--_ease)',
				'group-active:scale-x-115 group-active:duration-[80ms]',
				'motion-reduce:transition-[background-color] motion-reduce:group-active:scale-x-100',
				sm
					? 'size-3 group-aria-checked:translate-x-4 rtl:group-aria-checked:-translate-x-4'
					: 'size-4 group-aria-checked:translate-x-5 rtl:group-aria-checked:-translate-x-5'
			]}
			aria-hidden="true"
		>
			{#if pending}
				<svg
					class={['switch__spinner', sm ? 'size-2.5' : 'size-3']}
					viewBox="0 0 12 12"
					fill="none"
				>
					<circle
						cx="6"
						cy="6"
						r="4.5"
						stroke="currentColor"
						stroke-opacity=".2"
						stroke-width="2"
					/>
					<path
						d="M6 1.5a4.5 4.5 0 0 1 4.5 4.5"
						stroke="currentColor"
						stroke-width="1.5"
						stroke-linecap="round"
					/>
				</svg>
			{:else if checked}
				<svg class={sm ? 'size-2' : 'size-2.5'} viewBox="0 0 10 10" fill="none">
					<path
						d="M2.25 5.25 4.25 7.25 7.75 3"
						stroke="currentColor"
						stroke-width="1.5"
						stroke-linecap="round"
						stroke-linejoin="round"
					/>
				</svg>
			{:else}
				<svg class={sm ? 'size-2' : 'size-2.5'} viewBox="0 0 10 10" fill="none">
					<path
						d="M3 3l4 4M7 3 3 7"
						stroke="currentColor"
						stroke-width="1.5"
						stroke-linecap="round"
					/>
				</svg>
			{/if}
		</span>
	</button>

	{#if name && checked && !disabled}
		<input type="hidden" {name} {value} />
	{/if}
</div>

<style>
	/* Public tokens: set --switch-* on the row or any ancestor to retone it. */
	.switch {
		--_accent: var(--switch-accent, #18181b);
		--_on-accent: var(--switch-on-accent, #ffffff);
		--_ink: var(--switch-ink, #18181b);
		--_muted: var(--switch-muted, #52525b);
		--_track: var(--switch-track, #71717a);
		--_hairline: var(--switch-hairline, #71717a);
		--_error: var(--switch-error, #b91c1c);

		--_ease: cubic-bezier(0.2, 0, 0, 1);
	}

	/*
	 * Each state fills these in; the utilities above only read them. Off is an outline at 4.5:1
	 * against white with a faint wash inside; on is a solid fill. Hover moves each one step.
	 */
	.switch__track[aria-checked='false'] {
		--_fill: color-mix(in oklab, var(--_track) 8%, transparent);
		--_fill-hover: color-mix(in oklab, var(--_track) 16%, transparent);
		--_edge: inset 0 0 0 1px var(--_hairline);
		--_thumb: var(--_track);
		--_glyph: var(--_on-accent);
	}

	.switch__track[aria-checked='true'] {
		--_fill: var(--_accent);
		--_fill-hover: color-mix(in oklab, var(--_accent) 86%, var(--_on-accent));
		--_edge: inset 0 0 0 1.5px var(--_accent);
		--_thumb: var(--_on-accent);
		--_glyph: var(--_accent);
	}

	/*
	 * Hovering the label hovers the track too, because a click there lands on the switch. A
	 * relation between two elements, so it lives here, inside the hover guard.
	 */
	@media (hover: hover) {
		.switch:has(.switch__label:hover) .switch__track:enabled:not([aria-busy]),
		.switch__track:enabled:not([aria-busy]):hover {
			--_fill: var(--_fill-hover);
		}
	}

	/* The thumb stretches toward its travel while pressed, from the side it rests on. */
	.switch__thumb {
		transform-origin: 0 50%;
	}
	.switch__track[aria-checked='true'] .switch__thumb,
	.switch__track:dir(rtl) .switch__thumb {
		transform-origin: 100% 50%;
	}
	.switch__track[aria-checked='true']:dir(rtl) .switch__thumb {
		transform-origin: 0 50%;
	}

	/* Disabled and pending switches neither stretch nor change tone. */
	.switch__track:disabled .switch__thumb,
	.switch__track[aria-busy] .switch__thumb {
		scale: 1;
	}

	/* A keyframe has no utility spelling. Under reduced motion the arc pulses instead of turning. */
	.switch__spinner {
		animation: switch-spin 0.8s linear infinite;
	}
	@media (prefers-reduced-motion: reduce) {
		.switch__spinner {
			animation: switch-pulse 1.6s ease-in-out infinite;
		}
	}
	@keyframes switch-spin {
		to {
			rotate: 360deg;
		}
	}
	@keyframes switch-pulse {
		50% {
			opacity: 0.4;
		}
	}

	/*
	 * Forced colours drop box-shadows and fills, which would erase the track and the thumb. Draw
	 * the track with a system border and paint the thumb in system colours.
	 */
	@media (forced-colors: active) {
		.switch__track {
			border: 1px solid ButtonText;
		}
		.switch__thumb {
			forced-color-adjust: none;
			background: ButtonText;
			color: ButtonFace;
		}
		.switch__track[aria-checked='true'] {
			background: Highlight;
		}
		.switch__track[aria-checked='true'] .switch__thumb {
			background: HighlightText;
			color: Highlight;
		}
		.switch__track:disabled .switch__thumb {
			background: GrayText;
		}
	}
</style>
