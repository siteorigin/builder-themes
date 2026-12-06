<script lang="ts" module>
	export type SubscribeResult = { ok: true } | { ok: false; message: string };

	export interface FooterLink {
		label: string;
		href: string;
		/** Opens in a new tab and says so, visibly and to assistive technology. */
		external?: boolean;
	}

	export interface FooterColumn {
		heading: string;
		links: FooterLink[];
	}
</script>

<script lang="ts">
	import { onMount } from 'svelte';

	interface Props {
		onSubscribe: (email: string) => Promise<SubscribeResult>;
		signupTitle: string;
		copyright: string;
		signupDescription?: string;
		privacyNote?: string;
		columns?: FooterColumn[];
		legalLinks?: FooterLink[];
		signupPlacement?: 'side-column' | 'top-band';
		headingLevel?: 2 | 3 | 4;
		label?: string;
		placeholder?: string;
		submitLabel?: string;
		pendingLabel?: string;
		successMessage?: string;
		errorMessage?: string;
		navLabel?: string;
		legalLabel?: string;
		newTabLabel?: string;
	}

	let {
		onSubscribe,
		signupTitle,
		copyright,
		signupDescription,
		privacyNote,
		columns = [],
		legalLinks = [],
		signupPlacement = 'side-column',
		headingLevel = 2,
		label = 'Email address',
		placeholder = 'you@example.com',
		submitLabel = 'Subscribe',
		pendingLabel = 'Subscribing…',
		successMessage = 'Thanks for subscribing.',
		errorMessage = 'Something went wrong. Please try again.',
		navLabel = 'Footer',
		legalLabel = 'Legal',
		newTabLabel = '(opens in new tab)'
	}: Props = $props();

	const uid = $props.id();
	const headingTag = $derived(`h${headingLevel}`);

	const groups = $derived(columns.filter((column) => column.links.length > 0));
	/* With no columns to sit beside, the signup takes the band layout rather than a stranded third. */
	const beside = $derived(signupPlacement === 'side-column' && groups.length > 0);

	/*
	 * Beside the signup the groups share three fifths of the width, so four is the most one row
	 * holds; across the full width, five. Complete static classes for each track count.
	 */
	const lgCols: Record<number, string> = {
		1: 'lg:grid-cols-1',
		2: 'lg:grid-cols-2',
		3: 'lg:grid-cols-3',
		4: 'lg:grid-cols-4',
		5: 'lg:grid-cols-5'
	};
	const tracks = $derived(Math.min(groups.length, beside ? 4 : 5));
	const columnsClass = $derived(lgCols[tracks]);
	/* Below lg the groups pair up; an odd last group takes the whole row and splits its list in two. */
	const isWide = (index: number) => groups.length % 2 === 1 && index === groups.length - 1;
	/*
	 * From lg, a group left alone on the last row would strand one narrow track beside empty ones,
	 * so it spans the row and its links flow across the same tracks as the groups above.
	 */
	const isLone = (index: number) =>
		groups.length > tracks && groups.length % tracks === 1 && index === groups.length - 1;

	let email = $state('');
	let status = $state<'idle' | 'pending' | 'success' | 'error'>('idle');
	let failure = $state('');
	// The submit button stays disabled until hydration, so the form never falls back to a native
	// GET submission that would put the address in the URL. The links need no script at all.
	let hydrated = $state(false);

	onMount(() => {
		hydrated = true;
	});

	const describedBy = $derived(
		[status === 'error' ? `${uid}-message` : '', privacyNote ? `${uid}-note` : '']
			.filter(Boolean)
			.join(' ') || undefined
	);

	// Feedback describes the submission it followed; once the address changes, it goes.
	function clearFeedback() {
		if (status === 'success' || status === 'error') {
			status = 'idle';
			failure = '';
		}
	}

	async function handleSubmit(event: SubmitEvent) {
		event.preventDefault();
		if (status === 'pending') return;

		status = 'pending';
		failure = '';

		try {
			const result = await onSubscribe(email.trim());
			if (result.ok) {
				status = 'success';
				email = '';
			} else {
				status = 'error';
				failure = result.message || errorMessage;
			}
		} catch {
			status = 'error';
			failure = errorMessage;
		}
	}

	/*
	 * The arrow travels with the label's last word, so a wrapped label never leaves it alone on a
	 * line. A last word too long to hold together is left free to break.
	 */
	const splitLabel = (text: string) => {
		const trimmed = text.trim();
		const at = trimmed.lastIndexOf(' ') + 1;
		return { head: trimmed.slice(0, at), tail: trimmed.slice(at) };
	};

	/* One link style for every list: muted at rest, ink on hover, a 44 px row on a coarse pointer. */
	const linkClass =
		'inline-flex max-w-full min-h-11 min-w-11 items-center rounded-sm text-(--_muted) transition-colors duration-150 ease-(--_ease) hover:text-(--_ink) focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--_accent) pointer-fine:min-h-0 pointer-fine:min-w-0';
