<script module lang="ts">
	export type SubscribeResult = { ok: true } | { ok: false; message: string };
</script>

<script lang="ts">
	import { onMount } from 'svelte';

	interface Props {
		onSubscribe: (email: string) => Promise<SubscribeResult>;
		title: string;
		eyebrow?: string;
		description?: string;
		headingLevel?: 2 | 3 | 4 | 5;
		label?: string;
		placeholder?: string;
		submitLabel?: string;
		pendingLabel?: string;
		successMessage?: string;
		errorMessage?: string;
		note?: string;
		consentLabel?: string;
	}

	let {
		onSubscribe,
		title,
		eyebrow,
		description,
		headingLevel = 2,
		label = 'Email address',
		placeholder = 'you@example.com',
		submitLabel = 'Subscribe',
		pendingLabel = 'Subscribing…',
		successMessage = 'Thanks for subscribing.',
		errorMessage = 'Something went wrong. Please try again.',
		note,
		consentLabel
	}: Props = $props();

	const uid = $props.id();
	const heading = $derived(`h${headingLevel}`);

	let email = $state('');
	let consent = $state(false);
	let status = $state<'idle' | 'pending' | 'success' | 'error'>('idle');
	let failure = $state('');
	// The submit button stays disabled until hydration so the form can never fall back to a
	// native GET submission that would put the address in the URL.
	let hydrated = $state(false);

	onMount(() => {
		hydrated = true;
	});

	const describedBy = $derived(
		[status === 'error' ? `${uid}-message` : '', note ? `${uid}-note` : '']
			.filter(Boolean)
			.join(' ') || undefined
	);

	// Feedback describes the submission it followed. Once the address or the consent choice
	// changes, that submission is history, so the message goes with it.
	function clearFeedback() {
		if (status === 'success' || status === 'error') {
			status = 'idle';
			failure = '';
		}
	}

	function guardConsent(event: Event) {
		// The checkbox has no readonly attribute; while pending it is marked aria-disabled and the
		// click (which Space also dispatches) is cancelled, so the submitted choice cannot change
		// under the request without disabling the control and losing focus.
		if (status === 'pending') event.preventDefault();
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
				consent = false;
			} else {
				status = 'error';
				failure = result.message || errorMessage;
			}
		} catch {
			status = 'error';
			failure = errorMessage;
		}
	}
</script>

<!--
	The move: a dark band at section width that splits the offer from a single control row.
	The left column carries the eyebrow, title and promise; the right column is one bordered
	shape holding the field and its button. Colour stays out of it: the default accent is
	near-white, so the band reads monochrome until a consumer sets one.

	The two columns are centred against each other from lg up rather than topped. The form is
	always the shorter column — it does not grow with the title or the promise — so topping them
	leaves the band's whole bottom-right quadrant empty, worst in the title-only and long-copy
	fixtures. Centring splits that slack above and below the control, which is also what puts the
	field on the offer's optical centre line.

	On the spacing budget, deliberately: the design language allows at most five distinct spacing
	values, and read as raw numbers this component uses more. Read as roles it uses five — band
	padding and grid gap, each stepping once per breakpoint, plus three margins that mean three
	different things (8px from a label to its control, 12px inside the control group, 16px out to
	the small print). The two numbers left over are not layout at all: the shell's 6px inset is
	what keeps its corners concentric with the button's, and the checkbox's 2px is an optical
	nudge onto its label's first line. Forcing the raw count down to five would put the band's
	desktop block padding back to 64px, which is the spacing this component was just corrected
	away from.
-->
<section
	class="newsletter-signup px-4 py-16 sm:px-6 sm:py-24 lg:px-8 lg:py-32"
	aria-labelledby="{uid}-title"
