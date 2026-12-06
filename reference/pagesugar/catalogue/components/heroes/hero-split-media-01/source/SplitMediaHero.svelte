<script lang="ts" module>
	export interface SplitMediaHeroAction {
		label: string;
		href: string;
	}

	/**
	 * Width and height are the file's intrinsic size. They set the frame's aspect ratio before the
	 * file loads, so nothing below the hero moves. Use alt: '' only when the media is decorative.
	 */
	export type SplitMediaHeroMedia =
		| { type: 'image'; src: string; alt: string; width: number; height: number }
		| {
				type: 'video';
				src: string;
				poster: string;
				alt: string;
				width: number;
				height: number;
		  };
</script>

<script lang="ts">
	import type { Snippet } from 'svelte';

	interface Props {
		/** Headline text. */
		title: string;
		/** Short label above the headline. */
		eyebrow?: string;
		/** Supporting paragraph under the headline. */
		description?: string;
		/** The one filled action. */
		primaryAction: SplitMediaHeroAction;
		/** Optional quieter link beside the primary action. */
		secondaryAction?: SplitMediaHeroAction;
		/** Image or muted video beside the copy. Omit it, and mediaSlot, for a text-only hero. */
		media?: SplitMediaHeroMedia;
		/** Which side the media takes from the lg breakpoint. The copy always comes first in the DOM. */
		mediaPosition?: 'start' | 'end';
		/** Replaces the built-in media, for an illustration or a picture element with art direction. */
		mediaSlot?: Snippet;
		/** Short caption set under the media. */
		mediaCaption?: string;
		/** 1 when the hero opens the page, 2 when the page already has an h1. */
		headingLevel?: 1 | 2;
		/** Accessible names for the video's pause and play button. */
		videoLabels?: { pause: string; play: string };
	}

	let {
		title,
		eyebrow,
		description,
		primaryAction,
		secondaryAction,
		media,
		mediaPosition = 'end',
		mediaSlot,
		mediaCaption,
		headingLevel = 1,
		videoLabels = { pause: 'Pause video', play: 'Play video' }
	}: Props = $props();

	const uid = $props.id();

	const hasMedia = $derived(Boolean(mediaSlot || media));
	const start = $derived(mediaPosition === 'start');
	/* Reserve the file's shape before it loads; a missing or zero size falls back to 4:3. */
	const ratio = $derived(
		media && media.width > 0 && media.height > 0 ? `${media.width} / ${media.height}` : '4 / 3'
	);

	let video = $state<HTMLVideoElement>();
	let playing = $state(false);
	/* The pause control only appears once script runs: without it, the video never starts. */
	let ready = $state(false);

	/* A refused or superseded play() leaves the label on whatever the element is actually doing. */
	function play(el: HTMLVideoElement) {
		el.play().catch(() => {
			if (video === el) playing = !el.paused;
		});
	}

	// Runs once per video element; a new src renders a new element (see the key block below).
	$effect(() => {
		const el = video;
		if (!el) return;
		ready = true;
		playing = !el.paused;
		// Safari only autoplays when the muted property itself is set, not just the attribute.
		el.muted = true;
		const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
		// Autoplay is decided here rather than with the autoplay attribute, so reduced motion never
		// sees a first frame of movement.
		if (!reduce.matches) play(el);
		// Switching reduced motion on mid-play stops the clip and returns it to its poster.
		const onChange = () => {
			if (!reduce.matches || el.paused) return;
			el.pause();
			el.load();
		};
		reduce.addEventListener('change', onChange);
		return () => {
			reduce.removeEventListener('change', onChange);
			playing = false;
		};
	});

	function toggle() {
		if (!video) return;
		if (video.paused) play(video);
		else video.pause();
	}
</script>

<section
	class="hero-split-media px-4 py-16 sm:px-6 sm:py-24 lg:px-8 lg:py-32"
	aria-labelledby="{uid}-title"
