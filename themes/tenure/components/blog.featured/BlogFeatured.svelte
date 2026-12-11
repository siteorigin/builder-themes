<script>
	/**
	 * The lead insight: one entry of a collection shown large. Its picture stands beside (Image left) or above
	 * (Standard) its words, which hang from an ink rule: the topic as an eyebrow, a serif headline, the date and author
	 * in small tabular figures, and the excerpt. Without a picture the words take the whole width, the headline beside
	 * the excerpt. The whole entry is one link (the headline's, stretched over it); hover turns the headline claret.
	 *
	 * The Builder fills `items` with that one entry, the newest of the collection, category and tag chosen or the one
	 * `entry` pins; the component only draws it, and nothing when there is none.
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
		so_o = undefined,
		so_id = undefined,
		so_appear = undefined,
		so_stagger = undefined,
		class: className = ''
	} = $props();

	const entries = $derived(items.filter((item) => has(item.pageLink)));
</script>

<section
	class={['featured-post', 'so-section', `featured-post--tone-${variant_tone}`, `featured-post--layout-${variant_layout}`, so_o?.root, className]}
	id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}
>
	<div class={['featured-post__inner', so_o?.container]}>
		{#if has(eyebrow)}<p data-so-text={so_text?.('eyebrow')} class="featured-post__eyebrow">{eyebrow}</p>{/if}
		{#if has(heading)}
			<svelte:element this={headingLevel} data-so-text={so_text?.('heading')} class={['featured-post__heading', so_o?.heading]}>{heading}</svelte:element>
		{/if}
		{#if has(lead)}<p data-so-text={so_text?.('lead')} class={['featured-post__lead', so_o?.lead]}>{lead}</p>{/if}
		{#each entries as item (item.id)}
			<article class={['featured-post__card', has(item.image) ? 'featured-post__card--pictured' : 'featured-post__card--bare', so_o?.card]}>
				{#if has(item.image)}<SoImage image={item.image} sizes="auto, 100vw" class={['featured-post__image', so_o?.cardImage]} />{/if}
				<div class={['featured-post__body', so_o?.cardBody]}>
					{#if has(item.category)}<p class={['featured-post__category', so_o?.cardCategory]}>{item.category}</p>{/if}
					<SoLink link={item.pageLink} appearance="plain" class={['featured-post__title', so_o?.cardTitle]}>{item.title}</SoLink>
					{#if has(item.dateLabel) || has(item.byline)}
						<p class={['featured-post__meta', so_o?.cardMeta]}>
							{#if has(item.dateLabel)}
								{#if isDate(item.date)}<time datetime={item.date}>{item.dateLabel}</time>{:else}<span>{item.dateLabel}</span>{/if}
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

<style>
	/* The ground's colours, weightless, so each tone below overrides them. */
	:where(.featured-post) {
		--featured-rule: var(--so-color-text);
		--featured-mark: var(--so-color-brand);
		--featured-soft: var(--so-color-muted);
		--featured-hover: var(--so-color-brand);
	}
	.featured-post {
		padding-block: var(--so-space-section);
	}
	:where(.featured-post--tone-default) {
		background-color: var(--so-color-background);
		color: var(--so-color-text);
	}
	:where(.featured-post--tone-muted) {
		background-color: var(--so-color-surface-alt);
		color: var(--so-color-text);
	}
	:where(.featured-post--tone-inverse) {
		--featured-rule: currentColor;
		--featured-mark: var(--so-color-accent);
		--featured-soft: color-mix(in srgb, var(--so-color-on-inverse) 80%, var(--so-color-inverse));
		--featured-hover: var(--so-color-accent);
		background-color: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
	}

	.featured-post__inner {
		display: flex;
		flex-direction: column;
		width: 100%;
		max-width: calc(var(--so-container-content) + 2 * var(--so-container-gutter));
		margin-inline: auto;
		padding-inline: var(--so-container-gutter);
	}
	.featured-post__eyebrow {
		margin-block-end: var(--so-space-xs);
		color: var(--featured-mark);
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		font-weight: var(--so-text-eyebrow-weight);
		line-height: var(--so-text-eyebrow-line-height);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform);
	}
	.featured-post__heading {
		max-width: 18em;
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h2-size);
		font-weight: var(--so-text-h2-weight);
		line-height: var(--so-text-h2-line-height);
		letter-spacing: var(--so-text-h2-tracking);
	}
	.featured-post__lead {
		max-width: 34em;
		margin-block-start: var(--so-space-md);
		font-family: var(--so-text-lead-family);
		font-size: var(--so-text-lead-size);
		font-weight: var(--so-text-lead-weight);
		line-height: var(--so-text-lead-line-height);
		letter-spacing: var(--so-text-lead-tracking);
	}

	/* The entry: picture and words, the headline's link stretched over both. */
	:where(.featured-post__card) {
		--featured-split: 7;
	}
	.featured-post__card {
		position: relative;
		display: flex;
		flex-direction: column;
		row-gap: var(--so-space-lg);
	}
	:where(.featured-post__eyebrow, .featured-post__heading, .featured-post__lead) + .featured-post__card {
		margin-block-start: var(--so-space-2xl);
	}
	:where(.featured-post__card) :global(.featured-post__image) {
		width: 100%;
		height: auto;
		aspect-ratio: 3 / 2;
		object-fit: cover;
		border-radius: var(--so-radius-sm);
	}
	:where(.featured-post--layout-standard .featured-post__card) :global(.featured-post__image) {
		aspect-ratio: 2 / 1;
	}
	.featured-post__body {
		display: flex;
		flex-direction: column;
		align-items: flex-start;
		min-width: 0;
		padding-block-start: var(--so-space-md);
		border-block-start: 1px solid var(--featured-rule);
	}
	.featured-post__category {
		margin-block-end: var(--so-space-xs);
		color: var(--featured-mark);
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		font-weight: var(--so-text-eyebrow-weight);
		line-height: var(--so-text-eyebrow-line-height);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform);
	}
	:where(.featured-post__body) :global(.featured-post__title) {
		max-width: 16em;
		color: inherit;
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h2-size);
		font-weight: var(--so-text-h2-weight);
		line-height: var(--so-text-h2-line-height);
		letter-spacing: var(--so-text-h2-tracking);
		text-decoration-thickness: max(1px, 0.05em);
		text-underline-offset: 0.16em;
	}
	:where(.featured-post__body) :global(.featured-post__title)::after {
		content: '';
		position: absolute;
		inset: 0;
	}
	@media (prefers-reduced-motion: no-preference) {
		:where(.featured-post__body) :global(.featured-post__title) {
			transition: color 150ms cubic-bezier(0.2, 0, 0, 1);
		}
	}
	@media (hover: hover) {
		:where(.featured-post__card:hover) :global(.featured-post__title) {
			color: var(--featured-hover);
			text-decoration: underline;
		}
	}
	.featured-post__meta {
		display: flex;
		flex-wrap: wrap;
		column-gap: var(--so-space-md);
		margin-block-start: var(--so-space-md);
		color: var(--featured-soft);
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		font-weight: var(--so-text-small-weight);
		line-height: var(--so-text-small-line-height);
		letter-spacing: var(--so-text-small-tracking);
		font-variant-numeric: tabular-nums;
	}
	.featured-post__text {
		max-width: 32em;
		margin-block-start: var(--so-space-md);
		font-family: var(--so-text-body-family);
		font-size: var(--so-text-body-size);
		font-weight: var(--so-text-body-weight);
		line-height: var(--so-text-body-line-height);
		letter-spacing: var(--so-text-body-tracking);
	}

	@media (min-width: 768px) {
		/* Image left: the picture takes its share of twelve beside the words, a gutter apart. */
		:where(.featured-post--layout-image-left) .featured-post__card:where(.featured-post__card--pictured) {
			flex-direction: row;
			align-items: flex-start;
			column-gap: var(--so-grid-gutter);
		}
		:where(.featured-post--layout-image-left .featured-post__card) :global(.featured-post__image) {
			flex: 0 0 calc((100% - var(--so-grid-gutter)) * var(--featured-split) / 12);
			min-width: 0;
		}
		:where(.featured-post--layout-image-left .featured-post__card--pictured) .featured-post__body {
			flex: 1 1 0;
		}
	}
	@media (min-width: 1024px) {
		/* Standard, or no picture: the headline at the start, the date and excerpt beside it. */
		:where(.featured-post--layout-standard, .featured-post__card--bare) .featured-post__body {
			display: grid;
			grid-template-columns: minmax(0, 7fr) minmax(0, 5fr);
			grid-template-areas: 'category category' 'title meta' 'title text' 'title rest';
			grid-template-rows: auto auto auto 1fr;
			column-gap: var(--so-grid-gutter);
			align-items: start;
		}
		:where(.featured-post--layout-standard, .featured-post__card--bare) .featured-post__category {
			grid-area: category;
		}
		:where(.featured-post--layout-standard .featured-post__body, .featured-post__card--bare .featured-post__body) :global(.featured-post__title) {
			grid-area: title;
		}
		:where(.featured-post--layout-standard, .featured-post__card--bare) .featured-post__meta {
			grid-area: meta;
			margin-block-start: 0.6em;
		}
		:where(.featured-post--layout-standard, .featured-post__card--bare) .featured-post__text {
			grid-area: text;
		}
	}
</style>
