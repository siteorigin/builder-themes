<!--
	A slug field: a path-friendly identifier (lowercase letters, numbers and hyphens) that follows
	a source such as the title until the person edits it. The input and the finished address are
	one shape: the slug on top and, inside the same border, a strip showing the full URL with the
	base path muted and the slug in ink. An optional availability check runs debounced, aborts
	stale requests and reports on one reserved status line. The check is advisory; the server
	still has to enforce uniqueness on save.
-->
<script lang="ts" module>
	export interface SlugAvailability {
		available: boolean;
		/** Replaces the default status text. */
		message?: string;
		/** A free slug to offer when this one is taken. */
		suggestion?: string;
	}

	export type SlugAvailabilityCheck = (
		slug: string,
		signal: AbortSignal
	) => Promise<SlugAvailability>;

	export interface SlugFieldMessages {
		/** Shown in place of the regenerate button while the slug follows its source. */
		synced: string;
		/** The regenerate button, which makes the slug follow its source again. */
		regenerate: string;
		checking: string;
		available: string;
		taken: string;
		failed: string;
		/** Status after a blur changed what was typed. */
		normalised: string;
		/** Visible suggestion button text; {slug} is replaced. */
		useSuggestion: string;
		/** The suggestion button's accessible name; {slug} is replaced. */
		useSuggestionLabel: string;
		/** Read before the error by screen readers only. */
		errorPrefix: string;
	}

	const DEFAULT_MESSAGES: SlugFieldMessages = {
		synced: 'Follows the title',
		regenerate: 'Regenerate from title',
		checking: 'Checking availability…',
		available: 'Available',
		taken: 'Already in use',
		failed: 'Couldn’t check availability.',
		normalised: 'Adjusted to a–z, 0–9 and hyphens.',
		useSuggestion: 'Use {slug}',
		useSuggestionLabel: 'Use suggested slug: {slug}',
		errorPrefix: 'Error:'
	};

	/* Letters NFKD does not decompose into a base letter and a mark. */
	const FOLD: Record<string, string> = {
		ß: 'ss',
		æ: 'ae',
		œ: 'oe',
		ø: 'o',
		đ: 'd',
		ð: 'd',
		þ: 'th',
		ł: 'l',
		ı: 'i'
	};

	/**
	 * The default slugify: NFKD, strip diacritics, lowercase, every run of anything other than
	 * a-z and 0-9 becomes one hyphen, hyphens trimmed. 'Hello, Wörld! 2025' → 'hello-world-2025'.
	 * Scripts without a Latin decomposition (Cyrillic, Greek, CJK) are dropped, not transliterated.
	 */
	export function toSlug(input: string): string {
		return input
			.normalize('NFKD')
			.replace(/\p{M}+/gu, '')
			.toLowerCase()
			.replace(/[ßæœøđðþłı]/g, (c) => FOLD[c])
			.replace(/[^a-z0-9]+/g, '-')
			.replace(/^-+|-+$/g, '');
	}

	/** Cut a slug to max characters at a hyphen boundary where there is one, never ending in a hyphen. */
	export function fitSlug(slug: string, max: number): string {
		const trimmed = slug.replace(/^-+|-+$/g, '');
		if (trimmed.length <= max) return trimmed;
		const cut = trimmed.slice(0, max);
		const boundary = trimmed[max] === '-' ? max : cut.lastIndexOf('-');
		return (boundary > 0 ? cut.slice(0, boundary) : cut).replace(/-+$/, '');
	}
</script>