>
	<div
		class={[
			'mx-auto grid items-center gap-12 lg:gap-16',
			hasMedia
				? start
					? 'max-w-7xl lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)]'
					: 'max-w-7xl lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]'
				: 'max-w-7xl'
		]}
	>
		<div class={['min-w-0 text-start', !hasMedia && 'max-w-4xl']}>
			{#if eyebrow}
				<p
					class="hero-split-media__eyebrow hero-split-media__tracked mb-2 text-xs/none font-medium tracking-[0.06em] text-balance break-words text-(--_muted) uppercase"
				>
					{eyebrow}
				</p>
			{/if}
			<svelte:element
				this={headingLevel === 2 ? 'h2' : 'h1'}
				id="{uid}-title"
				class={[
					'hero-split-media__title hero-split-media__tracked text-4xl/[1.1] font-semibold tracking-[-0.022em] text-balance break-words text-(--_ink) sm:text-5xl/[1.05] xl:text-6xl/[1.05]',
					// Without media the headline carries the section alone, so it takes the next step up.
					!hasMedia && 'lg:text-6xl/[1.05] xl:text-7xl/[1.05]'
				]}
			>
				{title}
			</svelte:element>
			{#if description}
				<p
					class="hero-split-media__prose mt-6 max-w-xl text-base/6 text-pretty break-words text-(--_muted) sm:text-lg/7"
				>
					{description}
				</p>
			{/if}
			<div class="mt-8 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
				<a
					href={primaryAction.href}
					class="hero-split-media__action hero-split-media__primary inline-flex min-h-12 max-w-full items-center justify-center rounded-lg bg-(--_accent) px-6 py-3 text-center text-base/6 font-medium text-(--_on-accent) transition-[color,background-color,box-shadow,scale,opacity] duration-150 ease-(--_ease) hover:bg-(--_accent-hover) focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--_accent) active:scale-[.98] active:duration-80 motion-reduce:active:scale-none"
				>
					<span class="min-w-0 [overflow-wrap:anywhere]">{primaryAction.label}</span>
				</a>
				{#if secondaryAction}
					<a
						href={secondaryAction.href}
						class="hero-split-media__action hero-split-media__secondary inline-flex min-h-12 max-w-full items-center justify-center rounded-lg px-6 py-3 text-center text-base/6 font-medium text-(--_ink) ring-1 ring-(--_control-border) transition-[color,background-color,box-shadow,scale,opacity] duration-150 ease-(--_ease) ring-inset hover:bg-(--_secondary-hover) focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--_accent) active:scale-[.98] active:duration-80 motion-reduce:active:scale-none sm:ring-0"
					>
						<!-- The arrow is joined to the last word (U+2060) so it follows a wrapped label. -->
						<span class="min-w-0 [overflow-wrap:anywhere]"
							>{secondaryAction.label}&#8288;<svg
								class="ms-2 inline-block size-4 align-[-0.1875em] rtl:-scale-x-100"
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
		</div>

		{#if hasMedia}
			<figure class={['m-0 min-w-0', start && 'lg:order-first']}>
				<div
					class="hero-split-media__frame relative overflow-hidden rounded-(--_frame-radius) bg-(--_placeholder) shadow-(--_shadow-frame)"
					style:aspect-ratio={!mediaSlot && media ? ratio : undefined}
				>
					{#if mediaSlot}
						{@render mediaSlot()}
					{:else if media?.type === 'video'}
						{#key media.src}
							<video
								bind:this={video}
								id="{uid}-video"
								class="absolute inset-0 size-full object-cover"
								src={media.src}
								poster={media.poster}
								width={media.width}
								height={media.height}
								muted
								loop
								playsinline
								preload="metadata"
								disablepictureinpicture
								aria-label={media.alt || undefined}
								aria-hidden={media.alt ? undefined : 'true'}
								onplay={() => (playing = true)}
								onpause={() => (playing = false)}
							></video>
						{/key}
					{:else if media}
						<img
							class="absolute inset-0 size-full object-cover"
							src={media.src}
							alt={media.alt}
							width={media.width}
							height={media.height}
							loading="eager"
							fetchpriority="high"
							decoding="async"
						/>
					{/if}
					<!-- The hairline sits over the media so a pale image still has an edge. -->
					<span
						class="pointer-events-none absolute inset-0 rounded-[inherit] ring-1 ring-(--_hairline) ring-inset"
						aria-hidden="true"
					></span>
					{#if !mediaSlot && media?.type === 'video' && ready}
						<!-- The control fades in once script runs; it sits over the media, so nothing moves.
						     On focus a white ring fills the gap under the accent outline, so focus shows
						     over any image. -->
						<button
							type="button"
							class="hero-split-media__control absolute end-3 bottom-3 grid size-11 place-items-center rounded-full bg-zinc-950/60 text-white ring-1 ring-white/15 backdrop-blur-md transition-[color,background-color,box-shadow,scale,opacity] duration-150 ease-(--_ease) hover:bg-[rgb(9_9_11/0.75)] focus-visible:ring-2 focus-visible:ring-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--_accent) active:scale-[.98] active:duration-80 motion-reduce:active:scale-none starting:opacity-0"
							aria-controls="{uid}-video"
							aria-label={playing ? videoLabels.pause : videoLabels.play}
							onclick={toggle}
						>
							{#if playing}
								<svg class="size-4" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true">
									<rect x="3.5" y="2.5" width="3" height="11" rx="1" />
									<rect x="9.5" y="2.5" width="3" height="11" rx="1" />
								</svg>
							{:else}
								<!-- Nudged a pixel towards the point so the triangle looks centred. -->
								<svg
									class="size-4 translate-x-px"
									viewBox="0 0 16 16"
									fill="currentColor"
									aria-hidden="true"
								>
									<path
										d="M4.5 2.9v10.2a.9.9 0 0 0 1.36.77l8.3-5.1a.9.9 0 0 0 0-1.54l-8.3-5.1a.9.9 0 0 0-1.36.77Z"
									/>
								</svg>
							{/if}
						</button>
					{/if}
				</div>
				{#if mediaCaption}
					<figcaption
						class="hero-split-media__prose mt-3 text-[13px]/5 text-balance break-words text-(--_muted)"
					>
						{mediaCaption}
					</figcaption>
				{/if}
			</figure>
		{/if}
	</div>
</section>

<style>
	/* Public tokens: set --hero-split-media-* on this section or any ancestor to retone it. */
	.hero-split-media {
		--_accent: var(--hero-split-media-accent, #18181b);
		--_on-accent: var(--hero-split-media-on-accent, #ffffff);
		--_ink: var(--hero-split-media-ink, #18181b);
		--_muted: var(--hero-split-media-muted, #52525b);
		--_hairline: var(--hero-split-media-hairline, rgb(0 0 0 / 0.08));
		--_frame-radius: var(--hero-split-media-frame-radius, 16px);
		/* The frame's fill before the media paints, one step off the page in the ink colour. */
		--_placeholder: color-mix(in oklab, var(--_ink) 4%, transparent);
		/*
		 * The primary's hover mixes 12% of this colour into the accent. White lightens a near-black
		 * accent; a mid-tone accent needs black, since lightening it drops white text's contrast.
		 */
		--_accent-hover-mix: var(--hero-split-media-accent-hover-mix, #ffffff);
		/* The outlined secondary on phones: a control boundary at 3:1, stronger than a hairline. */
		--_control-border: color-mix(in oklab, var(--_ink) 50%, transparent);

		/* Formulas the markup reads. The one elevation is the media frame, lit from above. Hover
		   shifts each action's tone one step instead of fading the button. */
		--_shadow-frame: 0 1px 2px rgb(0 0 0 / 0.05), 0 12px 40px rgb(0 0 0 / 0.08);
		--_ease: cubic-bezier(0.2, 0, 0, 1);
		--_accent-hover: color-mix(in oklab, var(--_accent) 88%, var(--_accent-hover-mix));
		--_secondary-hover: color-mix(in oklab, var(--_ink) 5%, transparent);
	}

	/* Other scripts need :lang(), which has no utility, so each element's handling for Arabic,
	   Hebrew and CJK lives here together, direction resets included.

	   Arabic and Hebrew are never letter-spaced, and CJK is not tightened. */
	.hero-split-media__tracked:dir(rtl),
	.hero-split-media__tracked:is(:lang(ja), :lang(zh), :lang(ko)) {
		letter-spacing: 0;
	}
	/* Uppercase does nothing for Hebrew or Arabic, so the eyebrow takes a step up in size instead. */
	.hero-split-media__eyebrow:dir(rtl) {
		font-size: 0.8125rem;
	}
	/*
	 * Japanese and Chinese have no spaces: break between phrases where the browser can
	 * (auto-phrase), keep closing punctuation on its line (strict), and never mid-word.
	 * Korean spaces its words, so it keeps them whole.
	 */
	:is(.hero-split-media__title, .hero-split-media__prose):is(:lang(ja), :lang(zh)) {
		word-break: normal;
		word-break: auto-phrase;
		line-break: strict;
	}
	/* Every Japanese or Chinese character is a full em wide, so the display size steps down to keep
	   each clause on one line. */
	.hero-split-media__title:is(:lang(ja), :lang(zh)) {
		font-size: 2rem;
	}
	@media (min-width: 40rem) {
		.hero-split-media__title:is(:lang(ja), :lang(zh)) {
			font-size: 3rem;
		}
	}
	:is(.hero-split-media__title, .hero-split-media__prose):lang(ko) {
		word-break: keep-all;
	}
</style>
