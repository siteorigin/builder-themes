<!--
	A search box: a search landmark form holding a label, a leading magnifier, a type=search input,
	a clear button once there is a query, an optional shortcut hint and an optional submit button,
	all inside one bordered shape. It is a plain GET form, so before any script runs Enter submits
	?q= to the action. onSearch intercepts submission; onInput reports typing after a debounce.
-->
<script lang="ts" module>
	export type SearchQueryFieldSize = 'sm' | 'md' | 'lg';
	export type SearchQueryFieldShape = 'rounded' | 'pill';
</script>

<script lang="ts">
	import type { HTMLInputAttributes, KeyboardEventHandler } from 'svelte/elements';

	type Passthrough = Omit<
		HTMLInputAttributes,
		| 'type'
		| 'value'
		| 'id'
		| 'name'
		| 'size'
		| 'class'
		| 'disabled'
		| 'children'
		| 'oninput'
		| 'onkeydown'
		| 'form'
	>;

	interface Props extends Passthrough {
		/** Accessible label, also the landmark's name. Visually hidden unless labelVisible. */
		label: string;
		/** Bindable query. */
		value?: string;
		/** Show the label above the field instead of only to assistive technology. */
		labelVisible?: boolean;
		/** Form action for GET submission. Defaults to the current page. */
		action?: string;
		/** Query parameter name. */
		name?: string;
		/** Called on submit instead of navigating. */
		onSearch?: (query: string) => void;
		/** Called with the query once typing pauses for debounceMs, and with '' on clear. */
		onInput?: (query: string) => void;
		/** Pause before onInput fires, in milliseconds. */
		debounceMs?: number;
		/** Render a submit button inside the field. */
		showSubmit?: boolean;
		/** Submit button text; the accessible name when it collapses to an icon. */
		submitLabel?: string;
		/** Accessible name of the clear button. */
		clearLabel?: string;
		/** Single key that focuses the field from anywhere on the page, shown as a hint. */
		shortcut?: string;
		/** 'rounded' for app toolbars and docs; 'pill' for consumer sites. */
		shape?: SearchQueryFieldShape;
		/** sm 32 px, md 36 px, lg 40 px tall; 46 px on touch screens. */
		size?: SearchQueryFieldSize;
		/** Disable the field and its buttons. */
		disabled?: boolean;
		/** Keydown on the input, called before the field's own Escape handling. */
		onkeydown?: KeyboardEventHandler<HTMLInputElement>;
		/** Input id. Defaults to one generated per instance. */
		id?: string;
		/** Extra classes on the form, for placement. */
		class?: string;
	}

	let {
		label,
		value = $bindable(''),
		labelVisible = false,
		action,
		name = 'q',
		onSearch,
		onInput,
		debounceMs = 250,
		showSubmit = false,
		submitLabel = 'Search',
		clearLabel = 'Clear search',
		shortcut,
		shape = 'rounded',
		size = 'md',
		disabled = false,
		onkeydown,
		id,
		class: className,
		...rest
	}: Props = $props();

	const uid = $props.id();
	const inputId = $derived(id ?? `${uid}-input`);
	const labelId = `${uid}-label`;

	let input: HTMLInputElement | undefined = $state();
	/* The clear button only works with script, so it appears once the page has hydrated. */
	let hydrated = $state(false);
	let timer: ReturnType<typeof setTimeout> | undefined;
	/* A read-only query can be selected and submitted, but not cleared. */
	const readonly = $derived(!!rest.readonly);
	const clearable = $derived(hydrated && !!value && !readonly && !disabled);

	$effect(() => {
		hydrated = true;
		return () => clearTimeout(timer);
	});

	function handleInput(event: Event & { currentTarget: HTMLInputElement }) {
		if (!onInput) return;
		const query = event.currentTarget.value;
		clearTimeout(timer);
		timer = setTimeout(() => {
			timer = undefined;
			/* Re-read: the parent may have removed the callback while the timer ran. */
			onInput?.(query);
		}, debounceMs);
	}

	function clear() {
		clearTimeout(timer);
		timer = undefined;
		value = '';
		onInput?.('');
		input?.focus();
	}

	function handleKeydown(event: KeyboardEvent & { currentTarget: HTMLInputElement }) {
		onkeydown?.(event);
		if (event.defaultPrevented || event.key !== 'Escape') return;
		/* Escape during IME composition dismisses the candidates, not the query. */
		if (event.isComposing) return;
		/* An empty field lets Escape through, so a dialog or menu around it can still close. */
		if (!value || readonly) return;
		event.preventDefault();
		clear();
	}

	function handleSubmit(event: SubmitEvent) {
		if (!onSearch) return;
		event.preventDefault();
		/* A pending onInput fires first, so a live filter and the search agree on the query. */
		if (timer !== undefined) {
			clearTimeout(timer);
			timer = undefined;
			onInput?.(value);
		}
		onSearch(value);
	}

	/* The shortcut focuses the field unless someone is typing elsewhere or holds a modifier. */
	function handleShortcut(event: KeyboardEvent) {
		if (!shortcut || disabled || !input || event.defaultPrevented) return;
		if (event.key !== shortcut || event.metaKey || event.ctrlKey || event.altKey) return;
		const target = event.target as HTMLElement | null;
		if (
			target?.closest('input, textarea, select, [contenteditable]:not([contenteditable="false"])')
		)
			return;
		event.preventDefault();
		input.focus();
	}

	/* A press on the icon or the border focuses the input, as a press inside one box should. */
	function focusInput(event: PointerEvent) {
		if (!input || disabled || event.button !== 0 || event.target === input) return;
		if ((event.target as Element).closest('button')) return;
		event.preventDefault();
		input.focus();
	}
