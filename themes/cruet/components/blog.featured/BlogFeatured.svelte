<script>
	/**
	 * Featured post, as the front-page note of a menu: the masthead rule over the section, then one entry of a collection
	 * shown on its own, its picture on a paper mat (3:2) beside or above the text, and the text set as a short article
	 * (category in small capitals, the title as the link in the display face, a date in tabular figures with the author,
	 * the excerpt). With no featured picture the text stands alone on the same ruled ground.
	 *
	 * The Builder fills `items` with that one entry, the newest of the collection, category and tag chosen or the one
	 * `entry` pins; the component only draws it, and nothing when there is none.
	 */
	import { has, isDate } from '../runtime/util.js';
	import SoImage from '../runtime/Image.svelte';
	import SoLink from '../runtime/Link.svelte';

	let {
		eyebrow = '',
		heading = 'From the kitchen',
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
			<article class={['featured-post__card', so_o?.card]}>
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
	/* Each tone paints its ground from the core tokens, at no specificity. */
	:where(.featured-post--tone-default) {
		background-color: var(--so-color-background);
		color: var(--so-color-text);
	}
	:where(.featured-post--tone-muted) {
		background-color: var(--so-color-surface-alt);
		color: var(--so-color-text);
	}
	:where(.featured-post--tone-inverse) {
		background-color: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
	}

	.featured-post {
		padding-block: var(--so-space-section);
	}
	/* The masthead rule over the section: a heavy line over a hairline. */
	.featured-post__inner {
		width: 100%;
		max-width: calc(var(--so-container-content) + 2 * var(--so-container-gutter));
		margin-inline: auto;
		padding-inline: var(--so-container-gutter);
	}
	.featured-post__inner::before {
		content: '';
		display: block;
		block-size: 6px;
		margin-block-end: var(--so-space-lg);
		border-block-start: 2px solid currentColor;
		border-block-end: 1px solid color-mix(in srgb, currentColor 40%, transparent);
	}
	.featured-post__eyebrow {
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform);
		color: var(--so-surface-ink, var(--so-color-brand));
		margin-block-end: var(--so-space-xs);
	}
	.featured-post__heading {
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h2-size);
		line-height: var(--so-text-h2-line-height);
		font-weight: var(--so-text-h2-weight);
		letter-spacing: var(--so-text-h2-tracking);
	}
	.featured-post__lead {
		max-inline-size: 34em;
		margin-block-start: var(--so-space-xs);
		color: var(--so-color-muted);
	}
	:where(.featured-post--tone-inverse) .featured-post__lead {
		color: color-mix(in srgb, currentColor 78%, transparent);
	}

	/* The entry: the picture above the text, and beside it from tablet up in the image-left layout. */
	:where(.featured-post__card) {
		--featured-split: 6;
	}
	:where(.featured-post__card) {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-lg);
	}
	:where(.featured-post__eyebrow, .featured-post__heading, .featured-post__lead) ~ .featured-post__card {
		margin-block-start: var(--so-space-2xl);
	}
	:where(.featured-post) :global(.featured-post__image) {
		inline-size: 100%;
		aspect-ratio: 3 / 2;
		padding: var(--so-space-xs);
		background: var(--so-color-surface);
		border: 1px solid var(--so-color-border);
		border-radius: var(--so-radius-sm);
		object-fit: cover;
	}
	:where(.featured-post--tone-inverse) :global(.featured-post__image) {
		background: color-mix(in srgb, currentColor 6%, transparent);
		border-color: color-mix(in srgb, currentColor 22%, transparent);
	}
	@media (min-width: 768px) {
		:where(.featured-post--layout-image-left .featured-post__card) {
			flex-direction: row;
			align-items: center;
			gap: var(--so-space-2xl);
		}
		:where(.featured-post--layout-image-left .featured-post__card) :global(:where(.featured-post__image)) {
			flex: 0 0 calc((100% - var(--so-space-2xl)) * var(--featured-split) / 12);
			min-width: 0;
		}
		:where(.featured-post--layout-image-left .featured-post__card > .featured-post__body) {
			flex: 1 1 0;
			min-width: 0;
		}
	}

	.featured-post__body {
		display: grid;
		justify-items: start;
		gap: var(--so-space-sm);
		min-width: 0;
	}
	.featured-post__category {
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform);
		color: var(--so-surface-ink, var(--so-color-brand));
	}
	:where(.featured-post) :global(.featured-post__title) {
		display: block;
		min-block-size: 44px;
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h2-size);
		line-height: var(--so-text-h2-line-height);
		font-weight: var(--so-text-h2-weight);
		letter-spacing: var(--so-text-h2-tracking);
		text-wrap: balance;
	}
	.featured-post__meta {
		display: flex;
		flex-wrap: wrap;
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		font-variant-numeric: tabular-nums;
		color: var(--so-color-muted);
	}
	:where(.featured-post--tone-inverse) .featured-post__meta {
		color: color-mix(in srgb, currentColor 78%, transparent);
	}
	:where(.featured-post__meta > * + *)::before {
		content: '\00b7' / '';
		margin-inline: var(--so-space-xs);
	}
	.featured-post__text {
		max-inline-size: 34em;
		padding-block-start: var(--so-space-sm);
		border-block-start: 1px dotted color-mix(in srgb, currentColor 40%, transparent);
	}
</style>
