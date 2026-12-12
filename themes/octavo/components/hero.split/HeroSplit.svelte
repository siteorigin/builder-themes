<script>
	/**
	 * Split opening statement: the statement beside a 3:2 cover with its caption.
	 *
	 * The strong move: the copy and the figure each hang from their own strong rule on the site grid, so the page opens
	 * as two ruled columns of a spread rather than a picture banner. The copy takes the share of twelve its split sets;
	 * with no picture the statement stands alone across the first eight columns, still on the grid. Below desktop the
	 * columns stack, the picture first with Image first.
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
		caption = '',
		variant_tone = 'default',
		variant_layout = 'default',
		so_text,
		so_o = undefined,
		so_px = undefined,
		so_id = undefined,
		so_appear = undefined,
		so_stagger = undefined,
		so_eager = false,
		class: className = ''
	} = $props();

	const hasPicture = $derived(has(image));
</script>

{#snippet picture()}
	{#if hasPicture}
		<figure class={['hero__figure', so_o?.figure]}>
			<SoImage {image} eager={so_eager} sizes="100vw" frame={so_px?.media} class={['hero__media', so_o?.media, variant_tone.startsWith('cover') && so_o?.coverMedia]} />
			{#if has(caption)}<figcaption data-so-text={so_text?.('caption')} class={['hero__caption', so_o?.caption]}>{caption}</figcaption>{/if}
		</figure>
	{/if}
{/snippet}

<section
	class={[
		'hero',
		'so-section',
		`hero--tone-${variant_tone}`,
		`hero--layout-${variant_layout}`,
		!hasPicture && 'hero--bare',
		so_o?.root,
		className
	]}
	id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}
>
	<div class={['hero__container', so_o?.container]}>
		{#if variant_layout === 'media-start'}{@render picture()}{/if}
		{#if has(eyebrow) || has(heading) || has(lead) || has(primaryLabel) || has(secondaryLabel)}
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
		{/if}
		{#if variant_layout !== 'media-start'}{@render picture()}{/if}
	</div>
</section>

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
		--hero-muted: color-mix(in srgb, var(--so-color-on-inverse) 74%, var(--so-color-inverse));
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
		display: grid;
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
		gap: var(--so-space-md) var(--so-space-lg);
		margin-block-start: var(--so-space-lg);
	}
	/* The text link keeps a 44px target. */
	:where(.hero__actions) :global(.hero__action:where(.so-btn--text)) {
		display: inline-flex;
		align-items: center;
		min-height: 2.75rem;
	}
	/* A 3:2 cover: the figure's own box is the shape, the picture fills it. */
	.hero__figure {
		display: grid;
		align-content: start;
		row-gap: var(--so-space-sm);
	}
	:where(.hero__figure) :global(.hero__media) {
		width: 100%;
		height: auto;
		aspect-ratio: 3 / 2;
		object-fit: cover;
		border-radius: var(--so-radius-sm);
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
		margin-inline: calc(-1 * var(--so-container-gutter));
	}
	:where(.hero--tone-cover, .hero--tone-cover-2, .hero--tone-cover-3) .hero__caption {
		padding-inline: var(--so-container-gutter);
	}
	:where(:is(.hero--tone-cover, .hero--tone-cover-2, .hero--tone-cover-3) .hero__figure) :global(.hero__media) {
		border-radius: 0;
	}

	@media (min-width: 1024px) {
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
		:where(:is(.hero--tone-cover, .hero--tone-cover-2, .hero--tone-cover-3) .hero__figure) :global(.hero__media) {
			height: 100%;
			aspect-ratio: auto;
		}
		/* No picture: the statement stands alone across the first eight columns. */
		:where(.hero--bare) .hero__content {
			grid-column: 1 / calc(round(var(--hero-columns) * 8 / 12, 1) + 1);
		}
	}

	/* A cover with no picture is the statement alone: larger, on a field as deep as its words need. */
	@media (min-width: 1024px) {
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
</style>