</script>

<svelte:window onkeydown={handleShortcut} />

<form
	role="search"
	method="get"
	{action}
	aria-labelledby={labelId}
	class={['search-query-field @container grid min-w-0 gap-2', className]}
	data-size={size}
	data-shape={shape}
	onsubmit={handleSubmit}
>
	<label
		id={labelId}
		for={inputId}
		class={[
			labelVisible
				? 'block text-sm leading-5 font-medium text-pretty break-words text-(--_ink)'
				: 'sr-only'
		]}
	>
		{label}
	</label>

	<!-- svelte-ignore a11y_no_static_element_interactions -->
	<div
		class={[
			'search-query-field__control group flex h-(--_h) min-w-0 items-stretch rounded-(--_r) border',
			'border-(--_edge) bg-(--_surface) text-(--_ink)'
		]}
		onpointerdown={focusInput}
	>
		<span
			class={['flex shrink-0 items-center text-(--_muted)', shape === 'pill' ? 'ps-4' : 'ps-3']}
			aria-hidden="true"
		>
			<svg class={size === 'sm' ? 'size-3.5' : 'size-4'} viewBox="0 0 16 16" fill="none">
				<circle cx="7" cy="7" r="4.75" stroke="currentColor" stroke-width="1.75" />
				<path d="m10.5 10.5 3 3" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" />
			</svg>
		</span>

		<input
			bind:this={input}
			autocomplete="off"
			enterkeyhint="search"
			spellcheck={false}
			{...rest}
			bind:value
			type="search"
			{name}
			{disabled}
			id={inputId}
			aria-keyshortcuts={shortcut || undefined}
			oninput={handleInput}
			onkeydown={handleKeydown}
			class={[
				'search-query-field__input min-w-0 flex-1 bg-transparent ps-2 text-(--_ink) outline-none',
				'placeholder:text-(--_placeholder) disabled:cursor-not-allowed',
				'pointer-coarse:text-base',
				size === 'sm' && 'text-[13px] leading-5',
				size === 'md' && 'text-sm leading-5',
				size === 'lg' && 'text-base leading-6',
				!clearable && !shortcut && !showSubmit && 'pe-3'
			]}
		/>

		{#if clearable || shortcut || showSubmit}
			<div class={['flex shrink-0 items-stretch', showSubmit ? 'pe-1' : 'pe-2']}>
				{#if clearable}
					<button
						type="button"
						class="search-query-field__clear group/clear grid w-8 place-items-center text-(--_muted) outline-none disabled:cursor-not-allowed pointer-coarse:w-11"
						aria-label={clearLabel}
						{disabled}
						onclick={clear}
					>
						<span
							class={[
								'grid place-items-center rounded-full transition-[background-color,color] duration-150 ease-(--_ease) motion-reduce:transition-none',
								'group-hover/clear:bg-(--_fill-hover) group-hover/clear:text-(--_ink) group-disabled/clear:bg-transparent',
								'group-focus-visible/clear:outline-2 group-focus-visible/clear:outline-offset-2 group-focus-visible/clear:outline-(--_accent)',
								size === 'sm' ? 'size-5' : 'size-6'
							]}
						>
							<svg class="size-3.5" viewBox="0 0 16 16" fill="none" aria-hidden="true">
								<path
									d="m4.5 4.5 7 7m0-7-7 7"
									stroke="currentColor"
									stroke-width="1.75"
									stroke-linecap="round"
								/>
							</svg>
						</span>
					</button>
				{:else if shortcut}
					<!-- A hint for keyboards: gone once the field has focus, a query, or a touch screen. -->
					<span
						class="flex items-center group-focus-within:hidden pointer-coarse:hidden"
						aria-hidden="true"
					>
						<kbd
							class="grid h-5 min-w-5 place-items-center rounded-(--_r-inner) border border-(--_hairline-soft) px-1 font-sans text-xs leading-none font-medium text-(--_muted)"
							>{shortcut}</kbd
						>
					</span>
				{/if}

				{#if showSubmit}
					<button
						type="submit"
						class={[
							'search-query-field__submit group/submit flex justify-end py-1 ps-1 outline-none disabled:cursor-not-allowed pointer-coarse:min-w-11',
							clearable ? '' : 'ms-1'
						]}
						{disabled}
					>
						<span
							class={[
								'flex items-center justify-center rounded-(--_r-inner) bg-(--_accent) font-medium text-(--_on-accent)',
								'transition-[background-color,scale] duration-150 ease-(--_ease) motion-reduce:transition-none',
								'group-hover/submit:bg-(--_accent-hover) group-disabled/submit:bg-(--_accent)',
								'group-active/submit:scale-[.98] motion-reduce:group-active/submit:scale-100',
								'group-focus-visible/submit:outline-2 group-focus-visible/submit:outline-offset-2 group-focus-visible/submit:outline-(--_accent)',
								'aspect-square @sm:aspect-auto',
								shape === 'pill' ? '@sm:px-4' : '@sm:px-3',
								'pointer-coarse:text-base',
								size === 'sm' && 'text-[13px] leading-5',
								size === 'md' && 'text-sm leading-5',
								size === 'lg' && 'text-base leading-6'
							]}
						>
							<svg
								class="size-4 @sm:hidden rtl:-scale-x-100"
								viewBox="0 0 16 16"
								fill="none"
								aria-hidden="true"
							>
								<path
									d="M3 8h10m-4-4 4 4-4 4"
									stroke="currentColor"
									stroke-width="1.75"
									stroke-linecap="round"
									stroke-linejoin="round"
								/>
							</svg>
							<span class="sr-only @sm:not-sr-only">{submitLabel}</span>
						</span>
					</button>
				{/if}
			</div>
		{/if}
	</div>
</form>

<style>
	/* Public tokens: set --search-query-field-* on the form or any ancestor to retone it. */
	.search-query-field {
		--_accent: var(--search-query-field-accent, #18181b);
		--_on-accent: var(--search-query-field-on-accent, #ffffff);
		--_ink: var(--search-query-field-ink, #18181b);
		--_muted: var(--search-query-field-muted, #52525b);
		--_placeholder: var(--search-query-field-placeholder, #71717a);
		/* 3:1 against white: the edge is the only thing marking an empty field (WCAG 1.4.11). */
		--_hairline: var(--search-query-field-hairline, rgb(0 0 0 / 0.44));
		--_surface: var(--search-query-field-surface, #ffffff);

		/* Formulas mixed from the tokens, so hover and the hint chip follow any retone. */
		--_hairline-soft: color-mix(in oklab, var(--_hairline) 45%, transparent);
		--_fill-hover: color-mix(in oklab, var(--_surface), var(--_ink) 7%);
		--_accent-hover: color-mix(in oklab, var(--_accent), var(--_surface) 15%);
		--_ease: cubic-bezier(0.2, 0, 0, 1);

		/* Height per size. The inner radius sits 5 px in (the border and the submit's inset), so
		   the submit button and hint chip nest concentrically inside the field. */
		--_h: 2.25rem;
		--_r: 0.5rem;
		--_r-inner: max(2px, calc(var(--_r) - 5px));
		--_edge: var(--_hairline);
	}
	.search-query-field[data-size='sm'] {
		--_h: 2rem;
		--_r: 0.375rem;
	}
	.search-query-field[data-size='lg'] {
		--_h: 2.5rem;
	}
	.search-query-field[data-shape='pill'] {
		--_r: 9999px;
		--_r-inner: 9999px;
	}
	@media (pointer: coarse) {
		/* The border sits inside the height, so the input and buttons inside still clear 44 px. */
		.search-query-field[data-size] {
			--_h: calc(2.75rem + 2px);
		}
	}

	/*
	 * The edge and halo change through the :has() rules below, which follow the input inside, so
	 * the transition that animates them lives here with them.
	 */
	.search-query-field__control {
		transition-property: border-color, box-shadow;
		transition-duration: 150ms;
		transition-timing-function: var(--_ease);
	}
	@media (prefers-reduced-motion: reduce) {
		.search-query-field__control {
			transition: none;
		}
	}

	/* Hover only where typing is possible: one step darker edge. */
	@media (hover: hover) {
		.search-query-field__control:hover:not(:has(input:disabled)) {
			--_edge: color-mix(in oklab, var(--_hairline), var(--_ink) 25%);
		}
	}

	/* Focus: a two-pixel edge in the accent (border plus one ring) around the whole shape. It stays
	   while focus is on the clear or submit button, which draw their own ring inside it. */
	.search-query-field__control:has(:focus-visible) {
		border-color: var(--_accent);
		box-shadow:
			0 0 0 1px var(--_accent),
			0 0 0 4px color-mix(in oklab, var(--_accent) 14%, transparent);
	}

	/* Disabled: raised fill, faded, not interactive. */
	.search-query-field__control:has(input:disabled) {
		background-color: color-mix(in oklab, var(--_surface), var(--_ink) 4%);
		opacity: 0.55;
		cursor: not-allowed;
	}

	/* WebKit and Blink draw their own clear cross on type=search; the field has its own. */
	.search-query-field__input::-webkit-search-cancel-button,
	.search-query-field__input::-webkit-search-decoration {
		-webkit-appearance: none;
		appearance: none;
	}

	/* Forced colours drop shadows and repaint borders, so focus becomes a system-colour outline. */
	@media (forced-colors: active) {
		.search-query-field__control:has(:focus-visible) {
			outline: 2px solid Highlight;
			outline-offset: 2px;
		}
	}
</style>
