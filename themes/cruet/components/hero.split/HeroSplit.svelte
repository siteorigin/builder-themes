<script>
	/**
	 * Split hero, Cruet's masthead: the opening of a page as a printed menu's masthead. The copy (eyebrow, heading,
	 * supporting text and up to two actions) sits straight on the paper, the heading over the double rule (a heavy ink
	 * line over a hairline, as a page title has it), beside a 3:2 picture on a thin paper mat (Image first puts the
	 * picture at the start). Only the picture is framed, and no rule runs over the hero: the header's own rule is right
	 * above it. The copy takes the share of twelve site-grid columns its split sets,
	 * from desktop up; below that the copy comes first, so the offer and its action are on a phone's first screen, and
	 * the picture follows. With no picture the picture's side is a quiet paper panel with a printer's ornament, and on a
	 * phone it is left out.
	 */
	import { has } from '../runtime/util.js';
	import SoImage from '../runtime/Image.svelte';
	import SoLink from '../runtime/Link.svelte';

	let {
		eyebrow = 'Dinner, Tuesday to Sunday',
		heading = 'Seasonal plates from an open kitchen',
		headingLevel = 'h1',
		headingEntrance = 'none',
		lead = 'A short menu that follows the market, a long table by the window and a kitchen you can watch. Walk in, or hold a table for the evening.',
		primaryLabel = '',
		primaryLink = null,
		secondaryLabel = '',
		secondaryLink = null,
		note = '',
		image = { src: null, alt: '' },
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
</script>

{#snippet picture()}
	<figure class={['hero__figure', !image?.src && 'hero__figure--empty', so_o?.figure]}>
		{#if image?.src}
			<SoImage {image} eager={so_eager} sizes="100vw" frame={so_px?.media} class={['hero__media', so_o?.media]} />
		{:else}
			<span class="hero__panel" aria-hidden="true"><span class="hero__ornament"></span></span>
		{/if}
	</figure>
{/snippet}

<section
	class={[
		'hero',
		'so-section',
		`hero--tone-${variant_tone}`,
		`hero--layout-${variant_layout}`,
		image?.src && 'hero--picture',
		so_o?.root,
		className
	]}
	id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}
>
	<div class={['hero__container', so_o?.container]}>
		{#if variant_layout === 'media-start'}{@render picture()}{/if}
		{#if has(eyebrow) || has(heading) || has(lead) || has(primaryLabel) || has(secondaryLabel) || has(note)}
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
							<SoLink data-so-text={so_text?.('secondaryLabel')} link={secondaryLink} appearance="secondary" class={['hero__action', so_o?.secondaryAction]}>{secondaryLabel}</SoLink>
						{/if}
					</div>
				{/if}
				{#if has(note)}<p data-so-text={so_text?.('note')} class={['hero__note', so_o?.note]}>{note}</p>{/if}
			</div>
		{/if}
		{#if variant_layout !== 'media-start'}{@render picture()}{/if}
	</div>
</section>

<style>
	/*
	 * Each tone paints its ground and three paper values the card, the mat and the empty panel read: on the light tones
	 * the card and mat are the paper-white panel colour, on the dark tone they are the ground tinted by its own text.
	 */
	:where(.hero--tone-default) {
		--hero-card: var(--so-color-surface);
		--hero-panel: var(--so-color-surface-alt);
		--hero-edge: var(--so-color-border);
		--hero-ink: var(--so-color-text);
		background-color: var(--so-color-background);
		color: var(--so-color-text);
	}
	:where(.hero--tone-muted) {
		--hero-card: var(--so-color-surface);
		--hero-panel: color-mix(in srgb, var(--so-color-border) 30%, var(--so-color-surface-alt));
		--hero-edge: var(--so-color-border);
		--hero-ink: var(--so-color-text);
		background-color: var(--so-color-surface-alt);
		color: var(--so-color-text);
	}
	:where(.hero--tone-inverse) {
		--hero-card: color-mix(in srgb, var(--so-color-on-inverse) 7%, var(--so-color-inverse));
		--hero-panel: color-mix(in srgb, var(--so-color-on-inverse) 4%, var(--so-color-inverse));
		--hero-edge: color-mix(in srgb, var(--so-color-on-inverse) 24%, transparent);
		--hero-ink: var(--so-color-on-inverse);
		background-color: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
	}

	.hero {
		padding-block: var(--so-space-section);
	}

	/*
	 * The Container's split: how many of twelve columns the copy takes beside the picture, from desktop up. Stacked
	 * below that, the copy first.
	 */
	.hero__container {
		--hero-split: 5;
		display: grid;
		row-gap: var(--so-space-lg);
		width: 100%;
		max-width: calc(var(--so-container-content) + 2 * var(--so-container-gutter));
		margin-inline: auto;
		padding-inline: var(--so-container-gutter);
	}

	/* The copy, straight on the paper: no card, so the page reads as one masthead, not two boxes. */
	.hero__content {
		display: flex;
		flex-direction: column;
		align-items: flex-start;
		min-width: 0;
	}

	.hero__eyebrow {
		margin-block-end: var(--so-space-xs);
		color: var(--so-color-brand);
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform);
	}
	:where(.hero--tone-inverse) .hero__eyebrow {
		color: var(--so-color-accent);
	}

	.hero__heading {
		max-width: 16em;
		font-family: var(--so-text-h1-family);
		font-size: var(--so-text-h1-size);
		line-height: var(--so-text-h1-line-height);
		font-weight: var(--so-text-h1-weight);
		letter-spacing: var(--so-text-h1-tracking);
		text-transform: var(--so-text-h1-transform);
	}
	/* The masthead rule under the heading: a heavy ink line over a hairline, the heading's width. */
	.hero__heading::after {
		content: '';
		display: block;
		block-size: 4px;
		margin-block-start: var(--so-space-md);
		border-block-start: 2px solid var(--hero-ink);
		border-block-end: 1px solid var(--hero-edge);
	}

	/* The service note: one practical line (hours, address) under the actions, on a dotted hairline, in small type. */
	.hero__note {
		align-self: stretch;
		max-width: 34em;
		margin: var(--so-space-lg) 0 0;
		padding-block-start: var(--so-space-sm);
		border-block-start: 1px dotted color-mix(in srgb, currentColor 38%, transparent);
		color: var(--so-color-muted);
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		font-weight: var(--so-text-small-weight);
		font-variant-numeric: tabular-nums lining-nums;
		text-wrap: pretty;
	}
	:where(.hero--tone-inverse) .hero__note {
		color: color-mix(in srgb, var(--so-color-on-inverse) 82%, var(--so-color-inverse));
	}

	.hero__lead {
		max-width: 30em;
		margin-block-start: var(--so-space-md);
		color: var(--so-color-muted);
		font-family: var(--so-text-lead-family);
		font-size: var(--so-text-lead-size);
		line-height: var(--so-text-lead-line-height);
		font-weight: var(--so-text-lead-weight);
		letter-spacing: var(--so-text-lead-tracking);
	}
	:where(.hero--tone-inverse) .hero__lead {
		color: color-mix(in srgb, var(--so-color-on-inverse) 82%, var(--so-color-inverse));
	}

	.hero__actions {
		display: flex;
		flex-wrap: wrap;
		gap: var(--so-space-sm);
		margin-block-start: var(--so-space-lg);
		align-self: stretch;
	}

	/* The picture on its mat: a paper margin, a hairline, and a second hairline inside the picture's own edge. */
	.hero__figure {
		display: flex;
		align-self: stretch;
		justify-self: stretch;
		min-width: 0;
		aspect-ratio: 3 / 2;
		padding: var(--so-space-sm);
		border: 1px solid var(--hero-edge);
		border-radius: var(--so-radius-md);
		background: var(--hero-card);
	}
	/* The runtime image is its own element, reached from the figure at one class of weight. */
	:where(.hero__figure) :global(.hero__media) {
		flex: 1 1 auto;
		width: 100%;
		min-width: 0;
		height: 100%;
		aspect-ratio: inherit;
		object-fit: cover;
		border-radius: var(--so-radius-sm);
		outline: 1px solid color-mix(in srgb, var(--hero-ink) 16%, transparent);
		outline-offset: -1px;
	}

	/* No picture: a tinted panel on the same mat, with two hairlines and an olive diamond between them. */
	.hero__figure--empty {
		display: none;
	}
	.hero__panel {
		position: relative;
		display: grid;
		flex: 1 1 auto;
		place-items: center;
		border-radius: var(--so-radius-sm);
		background: var(--hero-panel);
		outline: 1px solid color-mix(in srgb, var(--hero-ink) 12%, transparent);
		outline-offset: -1px;
	}
	.hero__panel::before {
		content: '';
		position: absolute;
		inset: var(--so-space-md);
		border: 1px solid color-mix(in srgb, var(--hero-ink) 14%, transparent);
		border-radius: var(--so-radius-sm);
	}
	.hero__ornament {
		position: relative;
		inline-size: min(12rem, 50%);
		block-size: var(--so-space-md);
		border-block: 1px solid color-mix(in srgb, var(--hero-ink) 36%, transparent);
	}
	.hero__ornament::before {
		content: '';
		position: absolute;
		inset-block-start: 50%;
		inset-inline-start: 50%;
		inline-size: var(--so-space-xs);
		block-size: var(--so-space-xs);
		transform: translate(-50%, -50%) rotate(45deg);
		background: var(--so-color-olive, var(--so-color-muted));
	}
	:where(.hero--tone-inverse) .hero__ornament::before {
		background: var(--so-color-accent);
	}

	/* Below desktop the copy comes first and the picture follows it, a step further down. */
	:where(.hero--picture) .hero__figure {
		margin-block-start: var(--so-space-md);
	}

	@media (min-width: 1024px) {
		.hero__figure--empty {
			display: flex;
		}
		.hero__container {
			--hero-columns: max(2, var(--so-grid-columns));
			--hero-span: round(max(1, min(var(--hero-columns) - 1, var(--hero-columns) * var(--hero-split) / 12)), 1);
			--hero-line: calc(var(--hero-span) + 1);
			grid-template-columns: repeat(var(--hero-columns), minmax(0, 1fr));
			column-gap: var(--so-grid-gutter);
			align-items: stretch;
		}
		.hero__content {
			grid-row: 1;
			grid-column: 1 / var(--hero-line);
			align-self: center;
			padding-inline-end: var(--so-space-lg);
		}
		:where(.hero--picture) .hero__figure {
			margin-block-start: 0;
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
			padding-inline: var(--so-space-lg) 0;
		}
		:where(.hero--layout-media-start) .hero__figure {
			grid-column: 1 / var(--hero-line);
		}
	}

</style>
