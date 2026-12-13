<script>
	/**
	 * Split opening statement: the statement beside a 3:2 cover with its caption.
	 *
	 * The strong move: the copy and the figure each hang from their own strong rule on the site grid, so the page opens
	 * as two ruled columns of a spread rather than a picture banner. The copy takes the share of twelve its split sets;
	 * with no picture the statement stands alone across the first eight columns, still on the grid. Below desktop the
	 * columns stack, the picture first with Image first. In the scene a wide picture stands on the section's foot from edge
	 * to edge and the words are printed in its sky.
	 */
	import { has } from '../runtime/util.js';
	import SoImage from '../runtime/Image.svelte';
	import SoLink from '../runtime/Link.svelte';

	let {
		eyebrow = 'Lead story',
		heading = 'What the bus shelter taught the town',
		headingLevel = 'h1',
		headingEntrance = 'none',
		lead = 'Four seats, one roof and a timetable nobody trusted. A winter of watching one stop on Marsh Road showed how a small piece of street furniture holds a neighbourhood together.',
		primaryLabel = '',
		primaryLink = null,
		secondaryLabel = '',
		secondaryLink = null,
		image = { src: null, alt: '' },
		showWholeImage = false,
		caption = '',
		sceneOverlay = true,
		variant_tone = 'default',
		variant_layout = 'default',
		so_editing,
		so_text,
		so_o = undefined,
		so_px = undefined,
		so_id = undefined,
		so_appear = undefined,
		so_stagger = undefined,
		so_eager = false,
		class: className = ''
	} = $props();

	// Edit keeps unfinished buttons visible so the owner can give them a destination.
	const primary = $derived(has(primaryLabel) && (has(primaryLink) || so_editing));
	const secondary = $derived(has(secondaryLabel) && (has(secondaryLink) || so_editing));
	const hasActions = $derived(primary || secondary);
	const hasCopy = $derived(has(eyebrow) || has(heading) || has(lead) || hasActions);
	const hasPicture = $derived(has(image));

	// A short line can share a cut-out illustration’s clear margin. Give a longer story its own space,
	// including when two actions, a long caption or very little sky would crowd the picture.
	const scene = $derived(variant_layout === 'scene');
	const titleLength = $derived((heading ?? '').trim().length);
	const overPicture = $derived(
		scene && sceneOverlay && hasPicture && has(heading) && titleLength <= 30 &&
		(eyebrow ?? '').length <= 32 && (lead ?? '').length <= 160 && (caption ?? '').length <= 26 &&
		!(primary && secondary) && (!primary || primaryLabel.length <= 24) && (!secondary || secondaryLabel.length <= 24)
	);
</script>

