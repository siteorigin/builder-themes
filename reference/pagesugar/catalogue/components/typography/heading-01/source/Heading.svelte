<script lang="ts" module>
	export type HeadingLevel = 1 | 2 | 3 | 4 | 5 | 6;
	export type HeadingSize = 'xs' | 'sm' | 'md' | 'lg' | 'xl' | '2xl' | '3xl' | '4xl';
	export type HeadingWeight = 'medium' | 'semibold' | 'bold';
</script>

<script lang="ts">
	import type { Snippet } from 'svelte';

	interface Props {
		/** Outline level. Picks the element (h1 to h6) and nothing else. */
		level: HeadingLevel;
		/** Visual size step, independent of level. Defaults to a step that suits the level. */
		size?: HeadingSize;
		/** Font weight. Semibold by default. */
		weight?: HeadingWeight;
		/** Balance the lines of a wrapping heading. Defaults to true from xl up. */
		balance?: boolean;
		/** Short label set above the heading, outside its accessible name. */
		eyebrow?: string;
		/** Id on the heading element, for anchors and aria-labelledby. */
		id?: string;
		/** Extra classes on the outermost element (the hgroup when there is an eyebrow). */
		class?: string;
		/** The heading's content: text, plus inline pieces such as a badge. */
		children: Snippet;
	}

	let {
		level,
		size,
		weight = 'semibold',
		balance,
		eyebrow,
		id,
		class: className,
		children
	}: Props = $props();

	/*
	 * Each step pairs its size with its own leading and tracking: open at the small steps,
	 * tighter as the type grows, so a large heading is set rather than enlarged. Only the three
	 * display steps change size across breakpoints. Complete class names, never interpolated.
	 */
	const SIZES: Record<HeadingSize, string> = {
		xs: 'text-sm leading-[1.4] tracking-normal',
		sm: 'text-base leading-[1.35] tracking-[-0.011em]',
		md: 'text-lg leading-[1.3] tracking-[-0.014em]',
		lg: 'text-xl leading-[1.3] tracking-[-0.016em]',
		xl: 'text-2xl leading-[1.2] tracking-[-0.019em]',
		'2xl': 'text-[1.75rem] leading-[1.15] tracking-[-0.021em] sm:text-3xl lg:text-4xl',
		'3xl': 'text-4xl leading-[1.1] tracking-[-0.022em] sm:text-[2.75rem] lg:text-5xl',
		'4xl': 'text-[2.5rem] leading-[1.05] tracking-[-0.025em] sm:text-6xl lg:text-7xl'
	};

	const WEIGHTS: Record<HeadingWeight, string> = {
		medium: 'font-medium',
		semibold: 'font-semibold',
		bold: 'font-bold'
	};

	/** The size a level gets when no size is given. */
	const LEVEL_SIZES: Record<HeadingLevel, HeadingSize> = {
		1: '3xl',
		2: '2xl',
		3: 'xl',
		4: 'lg',
		5: 'md',
		6: 'sm'
	};

	const DISPLAY: HeadingSize[] = ['xl', '2xl', '3xl', '4xl'];

	// An out-of-range level from untyped data falls back to h2 rather than an invalid element.
	const safeLevel = $derived<HeadingLevel>(
		Number.isInteger(level) && level >= 1 && level <= 6 ? level : 2
	);
	const tag = $derived(`h${safeLevel}` as const);
	const step = $derived(size && size in SIZES ? size : LEVEL_SIZES[safeLevel]);
	const balanced = $derived(balance ?? DISPLAY.includes(step));
</script>

{#snippet heading(extra?: string)}
	<svelte:element
		this={tag}
		{id}
		class={[
			'heading__title [overflow-wrap:anywhere] text-(--_ink)',
			SIZES[step],
			WEIGHTS[weight] ?? WEIGHTS.semibold,
			balanced ? 'text-balance' : 'text-pretty',
			extra
		]}
	>
		{@render children()}
	</svelte:element>
{/snippet}

{#if eyebrow}
	<hgroup class={['heading', className]}>
		<p
			class="heading__eyebrow text-xs leading-none font-medium tracking-[0.06em] text-balance [overflow-wrap:anywhere] text-(--_muted) uppercase"
		>
			{eyebrow}
		</p>
		{@render heading('mt-2')}
	</hgroup>
{:else}
	{@render heading(['heading', className].filter(Boolean).join(' '))}
{/if}

<style>
	/*
	 * Public tokens: set --heading-ink or --heading-muted on the heading or any ancestor. By
	 * default the heading takes the surrounding text colour, and the eyebrow a softer mix of it,
	 * so it sits on a light page, a dark band or a tinted card without a change.
	 */
	.heading__title {
		--_ink: var(--heading-ink, currentColor);
	}

	.heading__eyebrow {
		--_muted: var(--heading-muted, color-mix(in srgb, currentColor 72%, transparent));
	}

	/* Arabic, Hebrew and other right-to-left scripts are never letter-spaced or set in caps. */
	.heading__title:dir(rtl),
	.heading__eyebrow:dir(rtl) {
		letter-spacing: 0;
		text-transform: none;
	}

	/* Arabic, Hebrew and CJK glyphs set small at 12 px; their eyebrow steps up to 13 px. */
	.heading__eyebrow:dir(rtl),
	.heading__eyebrow:lang(zh),
	.heading__eyebrow:lang(ja),
	.heading__eyebrow:lang(ko) {
		font-size: 0.8125rem;
	}

	/*
	 * Chinese, Japanese and Korean: no Latin tracking, and lines break at sensible points.
	 * Korean keeps its words whole; Japanese breaks at phrases where the browser can find them.
	 */
	.heading__title:lang(zh),
	.heading__title:lang(ja),
	.heading__title:lang(ko),
	.heading__eyebrow:lang(zh),
	.heading__eyebrow:lang(ja),
	.heading__eyebrow:lang(ko) {
		letter-spacing: 0;
	}

	.heading__title:lang(zh),
	.heading__title:lang(ja),
	.heading__title:lang(ko) {
		line-break: strict;
	}

	.heading__title:lang(ko) {
		word-break: keep-all;
	}

	@supports (word-break: auto-phrase) {
		.heading__title:lang(ja) {
			word-break: auto-phrase;
		}
	}
</style>