<script lang="ts">
	import { untrack } from 'svelte';
	import type { HTMLInputAttributes } from 'svelte/elements';

	type Passthrough = Omit<
		HTMLInputAttributes,
		| 'type'
		| 'value'
		| 'id'
		| 'class'
		| 'children'
		| 'maxlength'
		| 'aria-invalid'
		| 'aria-describedby'
		| 'oninput'
		| 'onblur'
	>;

	type Status =
		| { kind: 'idle' }
		| { kind: 'checking' }
		| { kind: 'available'; message?: string }
		| { kind: 'taken'; message?: string; suggestion?: string }
		| { kind: 'failed'; message?: string };

	interface Props extends Passthrough {
		/** Visible label. */
		label: string;
		/** Bindable slug. */
		value?: string;
		/** Text to derive from, such as the title. Derivation stops once the person edits the slug. */
		source?: string;
		/** Address before the slug in the URL strip, such as 'halcyon.app/blog/'. Omit for no strip. */
		basePath?: string;
		/** Longest slug allowed. Longer derivations are cut at a hyphen boundary. */
		maxLength?: number;
		/** Advisory uniqueness check, debounced; the signal aborts when the slug changes. */
		checkAvailability?: SlugAvailabilityCheck;
		/** Milliseconds of quiet after typing before the check runs. */
		checkDelay?: number;
		/** Replaces the default transliterate-and-hyphenate function. */
		slugify?: (input: string) => string;
		/** Error from your code, such as a failed save. Sets aria-invalid. */
		error?: string | null;
		/** Help text under the label. Defaults to the allowed characters and the length limit. */
		hint?: string;
		/** Status and button text, for other languages or another source than a title. */
		messages?: Partial<SlugFieldMessages>;
		/** Input id. Defaults to one generated per instance. */
		id?: string;
		/** Extra classes on the outer wrapper, for placement. */
		class?: string;
	}

	let {
		label,
		value = $bindable(),
		source,
		basePath,
		maxLength = 60,
		checkAvailability,
		checkDelay = 400,
		slugify,
		error = null,
		hint,
		messages,
		id,
		class: className,
		disabled,
		...rest
	}: Props = $props();

	const uid = $props.id();
	const inputId = $derived(id ?? `${uid}-input`);
	const hintId = `${uid}-hint`;
	const previewId = `${uid}-preview`;
	const statusId = `${uid}-status`;
	const errorId = `${uid}-error`;

	const t = $derived({ ...DEFAULT_MESSAGES, ...messages });
	const hintText = $derived(hint ?? `a–z, 0–9 and hyphens, up to ${maxLength} characters.`);
	const breakable = (text: string) => text.split(/(?<=[/.-])/);
	const fill = (template: string, slug: string) => template.replaceAll('{slug}', slug);

	const normalise = (input: string) => fitSlug((slugify ?? toSlug)(input), maxLength);

	/*
	 * Follows the source until edited. A supplied value that differs from the derivation counts as
	 * an edit, so an existing record keeps its slug; an empty field picks up a source that arrives late.
	 */
	let edited = $state(
		untrack(() => !!value && (source === undefined || value !== normalise(source)))
	);
	const following = $derived(!edited && source !== undefined);
	/* Computed rather than written, so the server render already shows the derived slug. */
	const current = $derived(following ? normalise(source ?? '') : (value ?? ''));
	/*
	 * The last value the field settled on (derived, normalised on blur, a suggestion or supplied).
	 * It is never run through slugify again, so a custom slugify need not be idempotent.
	 */
	let settled = $state(untrack(() => value ?? ''));
	const slug = $derived(
		following || (current === settled && current.length <= maxLength) ? current : normalise(current)
	);

	/* Writes the derivation to the bound value; a different value from the parent is an edit. */
	let written = untrack(() => value);
	$effect(() => {
		const next = current;
		if (!following) return;
		if (value && value !== written && value !== next) {
			edited = true;
			settled = value;
			return;
		}
		if (value !== next) {
			written = next;
			value = next;
		}
		settled = next;
	});

	let result: { slug: string; status: Status } | null = $state(null);
	let mounted = $state(false);
	let normalisedNote = $state(false);
	let input: HTMLInputElement | undefined = $state();

	/*
	 * The status describes the current slug only: a verdict for an earlier slug reads as checking
	 * until the new one settles, so an old suggestion can never be pressed for a new address.
	 */
	const status = $derived.by((): Status => {
		if (!checkAvailability || !slug || !mounted) return { kind: 'idle' };
		return result?.slug === slug ? result.status : { kind: 'checking' };
	});

	/*
	 * The check: a slug present at mount goes at once, every later one after checkDelay of quiet.
	 * Every change aborts the request in flight, and a reply is only applied while its signal is
	 * live, so a slow reply for an old slug never overwrites a newer one.
	 */
	let firstCheck = true;
	$effect(() => {
		mounted = true;
		const target = slug;
		const check = checkAvailability;
		const immediate = firstCheck;
		firstCheck = false;
		if (!check || !target) return;
		const controller = new AbortController();
		const timer = setTimeout(
			async () => {
				try {
					const reply = await check(target, controller.signal);
					if (controller.signal.aborted) return;
					result = {
						slug: target,
						status: reply.available
							? { kind: 'available', message: reply.message }
							: { kind: 'taken', message: reply.message, suggestion: reply.suggestion }
					};
				} catch {
					if (controller.signal.aborted) return;
					result = { slug: target, status: { kind: 'failed' } };
				}
			},
			immediate ? 0 : checkDelay
		);
		return () => {
			clearTimeout(timer);
			controller.abort();
		};
	});

	/* A suggestion that normalises back to the taken slug (or to nothing) is not offered. */
	const suggestion = $derived.by(() => {
		if (status.kind !== 'taken' || !status.suggestion) return '';
		const next = normalise(status.suggestion);
		return next === slug ? '' : next;
	});
	/* The visible text around the slug, so the slug alone is set in mono. */
	const suggestionText = $derived.by(() => {
		const [before = '', ...after] = t.useSuggestion.split('{slug}');
		return [before, after.join(suggestion)];
	});
	const invalid = $derived(!!error);
	const describedBy = $derived(
		[
			basePath !== undefined && previewId,
			(hintText || normalisedNote) && hintId,
			invalid ? errorId : statusId
		]
			.filter(Boolean)
			.join(' ')
	);

	function onInput(event: Event & { currentTarget: HTMLInputElement }) {
		edited = true;
		normalisedNote = false;
		value = event.currentTarget.value;
	}

	/* Normalised on blur rather than per keystroke, so the caret never jumps while typing. */
	function onBlur(event: FocusEvent & { currentTarget: HTMLInputElement }) {
		const raw = event.currentTarget.value;
		if (raw === settled && raw.length <= maxLength) return;
		const next = normalise(raw);
		settled = next;
		if (next === raw) return;
		value = next;
		event.currentTarget.value = next;
		normalisedNote = raw.trim() !== '';
	}

	function regenerate() {
		written = value;
		edited = false;
		normalisedNote = false;
		input?.focus();
	}

	function useSuggestion() {
		if (!suggestion) return;
		edited = true;
		normalisedNote = false;
		settled = suggestion;
		value = suggestion;
		input?.focus();
	}

	/* A press on the field row's padding focuses the input, as a press inside one box should. */
	function focusInput(event: PointerEvent) {
		if (!input || event.button !== 0 || event.target === input || input.disabled) return;
		event.preventDefault();
		input.focus();
	}

	const statusTone = $derived(
		status.kind === 'available'
			? 'text-(--_success)'
			: status.kind === 'taken'
				? 'text-(--_danger)'
				: 'text-(--_muted)'
	);
