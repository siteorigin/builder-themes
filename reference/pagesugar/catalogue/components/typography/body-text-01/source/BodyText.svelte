<script lang="ts" module>
	export type BodyTextElement = 'p' | 'span' | 'div';
	export type BodyTextSize = 'sm' | 'base' | 'lg';
	export type BodyTextTone = 'default' | 'muted' | 'subtle';
	export type BodyTextMeasure = 'none' | 'prose' | 'narrow';
</script>

<script lang="ts">
	import type { Snippet } from 'svelte';

	interface Props {
		/** Element to render. A paragraph by default. */
		as?: BodyTextElement;
		/** Size step with its own leading and tracking. A span without one inherits. */
		size?: BodyTextSize;
		/** Colour role, relative to the surrounding text colour. */
		tone?: BodyTextTone;
		/** Maximum line length. Ignored on a span. */
		measure?: BodyTextMeasure;
		/** Id on the element, for aria-describedby and anchors. */
		id?: string;
		/** Extra layout classes such as margins. */
		class?: string;
		/** The text, with any inline markup such as links or emphasis. */
		children: Snippet;
	}

	let {
		as = 'p',
		size,
		tone = 'default',
		measure = 'prose',
		id,
		class: className,
		children
	}: Props = $props();

	/*
	 * Each step pairs its size with its own leading and tracking: open leading for reading, and
	 * tracking that tightens a little as the type grows. Complete class names, never interpolated.
	 */
	const SIZES: Record<BodyTextSize, string> = {
		sm: 'text-sm leading-[1.5] tracking-normal',
		base: 'text-base leading-[1.625] tracking-[-0.011em]',
		lg: 'text-lg leading-[1.6] tracking-[-0.014em]'
	};

	/*
	 * A span sits inside someone else's line, so it changes the size but never the line height:
	 * a taller inline box would push that line's leading open. Arbitrary sizes, because the stock
	 * text-sm, text-base and text-lg also set a line height.
	 */
	const INLINE_SIZES: Record<BodyTextSize, string> = {
		sm: 'text-[0.875rem] tracking-normal',
		base: 'text-[1rem] tracking-[-0.011em]',
		lg: 'text-[1.125rem] tracking-[-0.014em]'
	};

	const TONES: Record<BodyTextTone, string> = {
		default: 'text-(--_ink)',
		muted: 'text-(--_muted)',
		subtle: 'text-(--_subtle)'
	};

	/*
	 * Measures in em, not ch: Inter's "0" is wider than its average letter, so 65ch holds about
	 * 84 characters, and Inter averages about 0.46em a character, so 30em holds about 65 and 22em
	 * about 48, and both scale with the size step,
	 * so sm, base and lg keep the same number of characters to the line.
	 */
	const MEASURES: Record<BodyTextMeasure, string> = {
		none: '',
		prose: 'max-w-[30em]',
		narrow: 'max-w-[22em]'
	};

	/** Own keys only, so an untyped value such as "constructor" falls back like any other. */
	const pick = <K extends string>(map: Record<K, string>, key: unknown, fallback: K) =>
		map[typeof key === 'string' && Object.hasOwn(map, key) ? (key as K) : fallback];

	const tag = $derived<BodyTextElement>(as === 'span' || as === 'div' ? as : 'p');
	const inline = $derived(tag === 'span');
	const step = $derived<BodyTextSize | undefined>(
		typeof size === 'string' && Object.hasOwn(SIZES, size) ? size : inline ? undefined : 'base'
	);
</script>

<svelte:element
	this={tag}
	{id}
	class={[
		'body-text [overflow-wrap:anywhere]',
		pick(TONES, tone, 'default'),
		inline
			? ['body-text--inline', step && INLINE_SIZES[step]]
			: [
					'body-text--block font-normal text-pretty [hanging-punctuation:first]',
					step && SIZES[step],
					pick(MEASURES, measure, 'prose')
				],
		className
	]}
>
	{@render children()}
</svelte:element>

<style>
	/*
	 * Public tokens: set --body-text-* on the element or any ancestor. By default the text takes
	 * the surrounding colour and the muted and subtle tones are mixes of it, so the same tones
	 * read on a white page, a dark band and a tinted card. On zinc-950 text over white, muted
	 * is about 7.7:1 and subtle about 5.3:1.
	 */
	.body-text {
		--_ink: var(--body-text-ink, currentColor);
		--_muted: var(--body-text-muted, color-mix(in srgb, currentColor 70%, transparent));
		--_subtle: var(--body-text-subtle, color-mix(in srgb, currentColor 60%, transparent));
		--_accent: var(--body-text-accent, currentColor);
	}

	/*
	 * Links are your markup inside the snippet, so their look sits in the components layer under
	 * :where(): a utility on your own link wins. They keep the text colour and carry a one-pixel
	 * underline in that same colour at rest, so the mark has the text's own contrast and never
	 * relies on colour alone. Hover thickens it and draws it in the accent at once,
	 * because the change is a state, not motion.
	 */
	@layer components {
		.body-text :global(:where(a)) {
			color: inherit;
			text-decoration-line: underline;
			text-decoration-thickness: 1px;
			text-decoration-color: currentColor;
			text-underline-offset: 0.22em;
			text-decoration-skip-ink: auto;
			border-radius: 2px;
		}

		@media (hover: hover) {
			.body-text :global(:where(a:hover)) {
				text-decoration-color: var(--_accent);
				text-decoration-thickness: 2px;
			}
		}

		.body-text :global(:where(a:focus-visible)) {
			outline: 2px solid var(--_accent);
			outline-offset: 2px;
			text-decoration-color: var(--_accent);
		}
	}

	/* Arabic, Hebrew and other right-to-left scripts are never letter-spaced. */
	.body-text:dir(rtl) {
		letter-spacing: 0;
	}

	/* Arabic letterforms run taller and deeper than Latin; a paragraph opens its leading. */
	.body-text--block:lang(ar),
	.body-text--block:lang(fa),
	.body-text--block:lang(ur) {
		line-height: 1.8;
	}

	/*
	 * Chinese, Japanese and Korean: no Latin tracking, a little more leading, and lines that
	 * break at sensible points. Korean keeps its words whole; Japanese breaks at phrases where
	 * the browser can find them.
	 */
	.body-text:lang(zh),
	.body-text:lang(ja),
	.body-text:lang(ko) {
		letter-spacing: 0;
		line-break: strict;
	}

	.body-text--block:lang(zh),
	.body-text--block:lang(ja),
	.body-text--block:lang(ko) {
		line-height: 1.75;
	}

	.body-text:lang(ko) {
		word-break: keep-all;
	}

	@supports (word-break: auto-phrase) {
		.body-text:lang(ja) {
			word-break: auto-phrase;
		}
	}
</style>
