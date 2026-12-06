<script module lang="ts">
	export interface HeroAction {
		/** Link text. Say where it goes: "Start planning free", not "Click here". */
		label: string;
		href: string;
	}
</script>

<script lang="ts">
	import type { Snippet } from 'svelte';

	interface Props {
		/** The headline. Two short lines read best; three still hold. */
		title: string;
		/** Supporting paragraph under the headline, held to a readable measure. */
		description?: string;
		/** Short line above the headline, such as a product category or a place. */
		eyebrow?: string;
		/** The main call to action, rendered as a filled link. */
		primaryAction: HeroAction;
		/** An optional lower-emphasis link beside the primary one. */
		secondaryAction?: HeroAction;
		/** Alignment of the whole block. Centre only short copy. */
		align?: 'start' | 'center';
		/** 1 when the hero opens the page; 2 when the page already has an h1. */
		headingLevel?: 1 | 2;
		/** Optional note under the actions, such as pricing or platform support. */
		footer?: Snippet;
	}

	let {
		title,
		description,
		eyebrow,
		primaryAction,
		secondaryAction,
		align = 'start',
		headingLevel = 1,
		footer
	}: Props = $props();

	/*
	 * A headline longer than this sets one step smaller on a wider measure, so a long sentence
	 * reads as three or four lines of display type instead of a five-line slab. Characters, not
	 * words, so it holds for scripts without spaces.
	 */
	const LONG_TITLE = 60;

	const uid = $props.id();
	const heading = $derived(`h${headingLevel}`);
	const centered = $derived(align === 'center');
	const long = $derived([...title.trim()].length > LONG_TITLE);
</script>

<section
	class="hero-text-first px-4 py-20 sm:px-6 sm:py-24 lg:px-8 lg:py-32"
	aria-labelledby="{uid}-title"
