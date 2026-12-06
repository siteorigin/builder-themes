<script module lang="ts">
	export interface CtaAction {
		/** Link text. It must make sense on its own, so name the destination, not "Click here". */
		label: string;
		href: string;
	}
</script>

<script lang="ts">
	import type { Snippet } from 'svelte';

	interface Props {
		/** Headline: the specific proposition. */
		title: string;
		/** The one filled action. */
		primaryAction: CtaAction;
		/** Optional quieter link beside the primary action. */
		secondaryAction?: CtaAction;
		/** Short label above the heading. */
		eyebrow?: string;
		/** One or two sentences under the heading. */
		description?: string;
		/** Centre a short column, or set the copy on the start edge with the actions opposite it. */
		align?: 'center' | 'start';
		/** Paint the dark band, or sit plainly on the page. */
		band?: boolean;
		headingLevel?: 2 | 3;
		/** Image or illustration: beside the copy when start-aligned, below it when centred. */
		media?: Snippet;
	}

	let {
		title,
		primaryAction,
		secondaryAction,
		eyebrow,
		description,
		align = 'center',
		band = true,
		headingLevel = 2,
		media
	}: Props = $props();

	const uid = $props.id();
	const heading = $derived(`h${headingLevel}`);
	const centred = $derived(align === 'center');
	// Start-aligned with media is the split; start-aligned without it sets the actions opposite
	// the copy from lg, so a wide band never strands a narrow column on its start edge.
	const split = $derived(!centred && !!media);
	const justified = $derived(!centred && !media);
</script>

<!--
	The move: a dark band on a light page, with the headline set at display scale and one
	light-filled action as the only bright object on it. The secondary action is a text link with
	an arrow, never a second filled button, so the band has exactly one thing to press.

	Start alignment without media sets the copy on the start edge and the actions opposite it,
	aligned to the copy's last line. A start-aligned stack alone in a 1152px band would leave the
	whole end half empty (DESIGN §2, no stranded column).
	The row wraps rather than squeezes: the copy keeps at least 28rem, and actions too wide to sit
	beside that drop below the copy on its start edge instead of narrowing the headline.

	Spacing, per breakpoint, inside the band: 8 (eyebrow to title, between actions), 16 (title
	to description), 32 (copy to actions), the band's inline padding, which doubles as the gap to
	media, and its block padding. Five values.
-->
<section
	class={[
		'cta-section px-4 py-16 sm:px-6 sm:py-24 lg:px-8 lg:py-32',
		!band && 'cta-section--plain'
	]}
	aria-labelledby="{uid}-title"
