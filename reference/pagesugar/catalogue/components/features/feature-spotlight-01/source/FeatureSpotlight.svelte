<script lang="ts" module>
	export interface FeatureSpotlightAction {
		label: string;
		href: string;
	}

	/**
	 * Width and height are the file's intrinsic size. They reserve the frame's shape before the
	 * image loads, and a portrait image is held to a readable height instead of filling the column.
	 */
	export interface FeatureSpotlightImage {
		src: string;
		alt: string;
		width: number;
		height: number;
	}
</script>

<script lang="ts">
	import type { Snippet } from 'svelte';

	interface Props {
		/** Section heading. */
		title: string;
		/** The detailed copy: a string renders as one paragraph, a snippet renders as written. */
		body: string | Snippet;
		/** A screenshot or image, or a snippet (a video, a picture element) set inside the same frame. */
		media: FeatureSpotlightImage | Snippet;
		/** Short supporting details, each set beside a check mark. */
		points?: string[];
		/** Which side the media takes from the lg breakpoint. The copy always comes first in the DOM. */
		mediaPosition?: 'start' | 'end';
		/** Up to two links: the first is the filled action, the second a quieter text link. */
		actions?: FeatureSpotlightAction[];
		/** Short label above the heading. */
		eyebrow?: string;
		/** 2 for a section on the page, 3 when the spotlight sits inside a larger section. */
		headingLevel?: 2 | 3;
	}

	let {
		title,
		body,
		media,
		points = [],
		mediaPosition = 'end',
		actions = [],
		eyebrow,
		headingLevel = 2
	}: Props = $props();

	const uid = $props.id();

	const start = $derived(mediaPosition === 'start');
	const image = $derived(typeof media === 'function' ? undefined : media);
	const mediaSnippet = $derived(typeof media === 'function' ? media : undefined);
	const bodySnippet = $derived(typeof body === 'function' ? body : undefined);
	const [primary, secondary] = $derived(actions.slice(0, 2));
	/*
	 * A portrait image would otherwise take the full column width and run several screens tall.
	 * The frame's width is capped so its height stays near --_media-max-block; landscape images
	 * never reach the cap and fill the column.
	 */
	const frameWidth = $derived(
		image && image.width > 0 && image.height > 0
			? `min(100%, calc(var(--_media-max-block) * ${image.width} / ${image.height} + 1rem))`
			: undefined
	);
</script>

<section
	class="feature-spotlight px-4 py-16 sm:px-6 sm:py-24 lg:px-8 lg:py-32"
	aria-labelledby="{uid}-title"
