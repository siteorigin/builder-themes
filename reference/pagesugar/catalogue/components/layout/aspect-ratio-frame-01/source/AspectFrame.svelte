<script module lang="ts">
	/** Width to height. Each maps to a static Tailwind aspect class. */
	export type AspectFrameRatio = '16/9' | '4/3' | '3/2' | '1/1' | '9/16' | '21/9';
	/** How media meets the frame: crop to fill it, or show all of it on the frame's fill. */
	export type AspectFrameFit = 'cover' | 'contain';
</script>

<script lang="ts">
	import type { Snippet } from 'svelte';
	import type { ClassValue } from 'svelte/elements';

	interface Props {
		/** Width-to-height ratio of the frame. */
		ratio?: AspectFrameRatio;
		/** How the media fills the frame. */
		fit?: AspectFrameFit;
		/** The media: one img, picture, video, iframe or svg. It fills the frame. */
		children?: Snippet;
		/** Replaces the built-in placeholder while there is no media. */
		placeholder?: Snippet;
		/** One short line set in the built-in placeholder, such as "Floor plan to follow". */
		placeholderLabel?: string;
		/** Renders the frame as a figure with this text as its figcaption, below the frame. */
		caption?: string;
		/** Rounds the frame's corners with --aspect-ratio-frame-radius. */
		rounded?: boolean;
		/** Classes for the root element, such as a width or mx-auto. */
		class?: ClassValue;
	}

	let {
		ratio = '16/9',
		fit = 'cover',
		children,
		placeholder,
		placeholderLabel,
		caption,
		rounded = true,
		class: className
	}: Props = $props();

	/* Complete, static class names, so Tailwind finds every ratio in the source. */
	const ratios: Record<AspectFrameRatio, string> = {
		'16/9': 'aspect-video',
		'4/3': 'aspect-4/3',
		'3/2': 'aspect-3/2',
		'1/1': 'aspect-square',
		'9/16': 'aspect-9/16',
		'21/9': 'aspect-21/9'
	};
</script>

<!--
	A portrait frame is capped by width, not height: at 9:16 a full column would run off the screen.
	Its width stops at 22.5rem or 45svh, whichever is smaller, so the frame is at most 40rem or
	80svh tall. The cap sits on the root so a caption keeps the frame's width.
-->
<svelte:element
	this={caption ? 'figure' : 'div'}
	class={[
		'aspect-ratio-frame m-0 w-full min-w-0',
		ratio === '9/16' && 'max-w-[min(22.5rem,45svh)]',
		fit === 'contain' && 'aspect-ratio-frame--contain',
		className
	]}
>
	<div
		class={[
			'aspect-ratio-frame__box relative isolate overflow-hidden bg-(--_surface)',
			ratios[ratio],
			rounded && 'rounded-(--_radius)'
		]}
	>
		{#if children}
			{@render children()}
		{:else if placeholder}
			<div class="aspect-ratio-frame__placeholder absolute inset-0">{@render placeholder()}</div>
		{:else}
			<!--
				Reserved space, drawn as crop marks rather than a picture of a picture: it says "media
				goes here" without pretending to be media. The marks are decoration; the label is read.
			-->
			<div
				class="aspect-ratio-frame__placeholder absolute inset-0 grid place-items-center p-6 text-center"
			>
				<span
					class="pointer-events-none absolute start-3 top-3 size-3 border-s border-t border-(--_mark)"
					aria-hidden="true"
				></span>
				<span
					class="pointer-events-none absolute end-3 top-3 size-3 border-e border-t border-(--_mark)"
					aria-hidden="true"
				></span>
				<span
					class="pointer-events-none absolute start-3 bottom-3 size-3 border-s border-b border-(--_mark)"
					aria-hidden="true"
				></span>
				<span
					class="pointer-events-none absolute end-3 bottom-3 size-3 border-e border-b border-(--_mark)"
					aria-hidden="true"
				></span>
				{#if placeholderLabel}
					<p class="m-0 max-w-[24em] text-[13px]/4.5 text-balance break-words text-(--_muted)">
						{placeholderLabel}
					</p>
				{/if}
			</div>
		{/if}
	</div>

	{#if caption}
		<figcaption
			class="aspect-ratio-frame__caption mt-3 max-w-[32em] text-start text-[13px]/4.5 text-pretty break-words text-(--_muted)"
		>
			{caption}
		</figcaption>
	{/if}
</svelte:element>

<style>
	/* Public tokens: set --aspect-ratio-frame-* on the frame or any ancestor to retone it. */
	.aspect-ratio-frame {
		--_ink: var(--aspect-ratio-frame-ink, #18181b);
		--_muted: var(--aspect-ratio-frame-muted, #52525b);
		--_hairline: var(--aspect-ratio-frame-hairline, rgb(0 0 0 / 0.08));
		--_surface: var(--aspect-ratio-frame-surface, #f4f4f5);
		--_radius: var(--aspect-ratio-frame-radius, 12px);

		/* Formulas, read by utilities in the markup. */
		--_mark: color-mix(in oklab, var(--_ink) 28%, transparent);
		--_fit: cover;
	}
	.aspect-ratio-frame--contain {
		--_fit: contain;
	}

	/*
	 * Whatever the media snippet renders fills the frame. It is content the component does not
	 * render, so CSS; it stays outside the cascade layers on purpose, because a stray h-auto or
	 * inline display from the consumer's markup would otherwise break the reserved box. Position,
	 * filters and object-position stay yours. The placeholder is the component's own markup and
	 * keeps its utilities.
	 */
	.aspect-ratio-frame__box > :global(:not(.aspect-ratio-frame__placeholder)) {
		position: absolute;
		inset: 0;
		display: block;
		width: 100%;
		height: 100%;
		min-width: 0;
		min-height: 0;
		max-width: none;
		max-height: none;
		margin: 0;
		border: 0;
		object-fit: var(--_fit);
	}
	.aspect-ratio-frame__box > :global(picture > img) {
		display: block;
		width: 100%;
		height: 100%;
		min-width: 0;
		min-height: 0;
		max-width: none;
		max-height: none;
		margin: 0;
		object-fit: var(--_fit);
	}

	/*
	 * One hairline drawn over the media, so a pale image still has an edge on a pale page. It sits
	 * above the media and lets every click through to it.
	 */
	.aspect-ratio-frame__box::after {
		content: '';
		position: absolute;
		inset: 0;
		z-index: 1;
		border-radius: inherit;
		box-shadow: inset 0 0 0 1px var(--_hairline);
		pointer-events: none;
	}

	/* Japanese captions break at phrase boundaries rather than mid-word. */
	.aspect-ratio-frame__caption:lang(ja) {
		word-break: auto-phrase;
	}
</style>
