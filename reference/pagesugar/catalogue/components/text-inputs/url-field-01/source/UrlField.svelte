<!--
	A web address field: a visible label, an optional hint, the input with an optional fixed
	https:// prefix inside the same border, and one line under it that carries either the
	normalisation notice ("Added https://") or an error. On blur it parses the address with the
	URL constructor, adds https:// when it is missing (if allowed), and checks the scheme and
	host against your rules. It never fetches the address or claims the site exists. Before any
	script runs it is a plain native type=url field, so it submits with its form and the
	browser's own URL validation applies.
-->
<script lang="ts" module>
	export type UrlFieldProtocol = 'require' | 'add-https' | 'prefix-adornment';
	export type UrlFieldReason = 'unparseable' | 'protocol' | 'host';
	export type UrlFieldSize = 'sm' | 'md';
	export type UrlFieldRequiredIndicator = 'required' | 'optional' | 'none';
	export type UrlFieldMessages = Partial<Record<UrlFieldReason, string>>;
	export type UrlFieldCheck =
		| { ok: true; value: string; added: boolean }
		| { ok: false; reason: UrlFieldReason; value: string };
	export interface UrlFieldRules {
		protocol?: UrlFieldProtocol;
		allowedProtocols?: readonly string[];
		allowedHosts?: readonly string[];
	}

	/* Schemes that run code or carry their own document. Rejected whatever allowedProtocols says. */
	const BLOCKED = new Set(['javascript:', 'data:', 'vbscript:']);
	/* The schemes a prefix stands for; anything else typed in prefix mode is refused, not rewritten. */
	const WEB = /^https?:\/\//i;
	/*
	 * Any "scheme:" at the start, written with or without "//" (mailto:, ftp:mira@…), except a
	 * port: "localhost:3000" and "example.com:8080/x" are a host, so they still get https://.
	 */
	const hasScheme = (text: string) => /^[a-z][a-z\d+.-]*:(?!\d+(?:[/?#]|$))/i.test(text);
	/* Zero-width characters that ride along with copied links. */
	const INVISIBLE = new RegExp('[\\u200B-\\u200D\\u2060\\uFEFF]', 'g');

	const toProtocol = (scheme: string) => scheme.toLowerCase().replace(/:?$/, ':');

	/** Hostnames as the URL parser writes them: lowercase, punycode, no trailing dot. */
	function toHost(host: string): string | null {
		try {
			return new URL(`https://${host.trim()}`).hostname.replace(/\.$/, '');
		} catch {
			return null;
		}
	}

	/**
	 * The check the field runs on blur, exported so a form or server can run the same rules.
	 * Empty is not invalid here; use required for that. Hosts match exactly or as a subdomain,
	 * so github.com accepts www.github.com and never github.com.example.net.
	 */
	export function checkUrl(input: string, rules: UrlFieldRules = {}): UrlFieldCheck {
		const {
			protocol = 'add-https',
			allowedProtocols = ['https:', 'http:'],
			allowedHosts = []
		} = rules;
		const trimmed = input.replace(INVISIBLE, '').trim();
		if (!trimmed) return { ok: true, value: '', added: false };

		/*
		 * The URL parser ignores tabs and newlines anywhere, so "java\nscript:" is javascript:. Read
		 * the scheme the same way, and refuse the blocked ones before any prefix is added or removed.
		 */
		const bare = trimmed.replace(/[\t\n\r]/g, '');
		if (/^(?:javascript|data|vbscript):/i.test(bare)) {
			return { ok: false, reason: 'protocol', value: trimmed };
		}

		let text = bare;
		let added = false;
		if (protocol === 'prefix-adornment') {
			if (hasScheme(bare) && !WEB.test(bare)) {
				return { ok: false, reason: 'protocol', value: trimmed };
			}
			text = `https://${bare.replace(WEB, '')}`;
		} else if (!hasScheme(bare)) {
			if (protocol === 'require') return { ok: false, reason: 'protocol', value: trimmed };
			text = `${bare.startsWith('//') ? 'https:' : 'https://'}${bare}`;
			added = true;
		}

		let url: URL;
		try {
			url = new URL(text);
		} catch {
			return { ok: false, reason: 'unparseable', value: trimmed };
		}

		const allowed = allowedProtocols.map(toProtocol);
		if (BLOCKED.has(url.protocol) || !allowed.includes(url.protocol)) {
			return { ok: false, reason: 'protocol', value: text };
		}

		/* A web address needs a host with a dot in it ("examplecom" is a typo, not a site). */
		const host = url.hostname.replace(/\.$/, '');
		if (/^https?:$/.test(url.protocol)) {
			const looksLikeHost = host.includes('.') || host === 'localhost' || host.startsWith('[');
			if (!looksLikeHost) return { ok: false, reason: 'unparseable', value: trimmed };
		}

		if (allowedHosts.length) {
			const hosts = allowedHosts.map(toHost).filter((h): h is string => !!h);
			if (!hosts.some((h) => host === h || host.endsWith(`.${h}`))) {
				return { ok: false, reason: 'host', value: text };
			}
		}

		return { ok: true, value: text, added };
	}
</script>

<script lang="ts">
	import { onMount } from 'svelte';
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
		| 'oninput'
		| 'onblur'
		| 'onkeydown'
	>;

	interface Props extends Passthrough {
		/** Visible label. Always shown; the placeholder never stands in for it. */
		label: string;
		/** Bindable value: what the person typed, normalised on blur. Always the full URL. */
		value?: string;
		/** Form field name for native submission. */
		name?: string;
		/** 'add-https' adds https:// on blur, 'require' asks for the scheme, 'prefix-adornment' shows a fixed https://. */
		protocol?: UrlFieldProtocol;
		/** Permitted schemes. javascript:, data: and vbscript: are always rejected. */
		allowedProtocols?: readonly string[];
		/** Restrict to these hosts and their subdomains, such as ['github.com']. */
		allowedHosts?: readonly string[];
		/** Called on blur, Enter or validate() when the value fails the local checks. */
		onInvalid?: (reason: UrlFieldReason) => void;
		/** Help text under the label, linked with aria-describedby. */
		hint?: string;
		/** Error from the consumer, such as a server reply. Shown instead of any local error. */
		error?: string | null;
		/** Messages for the local checks, in your own words or language. */
		messages?: UrlFieldMessages;
		/** The notice shown and announced when https:// is added. */
		addedNotice?: string;
		/** Read with the field in prefix-adornment mode, so the fixed prefix is not visual only. */
		prefixDescription?: string;
		/** Autofill token. Defaults to 'url'. */
		autocomplete?: HTMLInputAttributes['autocomplete'];
		/** Native required attribute. Shows the Required marker unless requiredIndicator says otherwise. */
		required?: boolean;
		/** Which marker follows the label. Defaults to 'required' for required fields, otherwise 'none'. */
		requiredIndicator?: UrlFieldRequiredIndicator;
		/** Marker text for required fields, for other languages. */
		requiredLabel?: string;
		/** Marker text for optional fields, for other languages. */
		optionalLabel?: string;
		/** Read before the error by screen readers only, for other languages. */
		errorPrefix?: string;
		/** sm 32 px, md 36 px tall, matching action buttons; 44 px on touch screens. */
		size?: UrlFieldSize;
		/** Hold one line under the field for the notice or error, so neither moves anything below. */
		reserveFeedback?: boolean;
		/** Input id. Defaults to one generated per instance. */
		id?: string;
		/** Extra classes on the outer wrapper, for placement. */
		class?: string;
	}

	let {
		label,
		value = $bindable(),
		name,
		protocol = 'add-https',
		allowedProtocols = ['https:', 'http:'],
		allowedHosts = [],
		onInvalid,
		hint,
		error = null,
		messages,
		addedNotice = 'Added https://',
		prefixDescription = 'Starts with https://',
		autocomplete = 'url',
		required = false,
		requiredIndicator,
		requiredLabel = 'Required',
		optionalLabel = 'Optional',
		errorPrefix = 'Error:',
		size = 'md',
		reserveFeedback = true,
		id,
		class: className,
		...rest
	}: Props = $props();

	const uid = $props.id();
	const inputId = $derived(id ?? `${uid}-input`);
	const hintId = `${uid}-hint`;
	const prefixId = `${uid}-prefix`;
	const noticeId = `${uid}-notice`;
	const errorId = `${uid}-error`;

	/* After hydration, prefix mode shows a fixed https:// and submits through a hidden input. Before it, the field is a plain named type=url input holding the full URL. */
	let hydrated = $state(false);
	onMount(() => {
		hydrated = true;
	});
	const prefixed = $derived(protocol === 'prefix-adornment' && hydrated);
	const marker = $derived(requiredIndicator ?? (required ? 'required' : 'none'));

	/* The local result of the last check: a reason while it failed, and whether https:// was added. */
	let reason: UrlFieldReason | null = $state(null);
	let added = $state(false);
	const schemes = $derived(
		allowedProtocols
			.map((p) => p.toLowerCase().replace(/:?$/, ''))
			.filter((p) => p !== 'javascript' && p !== 'data' && p !== 'vbscript')
			.map((p) => (p === 'http' || p === 'https' ? `${p}://` : `${p}:`))
	);
	const defaults = $derived({
		unparseable:
			protocol === 'require'
				? 'Enter a full web address, such as https://example.com'
				: 'Enter a web address, such as example.com',
		protocol: `Start the address with ${schemes.join(' or ')}`,
		host: `Use a ${allowedHosts.join(' or ')} address`
	});
	const messageFor = (r: UrlFieldReason) => messages?.[r] ?? defaults[r];
	const localError = $derived(reason ? messageFor(reason) : null);
	const shownError = $derived(error || localError);
	const invalid = $derived(!!shownError);
	const noticed = $derived(added && !invalid);

	/* Hint, then the fixed prefix, then the notice or error, then anything the consumer attached. */
	const describedBy = $derived(
		[
			...new Set(
				[
					hint && hintId,
					prefixed && prefixId,
					noticed && noticeId,
					invalid && errorId,
					...(rest['aria-describedby'] ?? '').split(/\s+/)
				].filter(Boolean)
			)
		].join(' ') || undefined
	);

	/* In prefix mode the person edits only what follows https://. */
	const display = (url: string) => (prefixed ? url.replace(WEB, '') : url);

	let input: HTMLInputElement | undefined = $state();

	/*
	 * Writes from the input: typing, a form reset, and edits made before hydration all land here
	 * through bind:value, so the visible text, the bound value and the hidden input agree.
	 */
	function write(text: string) {
		/* A pasted full URL loses its scheme, so the field never reads https://https://. */
		const rest = prefixed ? text.trimStart().replace(WEB, '') : text;
		/* Any other scheme stays as typed, so the check refuses it rather than hiding it behind https://. */
		const foreign = hasScheme(rest);
		value = prefixed && !foreign ? (rest ? `https://${rest}` : '') : rest;
		added = false;
		/* An error clears as soon as the address passes; a new one waits for blur. */
		if (reason && check(value).ok) reason = null;
	}

	const check = (text: string) => checkUrl(text, { protocol, allowedProtocols, allowedHosts });

	/*
	 * Native submission follows the rules from the first render, touched or not: a failing value
	 * blocks the form with its message even before blur shows it.
	 */
	$effect(() => {
		const result = check(value ?? '');
		input?.setCustomValidity(result.ok ? '' : messageFor(result.reason));
	});

	/**
	 * Run the checks now, as blur and Enter do: normalise the value, show any error, call
	 * onInvalid and block native submission while it fails. Returns the result.
	 */
	export function validate(): UrlFieldCheck {
		const result = check(value ?? '');
		if (result.ok || result.reason !== 'unparseable') value = result.value;
		added = result.ok && result.added;
		reason = result.ok ? null : result.reason;
		/* Enter submits straight after this handler, so the input must hold the new state now. */
		if (input) {
			input.value = display(value ?? '');
			input.setCustomValidity(result.ok ? '' : messageFor(result.reason));
		}
		if (!result.ok) onInvalid?.(result.reason);
		return result;
	}

	function onkeydown(event: KeyboardEvent) {
		if (event.key === 'Enter' && !event.isComposing) validate();
	}

	/* Schemes and hosts inside messages, split out so each can read left to right in RTL copy. */
	const fragments = (text: string) =>
		text.split(/((?:[a-z][a-z\d+.-]*:\/\/)?[\w-]+(?:\.[\w-]+)+\/?|[a-z][a-z\d+.-]*:\/\/)/i);

	/* A press on the prefix or the border focuses the input, as a press inside one box should. */
	function focusInput(event: PointerEvent) {
		if (!input || event.button !== 0 || event.target === input) return;
		if (input.matches(':disabled')) return;
		event.preventDefault();
		input.focus();
	}
</script>

<!-- An address inside a sentence keeps its own order, so "נוסף https://" never reads "//:https". -->
{#snippet isolated(text: string)}{#each fragments(text) as part, i (i)}{#if i % 2}<bdi dir="ltr"
				>{part}</bdi
			>{:else}{part}{/if}{/each}{/snippet}

<div
	class={['url-field min-w-0', className]}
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

	<!-- Addresses read left to right in every language, so the row keeps that order in RTL pages. -->
	<!-- svelte-ignore a11y_no_static_element_interactions -->
	<div
		dir="ltr"
		class={[
			'url-field__control mt-2 flex min-h-(--_h) items-stretch border',
			'border-(--_edge) bg-(--_surface) text-(--_ink)',
			size === 'sm' ? 'rounded-md' : 'rounded-lg'
		]}
		onpointerdown={focusInput}
	>
		{#if prefixed}
			<span
				class={[
					'flex shrink-0 cursor-text items-center ps-3 whitespace-nowrap text-(--_muted) select-none',
					'pointer-coarse:text-base',
					size === 'sm' ? 'text-[13px] leading-5' : 'text-sm leading-5'
				]}
				aria-hidden="true">https://</span
			>
			<span id={prefixId} class="sr-only">{prefixDescription}</span>
		{/if}
		<input
			bind:this={input}
			{...rest}
			bind:value={() => display(value ?? ''), write}
			type={prefixed ? 'text' : 'url'}
			inputmode="url"
			name={prefixed ? undefined : name}
			{autocomplete}
			{required}
			spellcheck={false}
			autocapitalize="none"
			autocorrect="off"
			id={inputId}
			aria-describedby={describedBy}
			aria-invalid={invalid ? 'true' : undefined}
			class={[
				'url-field__input w-full min-w-0 flex-1 truncate bg-transparent text-(--_ink) outline-none',
				'placeholder:text-(--_placeholder) disabled:cursor-not-allowed',
				'pointer-coarse:text-base',
				size === 'sm' ? 'text-[13px] leading-5' : 'text-sm leading-5',
				prefixed ? 'ps-0 pe-3' : 'px-3'
			]}
			onblur={() => {
				if (!input?.readOnly) validate();
			}}
			{onkeydown}
		/>
		{#if prefixed && name}
			<input type="hidden" {name} value={value ?? ''} form={rest.form} disabled={rest.disabled} />
		{/if}
	</div>

	<!-- One cell holds the notice and the error, so swapping them never changes the height. -->
	<div class={['grid', reserveFeedback && 'min-h-6']}>
		<p
			id={noticeId}
			role="status"
			class={[
				'col-start-1 row-start-1 flex items-start gap-1 text-[13px] leading-5 text-(--_muted)',
				noticed && 'mt-1'
			]}
		>
			{#if noticed}<span class="grid h-lh shrink-0 place-items-center" aria-hidden="true"
					><svg class="size-3.5" viewBox="0 0 16 16" fill="none"
						><path
							d="M3.5 8.25 6.5 11.25 12.5 4.75"
							stroke="currentColor"
							stroke-width="1.75"
							stroke-linecap="round"
							stroke-linejoin="round"
						/></svg
					></span
				><span class="min-w-0">{@render isolated(addedNotice)}</span>{/if}
		</p>
		{#if invalid}
			<p
				id={errorId}
				class="col-start-1 row-start-1 mt-1 flex items-start gap-1 text-[13px] leading-5 text-(--_danger)"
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
					><span class="sr-only">{`${errorPrefix} `}</span>{@render isolated(
						shownError ?? ''
					)}</span
				>
			</p>
		{/if}
	</div>
</div>

<style>
	/* Public tokens: set --url-field-* on the field or any ancestor to retone it. */
	.url-field {
		--_accent: var(--url-field-accent, #18181b);
		--_danger: var(--url-field-danger, #b91c1c);
		--_ink: var(--url-field-ink, #18181b);
		--_muted: var(--url-field-muted, #52525b);
		--_placeholder: var(--url-field-placeholder, #71717a);
		/* 3:1 against white: the edge is the only thing marking an empty field (WCAG 1.4.11). */
		--_hairline: var(--url-field-hairline, rgb(0 0 0 / 0.44));
		--_surface: var(--url-field-surface, #ffffff);

		--_h: 2.25rem;
		--_edge: var(--_hairline);
		--_ring: var(--_accent);
	}
	.url-field[data-size='sm'] {
		--_h: 2rem;
	}
	@media (pointer: coarse) {
		.url-field[data-size] {
			--_h: 2.75rem;
		}
	}

	/* Invalid: the edge and the focus ring both carry the error colour. */
	.url-field[data-invalid] {
		--_edge: var(--_danger);
		--_ring: var(--_danger);
	}

	/* The edge, fill and halo follow the input inside, so their transition lives with them. */
	.url-field__control {
		transition-property: border-color, box-shadow, background-color;
		transition-duration: 150ms;
		transition-timing-function: cubic-bezier(0.2, 0, 0, 1);
	}
	@media (prefers-reduced-motion: reduce) {
		.url-field__control {
			transition-duration: 0s;
		}
	}

	/* Hover only where typing is possible: one step darker edge. */
	@media (hover: hover) {
		.url-field__control:hover:not(:has(input:disabled, input[readonly])) {
			--_edge: color-mix(in oklab, var(--_hairline), var(--_ink) 25%);
		}
		.url-field[data-invalid] .url-field__control:hover {
			--_edge: var(--_danger);
		}
	}

	/* Focus: a two-pixel edge in the accent (one border plus one ring), with a soft halo outside. */
	.url-field__control:has(input:focus-visible) {
		border-color: var(--_ring);
		box-shadow:
			0 0 0 1px var(--_ring),
			0 0 0 4px color-mix(in oklab, var(--_ring) 14%, transparent);
	}

	/* Read-only and disabled: a raised fill; disabled also fades and stops responding. */
	.url-field__control:has(input[readonly]),
	.url-field__control:has(input:disabled) {
		background-color: color-mix(in oklab, var(--_surface), var(--_ink) 4%);
	}
	.url-field__control:has(input:disabled) {
		opacity: 0.55;
		cursor: not-allowed;
	}
	.url-field__control:has(input:disabled) > span {
		cursor: not-allowed;
	}

	/* Autofill: keep the input transparent and tint the whole shape, prefix included. */
	.url-field__input:autofill {
		-webkit-text-fill-color: var(--_ink);
		transition: background-color 0s 86400s;
	}
	.url-field__control:has(input:autofill) {
		background-color: color-mix(in oklab, var(--_surface), var(--_accent) 6%);
	}

	/* Forced colours drop shadows and repaint borders, so focus becomes a system-colour outline. */
	@media (forced-colors: active) {
		.url-field__control:has(input:focus-visible) {
			outline: 2px solid Highlight;
			outline-offset: 2px;
		}
	}
</style>