</script>

<div
	class={['slug-field min-w-0', className]}
	data-invalid={invalid ? '' : undefined}
	data-status={status.kind}
	data-synced={following ? '' : undefined}
>
	<div class="flex min-h-5 flex-wrap items-start justify-between gap-x-4">
		<label for={inputId} class="text-sm leading-5 font-medium text-pretty break-words text-(--_ink)"
			>{label}</label
		>
		{#if source !== undefined}
			<!-- One slot: the marker while the slug follows its source, the button once it is edited. -->
			{#if following}
				<span class="inline-flex items-center gap-1 text-[13px] leading-5 text-(--_muted)">
					<svg class="size-3.5 shrink-0" viewBox="0 0 16 16" fill="none" aria-hidden="true">
						<path
							d="M6.5 9.5a2.75 2.75 0 0 0 3.9 0l2.1-2.1a2.75 2.75 0 0 0-3.9-3.9l-.6.6M9.5 6.5a2.75 2.75 0 0 0-3.9 0l-2.1 2.1a2.75 2.75 0 0 0 3.9 3.9l.6-.6"
							stroke="currentColor"
							stroke-width="1.5"
							stroke-linecap="round"
							stroke-linejoin="round"
						/>
					</svg>
					{t.synced}
				</span>
			{:else}
				<button
					type="button"
					class={[
						'slug-field__action relative inline-flex items-center gap-1 rounded-sm text-[13px] leading-5 font-medium text-(--_muted)',
						'transition-[color,scale] duration-150 ease-(--_ease) hover:text-(--_ink) motion-reduce:transition-none',
						'active:scale-[.98] active:duration-75 motion-reduce:active:scale-100',
						'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--_accent)',
						'disabled:cursor-not-allowed disabled:opacity-55'
					]}
					{disabled}
					onclick={regenerate}
				>
					<svg
						class="size-3.5 shrink-0 rtl:-scale-x-100"
						viewBox="0 0 16 16"
						fill="none"
						aria-hidden="true"
					>
						<path
							d="M13.25 8a5.25 5.25 0 1 1-1.54-3.71M13.25 2.75v2.5h-2.5"
							stroke="currentColor"
							stroke-width="1.5"
							stroke-linecap="round"
							stroke-linejoin="round"
						/>
					</svg>
					{t.regenerate}
				</button>
			{/if}
		{/if}
	</div>
	<div
		class="slug-field__control mt-2 overflow-hidden rounded-lg border border-(--_edge) bg-(--_surface)"
	>
		<!-- svelte-ignore a11y_no_static_element_interactions -->
		<div class="slug-field__row flex min-h-(--_h) items-stretch" onpointerdown={focusInput}>
			<input
				bind:this={input}
				{...rest}
				{disabled}
				type="text"
				id={inputId}
				value={current}
				maxlength={maxLength}
				dir="ltr"
				autocapitalize="none"
				autocomplete="off"
				spellcheck={false}
				aria-describedby={describedBy || undefined}
				aria-invalid={invalid ? 'true' : undefined}
				class={[
					'slug-field__input min-w-0 flex-1 bg-transparent px-3 font-mono text-sm leading-5 text-(--_ink) outline-none',
					'placeholder:text-(--_placeholder) disabled:cursor-not-allowed pointer-coarse:text-base'
				]}
				oninput={onInput}
				onblur={onBlur}
			/>
		</div>
		{#if basePath !== undefined}
			<!-- The finished address, always left to right: a URL reads that way in every language. -->
			<p
				id={previewId}
				dir="ltr"
				class="slug-field__preview border-t border-(--_divider) bg-(--_raised) px-3 py-2 text-start font-mono text-[13px] leading-5 break-words"
			>
				<!-- Break opportunities after / . and -, so a long address wraps between words. -->
				<span class="text-(--_muted)"
					>{#each breakable(basePath) as part, i (i)}{part}<wbr />{/each}</span
				><span class={slug ? 'text-(--_ink)' : 'text-(--_muted)'}
					>{#each breakable(slug || '…') as part, i (i)}{part}<wbr />{/each}</span
				>
			</p>
		{/if}
	</div>

	<!--
		The hint sits under the address it constrains. After a blur changed what was typed, the same
		line says so, politely announced, and stays until the next edit whatever the check reports.
	-->
	{#if hintText || normalisedNote}
		<p
			id={hintId}
			aria-live="polite"
			class="mt-1 flex min-h-5 items-start gap-1 text-[13px] leading-5 text-pretty break-words text-(--_muted)"
		>
			{#if normalisedNote}
				<span class="grid h-lh shrink-0 place-items-center" aria-hidden="true">
					<svg class="size-3.5" viewBox="0 0 16 16" fill="none">
						<circle cx="8" cy="8" r="6.25" stroke="currentColor" stroke-width="1.5" />
						<path
							d="M8 7.25v4M8 4.75v.01"
							stroke="currentColor"
							stroke-width="1.75"
							stroke-linecap="round"
						/>
					</svg>
				</span>
				<span class="min-w-0">{t.normalised}</span>
			{:else}
				{hintText}
			{/if}
		</p>
	{/if}

	<!-- One reserved line for status and error, stacked in one cell so neither moves the page. -->
	<div class="mt-1 grid min-h-6 text-[13px] leading-5">
		<p
			id={statusId}
			role="status"
			class={[
				'col-start-1 row-start-1 flex min-w-0 items-center gap-x-2',
				statusTone,
				invalid && 'invisible'
			]}
		>
			{#if !invalid}
				{#if status.kind === 'checking'}
					<span class="inline-flex items-center gap-1">
						<svg
							class="slug-field__spinner size-3.5 shrink-0"
							viewBox="0 0 16 16"
							fill="none"
							aria-hidden="true"
						>
							<circle
								cx="8"
								cy="8"
								r="6"
								stroke="currentColor"
								stroke-opacity="0.25"
								stroke-width="1.75"
							/>
							<path
								d="M14 8a6 6 0 0 0-6-6"
								stroke="currentColor"
								stroke-width="1.75"
								stroke-linecap="round"
							/>
						</svg>
						{t.checking}
					</span>
				{:else if status.kind === 'available'}
					<span class="inline-flex min-w-0 items-start gap-1">
						<span class="grid h-lh shrink-0 place-items-center" aria-hidden="true">
							<svg class="size-3.5" viewBox="0 0 16 16" fill="none">
								<path
									d="M3.5 8.5l3 3 6-7"
									stroke="currentColor"
									stroke-width="1.75"
									stroke-linecap="round"
									stroke-linejoin="round"
								/>
							</svg>
						</span>
						<span class="min-w-0 text-pretty">{status.message ?? t.available}</span>
					</span>
				{:else if status.kind === 'taken'}
					<span class="inline-flex min-w-0 items-start gap-1">
						<span class="grid h-lh shrink-0 place-items-center" aria-hidden="true">
							<svg class="size-3.5" viewBox="0 0 16 16" fill="none">
								<circle cx="8" cy="8" r="6.25" stroke="currentColor" stroke-width="1.5" />
								<path
									d="M5.5 10.5l5-5"
									stroke="currentColor"
									stroke-width="1.5"
									stroke-linecap="round"
								/>
							</svg>
						</span>
						<span class="min-w-0 text-pretty">{status.message ?? t.taken}</span>
					</span>
					{#if suggestion}
						<button
							type="button"
							class={[
								'slug-field__suggest relative inline-flex h-6 max-w-1/2 shrink-0 items-center rounded-md border border-(--_divider) bg-(--_surface) px-2 text-[13px] leading-5 font-medium text-(--_ink)',
								'transition-[background-color,border-color,scale] duration-150 ease-(--_ease) active:duration-75 motion-reduce:transition-none',
								'hover:border-(--_edge-hover) hover:bg-(--_raised)',
								'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--_accent)',
								'active:scale-[.98] motion-reduce:active:scale-100',
								'disabled:cursor-not-allowed disabled:opacity-55'
							]}
							aria-label={fill(t.useSuggestionLabel, suggestion)}
							{disabled}
							onclick={useSuggestion}
						>
							<span class="truncate"
								>{suggestionText[0]}<span class="font-mono font-normal" dir="ltr">{suggestion}</span
								>{suggestionText[1]}</span
							>
						</button>
					{/if}
				{:else if status.kind === 'failed'}
					<span class="inline-flex min-w-0 items-start gap-1">
						<span class="grid h-lh shrink-0 place-items-center" aria-hidden="true">
							<svg class="size-3.5" viewBox="0 0 16 16" fill="none">
								<path
									d="M8 2.75l5.5 9.75h-11L8 2.75z"
									stroke="currentColor"
									stroke-width="1.5"
									stroke-linejoin="round"
								/>
								<path
									d="M8 6.75v2.5M8 11v.01"
									stroke="currentColor"
									stroke-width="1.75"
									stroke-linecap="round"
								/>
							</svg>
						</span>
						<span class="min-w-0 text-pretty">{status.message ?? t.failed}</span>
					</span>
				{/if}
			{/if}
		</p>
		{#if invalid}
			<p id={errorId} class="col-start-1 row-start-1 flex items-start gap-1 text-(--_danger)">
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
					><span class="sr-only">{`${t.errorPrefix} `}</span>{error}</span
				>
			</p>
		{/if}
	</div>
</div>

<style>
	/* Public tokens: set --slug-field-* on the field or any ancestor to retone it. */
	.slug-field {
		--_accent: var(--slug-field-accent, #18181b);
		--_ink: var(--slug-field-ink, #18181b);
		--_muted: var(--slug-field-muted, #52525b);
		--_placeholder: var(--slug-field-placeholder, #71717a);
		/* 3:1 against white: the edge is the only thing marking an empty field (WCAG 1.4.11). */
		--_hairline: var(--slug-field-hairline, rgb(0 0 0 / 0.44));
		--_surface: var(--slug-field-surface, #ffffff);
		--_success: var(--slug-field-success, #15803d);
		--_danger: var(--slug-field-danger, #b91c1c);

		/* Formulas: the strip's raised fill and divider, and the hover edge, follow any retone. */
		--_raised: color-mix(in oklab, var(--_surface), var(--_ink) 4%);
		--_divider: color-mix(in oklab, var(--_hairline) 35%, transparent);
		--_edge-hover: color-mix(in oklab, var(--_hairline), var(--_ink) 25%);
		--_ease: cubic-bezier(0.2, 0, 0, 1);
		--_h: 2.25rem;
		--_edge: var(--_hairline);
		--_ring: var(--_accent);
	}
	@media (pointer: coarse) {
		.slug-field__control {
			--_h: 2.75rem;
		}
	}
	.slug-field[data-invalid] {
		--_edge: var(--_danger);
		--_ring: var(--_danger);
	}

	/* The edge and halo follow the input inside, so their transition lives with these rules. */
	.slug-field__control {
		transition-property: border-color, box-shadow;
		transition-duration: 150ms;
		transition-timing-function: var(--_ease);
	}
	@media (hover: hover) {
		/* Only the input row takes a press, so only it darkens the edge; the URL strip stays selectable text. */
		.slug-field__control:has(.slug-field__row:hover):not(:has(input:disabled)) {
			--_edge: var(--_edge-hover);
		}
		.slug-field[data-invalid] .slug-field__control:has(.slug-field__row:hover) {
			--_edge: var(--_danger);
		}
	}
	/* Focus: a two-pixel edge (border plus one ring) around both tiers, with a soft halo. */
	.slug-field__control:has(input:focus-visible) {
		border-color: var(--_ring);
		box-shadow:
			0 0 0 1px var(--_ring),
			0 0 0 4px color-mix(in oklab, var(--_ring) 14%, transparent);
	}
	.slug-field__control:has(input:disabled) {
		opacity: 0.55;
	}

	/* Small text buttons reach 44 px on touch screens through an invisible hit area. */
	@media (pointer: coarse) {
		.slug-field__action::after,
		.slug-field__suggest::after {
			content: '';
			position: absolute;
			inset: -0.75rem -0.5rem;
		}
	}

	/* Pending: the spinner turns at a constant rate (an eased turn reads as stuttering); under reduced motion it holds still and the text carries it. */
	.slug-field__spinner {
		animation: slug-field-spin 0.8s linear infinite;
	}
	@media (prefers-reduced-motion: reduce) {
		.slug-field__spinner {
			animation: none;
		}
	}
	@keyframes slug-field-spin {
		to {
			transform: rotate(1turn);
		}
	}

	@media (forced-colors: active) {
		.slug-field__control:has(input:focus-visible) {
			outline: 2px solid Highlight;
			outline-offset: 2px;
		}
	}
</style>
