<script lang="ts" module>
	export interface ProductScreenshotHeroAction {
		/** Link text. Say where it goes: "Start free", not "Click here". */
		label: string;
		href: string;
	}

	/**
	 * Width and height are the file's intrinsic size. They reserve the frame's shape before the
	 * file loads, so nothing below the hero moves. Alt describes what the interface shows.
	 */
	export interface ProductScreenshotHeroScreenshot {
		src: string;
		alt: string;
		width: number;
		height: number;
		/**
		 * An optional crop for screens under 640 px, such as one board column instead of the whole
		 * board, so the interface stays legible on a phone instead of shrinking to noise.
		 */
		narrow?: { src: string; width: number; height: number };
		/**
		 * An optional view for 640 to 1023 px, such as two board columns, so a tablet shows the
		 * interface near its real size rather than the whole desktop screen at half scale.
		 */
		medium?: { src: string; width: number; height: number };
	}

	export type ProductScreenshotHeroFrame = 'browser' | 'device' | 'none';
</script>

<script lang="ts">
	interface Props {
		/** Headline text, set at display size. */
		title: string;
		/** Short label above the headline. */
		eyebrow?: string;
		/** Supporting paragraph under the headline. */
		description?: string;
		/** The one filled action. */
		primaryAction: ProductScreenshotHeroAction;
		/** Optional quieter link beside the primary action. */
		secondaryAction?: ProductScreenshotHeroAction;
		/** The product image. Omitted, the frame holds an empty placeholder of the same shape. */
		screenshot?: ProductScreenshotHeroScreenshot;
		/** Decorative frame around the screenshot. */
		frame?: ProductScreenshotHeroFrame;
		/** Text in the browser frame's title bar, such as the page name. Nothing renders without it. */
		frameTitle?: string;
		/** Short visible caption above the screenshot, such as "Sample workspace". */
		caption?: string;
		/** From the lg breakpoint, run the browser or bare frame into the section's bottom edge. */
		bleed?: boolean;
		/** 1 when the hero opens the page, 2 when the page already has an h1. */
		headingLevel?: 1 | 2;
	}

	let {
		title,
		eyebrow,
		description,
		primaryAction,
		secondaryAction,
		screenshot,
		frame = 'browser',
		frameTitle,
		caption,
		bleed = true,
		headingLevel = 1
	}: Props = $props();

	const uid = $props.id();

	const device = $derived(frame === 'device');
	/* The phone sits beside the copy, so it never meets the bottom edge. */
	const bleeds = $derived(bleed && !device);
	/* A missing screenshot keeps the frame's shape: a wide window, or a phone screen. */
	const placeholderRatio = $derived(device ? '9 / 19.5' : '16 / 10');
</script>

<section
	class={[
		'hero-product-screenshot overflow-hidden px-4 py-16 sm:px-6 sm:py-24 lg:px-8 lg:py-32',
		bleeds && 'lg:pb-0'
	]}
	aria-labelledby="{uid}-title"
