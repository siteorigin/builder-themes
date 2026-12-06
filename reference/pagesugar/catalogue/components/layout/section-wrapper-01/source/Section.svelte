<script lang="ts" module>
	export type SectionSpacing = 'none' | 'sm' | 'md' | 'lg';
	export type SectionTone = 'default' | 'muted' | 'inverse' | 'accent';
	export type SectionWidth = 'prose' | 'default' | 'wide' | 'full';
</script>

<script lang="ts">
	import type { Snippet } from 'svelte';

	interface Props {
		/** Anchor id, so `#id` links land on this section below the sticky header. */
		id?: string;
		/** Vertical padding preset. */
		spacing?: SectionSpacing;
		/** Background and text tone. */
		tone?: SectionTone;
		/** Inner container width. */
		width?: SectionWidth;
		/** Id of the heading inside that names this section. */
		labelledby?: string;
		/** The section's content. */
		children: Snippet;
	}

	let {
		id,
		spacing = 'md',
		tone = 'default',
		width = 'default',
		labelledby,
		children
	}: Props = $props();

	/*
	 * Section padding (DESIGN §3.3). md is the standard marketing section; sm is for a band that
	 * leans on its neighbours (a logo strip, a short CTA) and still clears 80 px on desktop.
	 */
	const padding: Record<SectionSpacing, string> = {
		none: 'py-0',
		sm: 'py-12 sm:py-16 lg:py-20',
		md: 'py-16 sm:py-24 lg:py-32',
		lg: 'py-20 sm:py-32 lg:py-40'
	};

	/*
	 * Gutters sit on the section and the measure on the container inside it, the same shape as the
	 * catalogue's own sections, so default content is 1152 px and every section on one width
	 * starts on the same edge. Prose is a narrower centred column for long reading. Full hands the
	 * whole width to its content, which brings its own gutters: a catalogue section that already
	 * pads and constrains itself, or media that runs edge to edge.
	 */
	const gutters = 'px-4 sm:px-6 lg:px-8';
	const measure: Record<SectionWidth, string> = {
		prose: 'mx-auto max-w-2xl',
		default: 'mx-auto max-w-6xl',
		wide: 'mx-auto max-w-7xl',
		full: ''
	};
</script>

<section
	{id}
	class={[
		'section-wrapper bg-(--section-tone-surface) text-(--section-tone-ink)',
		padding[spacing],
		width !== 'full' && gutters
	]}
	data-tone={tone}
	aria-labelledby={labelledby || undefined}
>
	<div class={['w-full', measure[width]]}>
		{@render children?.()}
	</div>
</section>

<style>
	/*
	 * Public tokens: set --section-wrapper-* on this section or any ancestor to retone it. Each
	 * tone resolves them into four --section-tone-* values that content inside can read, so a
	 * heading or a hairline follows the band it sits on.
	 */
	.section-wrapper {
		--_accent: var(--section-wrapper-accent, #18181b);
		--_on-accent: var(--section-wrapper-on-accent, #ffffff);
		--_ink: var(--section-wrapper-ink, #18181b);
		--_muted: var(--section-wrapper-muted, #52525b);
		--_hairline: var(--section-wrapper-hairline, rgb(0 0 0 / 0.08));
		--_surface: var(--section-wrapper-surface, transparent);
		--_muted-surface: var(--section-wrapper-muted-surface, #f4f4f5);
		--_inverse-surface: var(--section-wrapper-inverse-surface, #09090b);
		--_on-inverse: var(--section-wrapper-on-inverse, #fafafa);
		--_inverse-muted: var(--section-wrapper-inverse-muted, #a1a1aa);
		--_inverse-scheme: var(--section-wrapper-inverse-scheme, dark);
		--_accent-scheme: var(--section-wrapper-accent-scheme, dark);
		--_header-offset: var(--section-wrapper-header-offset, 0px);

		--section-tone-surface: var(--_surface);
		--section-tone-ink: var(--_ink);
		--section-tone-muted: var(--_muted);
		--section-tone-hairline: var(--_hairline);

		/*
		 * An anchor jump stops below the site's sticky header instead of under it. CSS beside the
		 * same-tone rule below, which moves this stop.
		 */
		scroll-margin-block-start: var(--_header-offset);
	}

	.section-wrapper[data-tone='muted'] {
		--section-tone-surface: var(--_muted-surface);
	}

	.section-wrapper[data-tone='inverse'] {
		--section-tone-surface: var(--_inverse-surface);
		--section-tone-ink: var(--_on-inverse);
		--section-tone-muted: var(--_inverse-muted);
		--section-tone-hairline: color-mix(in oklab, var(--_on-inverse) 12%, transparent);
		color-scheme: var(--_inverse-scheme);
	}

	.section-wrapper[data-tone='accent'] {
		--section-tone-surface: var(--_accent);
		--section-tone-ink: var(--_on-accent);
		--section-tone-muted: color-mix(in oklab, var(--_on-accent) 84%, var(--_accent));
		--section-tone-hairline: color-mix(in oklab, var(--_on-accent) 20%, transparent);
		color-scheme: var(--_accent-scheme);
	}

	/*
	 * Two neighbours on the same tone read as one band, so the second drops its top padding and
	 * the gap between them is the first one's bottom padding, not both. Its anchor stop keeps a
	 * little air above the heading that now sits at its top edge.
	 */
	:global(.section-wrapper[data-tone='default']) + .section-wrapper[data-tone='default'],
	:global(.section-wrapper[data-tone='muted']) + .section-wrapper[data-tone='muted'],
	:global(.section-wrapper[data-tone='inverse']) + .section-wrapper[data-tone='inverse'],
	:global(.section-wrapper[data-tone='accent']) + .section-wrapper[data-tone='accent'] {
		padding-block-start: 0;
		scroll-margin-block-start: calc(var(--_header-offset) + 2rem);
	}
</style>