>
	<div class={['mx-auto max-w-6xl', centered ? 'text-center' : 'text-start']}>
		{#if eyebrow}
			<p
				class="hero-text-first__eyebrow text-xs/4 font-semibold tracking-[0.06em] text-balance break-words text-(--_eyebrow) uppercase"
			>
				{eyebrow}
			</p>
		{/if}

		<!-- The measure is in em so the headline keeps the same shape at every size: about two
		     short lines at 72 px, however wide the container. -->
		<svelte:element
			this={heading}
			id="{uid}-title"
			class={[
				'hero-text-first__title font-semibold tracking-[-0.02em] text-balance break-words text-(--_ink) sm:tracking-[-0.03em]',
				long
					? 'max-w-[18em] text-3xl/[1.15] sm:text-5xl/[1.1] lg:text-6xl/[1.05]'
					: 'max-w-[12em] text-4xl/[1.1] sm:text-6xl/[1.08] lg:text-7xl/[1.05]',
				centered && 'mx-auto',
				eyebrow && 'mt-2'
			]}
		>
			{title}
		</svelte:element>

		{#if description}
			<p
				class={[
					'hero-text-first__lead mt-4 max-w-xl text-lg/7 text-pretty break-words text-(--_muted) sm:mt-6 sm:text-xl/8',
					centered && 'mx-auto'
				]}
			>
				{description}
			</p>
		{/if}

		<div
			class={[
				'mt-8 flex flex-col gap-3 sm:mt-10 sm:flex-row sm:flex-wrap sm:items-center',
				centered && 'sm:justify-center'
			]}
		>
			<a
				href={primaryAction.href}
				class="hero-text-first__primary inline-flex min-h-12 max-w-full items-start justify-center rounded-lg bg-(--_accent) px-6 py-3 text-center text-base/6 font-medium text-(--_on-accent) transition-[color,background-color,box-shadow,scale] duration-150 ease-(--_ease) hover:bg-(--_accent-hover) focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--_accent) active:scale-[.98] active:duration-80 motion-reduce:active:scale-none"
			>
				<span class="min-w-0 text-balance wrap-anywhere">{primaryAction.label}</span>
			</a>
			{#if secondaryAction}
				<a
					href={secondaryAction.href}
					class="hero-text-first__secondary group inline-flex min-h-12 max-w-full items-start justify-center rounded-lg px-6 py-3 text-center text-base/6 font-medium text-(--_ink) transition-[color,background-color,box-shadow,scale] duration-150 ease-(--_ease) hover:bg-(--_secondary-hover) hover:inset-ring hover:inset-ring-(--_hairline) focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--_accent) active:scale-[.98] active:duration-80 motion-reduce:active:scale-none"
				>
					<!-- The arrow sits inline, joined to the last word, so it trails the label's last line
					     however the label wraps. It is lowered to centre the 20 px glyph on the 16 px label's
					     x-height, points along the reading direction, and steps forward on hover only where
					     motion is welcome. -->
					<span class="min-w-0 text-balance wrap-anywhere"
						>{secondaryAction.label}&#8288;<svg
							class="ms-2 inline-block size-5 align-[-0.3125em] transition-[translate] duration-150 ease-(--_ease) motion-safe:group-hover:translate-x-0.5 rtl:-scale-x-100 motion-safe:rtl:group-hover:-translate-x-0.5"
							viewBox="0 0 20 20"
							fill="none"
							aria-hidden="true"
						>
							<path
								d="M4 10h11.5M11 5.5l4.5 4.5-4.5 4.5"
								stroke="currentColor"
								stroke-width="1.5"
								stroke-linecap="round"
								stroke-linejoin="round"
							/>
						</svg></span
					>
				</a>
			{/if}
		</div>

		{#if footer}
			<div
				class={[
					'hero-text-first__note mt-4 max-w-[30em] text-sm/6 text-pretty break-words text-(--_muted) sm:mt-6',
					centered && 'mx-auto'
				]}
			>
				{@render footer()}
			</div>
		{/if}
	</div>
</section>

<style>
	/* Public tokens: set --hero-text-first-* on this section or any ancestor to retone it. */
	.hero-text-first {
		--_accent: var(--hero-text-first-accent, #18181b);
		--_on-accent: var(--hero-text-first-on-accent, #ffffff);
		--_ink: var(--hero-text-first-ink, #18181b);
		--_muted: var(--hero-text-first-muted, #52525b);
		--_hairline: var(--hero-text-first-hairline, rgb(0 0 0 / 0.1));
		--_eyebrow: var(--hero-text-first-eyebrow, #52525b);

		/* Formulas the markup reads. Hover moves the primary's tone one step towards its text
		   colour instead of fading the button; the ghost link gains a quiet fill (and its hairline)
		   so it reads as a control. */
		--_ease: cubic-bezier(0.2, 0, 0, 1);
		--_accent-hover: color-mix(in oklab, var(--_accent) 86%, var(--_on-accent));
		--_secondary-hover: color-mix(in oklab, var(--_ink) 4%, transparent);
	}

	/* Other scripts need :lang(), which has no utility, so each element's handling for Arabic,
	   Hebrew and CJK lives here together, direction resets included.

	   Arabic and Hebrew are never letter-spaced, and Arabic needs taller lines than Latin display. */
	.hero-text-first :is(.hero-text-first__title, .hero-text-first__eyebrow):dir(rtl) {
		letter-spacing: 0;
	}
	/*
	 * Arabic and Hebrew have no case, so the eyebrow drops its caps treatment for any Latin in it,
	 * and steps up to 14 px: without capitals, 12 px Arabic reads a size smaller than Latin caps.
	 */
	.hero-text-first .hero-text-first__eyebrow:dir(rtl) {
		text-transform: none;
		font-size: 0.875rem;
	}
	.hero-text-first .hero-text-first__title:dir(rtl) {
		line-height: 1.3;
	}
	/* Arabic sets more characters to the em than Latin, so the lead and note take a shorter measure. */
	.hero-text-first :is(.hero-text-first__lead, .hero-text-first__note):dir(rtl) {
		max-width: 23em;
	}
	/*
	 * CJK is set untracked and never breaks mid-word: Japanese breaks at phrase boundaries where
	 * the browser supports it, Korean only at its spaces, Chinese between characters.
	 */
	.hero-text-first
		:is(.hero-text-first__title, .hero-text-first__eyebrow):is(:lang(ja), :lang(zh), :lang(ko)) {
		letter-spacing: 0;
		line-break: strict;
	}
	.hero-text-first
		:is(.hero-text-first__title, .hero-text-first__lead, .hero-text-first__note):is(
			:lang(ja),
			:lang(zh),
			:lang(ko)
		) {
		line-break: strict;
	}
	.hero-text-first
		:is(.hero-text-first__title, .hero-text-first__lead, .hero-text-first__note):lang(ja) {
		word-break: auto-phrase;
	}
	.hero-text-first
		:is(.hero-text-first__title, .hero-text-first__lead, .hero-text-first__note):lang(ko) {
		word-break: keep-all;
	}
	.hero-text-first .hero-text-first__title:is(:lang(ja), :lang(zh), :lang(ko)) {
		line-height: 1.2;
	}
</style>