>
	<div
		class={[
			'cta-section__band mx-auto max-w-6xl',
			band && 'rounded-2xl bg-(--_surface) px-6 py-16 shadow-(--_band-edge) sm:p-16 lg:py-24',
			split && 'grid gap-16 lg:grid-cols-2 lg:items-center',
			justified && 'lg:flex lg:flex-wrap lg:items-end lg:justify-between lg:gap-x-16 lg:gap-y-8'
		]}
	>
		<!-- Centred from sm only: below it the lede wraps to four lines or more, and DESIGN §4 never
			     centres a paragraph that long, so the phone layout keeps one start edge instead. -->
		<div
			class={[
				'min-w-0',
				centred ? 'mx-auto max-w-3xl text-start sm:text-center' : 'max-w-2xl text-start',
				justified && 'lg:flex-[1_1_28rem]'
			]}
		>
			{#if eyebrow}
				<!-- Arabic and Hebrew join or shape their letters, so the eyebrow drops its tracking and
				     caps there; without caps, 12px Arabic reads as a whisper beside the Latin eyebrow,
				     so it steps up to 13px. -->
				<p
					class="cta-section__eyebrow mb-2 text-xs leading-4 font-semibold tracking-[0.06em] text-balance break-words text-(--_muted) uppercase rtl:text-[0.8125rem] rtl:tracking-normal rtl:normal-case"
				>
					{eyebrow}
				</p>
			{/if}
			<svelte:element
				this={heading}
				id="{uid}-title"
				class="cta-section__title text-3xl leading-[1.15] font-semibold tracking-[-0.02em] text-balance break-words text-(--_ink) sm:text-4xl lg:text-5xl lg:leading-[1.08] lg:tracking-[-0.022em]"
			>
				{title}
			</svelte:element>
			{#if description}
				<p
					class={[
						'cta-section__lede mt-4 max-w-[34rem] text-base leading-[1.5] text-pretty break-words text-(--_muted) sm:text-lg',
						centred && 'sm:mx-auto'
					]}
				>
					{description}
				</p>
			{/if}
			{#if !justified}
				{@render actions()}
			{/if}
		</div>

		{#if justified}
			{@render actions()}
		{/if}

		{#if media}
			<div
				class={[
					'cta-section__media relative min-w-0 overflow-hidden rounded-xl',
					centred && 'mx-auto mt-16 max-w-4xl'
				]}
			>
				{@render media()}
			</div>
		{/if}
	</div>
</section>

{#snippet actions()}
	<div
		class={[
			'mt-8 flex flex-col gap-2 sm:flex-row sm:flex-wrap sm:items-center sm:gap-x-8',
			centred && 'sm:justify-center',
			justified && 'lg:mt-0 lg:flex-none'
		]}
	>
		<a
			href={primaryAction.href}
			class="cta-section__primary inline-flex min-h-12 w-full items-center justify-center rounded-lg bg-(--_accent) px-6 py-2 text-center text-base leading-6 font-medium text-(--_on-accent) transition-[background-color] duration-140 ease-(--_ease) hover:bg-(--_accent-hover) focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--_accent) active:scale-[.98] motion-reduce:transition-none motion-reduce:active:scale-100 sm:w-auto"
		>
			<span class="min-w-0 wrap-anywhere">{primaryAction.label}</span>
		</a>
		{#if secondaryAction}
			<a
				href={secondaryAction.href}
				class="cta-section__secondary group inline-flex min-h-12 w-full items-center justify-center rounded-lg py-2 text-center text-base leading-6 font-medium text-(--_ink) focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--_accent) sm:w-auto"
			>
				<!-- The arrow is inline and joined to the last word, so a label that wraps carries its
				     arrow on its last line instead of leaving it stranded at the link's far edge. The
				     link has no inline padding, so its text starts on the same edge as the copy.
				     There is no resting underline (DESIGN §2): on hover the underline arrives and the
				     arrow steps one notch toward where the link goes, the step only where motion is
				     welcome. -->
				<span class="min-w-0 wrap-anywhere"
					><span
						class="cta-section__secondary-label underline decoration-transparent decoration-1 underline-offset-4 transition-[text-decoration-color] duration-140 ease-(--_ease) group-hover:decoration-current"
						>{secondaryAction.label}</span
					>&#8288;<svg
						class="cta-section__arrow ms-2 inline-block size-4 align-[-0.125em] text-(--_muted) transition-[color,translate] duration-140 ease-(--_ease) group-hover:text-(--_ink) motion-safe:group-hover:translate-x-0.5 motion-reduce:transition-none rtl:-scale-x-100 motion-safe:rtl:group-hover:-translate-x-0.5"
						viewBox="0 0 16 16"
						fill="none"
						stroke="currentColor"
						stroke-width="1.75"
						stroke-linecap="round"
						stroke-linejoin="round"
						aria-hidden="true"
					>
						<path d="M3 8h10M9 4l4 4-4 4" />
					</svg></span
				>
			</a>
		{/if}
	</div>
{/snippet}

<style>
	/* Public tokens: set --cta-section-* on this section or any ancestor to retone it. The band
	   defaults are a zinc-950 surface with near-white type and a near-white action, so the
	   fallback render is monochrome until a consumer chooses an accent. */
	.cta-section {
		--_surface: var(--cta-section-surface, #09090b);
		--_accent: var(--cta-section-accent, #fafafa);
		--_on-accent: var(--cta-section-on-accent, #09090b);
		--_ink: var(--cta-section-ink, #fafafa);
		--_muted: var(--cta-section-muted, #a1a1aa);
		--_hairline: var(--cta-section-hairline, rgb(255 255 255 / 0.1));

		/* Derived so one accent drives the button and its hover: one step darker. Darkening, not a
		   step toward the label colour, because a mid-tone accent with white text (the blue and
		   green palettes) would lose contrast as it lightened; darker only ever widens the gap. */
		--_accent-hover: color-mix(in oklab, var(--_accent) 84%, #000);

		/* §3.5's surface on dark: a lit top edge and a hairline, no black shadow, because the band
		   sits on the page rather than floating above it. */
		--_band-edge: inset 0 0 0 1px var(--_hairline), inset 0 1px 0 rgb(255 255 255 / 0.08);
		--_ease: cubic-bezier(0.2, 0, 0, 1);
	}

	/* Without the band the section sits on the consumer's page, so the same public variables
	   fall back to the light page defaults instead. */
	.cta-section--plain {
		--_surface: var(--cta-section-surface, transparent);
		--_accent: var(--cta-section-accent, #27272a);
		--_on-accent: var(--cta-section-on-accent, #fafafa);
		--_ink: var(--cta-section-ink, #09090b);
		--_muted: var(--cta-section-muted, #52525b);
		--_hairline: var(--cta-section-hairline, rgb(0 0 0 / 0.08));
	}

	/* The media frame draws its hairline above whatever the consumer puts inside it: a
	   pseudo-element box, which utilities cannot say at a readable length. */
	.cta-section__media::after {
		content: '';
		position: absolute;
		inset: 0;
		border-radius: inherit;
		box-shadow: inset 0 0 0 1px var(--_hairline);
		pointer-events: none;
	}

	/* Other scripts need :lang(), which has no utility, so the title's and the lede's handling for
	   Arabic, Hebrew and CJK lives here together, direction resets included.

	   Arabic and Hebrew join or shape their letters, so the title's tracking resets. The lede's
	   measure tightens because Arabic sets wider. */
	.cta-section:dir(rtl) .cta-section__title {
		letter-spacing: 0;
		line-height: 1.3;
	}

	.cta-section:dir(rtl) .cta-section__lede {
		max-width: 32rem;
	}

	/* Japanese, Chinese and Korean headings: no Latin display tracking, and wrap at phrase
	   boundaries where the browser supports it rather than mid-word. */
	.cta-section__title:lang(ja),
	.cta-section__title:lang(zh),
	.cta-section__title:lang(ko) {
		letter-spacing: 0;
		line-height: 1.25;
	}

	.cta-section__title:lang(ja),
	.cta-section__title:lang(zh),
	.cta-section__lede:lang(ja),
	.cta-section__lede:lang(zh) {
		line-break: strict;
		word-break: auto-phrase;
	}

	/* Korean spaces its words, so it keeps each one whole instead. */
	.cta-section__title:lang(ko),
	.cta-section__lede:lang(ko) {
		word-break: keep-all;
	}
</style>