>
	<div
		class={[
			'mx-auto grid max-w-7xl items-center gap-12 lg:gap-16',
			start
				? 'lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)]'
				: 'lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]'
		]}
	>
		<div class="max-w-2xl min-w-0 text-start">
			{#if eyebrow}
				<p
					class="feature-spotlight__eyebrow feature-spotlight__tracked mb-2 text-xs/none font-medium tracking-[0.06em] text-balance break-words text-(--_muted) uppercase"
				>
					{eyebrow}
				</p>
			{/if}
			<svelte:element
				this={headingLevel === 3 ? 'h3' : 'h2'}
				id="{uid}-title"
				class="feature-spotlight__title feature-spotlight__tracked text-3xl/[1.2] font-semibold tracking-[-0.02em] text-balance break-words text-(--_ink) sm:text-4xl/[1.15]"
			>
				{title}
			</svelte:element>
			{#if bodySnippet}
				<div
					class="feature-spotlight__prose feature-spotlight__body mt-4 max-w-xl text-base/6 text-pretty break-words text-(--_muted) sm:text-lg/7"
				>
					{@render bodySnippet()}
				</div>
			{:else if body}
				<p
					class="feature-spotlight__prose mt-4 max-w-xl text-base/6 text-pretty break-words text-(--_muted) sm:text-lg/7"
				>
					{body}
				</p>
			{/if}
			{#if points.length > 0}
				<ul class="mt-8 grid max-w-xl gap-4" role="list">
					{#each points as point, i (i)}
						<li class="flex gap-4 text-base/6 text-(--_ink)">
							<!-- One line tall, so the mark stays level with the first line of a wrapped point. -->
							<span class="flex h-lh shrink-0 items-center" aria-hidden="true">
								<svg
									class="size-5 text-(--_accent)"
									viewBox="0 0 20 20"
									fill="none"
									stroke="currentColor"
									stroke-width="1.5"
									stroke-linecap="round"
									stroke-linejoin="round"
								>
									<path d="M4.5 10.5 8 14l7.5-8" />
								</svg>
							</span>
							<span class="feature-spotlight__prose min-w-0 text-pretty break-words">{point}</span>
						</li>
					{/each}
				</ul>
			{/if}
			{#if primary}
				<div class="mt-8 flex flex-col gap-4 sm:flex-row sm:flex-wrap sm:items-center sm:gap-x-8">
					<a
						href={primary.href}
						class="feature-spotlight__action feature-spotlight__primary inline-flex min-h-11 max-w-full items-center justify-center rounded-lg bg-(--_accent) px-4 py-2 text-center text-base/6 font-medium text-(--_on-accent) focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--_accent) sm:px-6"
					>
						<span class="min-w-0 text-balance [overflow-wrap:anywhere]">{primary.label}</span>
					</a>
					{#if secondary}
						<a
							href={secondary.href}
							class="feature-spotlight__action feature-spotlight__secondary inline-flex min-h-11 max-w-full items-center self-start rounded-md text-base/6 font-medium text-(--_ink) focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--_accent) sm:self-auto"
						>
							<!-- The arrow is joined to the last word (U+2060) so it follows a wrapped label. -->
							<span class="min-w-0 text-balance [overflow-wrap:anywhere]"
								>{secondary.label}&#8288;<svg
									class="feature-spotlight__arrow ms-2 inline-block size-4 align-[-0.1875em] rtl:-scale-x-100"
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
			{/if}
		</div>

		<figure class={['m-0 min-w-0', start && 'lg:order-first']}>
			<!-- The stage: an 8px bezel of quiet fill around the media, and the section's one elevation. -->
			<div
				class="mx-auto rounded-2xl bg-(--_surface) p-2 shadow-(--_shadow-stage)"
				style:max-inline-size={frameWidth}
			>
				<div class="relative overflow-hidden rounded-lg bg-(--_placeholder)">
					{#if mediaSnippet}
						{@render mediaSnippet()}
					{:else if image}
						<img
							class="block h-auto w-full"
							src={image.src}
							alt={image.alt}
							width={image.width}
							height={image.height}
							loading="lazy"
							decoding="async"
						/>
					{/if}
					<!-- The hairline sits over the media so a pale screenshot still has an edge. -->
					<span
						class="pointer-events-none absolute inset-0 rounded-[inherit] ring-1 ring-(--_hairline) ring-inset"
						aria-hidden="true"
					></span>
				</div>
			</div>
		</figure>
	</div>
</section>

<style>
	/* Public tokens: set --feature-spotlight-* on this section or any ancestor to retone it. */
	.feature-spotlight {
		--_accent: var(--feature-spotlight-accent, #18181b);
		--_on-accent: var(--feature-spotlight-on-accent, #ffffff);
		--_ink: var(--feature-spotlight-ink, #18181b);
		--_muted: var(--feature-spotlight-muted, #52525b);
		--_hairline: var(--feature-spotlight-hairline, rgb(0 0 0 / 0.08));
		/* The stage around the media: a translucent step off the page, so it follows a tinted page. */
		--_surface: var(--feature-spotlight-surface, rgb(24 24 27 / 0.03));
		/*
		 * The primary's hover mixes 12% of this colour into the accent. White lightens a near-black
		 * accent; a mid-tone accent needs black, since lightening it drops white text's contrast.
		 */
		--_accent-hover-mix: var(--feature-spotlight-accent-hover-mix, #ffffff);
		/* The tallest a portrait image is allowed to run before its frame narrows instead. */
		--_media-max-block: 36rem;
		/* The frame's fill before the media paints. */
		--_placeholder: color-mix(in oklab, var(--_ink) 4%, transparent);
		/* The one elevation: the media stage, lit from above. */
		--_shadow-stage: 0 1px 2px rgb(0 0 0 / 0.05), 0 12px 40px rgb(0 0 0 / 0.08);
	}

	/* A snippet's paragraphs and links follow the string body's rhythm. */
	.feature-spotlight__body :global(p + p) {
		margin-top: 1rem;
	}
	.feature-spotlight__body :global(a) {
		color: var(--_ink);
		text-decoration-line: underline;
		text-decoration-thickness: 1px;
		text-underline-offset: 0.2em;
	}

	/*
	 * The two links keep their transition, press, hover and reduced-motion values together here:
	 * the primary's hover fill is a color-mix() formula and the arrow moves with its link's hover.
	 */
	.feature-spotlight__action,
	.feature-spotlight__arrow {
		transition-property: color, background-color, transform;
		transition-duration: 150ms;
		transition-timing-function: cubic-bezier(0.2, 0, 0, 1);
	}
	.feature-spotlight__action:active {
		transform: scale(0.98);
		transition-duration: 80ms;
	}
	@media (hover: hover) {
		/* Hover shifts the fill one step instead of fading the button. */
		.feature-spotlight__primary:hover {
			background-color: color-mix(in oklab, var(--_accent) 88%, var(--_accent-hover-mix));
		}
		/* The text link underlines and its arrow steps forward, in the reading direction. */
		.feature-spotlight__secondary:hover {
			text-decoration-line: underline;
			text-decoration-thickness: 1px;
			text-underline-offset: 0.25em;
		}
	}
	/* The arrow's step is movement, so it only exists when motion is allowed. It uses transform,
	   which composes with the scale that mirrors the arrow in right-to-left text. */
	@media (hover: hover) and (prefers-reduced-motion: no-preference) {
		.feature-spotlight__secondary:hover .feature-spotlight__arrow {
			transform: translateX(2px);
		}
		.feature-spotlight__secondary:dir(rtl):hover .feature-spotlight__arrow {
			transform: translateX(-2px);
		}
	}

	/* Arabic and Hebrew are never letter-spaced, and CJK is not tightened. */
	.feature-spotlight__tracked:dir(rtl),
	.feature-spotlight__tracked:is(:lang(ja), :lang(zh), :lang(ko)) {
		letter-spacing: 0;
	}
	/* Uppercase does nothing for Hebrew or Arabic, so the eyebrow takes a step up in size instead. */
	.feature-spotlight__eyebrow:dir(rtl) {
		font-size: 0.8125rem;
	}
	/*
	 * Japanese and Chinese have no spaces: break between phrases where the browser can
	 * (auto-phrase), keep closing punctuation on its line (strict), and never mid-word.
	 * Korean spaces its words, so it keeps them whole.
	 */
	:is(.feature-spotlight__title, .feature-spotlight__prose):is(:lang(ja), :lang(zh)) {
		word-break: normal;
		word-break: auto-phrase;
		line-break: strict;
	}
	:is(.feature-spotlight__title, .feature-spotlight__prose):lang(ko) {
		word-break: keep-all;
	}

	@media (prefers-reduced-motion: reduce) {
		.feature-spotlight__action:active {
			transform: none;
		}
	}
</style>
