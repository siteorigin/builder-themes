<script>
	/**
	 * Featured entry: one project shown very large. A wide picture with its title set big on a solid violet field that
	 * overlaps the picture's edge (to its side in Image left, over its foot in Standard), a mono meta line above the
	 * title. The Builder fills `items` with that one entry from the collection, category and tag chosen, or with the
	 * entry `entry` pins; the component only draws it.
	 */
	import { has, isDate } from '../runtime/util.js';
	import SoImage from '../runtime/Image.svelte';
	import SoLink from '../runtime/Link.svelte';

	let {
		eyebrow = '',
		heading = '',
		headingLevel = 'h2',
		lead = '',
		collection = '',
		category = '',
		tag = '',
		entry = '',
		items = [],
		variant_tone = 'default',
		variant_layout = 'image-left',
		so_text,
		so_editing,
		so_o = undefined,
		so_id = undefined,
		so_appear = undefined,
		so_stagger = undefined,
		class: className = ''
	} = $props();

	const hasIntro = $derived(has(eyebrow) || has(heading) || has(lead));
	const entries = $derived(items.filter((item) => has(item.pageLink)));
</script>

<!-- With no entry to feature (on the page of a collection's only entry, the feed leaves that entry out) and no words of
     its own, the band leaves the published page rather than publishing an empty padded strip. -->
{#if entries.length > 0 || hasIntro || so_editing === true}
<section class={['featured-post', 'so-section', `featured-post--tone-${variant_tone}`, `featured-post--layout-${variant_layout}`, so_o?.root, className]} id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}>
	<div class={['featured-post__inner', so_o?.container]}>
		{#if hasIntro}
			<div class="featured-post__intro">
				{#if has(eyebrow)}<p data-so-text={so_text?.('eyebrow')} class="featured-post__eyebrow">{eyebrow}</p>{/if}
				{#if has(heading)}
					<svelte:element data-so-text={so_text?.('heading')} this={headingLevel} class={['featured-post__heading', so_o?.heading]}>{heading}</svelte:element>
				{/if}
				{#if has(lead)}<p data-so-text={so_text?.('lead')} class={['featured-post__lead', so_o?.lead]}>{lead}</p>{/if}
			</div>
		{/if}
		{#each entries as item (item.id)}
			<article class={['featured-post__card', so_o?.card]}>
				{#if has(item.image)}
					<SoImage image={item.image} sizes={variant_layout === 'image-left' ? '(min-width: 1280px) 584px, (min-width: 768px) 45vw, 100vw' : '(min-width: 1280px) 1200px, 100vw'} class={['featured-post__image', so_o?.cardImage]} />
				{/if}
				<div class={['featured-post__body', so_o?.cardBody]}>
					{#if has(item.category)}<p class={['featured-post__category', so_o?.cardCategory]}>{item.category}</p>{/if}
					<SoLink link={item.pageLink} appearance="plain" class={['featured-post__title', 'so-stretched-link', so_o?.cardTitle]}>{item.title}</SoLink>
					{#if has(item.dateLabel) || has(item.byline)}
						<p class={['featured-post__meta', so_o?.cardMeta]}>
							{#if has(item.dateLabel)}
								<span>{#if isDate(item.date)}<time datetime={item.date}>{item.dateLabel}</time>{:else}{item.dateLabel}{/if}</span>
							{/if}
							{#if has(item.byline)}<span>{item.byline}</span>{/if}
						</p>
					{/if}
					{#if has(item.excerpt)}<p class={['featured-post__text', so_o?.cardText]}>{item.excerpt}</p>{/if}
				</div>
			</article>
		{/each}
	</div>
</section>
{/if}

<style>
	.featured-post {
		padding-block: var(--so-space-section);
		padding-inline: var(--so-container-gutter);
		background: var(--so-color-background);
		color: var(--so-color-text);
		/* With a minimum height taller than the content, the content sits in the middle. */
		align-content: center;
	}
	.featured-post:where(.featured-post--tone-muted) {
		background: var(--so-color-surface-alt);
	}
	.featured-post:where(.featured-post--tone-inverse) {
		background: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
	}

	.featured-post__inner {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-2xl);
		width: 100%;
		max-width: var(--so-container-content);
		margin-inline: auto;
	}

	.featured-post__intro {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-xs);
	}
	.featured-post__eyebrow {
		display: inline-flex;
		align-items: start;
		gap: 0.75em;
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform, none);
		color: inherit;
	}
	.featured-post__eyebrow::before {
		content: '';
		flex: none;
		width: 0.85em;
		height: 0.85em;
		margin-block-start: calc((1lh - 0.85em) / 2);
		background: var(--so-color-brand);
	}
	:where(.featured-post--tone-inverse) .featured-post__eyebrow::before {
		background: var(--so-color-accent);
	}
	.featured-post__heading {
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h2-size);
		line-height: var(--so-text-h2-line-height);
		font-weight: var(--so-text-h2-weight);
		letter-spacing: var(--so-text-h2-tracking);
		text-transform: var(--so-text-h2-transform, none);
		text-wrap: balance;
		overflow-wrap: break-word;
	}
	.featured-post__lead {
		margin-block-start: var(--so-space-xs);
		max-width: 34rem;
		font-family: var(--so-text-lead-family);
		font-size: var(--so-text-lead-size);
		line-height: var(--so-text-lead-line-height);
		font-weight: var(--so-text-lead-weight);
		letter-spacing: var(--so-text-lead-tracking);
		text-transform: var(--so-text-lead-transform, none);
		color: var(--so-color-muted);
	}
	:where(.featured-post--tone-inverse) .featured-post__lead {
		color: var(--so-color-on-inverse);
		opacity: 0.8;
	}

	/* The Card part: the picture, and the text on its violet field laid over the picture's edge. Its split is how many
	   of twelve columns the picture takes beside the text in the image-left layout. */
	.featured-post__card {
		--featured-split: 7;
		display: flex;
		flex-direction: column;
		gap: var(--so-space-xl);
	}
	:where(.featured-post__card) :global(.featured-post__image) {
		width: 100%;
		aspect-ratio: 16/10;
		object-fit: cover;
		border-radius: 0;
	}

	/* The field behind the text is the body's own pseudo-element, so it can run past the body's box over the picture
	   without moving the box the split is read from. It is the page's one solid field: the colours drawn on it follow it. */
	.featured-post__body {
		--so-surface-ink: var(--so-color-on-brand);
		--so-surface-ink-text: var(--so-color-brand-strong);
		--so-surface-ink-hover: color-mix(in srgb, var(--so-color-on-brand) 88%, var(--so-color-brand));
		--so-surface-ink-secondary: currentColor;
		--so-surface-ink-secondary-edge: color-mix(in srgb, currentColor 52%, transparent);
		position: relative;
		isolation: isolate;
		display: flex;
		flex-wrap: wrap;
		align-items: baseline;
		column-gap: var(--so-space-sm);
		row-gap: var(--so-space-sm);
		padding: var(--so-space-xl);
		color: var(--so-color-on-brand);
		/* Stacked, the field hangs over the foot of the picture, stepped in from its start edge. */
		margin-block-start: calc(var(--so-space-2xl) * -1);
		width: calc(100% - var(--so-space-xl));
		margin-inline-start: auto;
	}
	.featured-post__body::before {
		content: '';
		position: absolute;
		inset: 0;
		z-index: -1;
		background: var(--so-color-brand);
	}
	.featured-post__body > * {
		min-width: 0;
	}
	.featured-post__category,
	.featured-post__meta {
		order: -1;
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform, none);
	}
	/* On the brand panel in the panel's own ink: the accent is not paired with the brand on every theme's site. */
	.featured-post__category {
		color: var(--so-color-on-brand);
	}
	.featured-post__meta {
		display: flex;
		flex-wrap: wrap;
		column-gap: var(--so-space-md);
		font-variant-numeric: tabular-nums;
		opacity: 0.86;
	}
	:where(.featured-post__body) :global(.featured-post__title) {
		flex: 1 0 100%;
		color: inherit;
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h2-size);
		line-height: var(--so-text-h2-line-height);
		font-weight: var(--so-text-h2-weight);
		letter-spacing: var(--so-text-h2-tracking);
		text-transform: var(--so-text-h2-transform, none);
		text-wrap: balance;
		overflow-wrap: break-word;
	}
	.featured-post__text {
		flex: 1 0 100%;
		max-width: 30em;
		font-family: var(--so-text-lead-family);
		font-size: var(--so-text-lead-size);
		line-height: var(--so-text-lead-line-height);
		font-weight: var(--so-text-lead-weight);
		letter-spacing: var(--so-text-lead-tracking);
		text-transform: var(--so-text-lead-transform, none);
		opacity: 0.9;
	}
	/* An entry with no picture is the field alone, under a heavy rule, with nothing to overlap. */
	.featured-post__body:where(.featured-post__card:not(:has(.featured-post__image)) > *) {
		margin-block-start: 0;
		width: 100%;
	}

	@media (hover: hover) {
		:where(.featured-post__card:hover) :global(a.featured-post__title) {
			text-decoration: underline;
			text-decoration-thickness: 2px;
			text-underline-offset: 0.12em;
		}
	}

	/*
	 * Standard: from tablets up the picture runs the full width and the field overlaps its foot, eight columns wide,
	 * its title in display type.
	 */
	@media (min-width: 768px) {
		:where(.featured-post--layout-standard) .featured-post__body {
			width: 66.667%;
			margin-block-start: calc(var(--so-space-2xl) * -1);
		}
		.featured-post__body:where(.featured-post--layout-standard .featured-post__card:not(:has(.featured-post__image)) > *) {
			width: 100%;
		}
		:where(.featured-post--layout-standard .featured-post__body) :global(.featured-post__title) {
			font-size: var(--so-text-h1-size);
			line-height: var(--so-text-h1-line-height);
			letter-spacing: var(--so-text-h1-tracking);
		}
	}

	/*
	 * Image left: side by side from tablets up, the picture on the left whichever way the text runs, and the field
	 * running its own padding's width over the picture's edge. An entry without a picture has its text across the
	 * whole card.
	 */
	@media (min-width: 768px) {
		:where(.featured-post--layout-image-left) .featured-post__card {
			flex-direction: row;
			align-items: end;
			column-gap: 0;
		}
		:where(.featured-post--layout-image-left) .featured-post__card:where(:dir(rtl)) {
			flex-direction: row-reverse;
		}
	
		:where(.featured-post--layout-image-left .featured-post__card) :global(.featured-post__image) {
			flex: 0 0 calc(100% * var(--featured-split) / 12);
			min-width: 0;
			aspect-ratio: 4/3;
		}
		:where(.featured-post--layout-image-left) .featured-post__body {
			flex: 1 1 0;
			width: auto;
			min-width: 0;
			margin: 0;
			padding: var(--so-space-xl);
			align-content: end;
		}
		/* In Image left the picture stays on the left in both reading directions. */
		:where(.featured-post--layout-image-left) .featured-post__body:where(:not(:only-child):dir(ltr))::before {
			inset-inline-start: calc(var(--so-space-2xl) * -1);
		}
		:where(.featured-post--layout-image-left) .featured-post__body:where(:not(:only-child):dir(rtl))::before {
			inset-inline-end: calc(var(--so-space-2xl) * -1);
		}
	}
	@media (min-width: 1024px) {
		.featured-post__lead {
			margin-block-start: var(--so-space-xl);
		}
	}

	/* At phone width the title is a fingertip tall however short it is (WCAG 2.5.5's 44 px). */
	@media (max-width: 767.98px) {
		:where(.featured-post__body) :global(a.featured-post__title) {
			display: block;
			min-height: 44px;
			align-content: center;
		}
	}
	/* Wherever a finger can tap, the whole card follows its title's link; under a mouse alone its picture and text stay their own. */
	@media (any-pointer: coarse) {
		.featured-post__card {
			position: relative;
			isolation: isolate;
		}
		:where(.featured-post__card) :global(a.featured-post__title:where(.so-stretched-link))::after {
			content: '';
			position: absolute;
			inset: 0;
			z-index: 1;
		}
	}
</style>
