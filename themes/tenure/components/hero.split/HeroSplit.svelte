<script>
	/**
	 * The plaque: a photograph of a place or a moment, full-bleed, with a solid panel standing on it that carries the
	 * eyebrow, heading, supporting text, one primary action and an arrow link. On phones the photograph becomes a short
	 * band above the panel; with no photograph the panel stands alone on its own ground. Never text over a darkened
	 * photograph, never a split.
	 *
	 * Up to two more photographs can crossfade slowly behind the panel (one every ten seconds, over two). They wait
	 * until the first has loaded, stand still in the editor, for visitors who ask for less motion and without scripts,
	 * and a visible button pauses them (WCAG 2.2.2). Keyboard focus moving into the panel, the button included, stops
	 * them too; only the button starts them again, and its name says what it will do (Pause or Play).
	 *
	 * The tone is the plaque's own ground: deep (the theme's dark ground), sand or paper. The panel takes that ground's
	 * colours for its links and buttons from the theme (it carries the tone class itself), so the section's root carries
	 * the same tone and its band reads as that ground on phones and with no photograph.
	 */
	import { onMount } from 'svelte';
	import { has } from '../runtime/util.js';
	import SoImage from '../runtime/Image.svelte';
	import SoLink from '../runtime/Link.svelte';

	let {
		eyebrow = 'Independent financial planning',
		heading = 'Advice for the decades ahead, from people you will know by name',
		headingLevel = 'h1',
		headingEntrance = 'none',
		lead = 'We help families and business owners plan for retirement, protect what they have built and pass it on, with a planner who stays with them from the first conversation onwards.',
		primaryLabel = '',
		primaryLink = null,
		secondaryLabel = '',
		secondaryLink = null,
		image = { src: null, alt: '' },
		moreImages = [],
		pauseLabel = 'Pause the photographs',
		playLabel = 'Play the photographs',
		variant_tone = 'inverse',
		variant_layout = 'default',
		so_text,
		so_editing,
		so_o = undefined,
		so_px = undefined,
		so_id = undefined,
		so_appear = undefined,
		so_stagger = undefined,
		so_eager = false,
		class: className = ''
	} = $props();

	const INTERVAL = 10000;
	/** How long a photograph takes to fade in (the transition below). */
	const FADE = 2000;
	const tone = $derived(['inverse', 'muted', 'default'].includes(variant_tone) ? variant_tone : 'inverse');
	const hasPhoto = $derived(has(image));
	/** The photographs that take turns: the first, then the others that have a picture. */
	const slides = $derived(hasPhoto ? [image, ...moreImages.filter((item) => has(item?.image)).map((item) => item.image)] : []);

	let reduced = $state(true);
	let started = $state(false);
	let playing = $state(true);
	let current = $state(0);
	let previous = $state(0);

	const rotates = $derived(slides.length > 1 && !reduced && !so_editing);
	/** Photographs that may take turns once the page runs: the control's row is kept from the first paint, so nothing moves. */
	const gallery = $derived(slides.length > 1 && !so_editing);
	// The clock starts with the page, so the first change comes after one interval; the other photographs load at 3s.
	const moving = $derived(rotates && playing);

	onMount(() => {
		const query = window.matchMedia('(prefers-reduced-motion: reduce)');
		const apply = () => {
			reduced = query.matches;
			if (reduced) current = previous = 0;
		};
		apply();
		query.addEventListener('change', apply);
		// The other photographs load once the first has had the network to itself.
		const wait = window.setTimeout(() => (started = true), 3000);
		return () => {
			window.clearTimeout(wait);
			query.removeEventListener('change', apply);
		};
	});

	$effect(() => {
		if (!moving) return;
		let release;
		const timer = window.setInterval(() => {
			previous = current;
			current = (current + 1) % slides.length;
			// Once the fade is over the outgoing photograph lets go, so whichever comes in next starts from nothing and
			// fades too, the way back to the first included.
			window.clearTimeout(release);
			release = window.setTimeout(() => (previous = current), FADE + 100);
		}, INTERVAL);
		return () => {
			window.clearInterval(timer);
			window.clearTimeout(release);
		};
	});

	$effect(() => {
		if (so_editing) current = previous = 0;
	});

	function onFocusIn(event) {
		const target = event.target;
		if (!(target instanceof HTMLElement)) return;
		if (playing && target.matches(':focus-visible')) playing = false;
	}
</script>

<section
	class={[
		'hero',
		'so-section',
		`hero--tone-${tone}`,
		`hero--layout-${variant_layout}`,
		hasPhoto && 'hero--photo',
		so_o?.root,
		className
	]}
	id={so_id}
	data-appear={so_appear}
	data-appear-stagger={so_stagger}
	onfocusin={onFocusIn}
