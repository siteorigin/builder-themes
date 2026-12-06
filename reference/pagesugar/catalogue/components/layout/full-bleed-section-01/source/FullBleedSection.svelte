<!--
	Full-bleed section: a band whose colour, image or video runs to both edges of the viewport while
	its content keeps the page's own edge (max-w-6xl inside 16, 24 and 32 px gutters, the same edge
	as a page container). Layers, back to front: the surface colour, the media, the overlay, the
	content. With breakout it escapes a narrower parent, such as an article column.
-->
<script lang="ts" module>
	export type FullBleedOverlay = 'none' | 'light' | 'dark' | 'gradient';
	export type FullBleedTone = 'default' | 'inverse';
	export type FullBleedWidth = 'default' | 'wide' | 'prose';
	export type FullBleedMinHeight = 'auto' | 'sm' | 'md' | 'screen';
	export type FullBleedContentAlign = 'center' | 'end';
</script>

<script lang="ts">
	import type { Snippet } from 'svelte';

	interface Props {
		/** Image, picture or video that fills the band. Decorative: give an img alt="". */
		background?: Snippet;
		/** Contrast layer between the media and the content. */
		overlay?: FullBleedOverlay;
		/** Text colour. Defaults to inverse under a dark or gradient overlay, otherwise default. */
		tone?: FullBleedTone;
		/** Escape a constrained parent and run to the viewport edges. */
		breakout?: boolean;
		/** Inner container width. */
		width?: FullBleedWidth;
		/** Minimum height. The band always grows with its content. */
		minHeight?: FullBleedMinHeight;
		/** Where the content sits when the band is taller than it. */
		contentAlign?: FullBleedContentAlign;
		/** Anchor id for #links. */
		id?: string;
		/** Id of the heading inside that names the band. */
		labelledby?: string;
		/** The band's content. */
		children: Snippet;
	}

	let {
		background,
		overlay = 'none',
		tone,
		breakout = false,
		width = 'default',
		minHeight = 'auto',
		contentAlign = 'end',
		id,
		labelledby,
		children
	}: Props = $props();

	/* Light text is the only legible choice over a dark scrim, so that is the default there. */
	const resolvedTone = $derived(
		tone ?? (overlay === 'dark' || overlay === 'gradient' ? 'inverse' : 'default')
	);

	/* The same measures as the page container, so the band's content starts on the page's edge. */
	const measure: Record<FullBleedWidth, string> = {
		default: 'max-w-6xl',
		wide: 'max-w-7xl',
		prose: 'max-w-2xl'
	};

	/* Minimums only, never heights: a long title or a translation pushes the band taller. */
	const heights: Record<FullBleedMinHeight, string> = {
		auto: '',
		sm: 'min-h-112',
		md: 'min-h-128 lg:min-h-160',
		screen: 'min-h-svh'
	};
</script>

<section
	{id}
	class={[
		'full-bleed-section relative isolate flex flex-col bg-(--full-bleed-tone-surface) px-4 py-16 text-(--full-bleed-tone-ink) sm:px-6 sm:py-24 lg:px-8 lg:py-32',
		contentAlign === 'end' ? 'justify-end' : 'justify-center',
		heights[minHeight],
		breakout &&
			'full-bleed-section--breakout ms-(--_bleed-margin) me-(--_bleed-margin) w-(--_viewport)'
	]}
	data-tone={resolvedTone}
	data-overlay={background ? overlay : undefined}
	data-align={contentAlign}
	aria-labelledby={labelledby || undefined}