{#snippet picture()}
	{#if hasPicture}
		<figure class={['hero__figure', so_o?.figure]}>
			<SoImage {image} eager={so_eager} sizes="100vw" frame={so_px?.media} class={['hero__media', so_o?.media, variant_tone.startsWith('cover') && so_o?.coverMedia]} />
			{#if has(caption)}<figcaption data-so-text={so_text?.('caption')} class={['hero__caption', so_o?.caption]}>{caption}</figcaption>{/if}
		</figure>
	{/if}
{/snippet}

{#if hasCopy || hasPicture || so_editing}
	<section
		class={[
			'hero',
			'so-section',
			`hero--tone-${variant_tone}`,
			`hero--layout-${variant_layout}`,
			!hasPicture && 'hero--bare',
			showWholeImage && !scene && 'hero--whole',
			overPicture && titleLength <= 14 && 'hero--brief',
			scene && !overPicture && 'hero--separate',
			scene && titleLength > 30 && 'hero--told',
			so_o?.root,
			className
		]}
		id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}
	>
		<div class={['hero__container', so_o?.container]}>
			{#if variant_layout === 'media-start'}{@render picture()}{/if}
			{#if hasCopy}
				<div class={['hero__content', so_o?.content]}>
					{#if has(eyebrow)}<p data-so-text={so_text?.('eyebrow')} class={['hero__eyebrow', so_o?.eyebrow]}>{eyebrow}</p>{/if}
					{#if has(heading)}
						<svelte:element
							this={headingLevel}
							data-so-text={so_text?.('heading')}
							data-appear={headingEntrance === 'words' ? 'words' : undefined}
							class={['hero__heading', so_o?.heading]}
						>{heading}</svelte:element>
					{/if}
					{#if has(lead)}<p data-so-text={so_text?.('lead')} class={['hero__lead', so_o?.lead]}>{lead}</p>{/if}
					{#if hasActions}
						<div class={['hero__actions', so_o?.actions]}>
							{#if primary}
								<SoLink data-so-text={so_text?.('primaryLabel')} link={primaryLink} appearance="primary" class={['hero__action', so_o?.action]}>{primaryLabel}</SoLink>
							{/if}
							{#if secondary}
								<SoLink data-so-text={so_text?.('secondaryLabel')} link={secondaryLink} appearance="text" class={['hero__action', so_o?.secondaryAction]}>{secondaryLabel}</SoLink>
							{/if}
						</div>
					{/if}
				</div>
			{/if}
			{#if variant_layout !== 'media-start'}{@render picture()}{/if}
		</div>
	</section>
{:else if so_id}
	<span id={so_id}></span>
{/if}

<style>
	:where(.hero--tone-default) {
		background-color: var(--so-color-background);
		color: var(--so-color-text);
		--hero-muted: var(--so-color-muted);
		--hero-kicker: var(--so-color-brand);
	}
	:where(.hero--tone-muted) {
		background-color: var(--so-color-surface-alt);
		color: var(--so-color-text);
		--hero-muted: var(--so-color-muted);
		--hero-kicker: var(--so-color-brand);
	}
	:where(.hero--tone-inverse) {
		background-color: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
		--hero-muted: var(--so-color-on-inverse);
		--hero-kicker: var(--so-color-accent);
	}

	/*
	 * A cover ink: the statement printed on a field that meets the picture with no gap, the picture off the page's edge and
	 * the section's whole height, as a front page's lead story is.
	 */
	.hero:where(.hero--tone-cover) {
		--hero-field: var(--so-color-cover, var(--so-color-brand));
		--hero-on-field: var(--so-color-on-cover, var(--so-color-on-brand));
	}
	.hero:where(.hero--tone-cover-2) {
		--hero-field: var(--so-color-cover-2, var(--so-color-inverse));
		--hero-on-field: var(--so-color-on-cover-2, var(--so-color-on-inverse));
	}
	.hero:where(.hero--tone-cover-3) {
		--hero-field: var(--so-color-cover-3, var(--so-color-accent));
		--hero-on-field: var(--so-color-on-cover-3, var(--so-color-inverse));
	}
	.hero:where(.hero--tone-cover, .hero--tone-cover-2, .hero--tone-cover-3) {
		background-color: var(--hero-field);
		color: var(--hero-on-field);
		--so-surface-ink: var(--hero-on-field);
		--so-surface-ink-text: var(--hero-field);
		--so-surface-ink-hover: color-mix(in srgb, var(--hero-on-field) 86%, var(--hero-field));
		--so-surface-ink-secondary: currentColor;
		--so-surface-ink-secondary-edge: color-mix(in srgb, currentColor 60%, transparent);
		--hero-muted: var(--hero-on-field);
		--hero-kicker: var(--hero-on-field);
	}

	.hero {
		container-type: inline-size;
		align-content: center;
		padding-block: var(--so-space-2xl);
	}
	/*
	 * The Container's split: how many of twelve columns the copy takes beside the picture. Stacked below desktop; on the
	 * site grid from there, the copy across its share and the picture across the rest.
	 */
	.hero__container {
		--hero-split: 5;
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		row-gap: var(--so-space-xl);
		width: 100%;
		max-width: calc(var(--so-container-content) + 2 * var(--so-container-gutter));
		margin-inline: auto;
		padding-inline: var(--so-container-gutter);
	}
	/* Each column hangs from its own strong rule. */
	.hero__content,
	.hero__figure {
		min-width: 0;
		padding-block-start: var(--so-space-lg);
		border-block-start: 1px solid currentColor;
	}
	.hero__content {
		--hero-sky: 21;
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		justify-items: start;
		align-content: start;
	}
	.hero__eyebrow {
		margin-block-end: var(--so-space-xs);
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform);
		color: var(--hero-kicker);
	}
	.hero__heading {
		max-width: 20em;
		overflow-wrap: anywhere;
		font-family: var(--so-text-display-family);
		font-size: var(--so-text-display-size);
		line-height: var(--so-text-display-line-height);
		font-weight: var(--so-text-display-weight);
		letter-spacing: var(--so-text-display-tracking);
		text-transform: var(--so-text-display-transform);
	}
	.hero__lead {
		max-width: 34em;
		margin-block-start: var(--so-space-md);
		font-family: var(--so-text-lead-family);
		font-size: var(--so-text-lead-size);
		line-height: var(--so-text-lead-line-height);
		font-weight: var(--so-text-lead-weight);
		letter-spacing: var(--so-text-lead-tracking);
	}
	/* The button and the text link share a baseline, so the link's words sit level with the button's label. */
	.hero__actions {
		display: flex;
		flex-wrap: wrap;
		align-items: baseline;
		max-inline-size: 100%;
		gap: var(--so-space-md) var(--so-space-lg);
		margin-block-start: var(--so-space-lg);
	}
	/* The text link keeps a 44px target. */
	:where(.hero__actions) :global(.hero__action:where(.so-btn--text)) {
		display: inline-flex;
		align-items: center;
		min-height: 44px;
	}
	.hero__actions:where(:first-child),
	.hero__lead:where(:first-child, .hero__eyebrow + .hero__lead) {
		margin-block-start: 0;
	}
	/* A 3:2 cover: the figure's own box is the shape, the picture fills it. */
	.hero__figure {
		--hero-focus: 50;
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		align-content: start;
		row-gap: var(--so-space-xs);
	}
	:where(.hero__figure) :global(.hero__media) {
		width: 100%;
		height: auto;
		aspect-ratio: 3 / 2;
		object-fit: cover;
		border-radius: var(--so-radius-sm);
	}
	/* Jackets and diagrams need their edges. The full picture stays within a comfortable reading height. */
	:where(.hero--whole .hero__figure) :global(.hero__media) {
		aspect-ratio: auto;
		max-height: min(75svh, 40rem);
		object-fit: contain;
	}
	.hero__caption {
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		font-weight: var(--so-text-small-weight);
		letter-spacing: var(--so-text-small-tracking);
		color: var(--hero-muted);
	}

	.hero:where(.hero--tone-cover, .hero--tone-cover-2, .hero--tone-cover-3) {
		padding-block: 0;
	}
	:where(.hero--tone-cover, .hero--tone-cover-2, .hero--tone-cover-3) .hero__container {
		row-gap: 0;
	}
	:where(.hero--tone-cover, .hero--tone-cover-2, .hero--tone-cover-3) :is(.hero__content, .hero__figure) {
		padding-block-start: 0;
		border-block-start: 0;
	}
	:where(.hero--tone-cover, .hero--tone-cover-2, .hero--tone-cover-3) .hero__content {
		padding-block: var(--so-space-lg) var(--so-space-xl);
	}
	:where(.hero--tone-cover, .hero--tone-cover-2, .hero--tone-cover-3) .hero__figure {
		order: -1;
		row-gap: 0;
		margin-inline: calc(-1 * var(--so-container-gutter));
	}
	:where(.hero--tone-cover, .hero--tone-cover-2, .hero--tone-cover-3) .hero__caption {
		padding: var(--so-space-xs) var(--so-container-gutter) var(--so-space-md);
	}
	:where(:is(.hero--tone-cover, .hero--tone-cover-2, .hero--tone-cover-3) .hero__figure) :global(.hero__media) {
		border-radius: 0;
	}

	:where(.hero--whole:is(.hero--tone-cover, .hero--tone-cover-2, .hero--tone-cover-3)) .hero__figure {
		margin-inline: 0;
		padding-block-start: var(--so-space-lg);
	}
	:where(.hero--whole) .hero__caption {
		text-align: center;
	}
	@container (min-width: 64rem) {
		.hero__container {
			--hero-columns: max(2, var(--so-grid-columns));
			--hero-span: round(max(1, min(var(--hero-columns) - 1, var(--hero-columns) * var(--hero-split) / 12)), 1);
			--hero-line: calc(var(--hero-span) + 1);
			grid-template-columns: repeat(var(--hero-columns), minmax(0, 1fr));
			column-gap: var(--so-grid-gutter);
		}
		.hero__content {
			grid-row: 1;
			grid-column: 1 / var(--hero-line);
		}
		.hero__figure {
			grid-row: 1;
			grid-column: var(--hero-line) / -1;
		}
		/* The picture first: the copy keeps its columns, at the end. */
		:where(.hero--layout-media-start) .hero__container {
			--hero-line: calc(var(--hero-columns) - var(--hero-span) + 1);
		}
		:where(.hero--layout-media-start) .hero__content {
			grid-column: var(--hero-line) / -1;
		}
		:where(.hero--layout-media-start) .hero__figure {
			grid-column: 1 / var(--hero-line);
		}
		:where(.hero--tone-cover, .hero--tone-cover-2, .hero--tone-cover-3) .hero__container {
			min-block-size: clamp(34rem, 100svh - 7rem, 44rem);
		}
		:where(.hero--tone-cover, .hero--tone-cover-2, .hero--tone-cover-3) .hero__content {
			align-content: end;
			padding-block: var(--so-space-xl);
			padding-inline-end: var(--so-space-md);
		}
		:where(.hero--tone-cover, .hero--tone-cover-2, .hero--tone-cover-3) .hero__figure {
			order: 0;
			grid-template-rows: minmax(0, 1fr) auto;
			margin-inline: 0 calc(-1 * (var(--so-container-gutter) + max(0px, (100cqi - var(--so-container-content) - 2 * var(--so-container-gutter)) / 2)));
		}
		:where(:is(.hero--tone-cover, .hero--tone-cover-2, .hero--tone-cover-3).hero--layout-media-start) .hero__figure {
			margin-inline: calc(-1 * (var(--so-container-gutter) + max(0px, (100cqi - var(--so-container-content) - 2 * var(--so-container-gutter)) / 2))) 0;
		}
		/* Let the field and the copy set the height, even with a very tall original. */
		:where(:is(.hero--tone-cover, .hero--tone-cover-2, .hero--tone-cover-3):not(.hero--layout-scene) .hero__figure) :global(.hero__media) {
			contain: size;
			height: 100%;
			aspect-ratio: auto;
		}
		:where(.hero--whole:is(.hero--tone-cover, .hero--tone-cover-2, .hero--tone-cover-3) .hero__figure) :global(.hero__media) {
			max-height: none;
		}
		/* A picture on its own can use the full spread. */
		.hero__figure:where(:only-child) {
			grid-column: 1 / -1;
		}
		:where(.hero--tone-cover, .hero--tone-cover-2, .hero--tone-cover-3) .hero__figure:where(:only-child) {
			margin-inline: calc(50% - 50cqi);
		}
		:where(.hero--whole:is(.hero--tone-cover, .hero--tone-cover-2, .hero--tone-cover-3)) .hero__figure {
			margin-inline: 0;
			padding-block-end: var(--so-space-lg);
		}
		/* No picture: the statement stands alone across the first eight columns. */
		:where(.hero--bare) .hero__content {
			grid-column: 1 / calc(round(var(--hero-columns) * 8 / 12, 1) + 1);
		}
	}

	/* A cover with no picture is the statement alone: larger, on a field as deep as its words need. */
	@container (min-width: 64rem) {
		.hero__container:where(.hero--bare:is(.hero--tone-cover, .hero--tone-cover-2, .hero--tone-cover-3) .hero__container) {
			min-block-size: 26rem;
		}
		.hero__heading:where(.hero--bare:is(.hero--tone-cover, .hero--tone-cover-2, .hero--tone-cover-3) .hero__heading) {
			font-size: min(calc(var(--so-text-display-size) * 1.6), 7.4cqi);
		}
	}

	/* With no caption nothing is kept for one, so the picture meets the section's edge. */
	.hero__figure:where(:not(:has(> .hero__caption))) {
		row-gap: 0;
		grid-template-rows: minmax(0, 1fr);
	}

	/*
	 * Scene: the picture from edge to edge on the section's foot, the words in the sky above and beside it. Placed twice
	 * with the same scene, the two stand in the same place, a screen apart.
	 */
	.hero:where(.hero--layout-scene) {
		padding-block: 0;
	}
	.hero__container:where(.hero--layout-scene .hero__container) {
		grid-template-columns: minmax(0, 1fr);
		min-block-size: 0;
		row-gap: 0;
	}
	.hero__content:where(.hero--layout-scene .hero__content) {
		z-index: 1;
		grid-area: auto;
		align-content: start;
		padding: var(--so-space-lg) 0 var(--so-space-md);
		border-block-start: 0;
	}
	.hero__heading:where(.hero--layout-scene .hero__heading) {
		max-width: none;
		font-size: min(calc(var(--so-text-display-size) * 1.9), 14cqi);
		line-height: calc(var(--so-text-display-line-height) * 0.95);
	}
	.hero__figure:where(.hero--layout-scene .hero__figure) {
		position: relative;
		order: 1;
		grid-area: auto;
		row-gap: 0;
		margin-inline: calc(50% - 50cqi);
		padding-block-start: 0;
		border-block-start: 0;
	}
	:where(.hero--layout-scene .hero__figure) :global(.hero__media) {
		height: auto;
		aspect-ratio: 3 / 2;
		object-fit: cover;
		object-position: calc(var(--hero-focus) * 1%) 0;
		border-radius: 0;
	}
	.hero__caption:where(.hero--layout-scene .hero__caption) {
		position: absolute;
		inset-block-end: 35%;
		inset-inline-start: max(var(--so-container-gutter), (100cqi - var(--so-container-content)) / 2);
		max-width: 18cqi;
		padding: 0;
		font-family: var(--so-text-body-family);
		font-style: italic;
		color: inherit;
	}
	@container (min-width: 56rem) {
		/* The words and the picture share one cell: the heading has the line above the roof, the rest the sky beside it. */
		.hero__content:where(.hero--layout-scene .hero__content) {
			grid-area: 1 / 1;
			padding-block: var(--so-space-lg) 0;
		}
		.hero__heading:where(.hero--layout-scene .hero__heading) {
			font-size: min(calc(var(--so-text-display-size) * 1.9), 9cqi);
		}
		.hero__lead:where(.hero--layout-scene .hero__lead) {
			/* Counted from the page's edge, where the sky starts, to wherever the words do. */
			max-width: max(15rem, calc(var(--hero-sky) * 1cqi + var(--so-container-gutter) - max(var(--so-container-gutter), (100cqi - var(--so-container-content)) / 2)));
			margin-block-start: var(--so-space-lg);
		}
		.hero__figure:where(.hero--layout-scene .hero__figure) {
			grid-area: 1 / 1;
			align-self: end;
			padding-block-start: calc(min(var(--so-text-display-size) * 1.9, 9cqi) + var(--so-space-md));
		}
		:where(.hero--layout-scene .hero__figure) :global(.hero__media) {
			aspect-ratio: 20 / 9;
			max-height: 50rem;
		}
		.hero__caption:where(.hero--layout-scene .hero__caption) {
			inset-block-end: 33%;
			font-size: var(--so-text-lead-size);
		}
	}
	/* On a very wide page the words start further in than the sky is clear, so beside a heading of a word or two they stand over the
	   scene instead. */
	@container (min-width: 96rem) {
		.hero__content:where(.hero--brief .hero__content) {
			grid-template-columns: auto minmax(0, 1fr);
			column-gap: var(--so-space-xl);
		}
		.hero__heading:where(.hero--brief .hero__heading) {
			grid-column: 1;
			grid-row: 1 / span 3;
		}
		.hero__eyebrow:where(.hero--brief .hero__eyebrow),
		.hero__lead:where(.hero--brief .hero__lead),
		.hero__actions:where(.hero--brief .hero__actions) {
			grid-column: 2;
		}
		.hero__lead:where(.hero--brief .hero__lead) {
			max-width: 34em;
			margin-block-start: var(--so-space-xs);
		}
		.hero__actions:where(.hero--brief .hero__actions) {
			margin-block-start: var(--so-space-md);
		}
	}
	/* Long copy and pictures without a clear margin get a separate caption and two rows. */
	.hero__caption:where(.hero--separate .hero__caption) {
		position: static;
		max-width: none;
		padding-block: var(--so-space-xs) var(--so-space-md);
		padding-inline: max(var(--so-container-gutter), (100cqi - var(--so-container-content)) / 2);
		font-size: var(--so-text-small-size);
	}
	.hero__heading:where(.hero--told .hero__heading) {
		font-size: min(calc(var(--so-text-display-size) * 1.6), 10.5cqi);
		line-height: var(--so-text-display-line-height);
		text-wrap: balance;
	}
	@container (min-width: 56rem) {
		.hero__heading:where(.hero--told .hero__heading) {
			font-size: min(calc(var(--so-text-display-size) * 1.6), 6.4cqi);
		}
		.hero__content:where(.hero--separate .hero__content) {
			grid-area: auto;
			padding-block: var(--so-space-xl) var(--so-space-lg);
		}
		.hero__lead:where(.hero--separate .hero__lead) {
			max-width: 34em;
			margin-block-start: var(--so-space-md);
		}
		.hero__actions:where(.hero--separate .hero__actions) {
			margin-block-start: var(--so-space-md);
		}
		.hero__figure:where(.hero--separate .hero__figure) {
			grid-area: auto;
			padding-block-start: 0;
		}
	}
</style>