>
	{#if hasPhoto}
		<figure class={['hero__figure', so_o?.figure]} aria-hidden={slides.length > 1 ? 'true' : undefined}>
			{#each slides as slide, index (index)}
				{#if index === 0 || (rotates && started)}
					<SoImage
						image={slide}
						eager={index === 0 && so_eager}
						sizes="100vw"
						frame={index === 0 ? so_px?.media : undefined}
						class={[
							'hero__media',
							index === current && 'hero__media--current',
							index === previous && index !== current && 'hero__media--previous',
							so_o?.media
						]}
					/>
				{/if}
			{/each}
		</figure>
	{/if}
	<div class={['hero__container', so_o?.container]}>
		<div class={['hero__panel', `hero__panel--tone-${tone}`, so_o?.content]}>
			{#if has(eyebrow) || gallery}
				<div class={['hero__top', gallery && 'hero__top--gallery', rotates && 'hero__top--control']}>
					{#if has(eyebrow)}<p data-so-text={so_text?.('eyebrow')} class={['hero__eyebrow', so_o?.eyebrow]}>{eyebrow}</p>{/if}
					{#if rotates}
						<button
							type="button"
							class="hero__control"
							data-hero-control
							aria-label={playing ? pauseLabel : playLabel}
							onclick={() => (playing = !playing)}
						>
							{#if playing}
								<svg viewBox="0 0 16 16" width="16" height="16" aria-hidden="true"><path d="M5 3.5v9M11 3.5v9" /></svg>
							{:else}
								<svg viewBox="0 0 16 16" width="16" height="16" aria-hidden="true"><path d="M5.5 3.5l7 4.5-7 4.5z" /></svg>
							{/if}
						</button>
					{/if}
				</div>
			{/if}
			{#if has(heading)}
				<svelte:element
					this={headingLevel}
					data-so-text={so_text?.('heading')}
					data-appear={headingEntrance === 'words' ? 'words' : undefined}
					class={['hero__heading', so_o?.heading]}
				>{heading}</svelte:element>
			{/if}
			{#if has(lead)}<p data-so-text={so_text?.('lead')} class={['hero__lead', so_o?.lead]}>{lead}</p>{/if}
			{#if has(primaryLabel) || has(secondaryLabel)}
				<div class={['hero__actions', so_o?.actions]}>
					{#if has(primaryLabel)}
						<SoLink data-so-text={so_text?.('primaryLabel')} link={primaryLink} appearance="primary" class={['hero__action', so_o?.action]}>{primaryLabel}</SoLink>
					{/if}
					{#if has(secondaryLabel)}
						<SoLink data-so-text={so_text?.('secondaryLabel')} link={secondaryLink} appearance="text" class={['hero__action', so_o?.secondaryAction]}>{secondaryLabel}</SoLink>
					{/if}
				</div>
			{/if}
		</div>
	</div>
</section>

<style>
	.hero {
		position: relative;
		isolation: isolate;
		display: grid;
		align-content: center;
	}
	.hero--tone-inverse {
		background-color: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
	}
	.hero--tone-muted {
		background-color: var(--so-color-surface-alt);
		color: var(--so-color-text);
	}
	.hero--tone-default {
		background-color: var(--so-color-background);
		color: var(--so-color-text);
	}

	/* The photograph: a band above the panel on phones, the whole section behind it from tablet up. */
	.hero__figure {
		position: relative;
		margin: 0;
		aspect-ratio: 16 / 7;
		overflow: hidden;
	}
	:where(.hero__figure) :global(.hero__media) {
		position: absolute;
		inset: 0;
		width: 100%;
		height: 100%;
		object-fit: cover;
		object-position: 50% 40%;
		opacity: 0;
	}
	:where(.hero__figure) :global(.hero__media:where(.hero__media--current, .hero__media--previous)) {
		opacity: 1;
	}
	:where(.hero__figure) :global(.hero__media--previous) {
		z-index: 1;
	}
	:where(.hero__figure) :global(.hero__media--current) {
		z-index: 2;
	}
	@media (prefers-reduced-motion: no-preference) {
		:where(.hero__figure) :global(.hero__media--current) {
			transition: opacity 2000ms cubic-bezier(0.2, 0, 0, 1);
		}
	}

	.hero__container {
		--hero-split: 6;
		position: relative;
		z-index: 3;
		width: 100%;
		max-width: calc(var(--so-container-content) + 2 * var(--so-container-gutter));
		margin-inline: auto;
		padding-inline: var(--so-container-gutter);
	}

	.hero__panel {
		display: flex;
		flex-direction: column;
		align-items: flex-start;
		padding-block: var(--so-space-2xl);
		background-color: var(--hero-ground);
		color: var(--hero-ink);
	}
	:where(.hero__panel--tone-inverse) {
		--hero-ground: var(--so-color-inverse);
		--hero-ink: var(--so-color-on-inverse);
		--hero-mark: var(--so-color-accent);
	}
	:where(.hero__panel--tone-muted) {
		--hero-ground: var(--so-color-surface-alt);
		--hero-ink: var(--so-color-text);
		--hero-mark: var(--so-color-brand);
	}
	:where(.hero__panel--tone-default) {
		--hero-ground: var(--so-color-background);
		--hero-ink: var(--so-color-text);
		--hero-mark: var(--so-color-brand);
	}

	/* The eyebrow sits on the row's foot, close over the heading as everywhere else; the control rises above it. */
	.hero__top {
		display: flex;
		align-items: flex-end;
		justify-content: space-between;
		gap: var(--so-space-md);
		align-self: stretch;
		margin-block-end: var(--so-space-sm);
	}
	/* Room for the pause control only where there is one, so a still plaque's eyebrow sits as close under its top edge as the
	   actions sit over its foot. */
	.hero__top--control {
		min-height: 2rem;
	}
	@media (prefers-reduced-motion: no-preference) {
		.hero__top:where(.hero__top--gallery) {
			min-height: 2rem;
		}
	}
	/* Where the photographs stand still and there is no eyebrow, the row has nothing to hold. */
	@media (prefers-reduced-motion: reduce) {
		.hero__top:where(:not(:has(*))) {
			display: none;
		}
	}
	.hero__eyebrow {
		color: var(--hero-mark);
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		font-weight: var(--so-text-eyebrow-weight);
		line-height: var(--so-text-eyebrow-line-height);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform);
	}
	/* A quiet square with a fingertip-sized target around it, on the panel's own ground so it reads on any photograph. */
	.hero__control {
		position: relative;
		display: inline-grid;
		place-items: center;
		flex: none;
		width: 2rem;
		height: 2rem;
		margin-inline-start: auto;
		padding: 0;
		border: 1px solid color-mix(in srgb, currentColor 50%, transparent);
		border-radius: var(--so-radius-sm);
		background: none;
		color: inherit;
		cursor: pointer;
	}
	/* The hit area reaches 44px around the 32px box. */
	.hero__control::before {
		content: '';
		position: absolute;
		inset: -0.375rem;
	}
	.hero__control svg {
		fill: currentColor;
		stroke: currentColor;
		stroke-width: 1.75;
		stroke-linecap: round;
		stroke-linejoin: round;
	}
	@media (hover: hover) {
		.hero__control:where(:hover) {
			border-color: currentColor;
		}
	}

	.hero__heading {
		max-width: 16em;
		text-wrap: balance;
		font-family: var(--so-text-display-family);
		font-size: var(--so-text-display-size);
		font-weight: var(--so-text-display-weight);
		line-height: var(--so-text-display-line-height);
		letter-spacing: var(--so-text-display-tracking);
	}
	.hero__lead {
		max-width: 32em;
		margin-block-start: var(--so-space-md);
		font-family: var(--so-text-lead-family);
		font-size: var(--so-text-lead-size);
		font-weight: var(--so-text-lead-weight);
		line-height: var(--so-text-lead-line-height);
		letter-spacing: var(--so-text-lead-tracking);
	}
	.hero__actions {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: var(--so-space-md) var(--so-space-xl);
		margin-block-start: var(--so-space-xl);
	}

	/* Phones: the panel runs to the screen's edges under the band, its words on the page's start edge. */
	@media (max-width: 767.98px) {
		.hero__container {
			padding-inline: 0;
		}
		.hero__panel {
			padding-inline: var(--so-container-gutter);
		}
		.hero__actions {
			align-self: stretch;
			flex-direction: column;
			align-items: flex-start;
		}
		:where(.hero__actions) :global(.so-btn--primary) {
			width: 100%;
		}
	}

	/* Tablet up: the photograph fills the section and the panel stands on it, a share of twelve columns wide. */
	@media (min-width: 768px) {
		:where(.hero--photo) {
			min-height: clamp(34rem, 74svh, 44rem);
			padding-block: var(--so-space-3xl);
		}
		:where(.hero--photo) .hero__figure {
			position: absolute;
			inset: 0;
			z-index: 0;
			aspect-ratio: auto;
		}
		.hero__container {
			display: grid;
			grid-template-columns: repeat(12, minmax(0, 1fr));
			column-gap: var(--so-grid-gutter);
		}
		.hero__panel {
			grid-column: 1 / span 9;
			padding: var(--so-space-2xl) var(--so-space-2xl) var(--so-space-2xl);
		}
		:where(.hero--layout-plaque-end) .hero__panel {
			grid-column: 4 / -1;
		}
		/* With no photograph the plaque is the section: its words start on the page's edge, with the usual air. */
		:where(.hero:where(:not(.hero--photo))) {
			padding-block: var(--so-space-section);
		}
		:where(.hero:where(:not(.hero--photo))) .hero__panel {
			padding: 0;
		}
	}
	@media (min-width: 1024px) {
		.hero__panel {
			grid-column: 1 / calc(var(--hero-split) + 1);
			/* Room enough to feel set, not so much that a long heading runs to five lines and the action leaves the laptop's first screen. */
			padding: var(--so-space-2xl);
		}
		:where(.hero--layout-plaque-end) .hero__panel {
			grid-column: calc(13 - var(--hero-split)) / -1;
		}
		/* Still none with no photograph: the words start on the page's edge, in line with the wordmark and the figures. */
		:where(.hero:where(:not(.hero--photo))) .hero__panel {
			padding: 0;
		}
	}
</style>