>
	<div
		class={[
			'mx-auto max-w-6xl',
			device
				? 'grid gap-12 md:grid-cols-[minmax(0,1fr)_auto] md:items-center lg:gap-16'
				: 'flex flex-col gap-12 lg:gap-16'
		]}
	>
		<div class="min-w-0 text-start">
			{#if eyebrow}
				<p
					class="hero-product-screenshot__eyebrow hero-product-screenshot__tracked mb-2 text-xs/none font-medium tracking-[0.06em] text-balance break-words text-(--_muted) uppercase"
				>
					{eyebrow}
				</p>
			{/if}
			<svelte:element
				this={headingLevel === 2 ? 'h2' : 'h1'}
				id="{uid}-title"
				class="hero-product-screenshot__title hero-product-screenshot__tracked max-w-[15em] text-4xl/[1.1] font-semibold tracking-[-0.022em] text-balance break-words text-(--_ink) sm:text-5xl/[1.05] lg:text-6xl/[1.05]"
			>
				{title}
			</svelte:element>
			{#if description}
				<p
					class="hero-product-screenshot__prose mt-4 max-w-[34rem] text-base/6 text-pretty break-words text-(--_muted) sm:mt-6 sm:text-lg/7"
				>
					{description}
				</p>
			{/if}
			<div class="mt-8 flex flex-col gap-4 sm:flex-row sm:flex-wrap">
				<a
					href={primaryAction.href}
					class="hero-product-screenshot__action hero-product-screenshot__primary inline-flex min-h-12 max-w-full items-center justify-center rounded-lg bg-(--_accent) px-6 py-2 text-center text-base/6 font-medium text-(--_on-accent) transition-[color,background-color,box-shadow,scale] duration-150 ease-(--_ease) hover:bg-(--_accent-hover) focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--_accent) active:scale-[.98] active:duration-80 motion-reduce:active:scale-none"
				>
					<span class="min-w-0 [overflow-wrap:anywhere]">{primaryAction.label}</span>
				</a>
				{#if secondaryAction}
					<a
						href={secondaryAction.href}
						class="hero-product-screenshot__action hero-product-screenshot__secondary inline-flex min-h-12 max-w-full items-center justify-center rounded-lg px-6 py-2 text-center text-base/6 font-medium text-(--_ink) ring-1 ring-(--_control-border) transition-[color,background-color,box-shadow,scale] duration-150 ease-(--_ease) ring-inset hover:bg-(--_secondary-hover) focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--_accent) active:scale-[.98] active:duration-80 motion-reduce:active:scale-none sm:ring-0"
					>
						<!-- The arrow is joined to the last word (U+2060) so it follows a wrapped label, and
						     points along the reading direction. -->
						<span class="min-w-0 [overflow-wrap:anywhere]"
							>{secondaryAction.label}&#8288;<svg
								class="hero-product-screenshot__arrow ms-2 inline-block size-4 align-[-0.1875em] rtl:-scale-x-100"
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

		<figure class={['m-0 min-w-0', device && 'w-72 max-w-full sm:w-80']}>
			{#if caption}
				<figcaption
					class="hero-product-screenshot__prose mb-2 text-[13px]/5 text-balance break-words text-(--_muted)"
				>
					{caption}
				</figcaption>
			{/if}
			<div
				class={[
					'hero-product-screenshot__frame relative overflow-hidden shadow-(--_shadow-frame)',
					frame === 'browser' && 'rounded-xl bg-(--_frame)',
					frame === 'device' && 'rounded-[44px] bg-(--_frame) p-2',
					frame === 'none' && 'rounded-xl',
					bleeds && 'lg:rounded-b-none'
				]}
			>
				{#if frame === 'browser'}
					<!-- Window chrome: three quiet dots and an optional title, no invented address. -->
					<div
						class="grid h-10 grid-cols-[3rem_minmax(0,1fr)_3rem] items-center gap-4 px-4 shadow-[inset_0_-1px_0_var(--_hairline)]"
						aria-hidden="true"
					>
						<span class="flex gap-2">
							<span class="size-2.5 rounded-full bg-(--_dot)"></span>
							<span class="size-2.5 rounded-full bg-(--_dot)"></span>
							<span class="size-2.5 rounded-full bg-(--_dot)"></span>
						</span>
						{#if frameTitle}
							<span
								class="hero-product-screenshot__frame-title truncate text-center text-xs/4 font-medium text-(--_muted)"
								>{frameTitle}</span
							>
						{/if}
					</div>
				{/if}
				<div
					class={[
						'hero-product-screenshot__screen relative overflow-hidden bg-(--_placeholder)',
						device && 'rounded-[36px]'
					]}
					style:aspect-ratio={screenshot ? undefined : placeholderRatio}
				>
					{#if screenshot}
						<picture>
							{#if screenshot.narrow}
								<source
									media="(max-width: 639.98px)"
									srcset={screenshot.narrow.src}
									width={screenshot.narrow.width}
									height={screenshot.narrow.height}
								/>
							{/if}
							{#if screenshot.medium}
								<source
									media="(max-width: 1023.98px)"
									srcset={screenshot.medium.src}
									width={screenshot.medium.width}
									height={screenshot.medium.height}
								/>
							{/if}
							<img
								class="block h-auto w-full"
								src={screenshot.src}
								alt={screenshot.alt}
								width={screenshot.width}
								height={screenshot.height}
								loading="eager"
								fetchpriority="high"
								decoding="async"
							/>
						</picture>
					{/if}
					{#if device}
						<!-- The screen's own edge inside the bezel, so a white screenshot still reads as a screen. -->
						<span
							class="pointer-events-none absolute inset-0 rounded-[inherit] ring-1 ring-(--_hairline) ring-inset"
							aria-hidden="true"
						></span>
					{/if}
				</div>
				<!-- The frame's edge, over the image so a white screenshot still has one. Under bleed it runs
				     a pixel past the clip, so no rule is drawn along the section's bottom edge. -->
				<span
					class={[
						'pointer-events-none absolute inset-0 rounded-[inherit] ring-1 ring-(--_hairline) ring-inset',
						bleeds && 'lg:-bottom-px'
					]}
					aria-hidden="true"
				></span>
			</div>
		</figure>
	</div>
</section>

<style>
	/* Public tokens: set --hero-product-screenshot-* on this section or any ancestor to retone it. */
	.hero-product-screenshot {
		--_accent: var(--hero-product-screenshot-accent, #18181b);
		--_on-accent: var(--hero-product-screenshot-on-accent, #ffffff);
		--_ink: var(--hero-product-screenshot-ink, #18181b);
		--_muted: var(--hero-product-screenshot-muted, #52525b);
		--_hairline: var(--hero-product-screenshot-hairline, rgb(0 0 0 / 0.08));
		/* The browser chrome and the phone bezel. */
		--_frame: var(--hero-product-screenshot-frame, #f4f4f5);
		/*
		 * The primary's hover mixes 12% of this colour into the accent. White lightens a near-black
		 * accent; a mid-tone accent needs black, since lightening it drops white text's contrast.
		 */
		--_accent-hover-mix: var(--hero-product-screenshot-accent-hover-mix, #ffffff);
		/* Derived from ink so a retone carries them: window dots, the empty screen, the phone outline. */
		--_dot: color-mix(in oklab, var(--_ink) 16%, transparent);
		--_placeholder: color-mix(in oklab, var(--_ink) 4%, transparent);
		--_control-border: color-mix(in oklab, var(--_ink) 50%, transparent);

		/* Formulas the markup reads. The one elevation is the frame, lit from above. Hover shifts
		   each action's tone one step instead of fading the button. */
		--_shadow-frame: 0 1px 2px rgb(0 0 0 / 0.05), 0 12px 40px rgb(0 0 0 / 0.08);
		--_ease: cubic-bezier(0.2, 0, 0, 1);
		--_accent-hover: color-mix(in oklab, var(--_accent) 88%, var(--_accent-hover-mix));
		--_secondary-hover: color-mix(in oklab, var(--_ink) 5%, transparent);
	}

	/* Other scripts need :lang(), which has no utility, so each element's handling for Arabic,
	   Hebrew and CJK lives here together, direction resets included.

	   Arabic and Hebrew are never letter-spaced, and CJK is not tightened. */
	.hero-product-screenshot__tracked:dir(rtl),
	.hero-product-screenshot__tracked:is(:lang(ja), :lang(zh), :lang(ko)) {
		letter-spacing: 0;
	}
	/* Uppercase does nothing for Hebrew or Arabic, so the eyebrow takes a step up in size instead. */
	.hero-product-screenshot__eyebrow:dir(rtl) {
		text-transform: none;
		font-size: 0.8125rem;
	}
	.hero-product-screenshot__title:dir(rtl) {
		line-height: 1.25;
	}
	/*
	 * Japanese and Chinese have no spaces: break between phrases where the browser can
	 * (auto-phrase), keep closing punctuation on its line (strict), and never mid-word.
	 * Korean spaces its words, so it keeps them whole.
	 */
	:is(.hero-product-screenshot__title, .hero-product-screenshot__prose):is(:lang(ja), :lang(zh)) {
		word-break: normal;
		word-break: auto-phrase;
		line-break: strict;
	}
	.hero-product-screenshot__title:is(:lang(ja), :lang(zh), :lang(ko)) {
		line-height: 1.2;
	}
	:is(.hero-product-screenshot__title, .hero-product-screenshot__prose):lang(ko) {
		word-break: keep-all;
	}
</style>