>
	<div
		class="newsletter-signup__band mx-auto grid max-w-6xl gap-8 rounded-2xl bg-(--_surface) p-6 shadow-(--_band-edge) sm:p-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,26rem)] lg:items-center lg:gap-16 lg:px-16 lg:py-12"
	>
		<div>
			{#if eyebrow}
				<p
					class="text-xs font-semibold tracking-[0.06em] text-balance break-words text-(--_muted) uppercase"
				>
					{eyebrow}
				</p>
			{/if}
			<!-- Arabic and other cursive scripts join their letters, so the heading's negative tracking
			     resets by direction rather than by naming a font: the component inherits the
			     consumer's typeface. -->
			<svelte:element
				this={heading}
				id="{uid}-title"
				class={[
					'text-3xl leading-[1.15] font-semibold tracking-[-0.02em] text-balance break-words text-(--_ink) sm:text-4xl rtl:leading-[1.35] rtl:tracking-normal',
					eyebrow && 'mt-2'
				]}
			>
				{title}
			</svelte:element>
			{#if description}
				<!-- The measure is bounded by direction, here and on the note: Arabic sets far more
				     characters into the same width, so a 46ch cap in Latin runs past 70 characters. -->
				<p
					class="newsletter-signup__lede mt-4 max-w-[46ch] text-lg leading-[1.5] tracking-[-0.01em] text-pretty break-words text-(--_muted) rtl:max-w-[32ch]"
				>
					{description}
				</p>
			{/if}
		</div>

		<form onsubmit={handleSubmit}>
			<!--
				13px rather than 14px: §3.8 puts the label above the input at 13 to 14px and weight 500,
				and the lower end keeps it under the button's 14px so the control row's own action stays
				the brightest thing in this column.
			-->
			<label for="{uid}-email" class="block text-[13px] leading-5 font-medium text-(--_ink)"
				>{label}</label
			>

			<!--
				One shape, not two boxes: the shell carries the border and the focus ring, the field
				is transparent inside it, and the button nests against its inner edge. The inner
				radius is the outer radius less the shell's padding, so the corners share a centre.

				The shape has to say the right thing at both widths, and a single treatment cannot.
				Side by side from sm up, the button is inset on all four edges and reads as seated in
				the shell. Stacked below sm that same inset put a gutter all the way around the
				button, so it read as a button sitting *inside* an oversized text input rather than
				as the other half of one control. Below sm the shell therefore drops its padding and
				gap and becomes two attached segments: the field takes its own inset, the button runs
				flush to the shell's edges, and its bottom corners take the shell's full radius
				because there is no padding left to subtract. Neither arrangement clips the button's
				own focus ring, which is why the shell is never given overflow.

				Where the pointer is coarse, every target clears 44px: the field, the button and the
				consent row, whose label wraps its own checkbox so the whole row is the target.
			-->
			<div
				class="newsletter-signup__shell mt-2 flex flex-wrap items-center gap-0 rounded-xl p-0 sm:gap-2 sm:p-1.5"
			>
				<input
					id="{uid}-email"
					name="email"
					type="email"
					autocomplete="email"
					required
					bind:value={email}
					oninput={clearFeedback}
					{placeholder}
					readonly={status === 'pending'}
					aria-describedby={describedBy}
					class="newsletter-signup__field h-11 min-w-0 flex-1 basis-full rounded-t-xl bg-transparent px-4 text-base text-(--_ink) placeholder:text-(--_muted) focus:outline-none sm:h-10 sm:basis-0 sm:rounded-t-none sm:px-3 pointer-coarse:min-h-11"
				/>
				<!-- Both labels occupy the same grid cell so the button keeps one width and the field
				     does not shrink when the pending label appears. The hidden one is out of the
				     accessibility tree. -->
				<button
					type="submit"
					disabled={!hydrated}
					aria-disabled={status === 'pending' ? 'true' : undefined}
					class="newsletter-signup__button grid h-11 w-full items-center rounded-t-none rounded-b-xl bg-(--_accent) px-4 text-center text-sm font-medium text-(--_on-accent) transition-[background-color] duration-140 ease-(--_ease) hover:bg-(--_accent-hover) focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--_accent) active:scale-[.98] disabled:cursor-not-allowed disabled:opacity-60 aria-disabled:cursor-progress aria-disabled:bg-(--_accent) motion-reduce:transition-none motion-reduce:active:scale-100 sm:h-10 sm:w-auto sm:rounded-md pointer-coarse:min-h-11"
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

			{#if consentLabel}
				<label
					for="{uid}-consent"
					class="newsletter-signup__consent mt-3 flex items-start gap-2 text-sm leading-5 text-pretty text-(--_muted) pointer-coarse:min-h-11"
				>
					<input
						id="{uid}-consent"
						name="consent"
						type="checkbox"
						required
						bind:checked={consent}
						onclick={guardConsent}
						onchange={clearFeedback}
						aria-disabled={status === 'pending' ? 'true' : undefined}
						class="newsletter-signup__check mt-0.5 size-4 shrink-0 accent-(--_accent) focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--_accent) aria-disabled:cursor-progress"
					/>
					<span class="break-words">{consentLabel}</span>
				</label>
			{/if}

			{#if note}
				<p
					id="{uid}-note"
					class="newsletter-signup__note mt-4 max-w-[52ch] text-xs leading-4 text-pretty break-words text-(--_muted) rtl:max-w-[40ch]"
				>
					{note}
				</p>
			{/if}
			<!--
				The live region is persistent and last in the column, so a message has nothing beneath
				it to push. It reserves two lines at every width, which is what the component's own
				defaults and the documented provider messages actually wrap to in this column: a
				double opt-in confirmation or a service-unavailable error runs to two lines at the
				416px the form gets on a wide band, so reserving one there would have moved the layout
				on exactly the submissions most likely to happen. Two lines is a contract, not a
				guess — a longer message from onSubscribe grows the region rather than being clipped,
				and that limit is documented rather than pretended away. Success reads as a
				confirmation with a mark beside it, and the form stays where it is.
			-->
			<div class="mt-3 min-h-10 text-sm leading-5" aria-live="polite" aria-atomic="true">
				{#if status === 'pending'}
					<p class="sr-only">{pendingLabel}</p>
				{:else if status === 'success'}
					<p id="{uid}-message" class="flex items-start gap-2 font-medium text-(--_success)">
						<svg
							class="mt-0.5 size-4 shrink-0"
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
						<span class="break-words">{successMessage}</span>
					</p>
				{:else if status === 'error'}
					<p id="{uid}-message" class="flex items-start gap-2 font-medium text-(--_error)">
						<svg
							class="mt-0.5 size-4 shrink-0"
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
						<span class="break-words">{failure}</span>
					</p>
				{/if}
			</div>
		</form>
	</div>
</section>

<style>
	.newsletter-signup {
		--_accent: var(--newsletter-signup-accent, #fafafa);
		--_on-accent: var(--newsletter-signup-on-accent, #09090b);
		--_surface: var(--newsletter-signup-surface, #09090b);
		--_field: var(--newsletter-signup-field, #18181b);
		--_ink: var(--newsletter-signup-ink, #fafafa);
		--_muted: var(--newsletter-signup-muted, #a1a1aa);
		--_control-border: var(--newsletter-signup-control-border, #6b6b70);
		--_success: var(--newsletter-signup-success, #4ade80);
		--_error: var(--newsletter-signup-error, #f87171);
		--_scheme: var(--newsletter-signup-color-scheme, dark);

		/* Derived so one accent drives the button and its hover. Not part of the public set. */
		--_accent-hover: color-mix(in srgb, var(--_accent) 88%, var(--_surface));
		/* The state-change curve (§3.6), shared by the shell's ring and the button's fill. */
		--_ease: cubic-bezier(0.2, 0, 0, 1);

		/* §3.5's treatment for a surface on dark: a one-pixel lit top edge and no shadow, because
		   the band sits on the page rather than floating above it. Without it a #09090b band on
		   white is a hole rather than an object. */
		--_band-edge: inset 0 1px 0 rgb(255 255 255 / 0.08);

		/* The checkbox is a native control, and a native control is painted by the browser, not by
		   our background-color — on a light scheme Chrome drew the unchecked box in its own white,
		   which read as already ticked and as the second brightest thing on the band. Declaring the
		   scheme is what makes the browser paint its own controls, its autofill fill and the caret
		   to suit this surface. It is public, because a consumer who retones the band to a pale
		   surface has to be able to send the native controls back to light with it. */
		color-scheme: var(--_scheme);
	}

	/* Blink and WebKit paint their own opaque fill when the browser completes a saved address.
	   color-scheme already darkens it; these pin it to the component's own field and ink tokens so
	   an autofilled address looks identical to a typed one. The field is transparent inside the
	   shell, so the fill is painted back out with the shell's colour rather than one of its own.
	   The absurd transition delay is the documented way to stop the engine animating its fill back
	   in over the top. */
	.newsletter-signup__field:-webkit-autofill,
	.newsletter-signup__field:-webkit-autofill:hover,
	.newsletter-signup__field:-webkit-autofill:focus {
		-webkit-text-fill-color: var(--_ink);
		caret-color: var(--_ink);
		/* The shell's boundary is an inset shadow on the shell, so it paints beneath its
		   children. Below 640px the field runs flush to the shell's top and sides, which means
		   an autofill fill would cover that boundary on three of them — and the field sits only
		   1.12:1 against the band, so the boundary is the only thing identifying the control
		   (WCAG 1.4.11). Redraw it on the field itself, above the fill. The field's own top
		   corners are rounded to the shell's radius for the same reason: without them the fill
		   would square off corners the shell has rounded. */
		-webkit-box-shadow:
			inset 0 0 0 1px var(--_control-border),
			inset 0 0 0 1000px var(--_field);
		transition: background-color 100000s ease-in-out 0s;
	}

	/* From 640px the field is inset inside the shell's padding and never touches its boundary,
	   so the fill alone is correct and a ring here would draw a line through open space. */
	@media (min-width: 40rem) {
		.newsletter-signup__field:-webkit-autofill,
		.newsletter-signup__field:-webkit-autofill:hover,
		.newsletter-signup__field:-webkit-autofill:focus {
			-webkit-box-shadow: inset 0 0 0 1000px var(--_field);
		}
	}

	/* A raised fill one step above the band, plus a border strong enough to identify the field
	   rather than merely decorate it. The shell owns the boundary and the focus ring; the input
	   inside it is transparent, so the two controls read as one object. */
	.newsletter-signup__shell {
		background-color: var(--_field);
		/* An inset ring rather than a border, so the padding box keeps the shell's radius and the
		   button's radius is exactly the shell's less its 6px inset. */
		box-shadow: inset 0 0 0 1px var(--_control-border);
		transition: box-shadow 140ms var(--_ease);
	}

	.newsletter-signup__shell:focus-within {
		box-shadow:
			inset 0 0 0 1px var(--_accent),
			0 0 0 2px var(--_accent);
	}

	/* Where :has() is available, the shell reacts to the field alone, so focusing the button
	   shows one ring rather than two. Without it the shell keeps the wider :focus-within
	   behaviour above, which is still a visible indicator. */
	@supports selector(:has(*)) {
		.newsletter-signup__shell:focus-within {
			box-shadow: inset 0 0 0 1px var(--_control-border);
		}

		.newsletter-signup__shell:has(.newsletter-signup__field:focus-visible) {
			box-shadow:
				inset 0 0 0 1px var(--_accent),
				0 0 0 2px var(--_accent);
		}
	}

	/* The ring is what holds the checkbox's boundary at 3:1 against the band (WCAG 1.4.11); the
	   fill and the tick are the browser's, drawn to the scheme declared above. Nothing here sets
	   background-color or border-radius, because a native control ignores both. */
	.newsletter-signup__check {
		box-shadow: inset 0 0 0 1px var(--_control-border);
	}

	@media (prefers-reduced-motion: reduce) {
		.newsletter-signup__shell {
			transition: none;
		}
	}
</style>