</script>

{#snippet anchor(link: FooterLink)}
	<a
		href={link.href}
		class={linkClass}
		target={link.external ? '_blank' : undefined}
		rel={link.external ? 'noopener noreferrer' : undefined}
	>
		<span class="min-w-0 [overflow-wrap:anywhere]">
			{#if link.external}
				{@const { head, tail } = splitLabel(link.label)}
				{head}<span class={tail.length <= 24 ? 'whitespace-nowrap' : undefined}
					>{tail}<svg
						class="ms-0.5 inline size-3.5 align-[-0.125em] rtl:-scale-x-100"
						viewBox="0 0 16 16"
						fill="none"
						stroke="currentColor"
						stroke-width="1.75"
						stroke-linecap="round"
						stroke-linejoin="round"
						aria-hidden="true"><path d="M4.5 11.5l7-7M6 4.5h5.5V10" /></svg
					></span
				><span class="sr-only">&nbsp;{newTabLabel}</span>
			{:else}
				{link.label}
			{/if}
		</span>
	</a>
{/snippet}

<!--
	The move: the signup leads the footer as one field-and-button row under a 24 px title, and the
	signup and every link column hang from the same ink rule. Beside the columns (side-column) the
	invitation and the index start on one line; above them (top-band, or whenever there are no
	columns) the signup splits its offer from its form across that rule. Below lg everything
	stacks in reading order, signup first, each part still hanging from its rule.
-->
<footer
	class="footer-newsletter border-t border-(--_hairline) bg-(--_surface) px-4 pt-16 pb-8 text-start sm:px-6 sm:pt-24 lg:px-8 lg:pt-32"
>
	<div class="mx-auto max-w-6xl">
		<div class={['grid gap-12', beside && 'lg:grid-cols-[minmax(0,2fr)_minmax(0,3fr)]']}>
			<section
				aria-labelledby="{uid}-title"
				class={[
					'min-w-0 border-t border-(--_rule) pt-4',
					!beside && 'lg:grid lg:grid-cols-2 lg:items-start lg:gap-x-12'
				]}
			>
				<div class="min-w-0">
					<svelte:element
						this={headingTag}
						id="{uid}-title"
						class="footer-newsletter__tracked footer-newsletter__phrase text-2xl leading-[1.2] font-semibold tracking-[-0.02em] text-balance [overflow-wrap:anywhere] text-(--_ink)"
					>
						{signupTitle}
					</svelte:element>
					{#if signupDescription}
						<p
							class="footer-newsletter__measure footer-newsletter__phrase mt-4 max-w-[30em] text-base leading-6 text-pretty [overflow-wrap:anywhere] text-(--_muted)"
						>
							{signupDescription}
						</p>
					{/if}
				</div>

				<form class={['min-w-0', beside ? 'mt-8' : 'mt-8 lg:mt-0']} onsubmit={handleSubmit}>
					<label for="{uid}-email" class="block text-[13px] leading-5 font-medium text-(--_ink)"
						>{label}</label
					>
					<!--
						One shape, not two boxes: the shell draws the field's boundary and takes the focus
						ring, the input is transparent inside it, and the button runs flush to the shell's end
						edge with the shell's own end radius, so the two read as halves of one control.
						Where the pointer is coarse, the field and the button clear 44 px.
					-->
					<div class="footer-newsletter__shell mt-2 flex max-w-md items-stretch rounded-lg">
						<input
							id="{uid}-email"
							name="email"
							type="email"
							autocomplete="email"
							spellcheck="false"
							required
							bind:value={email}
							oninput={clearFeedback}
							{placeholder}
							readonly={status === 'pending'}
							aria-describedby={describedBy}
							class="footer-newsletter__field min-h-10 min-w-0 flex-1 rounded-s-lg bg-transparent px-3 text-base text-(--_ink) placeholder:text-(--_muted) focus:outline-none sm:text-sm pointer-coarse:min-h-11"
						/>
						<!-- Both labels share one grid cell, so the button keeps one width while pending. -->
						<button
							type="submit"
							disabled={!hydrated}
							aria-disabled={status === 'pending' ? 'true' : undefined}
							class="footer-newsletter__button grid min-h-10 max-w-[45%] shrink-0 items-center rounded-e-lg bg-(--_accent) px-4 py-2 text-center text-sm leading-5 font-medium text-balance text-(--_on-accent) transition-[background-color] duration-140 ease-(--_ease) hover:bg-(--_accent-hover) focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--_accent) active:scale-[.98] disabled:cursor-not-allowed disabled:opacity-60 aria-disabled:cursor-progress aria-disabled:bg-(--_accent) motion-reduce:transition-none motion-reduce:active:scale-100 pointer-coarse:min-h-11"
						>
							<span
								class={['col-start-1 row-start-1', status === 'pending' && 'invisible']}
								aria-hidden={status === 'pending' ? 'true' : undefined}>{submitLabel}</span
							>
							<span
								class={['col-start-1 row-start-1', status !== 'pending' && 'invisible']}
								aria-hidden={status !== 'pending' ? 'true' : undefined}>{pendingLabel}</span
							>
						</button>
					</div>

					{#if privacyNote}
						<p
							id="{uid}-note"
							class="footer-newsletter__measure footer-newsletter__phrase mt-3 max-w-[30em] text-[13px] leading-5 text-pretty [overflow-wrap:anywhere] text-(--_muted)"
						>
							{privacyNote}
						</p>
					{/if}

					<!--
						A persistent polite region, last in the column, reserving two lines so a message
						pushes nothing. Success and error each carry a mark as well as a colour.
					-->
					<div class="mt-3 min-h-10 text-sm leading-5" aria-live="polite" aria-atomic="true">
						{#if status === 'pending'}
							<p class="sr-only">{pendingLabel}</p>
						{:else if status === 'success'}
							<p id="{uid}-message" class="flex gap-2 font-medium text-(--_success)">
								<span class="flex h-5 shrink-0 items-center">
									<svg
										class="size-4"
										viewBox="0 0 16 16"
										fill="none"
										stroke="currentColor"
										stroke-width="1.75"
										stroke-linecap="round"
										stroke-linejoin="round"
										aria-hidden="true"
									>
										<path d="M13.5 4.5 6.5 12 2.5 8.2" />
									</svg>
								</span>
								<span class="min-w-0 [overflow-wrap:anywhere]">{successMessage}</span>
							</p>
						{:else if status === 'error'}
							<p id="{uid}-message" class="flex gap-2 font-medium text-(--_error)">
								<span class="flex h-5 shrink-0 items-center">
									<svg
										class="size-4"
										viewBox="0 0 16 16"
										fill="none"
										stroke="currentColor"
										stroke-width="1.75"
										stroke-linecap="round"
										stroke-linejoin="round"
										aria-hidden="true"
									>
										<path d="M8 1.5 15 14H1z" />
										<path d="M8 6.5v3.25M8 12.1v.01" />
									</svg>
								</span>
								<span class="min-w-0 [overflow-wrap:anywhere]">{failure}</span>
							</p>
						{/if}
					</div>
				</form>
			</section>

			{#if groups.length}
				<nav aria-label={navLabel} class="min-w-0">
					<div class={['grid grid-cols-2 items-start gap-x-8 gap-y-12', columnsClass]}>
						{#each groups as column, index (index)}
							<div
								class={[
									'min-w-0 border-t border-(--_rule) pt-4',
									isWide(index) && 'col-span-2',
									isLone(index) ? 'lg:col-span-full' : isWide(index) && 'lg:col-span-1'
								]}
							>
								<svelte:element
									this={headingTag}
									id="{uid}-heading-{index}"
									class="text-sm leading-5 font-semibold text-balance [overflow-wrap:anywhere] text-(--_ink)"
								>
									{column.heading}
								</svelte:element>
								<ul
									role="list"
									aria-labelledby="{uid}-heading-{index}"
									class={[
										'mt-4 grid text-sm leading-5 pointer-coarse:mt-0 pointer-fine:gap-y-3',
										(isWide(index) || isLone(index)) && 'gap-x-8',
										isWide(index) && 'grid-cols-2',
										isLone(index) ? columnsClass : isWide(index) && 'lg:grid-cols-1'
									]}
								>
									{#each column.links as link, linkIndex (linkIndex)}
										<li class="min-w-0">{@render anchor(link)}</li>
									{/each}
								</ul>
							</div>
						{/each}
					</div>
				</nav>
			{/if}
		</div>

		<div
			class="mt-12 flex flex-col gap-3 border-t border-(--_hairline) pt-8 text-[13px] leading-5 text-(--_muted) sm:flex-row sm:items-start sm:justify-between sm:gap-8"
		>
			<p class="max-w-[30em] min-w-0 text-pretty [overflow-wrap:anywhere] tabular-nums">
				{copyright}
			</p>
			{#if legalLinks.length}
				<ul
					role="list"
					aria-label={legalLabel}
					class="flex flex-wrap gap-x-8 sm:justify-end pointer-fine:gap-y-3"
				>
					{#each legalLinks as link, index (index)}
						<li class="min-w-0">{@render anchor(link)}</li>
					{/each}
				</ul>
			{/if}
		</div>
	</div>
</footer>

<style>
	/* Public tokens: set --footer-newsletter-* on this footer or any ancestor to retone it. */
	.footer-newsletter {
		--_accent: var(--footer-newsletter-accent, #18181b);
		--_on-accent: var(--footer-newsletter-on-accent, #ffffff);
		--_ink: var(--footer-newsletter-ink, #18181b);
		--_muted: var(--footer-newsletter-muted, #52525b);
		--_rule: var(--footer-newsletter-rule, #18181b);
		--_hairline: var(--footer-newsletter-hairline, rgb(0 0 0 / 0.08));
		--_surface: var(--footer-newsletter-surface, #ffffff);
		--_field: var(--footer-newsletter-field, #ffffff);
		/* The lightest zinc step between 400 and 500 that holds the field's boundary at 3:1 on white. */
		--_control-border: var(--footer-newsletter-control-border, #8b8b94);
		--_success: var(--footer-newsletter-success, #15803d);
		--_error: var(--footer-newsletter-error, #b91c1c);
		--_scheme: var(--footer-newsletter-color-scheme, light);

		/* Derived so one accent drives the button and its hover. Not part of the public set. */
		--_accent-hover: color-mix(in srgb, var(--_accent) 86%, var(--_surface));
		/* The state-change curve (§3.6), shared by the links, the shell's ring and the button's fill. */
		--_ease: cubic-bezier(0.2, 0, 0, 1);

		/* The browser paints the caret and the autofill fill from the declared scheme, so a dark
		   palette has to be able to move it with the surface. */
		color-scheme: var(--_scheme);
	}

	/*
	 * Selected text takes the accent pair, so a copied address reads in the brand's colours.
	 * CSS, because it styles every element the footer renders rather than one.
	 */
	.footer-newsletter ::selection {
		background-color: var(--_accent);
		color: var(--_on-accent);
	}

	/* An inset ring rather than a border, so the button can run flush to the shell's end edge with
	   exactly the shell's radius and cover the ring where they meet. */
	.footer-newsletter__shell {
		background-color: var(--_field);
		box-shadow: inset 0 0 0 1px var(--_control-border);
		transition: box-shadow 140ms var(--_ease);
	}

	/* The ring follows the shell's radius two pixels out. Without :has() it shows whenever either
	   half has focus; with it, the ring belongs to the field alone and the button draws its own. */
	.footer-newsletter__shell:focus-within {
		box-shadow:
			inset 0 0 0 1px var(--_accent),
			0 0 0 2px var(--_surface),
			0 0 0 4px var(--_accent);
	}

	@supports selector(:has(*)) {
		.footer-newsletter__shell:focus-within {
			box-shadow: inset 0 0 0 1px var(--_control-border);
		}

		.footer-newsletter__shell:has(.footer-newsletter__field:focus-visible) {
			box-shadow:
				inset 0 0 0 1px var(--_accent),
				0 0 0 2px var(--_surface),
				0 0 0 4px var(--_accent);
		}
	}

	/* Blink and WebKit paint their own fill over an autofilled address; pin it to the field and
	   ink tokens and redraw the boundary above it. The delay stops the engine animating it back. */
	.footer-newsletter__field:-webkit-autofill,
	.footer-newsletter__field:-webkit-autofill:hover,
	.footer-newsletter__field:-webkit-autofill:focus {
		-webkit-text-fill-color: var(--_ink);
		caret-color: var(--_ink);
		-webkit-box-shadow:
			inset 0 0 0 1px var(--_control-border),
			inset 0 0 0 1000px var(--_field);
		transition: background-color 100000s ease-in-out 0s;
	}

	/* Forced colours drop box-shadows, so the shell's boundary and ring come back as a border and
	   an outline in system colours. */
	@media (forced-colors: active) {
		.footer-newsletter__shell {
			border: 1px solid CanvasText;
		}

		.footer-newsletter__shell:has(.footer-newsletter__field:focus-visible) {
			outline: 2px solid Highlight;
			outline-offset: 2px;
		}

		.footer-newsletter__button {
			border: 1px solid ButtonText;
		}
	}

	/*
	 * Other scripts. :lang() has no stock variant, so Japanese phrase breaking is CSS, and the
	 * right-to-left resets of the same three elements sit with it. Arabic and Hebrew are never
	 * letter-spaced; tracked text resets under right-to-left.
	 */
	.footer-newsletter__tracked:dir(rtl) {
		letter-spacing: 0;
		line-height: 1.35;
	}

	/* Arabic sets more characters into the same width, so the measure tightens with it. */
	.footer-newsletter__measure:dir(rtl) {
		max-width: 24em;
	}

	/* Japanese breaks cleanly at phrase boundaries rather than mid-word. */
	.footer-newsletter__phrase:lang(ja) {
		word-break: auto-phrase;
	}

	@media (prefers-reduced-motion: reduce) {
		.footer-newsletter__shell {
			transition: none;
		}
	}
</style>
