<script lang="ts" module>
	export type LeadParagraphSize = 'lg' | 'xl';
	export type LeadParagraphAlign = 'start' | 'center';
	export type LeadParagraphTone = 'default' | 'muted';
</script>

<script lang="ts">
	import type { Snippet } from 'svelte';

	interface Props {
		/** Emphasis step. lg is 18 px rising to 20 px; xl is 20 px rising to 24 px. */
		size?: LeadParagraphSize;
		/** Text alignment. Centre also centres the measure and balances the lines. */
		align?: LeadParagraphAlign;
		/** Colour role: the surrounding text colour, or a softer mix of it. */
		tone?: LeadParagraphTone;
		/** Id on the paragraph, for aria-describedby. */
		id?: string;
		/** Extra classes on the paragraph. Use it for margins. */
		class?: string;
		/** The lead copy. */
		children: Snippet;
	}

	let {
		size = 'lg',
		align = 'start',
		tone = 'muted',
		id,
		class: className,
		children
	}: Props = $props();

	/*
	 * Each step steps up once at the sm breakpoint. Leading lands on whole four-pixel lines (28,
	 * 32, 36 px) and tracking tightens a touch as the size grows. Complete class names only.
	 */
	const SIZES: Record<LeadParagraphSize, string> = {
		lg: 'text-lg/7 tracking-[-0.011em] sm:text-xl/8 sm:tracking-[-0.013em]',
		xl: 'text-xl/8 tracking-[-0.013em] sm:text-2xl/9 sm:tracking-[-0.017em]'
	};

	/*
	 * The measure is set in em (--lead-paragraph-measure, 28em by default), so it holds about
	 * sixty characters at every size and breakpoint rather than growing wider as the type does.
	 * Centred leads are balanced, so a two-line subhead under a hero splits evenly; start-aligned
	 * ones avoid a lone last word.
	 */
	const ALIGNS: Record<LeadParagraphAlign, string> = {
		start: 'text-start text-pretty',
		center: 'mx-auto text-center text-balance'
	};

	const TONES: Record<LeadParagraphTone, string> = {
		default: 'text-(--_ink)',
		muted: 'text-(--_muted)'
	};
</script>

<p
	{id}
	class={[
		'lead-paragraph max-w-(--_measure) font-normal [overflow-wrap:anywhere]',
		SIZES[size] ?? SIZES.lg,
		ALIGNS[align] ?? ALIGNS.start,
		TONES[tone] ?? TONES.muted,
		className
	]}
>
	{@render children()}
</p>

<style>
	/*
	 * Public tokens: set --lead-paragraph-ink or --lead-paragraph-muted on the paragraph or any
	 * ancestor. By default the lead takes the surrounding text colour, and the muted tone a
	 * softer mix of it, so it reads on a white page, a dark band or a tinted card unchanged.
	 * --lead-paragraph-measure changes the line length; keep it in em so it follows the size.
	 */
	.lead-paragraph {
		--_measure: var(--lead-paragraph-measure, 28em);
		--_ink: var(--lead-paragraph-ink, currentColor);
		--_muted: var(--lead-paragraph-muted, color-mix(in srgb, currentColor 72%, transparent));
	}

	/*
	 * Arabic and Hebrew set more characters to the em than Latin, so the default measure
	 * tightens to keep right-to-left lines near sixty characters. A set token still wins.
	 */
	.lead-paragraph:dir(rtl) {
		--_measure: var(--lead-paragraph-measure, 24em);
	}

	/*
	 * Other scripts. The Latin tracking comes off for right-to-left scripts and for Chinese,
	 * Japanese and Korean. CJK lines break strictly; Korean keeps its words whole and Japanese
	 * breaks at phrase boundaries where the browser can find them.
	 */
	.lead-paragraph:dir(rtl),
	.lead-paragraph:lang(zh),
	.lead-paragraph:lang(ja),
	.lead-paragraph:lang(ko) {
		letter-spacing: 0;
	}

	.lead-paragraph:lang(zh),
	.lead-paragraph:lang(ja),
	.lead-paragraph:lang(ko) {
		line-break: strict;
	}

	.lead-paragraph:lang(ko) {
		word-break: keep-all;
	}

	@supports (word-break: auto-phrase) {
		.lead-paragraph:lang(ja) {
			word-break: auto-phrase;
		}
	}
</style>