>
	{#if background}
		<!-- Forced colours drop the overlay but not the image, so the media goes too and the text sits on the system canvas. -->
		<div
			class="full-bleed-section__media absolute inset-0 -z-20 forced-colors:hidden"
			aria-hidden="true"
		>
			{@render background()}
		</div>
		{#if overlay !== 'none'}
			<div
				class="full-bleed-section__overlay absolute inset-0 -z-10 bg-(image:--_scrim) forced-colors:hidden"
				aria-hidden="true"
			></div>
		{/if}
	{/if}
	<div class={['mx-auto w-full', measure[width]]}>
		{@render children?.()}
	</div>
</section>

<style>
	/*
	 * Public tokens: set --full-bleed-section-* on this band or any ancestor to retone it. The tone
	 * resolves them into four --full-bleed-tone-* values that content inside can read, so a heading
	 * or a hairline follows the band it sits on.
	 */
	.full-bleed-section {
		--_surface: var(--full-bleed-section-surface, #f4f4f5);
		--_ink: var(--full-bleed-section-ink, #18181b);
		--_muted: var(--full-bleed-section-muted, #52525b);
		--_hairline: var(--full-bleed-section-hairline, rgb(0 0 0 / 0.08));
		--_inverse-surface: var(--full-bleed-section-inverse-surface, #09090b);
		--_on-inverse: var(--full-bleed-section-on-inverse, #fafafa);
		--_inverse-muted: var(--full-bleed-section-inverse-muted, #e4e4e7);
		--_overlay: var(--full-bleed-section-overlay, #09090b);
		--_inverse-scheme: var(--full-bleed-section-inverse-scheme, dark);
		--_viewport: var(--full-bleed-section-viewport, 100vw);

		/* Formula, read by ms-/me-: pulls each edge out from the parent's to the viewport's. */
		--_bleed-margin: calc(50% - var(--_viewport) / 2);

		--full-bleed-tone-surface: var(--_surface);
		--full-bleed-tone-ink: var(--_ink);
		--full-bleed-tone-muted: var(--_muted);
		--full-bleed-tone-hairline: var(--_hairline);
	}

	.full-bleed-section[data-tone='inverse'] {
		--full-bleed-tone-surface: var(--_inverse-surface);
		--full-bleed-tone-ink: var(--_on-inverse);
		--full-bleed-tone-muted: var(--_inverse-muted);
		--full-bleed-tone-hairline: color-mix(in oklab, var(--_on-inverse) 14%, transparent);
		color-scheme: var(--_inverse-scheme);
	}

	/*
	 * Overlay formulas, read by bg-(image:--_scrim). Light washes the media toward the surface for
	 * dark text; dark tints it evenly; gradient is an eased scrim that is darkest where the content
	 * sits (the bottom, or a band through the middle when the content is centred) and lighter away
	 * from it. Phones get the stronger stops, because the content fills more of a narrow band.
	 */
	.full-bleed-section[data-overlay='light'] {
		--_scrim: linear-gradient(color-mix(in oklab, var(--_surface) 82%, transparent) 0 0);
	}
	.full-bleed-section[data-overlay='dark'] {
		--_scrim: linear-gradient(color-mix(in oklab, var(--_overlay) 72%, transparent) 0 0);
	}
	.full-bleed-section[data-overlay='gradient'] {
		--_scrim: linear-gradient(
			to top,
			color-mix(in oklab, var(--_overlay) 90%, transparent) 0%,
			color-mix(in oklab, var(--_overlay) 82%, transparent) 30%,
			color-mix(in oklab, var(--_overlay) 58%, transparent) 55%,
			color-mix(in oklab, var(--_overlay) 22%, transparent) 80%,
			color-mix(in oklab, var(--_overlay) 8%, transparent) 100%
		);
	}
	.full-bleed-section[data-overlay='gradient'][data-align='center'] {
		--_scrim: linear-gradient(
			to top,
			color-mix(in oklab, var(--_overlay) 56%, transparent) 0%,
			color-mix(in oklab, var(--_overlay) 76%, transparent) 50%,
			color-mix(in oklab, var(--_overlay) 56%, transparent) 100%
		);
	}
	@media (max-width: 639.98px) {
		.full-bleed-section[data-overlay='gradient'] {
			--_scrim: linear-gradient(
				to top,
				color-mix(in oklab, var(--_overlay) 90%, transparent) 0%,
				color-mix(in oklab, var(--_overlay) 82%, transparent) 50%,
				color-mix(in oklab, var(--_overlay) 60%, transparent) 80%,
				color-mix(in oklab, var(--_overlay) 36%, transparent) 100%
			);
		}
		.full-bleed-section[data-overlay='gradient'][data-align='center'] {
			--_scrim: linear-gradient(
				to top,
				color-mix(in oklab, var(--_overlay) 70%, transparent) 0%,
				color-mix(in oklab, var(--_overlay) 82%, transparent) 50%,
				color-mix(in oklab, var(--_overlay) 70%, transparent) 100%
			);
		}
	}

	/*
	 * Media the consumer renders fills the band. Unlayered on purpose: if a utility on the img could
	 * undo the fill, the band would show a letterboxed picture. object-position is left alone, so a
	 * class such as object-top on the img still sets the focal point.
	 */
	.full-bleed-section__media > :global(*),
	.full-bleed-section__media > :global(picture > img) {
		position: absolute;
		inset: 0;
		width: 100%;
		height: 100%;
		object-fit: cover;
	}

	/*
	 * Chromium and Firefox draw an img's ::before only when it fails to load, and a sized broken img
	 * otherwise shows their icon and frame. This box covers them with the surface. Other engines may
	 * still show their own broken-image rendering; hide failed media yourself where that matters.
	 */
	.full-bleed-section__media > :global(img)::before,
	.full-bleed-section__media > :global(picture > img)::before {
		content: '';
		position: absolute;
		inset: 0;
		background: var(--full-bleed-tone-surface);
	}

	/*
	 * A breakout band is as wide as the viewport, and on a classic (non-overlay) scrollbar that is
	 * wider than the page by the scrollbar, which would scroll sideways. Clip the page's inline
	 * overflow, but only on pages that hold a breakout band. On body rather than html, so html stays
	 * visible and body's overflow still reaches the viewport: a modal's body { overflow: hidden }
	 * scroll lock keeps working, since it overrides this.
	 */
	:global(body:has(.full-bleed-section--breakout)) {
		overflow-x: clip;
	}
</style>
