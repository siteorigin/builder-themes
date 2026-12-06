<!--
	A password field: a visible label with an optional action beside it (a "Forgot password?"
	link), an optional hint, the masked input, and a consumer-supplied error. Once the page has
	hydrated, a Show/Hide button and a Caps Lock notice sit inside the field's one border, so the
	input and its controls read and focus as a single shape. Before that it is a plain native
	password input that submits with its form. It never validates, scores or transmits anything.
-->
<script lang="ts" module>
	export type PasswordFieldPurpose = 'current' | 'new';
	export type PasswordFieldSize = 'sm' | 'md' | 'lg';
	export type PasswordFieldRevealStyle = 'text' | 'icon';
	export interface PasswordFieldRevealText {
		show: string;
		hide: string;
	}
	export interface PasswordFieldAnnouncements {
		shown: string;
		hidden: string;
	}
</script>

<script lang="ts">
	import { flushSync, onMount, type Snippet } from 'svelte';
	import type { HTMLInputAttributes } from 'svelte/elements';

	type Passthrough = Omit<
		HTMLInputAttributes,
		| 'type'
		| 'value'
		| 'id'
		| 'name'
		| 'size'
		| 'required'
		| 'disabled'
		| 'autocomplete'
		| 'spellcheck'
		| 'autocapitalize'
		| 'autocorrect'
		| 'class'
		| 'children'
		| 'aria-invalid'
	>;

	interface Props extends Passthrough {
		/** Visible label. Always shown; the placeholder never stands in for it. */
		label: string;
		/** Sets autocomplete: 'current' for sign-in, 'new' for sign-up and resets. */
		purpose: PasswordFieldPurpose;
		/** Bindable value. */
		value?: string;
		/** Form field name for native submission, usually 'password'. */
		name?: string;
		/** Help text under the label, such as the requirements for a new password. */
		hint?: string;
		/** Validation message from the consumer. Sets aria-invalid; the component never validates. */
		error?: string | null;
		/** Read before the error by screen readers only, for other languages. */
		errorPrefix?: string;
		/** Extra ids for aria-describedby, after the hint and error, such as strength feedback. */
		describedBy?: string;
		/** Show the reveal button once the page has hydrated. */
		allowReveal?: boolean;
		/** 'text' shows the words; 'icon' shows an eye, with the words kept for assistive technology. */
		revealStyle?: PasswordFieldRevealStyle;
		/** Visible button text. */
		revealLabels?: PasswordFieldRevealText;
		/** The button's accessible name. Each must contain its visible label. */
		revealNames?: PasswordFieldRevealText;
		/** Announced politely after the button is used. */
		revealAnnouncements?: PasswordFieldAnnouncements;
		/** Bindable: whether the password is shown. Always hidden before hydration and after submit. */
		revealed?: boolean;
		/** Show a Caps Lock notice while typing with Caps Lock on. */
		warnCapsLock?: boolean;
		/** Visible Caps Lock notice inside the field. */
		capsLockLabel?: string;
		/** Announced politely when Caps Lock is detected. */
		capsLockMessage?: string;
		/** Native required attribute. */
		required?: boolean;
		/** Hold space under the field for the error (true for one line, or a number of lines), so setting it moves nothing below. */
		reserveError?: boolean | number;
		/** Disables the input and the reveal button. */
		disabled?: boolean;
		/** sm 32 px, md 36 px, lg 40 px tall, matching action buttons; 44 px on touch screens. */
		size?: PasswordFieldSize;
		/** Content at the end of the label row, such as a "Forgot password?" link. */
		labelAction?: Snippet;
		/** Input id. Defaults to one generated per instance. */
		id?: string;
		/** Extra classes on the outer wrapper, for placement. */
		class?: string;
	}

	let {
		label,
		purpose,
		value = $bindable(),
		name,
		hint,
		error = null,
		errorPrefix = 'Error:',
		describedBy: extraDescribedBy,
		allowReveal = true,
		revealStyle = 'text',
		revealLabels = { show: 'Show', hide: 'Hide' },
		revealNames = { show: 'Show password', hide: 'Hide password' },
		revealAnnouncements = { shown: 'Password shown', hidden: 'Password hidden' },
		revealed = $bindable(false),
		warnCapsLock = true,
		capsLockLabel = 'Caps Lock',
		capsLockMessage = 'Caps Lock is on',
		required = false,
		reserveError = false,
		disabled = false,
		size = 'md',
		labelAction,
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
	const reservedLines = $derived(reserveError === true ? 1 : reserveError || 0);
	/* Hint first, then the error, then the consumer's ids (strength feedback, a counter). */
	const describedBy = $derived(
		[
			...new Set(
				[
					hint && hintId,
					invalid && errorId,
					...(extraDescribedBy ?? '').split(/\s+/),
					...(rest['aria-describedby'] ?? '').split(/\s+/)
				].filter(Boolean)
			)
		].join(' ') || undefined
	);

	let input: HTMLInputElement | undefined = $state();
	/* The button and the notice need script, so the server render is a plain password input. */
	let hydrated = $state(false);
	let capsLock = $state(false);
	let announcement = $state('');

	const canReveal = $derived(hydrated && allowReveal);
	const shown = $derived(canReveal && revealed);
	const capsLockShown = $derived(hydrated && warnCapsLock && capsLock);

	onMount(() => {
		hydrated = true;
	});

	/*
	 * The type goes back to password before the form submits, so the browser offers to save the
	 * credential and never keeps it in its plain-text form history. The handler sets the DOM type
	 * itself because submission follows the submit event before Svelte would flush. It listens on
	 * the document and checks the input's form at event time, so a form attribute that changes,
	 * or a form that appears after mount, is still followed.
	 */
	$effect(() => {
		const hide = (event: Event) => {
			if (!input || !input.form || event.target !== input.form) return;
			input.type = 'password';
			revealed = false;
			announcement = '';
		};
		document.addEventListener('submit', hide, true);
		document.addEventListener('reset', hide, true);
		return () => {
			document.removeEventListener('submit', hide, true);
			document.removeEventListener('reset', hide, true);
		};
	});

	/* Switching the type resets the selection in some engines, so it is put back where it was. */
	function toggle() {
		if (!input) return;
		const { selectionStart: start, selectionEnd: end, selectionDirection } = input;
		revealed = !revealed;
		flushSync();
		if (start !== null && end !== null) {
			input.setSelectionRange(start, end, selectionDirection ?? undefined);
		}
		announcement = revealed ? revealAnnouncements.shown : revealAnnouncements.hidden;
	}

	/*
	 * A press anywhere else inside the border (the edge, the padding, the Caps Lock notice) focuses
	 * the input, as a press inside one box should. The button handles its own presses.
	 */
	function focusInput(event: PointerEvent) {
		if (!input || event.button !== 0 || event.target === input || input.disabled) return;
		if ((event.target as Element).closest('button')) return;
		event.preventDefault();
		input.focus();
	}

	/* A press on the button keeps focus, and the caret, in the input. Keyboard focus is unaffected. */
	function keepFocus(event: MouseEvent) {
		if (document.activeElement === input) event.preventDefault();
	}

	/* The state is unknown until a key event reports it; blur forgets it, since it can change elsewhere. */
	function readCapsLock(event: KeyboardEvent) {
		capsLock = event.getModifierState?.('CapsLock') ?? false;
	}
</script>

<div
	class={['password-field @container min-w-0', className]}
	data-size={size}
	data-invalid={invalid ? '' : undefined}
	data-reveal={canReveal ? '' : undefined}
>
	<div class="flex flex-wrap items-baseline justify-between gap-x-4">
		<label
			for={inputId}
			class={[
				'min-w-0 leading-5 font-medium text-pretty break-words text-(--_ink)',
				size === 'sm' ? 'text-[13px]' : 'text-sm'
			]}
		>
			{label}
		</label>
		{#if labelAction}
			<span class="password-field__action text-[13px] leading-5">{@render labelAction()}</span>
		{/if}
	</div>
	{#if hint}
		<p id={hintId} class="mt-1 text-[13px] leading-5 text-pretty break-words text-(--_muted)">
			{hint}
		</p>
	{/if}

	<!-- svelte-ignore a11y_no_static_element_interactions -->
	<div
		class={[
			'password-field__control mt-2 flex min-h-(--_h) items-stretch border',
			'border-(--_edge) bg-(--_surface) text-(--_ink)',
			size === 'sm' ? 'rounded-md' : 'rounded-lg'
		]}
		onpointerdown={focusInput}
	>
		<input
			bind:this={input}
			{...rest}
			bind:value
			type={shown ? 'text' : 'password'}
			{name}
			{required}
			{disabled}
			id={inputId}
			autocomplete={purpose === 'new' ? 'new-password' : 'current-password'}
			spellcheck="false"
			autocapitalize="none"
			autocorrect="off"
			aria-describedby={describedBy}
			aria-invalid={invalid ? 'true' : undefined}
			class={[
				'password-field__input min-w-20 flex-1 bg-transparent ps-3 text-(--_ink) outline-none',
				'placeholder:text-(--_placeholder) disabled:cursor-not-allowed',
				'pointer-coarse:text-base',
				size === 'sm' && 'text-[13px] leading-5',
				size === 'md' && 'text-sm leading-5',
				size === 'lg' && 'text-base leading-6',
				/* Shown passwords are set in mono, so 0 and O, l and 1 read apart. */
				shown && 'font-mono',
				canReveal ? 'pe-2' : 'pe-3'
			]}
			onkeydown={(event) => {
				readCapsLock(event);
				rest.onkeydown?.(event);
			}}
			onkeyup={(event) => {
				readCapsLock(event);
				rest.onkeyup?.(event);
			}}
			onblur={(event) => {
				capsLock = false;
				rest.onblur?.(event);
			}}
		/>
		{#if capsLockShown}
			<!-- The live region below announces it; this is the visible half. -->
			<span
				class={['flex shrink-0 items-center self-center', canReveal ? 'pe-2' : 'pe-3']}
				aria-hidden="true"
			>
				<span
					class="password-field__caps inline-flex h-5 items-center gap-1 text-[13px] leading-5 font-medium whitespace-nowrap text-(--_muted)"
				>
					<svg class="size-3.5 shrink-0" viewBox="0 0 16 16" fill="none">
						<path
							d="M8 2.75 3.25 7.5H5.5v2.75h5V7.5h2.25L8 2.75Z"
							stroke="currentColor"
							stroke-width="1.5"
							stroke-linejoin="round"
						/>
						<path d="M5.5 13h5" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" />
					</svg>
					{capsLockLabel}
				</span>
			</span>
		{/if}
		{#if canReveal}
			<button
				type="button"
				class={[
					'password-field__toggle relative m-1 grid shrink-0 place-items-center text-[13px] leading-5 font-medium',
					'bg-(--_fill-rest) text-(--_muted) enabled:hover:bg-(--_fill-raised) enabled:hover:text-(--_ink) enabled:active:bg-(--_fill-pressed) disabled:cursor-not-allowed',
					'transition-[color,background-color] duration-120 ease-(--_ease) enabled:active:duration-80 motion-reduce:transition-none',
					'focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-(--_accent)',
					size === 'sm' ? 'rounded-xs' : 'rounded-sm',
					revealStyle === 'icon' ? 'w-(--_btn)' : 'px-2'
				]}
				aria-controls={inputId}
				aria-label={shown ? revealNames.hide : revealNames.show}
				{disabled}
				onmousedown={keepFocus}
				onclick={toggle}
			>
				{#if revealStyle === 'icon'}
					<svg class="size-4" viewBox="0 0 16 16" fill="none" aria-hidden="true">
						<path
							d="M1.75 8S4 3.75 8 3.75 14.25 8 14.25 8 12 12.25 8 12.25 1.75 8 1.75 8Z"
							stroke="currentColor"
							stroke-width="1.5"
							stroke-linejoin="round"
						/>
						<circle cx="8" cy="8" r="2" stroke="currentColor" stroke-width="1.5" />
						{#if shown}
							<path
								d="m2.5 13.5 11-11"
								stroke="currentColor"
								stroke-width="1.5"
								stroke-linecap="round"
							/>
						{/if}
					</svg>
				{:else}
					<!-- Both labels share one cell, so the button keeps the width of the longer one. -->
					<span class={['col-start-1 row-start-1', shown && 'invisible']} aria-hidden="true"
						>{revealLabels.show}</span
					>
					<span class={['col-start-1 row-start-1', !shown && 'invisible']} aria-hidden="true"
						>{revealLabels.hide}</span
					>
				{/if}
			</button>
		{/if}
	</div>

	{#if invalid}
		<p
			id={errorId}
			class="mt-1 flex min-h-(--_reserve) items-start gap-1 text-[13px] leading-5 text-(--_danger)"
			style:--_reserve={reservedLines ? `${reservedLines * 1.25}rem` : undefined}
		>
			<span class="grid h-lh shrink-0 place-items-center" aria-hidden="true">
				<svg class="size-3.5" viewBox="0 0 16 16" fill="none">
					<circle cx="8" cy="8" r="6.25" stroke="currentColor" stroke-width="1.75" />
					<path d="M8 4.75v3.5" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" />
					<circle cx="8" cy="11" r="1" fill="currentColor" />
				</svg>
			</span>
			<span class="min-w-0 text-pretty break-words"
				><span class="sr-only">{`${errorPrefix} `}</span>{error}</span
			>
		</p>
	{:else if reservedLines}
		<div class="mt-1" style:height="{reservedLines * 1.25}rem" aria-hidden="true"></div>
	{/if}

	<!-- Two polite regions, present from the first render so their first message is announced. -->
	<span class="sr-only" role="status">{capsLockShown ? capsLockMessage : ''}</span>
	<span class="sr-only" role="status" aria-atomic="true">{announcement}</span>
</div>

<style>
	/* Public tokens: set --password-field-* on the field or any ancestor to retone it. */
	.password-field {
		--_accent: var(--password-field-accent, #18181b);
		--_danger: var(--password-field-danger, #b91c1c);
		--_ink: var(--password-field-ink, #18181b);
		--_muted: var(--password-field-muted, #52525b);
		--_placeholder: var(--password-field-placeholder, #71717a);
		/* 3:1 against white: the edge is the only thing marking an empty field (WCAG 1.4.11). */
		--_hairline: var(--password-field-hairline, rgb(0 0 0 / 0.44));
		--_surface: var(--password-field-surface, #ffffff);

		--_h: 2.25rem;
		--_edge: var(--_hairline);
		--_ring: var(--_accent);
		--_ease: cubic-bezier(0.2, 0, 0, 1);
		/* The reveal button's fill: a quiet resting step, one more on hover, one more on press. */
		--_fill-rest: color-mix(in oklab, var(--_surface), var(--_ink) 4%);
		--_fill-raised: color-mix(in oklab, var(--_surface), var(--_ink) 8%);
		--_fill-pressed: color-mix(in oklab, var(--_surface), var(--_ink) 12%);
		/* The button's side: the field's height less its border and the button's 4 px inset. */
		--_btn: calc(var(--_h) - 0.625rem);
	}
	.password-field[data-size='sm'] {
		--_h: 2rem;
	}
	.password-field[data-size='lg'] {
		--_h: 2.5rem;
	}
	@media (pointer: coarse) {
		.password-field[data-size] {
			--_h: 2.75rem;
		}
	}

	/* Invalid: the edge and the focus ring both carry the error colour. */
	.password-field[data-invalid] {
		--_edge: var(--_danger);
		--_ring: var(--_danger);
	}

	/*
	 * The edge, fill and halo change through the rules below, which follow the input inside, so the
	 * transition that animates them lives here with them.
	 */
	.password-field__control {
		transition-property: border-color, box-shadow, background-color;
		transition-duration: 150ms;
		transition-timing-function: var(--_ease);
	}
	@media (prefers-reduced-motion: reduce) {
		.password-field__control {
			transition: none;
		}
	}

	@media (hover: hover) {
		/* Hover only where typing is possible: one step darker edge. */
		.password-field__control:hover:not(:has(input:disabled)) {
			--_edge: color-mix(in oklab, var(--_hairline), var(--_ink) 25%);
		}
		.password-field[data-invalid] .password-field__control:hover {
			--_edge: var(--_danger);
		}
	}

	/* Focus in the input: a two-pixel edge in the accent (one border plus one ring), with a halo. */
	.password-field__control:has(input:focus-visible) {
		border-color: var(--_ring);
		box-shadow:
			0 0 0 1px var(--_ring),
			0 0 0 4px color-mix(in oklab, var(--_ring) 14%, transparent);
	}

	/* Disabled: raised fill, faded, and not interactive. */
	.password-field__control:has(input:disabled) {
		background-color: color-mix(in oklab, var(--_surface), var(--_ink) 4%);
		opacity: 0.55;
		cursor: not-allowed;
	}

	/*
	 * Autofill: the browser paints its own fill on the input alone. Keep the input transparent and
	 * ink-coloured, and tint the whole shape instead, so the button shares the autofilled look.
	 */
	.password-field__input:autofill {
		-webkit-text-fill-color: var(--_ink);
		transition: background-color 0s 86400s;
	}
	.password-field__control:has(input:autofill) {
		background-color: color-mix(in oklab, var(--_surface), var(--_accent) 6%);
	}

	/* Edge draws its own eye in password inputs; with this button present it would be a second one. */
	.password-field[data-reveal] .password-field__input::-ms-reveal {
		display: none;
	}

	/*
	 * The button's hit area reaches out over its 4 px inset and the field's 1 px border, so it
	 * spans the field's full 44 px height on touch without the visible shape growing.
	 */
	.password-field__toggle::after {
		content: '';
		position: absolute;
		inset: -0.3125rem;
	}

	/*
	 * The label action is your markup (usually a link), so its defaults sit in the components
	 * layer under :where(), and any class you give it wins.
	 */
	@layer components {
		.password-field__action :global(:where(a)) {
			color: var(--_ink);
			font-weight: 500;
			text-decoration-line: none;
			text-underline-offset: 3px;
			border-radius: 2px;
		}
		/* On touch, the link's hit area grows to 44 px without moving the label row. */
		@media (pointer: coarse) {
			.password-field__action :global(:where(a)) {
				position: relative;
			}
			.password-field__action :global(:where(a))::after {
				content: '';
				position: absolute;
				/* Biased upward: it reaches into the space above the label row, never into the field. */
				inset: -1.375rem -0.5rem -0.375rem;
			}
		}
		.password-field__action :global(:where(a:focus-visible)) {
			outline: 2px solid var(--_accent);
			outline-offset: 2px;
		}
		@media (hover: hover) {
			.password-field__action :global(:where(a:hover)) {
				text-decoration-line: underline;
			}
		}
	}

	/* Forced colours drop shadows and repaint borders, so focus becomes a system-colour outline. */
	@media (forced-colors: active) {
		.password-field__control:has(input:focus-visible) {
			outline: 2px solid Highlight;
			outline-offset: 2px;
		}
	}
</style>
