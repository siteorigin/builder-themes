<script lang="ts" module>
	import type { Snippet } from 'svelte';

	/** A logo file. Width and height are its intrinsic size, used only for its aspect ratio. */
	export interface BrandLogoImage {
		src: string;
		width: number;
		height: number;
	}

	export type BrandLockupSize = 'sm' | 'md' | 'lg';
	export type BrandLockupOrientation = 'horizontal' | 'stacked';
	export type BrandLockupLogo = BrandLogoImage | Snippet;
</script>

<script lang="ts">
	interface Props {
		/** Brand name: the wordmark and the accessible name. */
		name: string;
		/** The mark: an image with its intrinsic size, or a snippet holding an inline SVG. */
		logo?: BrandLockupLogo;
		/** Destination, usually "/". Set, the whole lockup is one link. */
		href?: string;
		/** Mark beside the name, or above it. */
		orientation?: BrandLockupOrientation;
		/** Scales the mark, the gap and the type together. */
		size?: BrandLockupSize;
		/** Show the name beside the mark. False keeps it for assistive technology only. */
		showWordmark?: boolean;
		/** Short line set under the name. */
		tagline?: string;
		/** Stacked only: line everything up on the start edge, or centre it. */
		align?: 'start' | 'center';
		/** Words read after the name when linked, such as "home" ("Halcyon home"). Never shown. */
		linkSuffix?: string;
		/** Extra classes on the root element, for margins and placement. */
		class?: string;
	}

	let {
		name,
		logo,
		href,
		orientation = 'horizontal',
		size = 'md',
		showWordmark = true,
		tagline,
		align = 'start',
		linkSuffix,
		class: className
	}: Props = $props();

	const uid = $props.id();

	/*
	 * One ratio per step. A single line of the name, with its padding, is exactly as tall as the
	 * mark, so the mark centres on the capitals (Inter's line box centre sits at its cap-height
	 * middle) and stays level with the first line when a long name wraps. The padding, not the
	 * leading, makes up the height, so wrapped lines keep a reading leading; the larger taglines
	 * pull up 4 px past it. The gap is about a third of the mark. Complete class names only.
	 */
	const STEPS = {
		sm: {
			mark: 'h-6',
			name: 'text-base leading-6 tracking-[-0.011em]',
			tagline: 'text-xs leading-4',
			gap: 'gap-2'
		},
		md: {
			mark: 'h-8',
			name: 'text-lg leading-6 py-1 tracking-[-0.014em]',
			tagline: 'text-[0.8125rem] leading-4 -mt-1',
			gap: 'gap-3'
		},
		lg: {
			mark: 'h-10',
			name: 'text-2xl leading-8 py-1 tracking-[-0.019em]',
			tagline: 'text-sm leading-5 -mt-1',
			gap: 'gap-4'
		}
	} as const;

	const step = $derived(STEPS[size] ?? STEPS.md);
	const stacked = $derived(orientation === 'stacked');
	const centred = $derived(stacked && align === 'center');
	const image = $derived(typeof logo === 'object' && logo !== null ? logo : undefined);
	const snippet = $derived(typeof logo === 'function' ? logo : undefined);
	const hasMark = $derived(Boolean(image || snippet));
	// Without a mark the name has to show, or the lockup would render nothing visible.
	const wordmarkVisible = $derived(showWordmark || !hasMark);
	const taglineVisible = $derived(Boolean(tagline) && wordmarkVisible);
	const taglineId = `${uid}-tagline`;
	const suffix = $derived(linkSuffix?.trim());

	const layoutClass = $derived([
		'flex max-w-full min-w-0',
		step.gap,
		stacked ? 'flex-col' : 'flex-row items-start',
		centred ? 'items-center text-center' : stacked && 'items-start text-start'
	]);
</script>

{#snippet body()}
	<span class={layoutClass}>
		{#if hasMark}
			<span
				aria-hidden="true"
				class={['brand-lockup__mark flex max-w-full shrink-0 items-center', step.mark]}
			>
				{#if image}
					<img
						src={image.src}
						width={image.width}
						height={image.height}
						alt=""
						class="block h-full w-auto max-w-full object-contain"
					/>
				{:else if snippet}
					{@render snippet()}
				{/if}
			</span>
		{/if}
		{#if wordmarkVisible}
			<span class={['flex min-w-0 flex-col', centred ? 'items-center' : 'items-start']}>
				<span
					class={[
						'brand-lockup__name font-semibold text-balance [overflow-wrap:anywhere] text-(--_ink)',
						step.name,
						href &&
							'transition-colors duration-150 ease-(--_ease) group-hover:text-(--_ink-hover) motion-reduce:transition-none'
					]}
				>
					{name}{#if href && suffix}<span class="sr-only">{` ${suffix}`}</span>{/if}
				</span>
				{#if taglineVisible}
					<span
						id={href ? taglineId : undefined}
						aria-hidden={href ? 'true' : undefined}
						class={[
							'brand-lockup__tagline font-normal text-pretty [overflow-wrap:anywhere] text-(--_muted)',
							step.tagline
						]}
					>
						{tagline}
					</span>
				{/if}
			</span>
		{:else}
			<span class="sr-only">{href && suffix ? `${name} ${suffix}` : name}</span>
		{/if}
	</span>
{/snippet}

{#if href}
	<!--
		One link around the whole lockup: one tab stop, one focus ring. The tagline is hidden from
		the link's name and given as its description instead, so the name is the brand exactly once.
	-->
	<a
		{href}
		aria-describedby={taglineVisible ? taglineId : undefined}
		class={[
			'brand-lockup group inline-flex max-w-full min-w-11 items-center rounded-md align-middle text-(--_ink) outline-offset-4 transition-[scale] duration-80 ease-(--_ease) focus-visible:outline-2 focus-visible:outline-(--_accent) active:scale-[.98] motion-reduce:transition-none motion-reduce:active:scale-100',
			// A 44 px target however small the mark; the lockup centres inside it, held to the start.
			'min-h-11',
			className
		]}
	>
		{@render body()}
	</a>
{:else}
	<div
		class={['brand-lockup inline-flex max-w-full min-w-0 align-middle text-(--_ink)', className]}
	>
		{@render body()}
	</div>
{/if}

<style>
	/*
	 * Public tokens: set --brand-lockup-* on the lockup or any ancestor. By default the name takes
	 * the surrounding text colour and the tagline a softer mix of it, so one lockup sits on a white
	 * header, a dark footer band or a tinted page without a change.
	 */
	.brand-lockup {
		--_accent: var(--brand-lockup-accent, currentColor);
		--_ink: var(--brand-lockup-ink, currentColor);
		--_muted: var(--brand-lockup-muted, color-mix(in srgb, currentColor 66%, transparent));
		--_ink-hover: color-mix(in srgb, var(--_ink) 72%, transparent);
		--_ease: cubic-bezier(0.2, 0, 0, 1);
	}

	/*
	 * A snippet mark is consumer markup: an inline SVG fills the mark's height and keeps its own
	 * aspect ratio. Layered and wrapped in :where() so a class on the consumer's SVG still wins.
	 */
	@layer components {
		.brand-lockup__mark :global(:where(svg)) {
			display: block;
			height: 100%;
			width: auto;
			max-width: 100%;
		}
	}

	/* Arabic, Hebrew and other right-to-left scripts are never letter-spaced. */
	.brand-lockup__name:dir(rtl) {
		letter-spacing: 0;
	}

	/* Chinese, Japanese and Korean: no Latin tracking, and the name breaks at phrases. */
	.brand-lockup__name:lang(zh),
	.brand-lockup__name:lang(ja),
	.brand-lockup__name:lang(ko) {
		letter-spacing: 0;
		word-break: keep-all;
		line-break: strict;
	}

	@supports (word-break: auto-phrase) {
		.brand-lockup__name:lang(ja),
		.brand-lockup__tagline:lang(ja) {
			word-break: auto-phrase;
		}
	}
</style>
