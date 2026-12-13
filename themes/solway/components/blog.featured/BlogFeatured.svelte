<script>
	/**
	 * A featured post: one entry of a collection shown on its own, with its picture, category, title as the link, date,
	 * author and excerpt, at an editorial rhythm. Beside the text or above it (the layout option); the share of the
	 * picture beside the text is the contract's split.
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
	<div class={['featured-post__inner', 'so-container', so_o?.container]}>
		{#if has(eyebrow) || has(heading) || has(lead)}
			<div class={['featured-post__intro', so_o?.intro]}>
				{#if has(eyebrow)}<p data-so-text={so_text?.('eyebrow')} class="featured-post__eyebrow">{eyebrow}</p>{/if}
				{#if has(heading)}
					<svelte:element this={headingLevel} data-so-text={so_text?.('heading')} class={['featured-post__heading', so_o?.heading]}>{heading}</svelte:element>
				{/if}
				{#if has(lead)}<p data-so-text={so_text?.('lead')} class={['featured-post__lead', so_o?.lead]}>{lead}</p>{/if}
			</div>
		{/if}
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
	/* Each tone paints its ground; the quiet text, hairline and panel ground follow it. */
	:where(.featured-post) {
		--sx-quiet: var(--so-color-muted);
		--sx-rule: var(--so-color-border);
		--sx-panel: var(--so-color-surface);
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
		background-color: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
		--sx-quiet: color-mix(in srgb, var(--so-color-on-inverse) 80%, var(--so-color-inverse));
		--sx-rule: color-mix(in srgb, var(--so-color-on-inverse) 22%, transparent);
		--sx-panel: color-mix(in srgb, var(--so-color-on-inverse) 7%, transparent);
	}
	.featured-post {
		align-content: center;
		padding-block: var(--so-space-section);
	}

	/* The intro: a sentence-case eyebrow, a modest heading, one orienting sentence. */
	.featured-post__intro {
		display: grid;
		gap: var(--so-space-xs);
		max-width: 40rem;
		margin-block-end: var(--so-space-2xl);
	}
	.featured-post__eyebrow {
		color: var(--so-surface-ink, var(--so-color-brand));
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform);
	}
	.featured-post__heading {
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h2-size);
		line-height: var(--so-text-h2-line-height);
		font-weight: var(--so-text-h2-weight);
		letter-spacing: var(--so-text-h2-tracking);
		text-transform: var(--so-text-h2-transform);
	}
	.featured-post__lead {
		max-width: 34em;
		color: var(--sx-quiet);
		font-family: var(--so-text-lead-family);
		font-size: var(--so-text-lead-size);
		line-height: var(--so-text-lead-line-height);
		font-weight: var(--so-text-lead-weight);
		letter-spacing: var(--so-text-lead-tracking);
	}
	/* The card: the picture on its ratio, then a column of category, title, meta and excerpt, set at a reading width. */
	:where(.featured-post__card) {
		display: grid;
		gap: var(--so-space-lg);
		align-items: center;
	}
	:where(.featured-post__card) :global(.featured-post__image) {
		width: 100%;
		aspect-ratio: 3 / 2;
		object-fit: cover;
		border-radius: var(--so-radius-lg);
	}
	.featured-post__body {
		display: grid;
		gap: var(--so-space-sm);
		align-content: start;
		min-width: 0;
		grid-template-columns: minmax(0, 36rem);
	}
	.featured-post__category {
		color: var(--so-surface-ink, var(--so-color-brand));
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
	}
	:global(.featured-post__title) {
		display: block;
		padding-block: var(--so-space-xs);
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h2-size);
		line-height: var(--so-text-h2-line-height);
		font-weight: var(--so-text-h2-weight);
		letter-spacing: var(--so-text-h2-tracking);
		overflow-wrap: anywhere;
	}
	.featured-post__meta {
		display: flex;
		flex-wrap: wrap;
		gap: var(--so-space-xs) var(--so-space-md);
		color: var(--sx-quiet);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
	}
	.featured-post__text {
		font-family: var(--so-text-lead-family);
		font-size: var(--so-text-lead-size);
		line-height: var(--so-text-lead-line-height);
		color: var(--sx-quiet);
	}
	/*
	 * The Card's split, in the image-left layout: how many of twelve columns the picture takes beside the text.
	 * Side by side from tablet up, each its share of what the gap leaves; stacked below.
	 */
	.featured-post__card {
		--featured-split: 6;
	}
	@media (min-width: 768px) {
		:where(.featured-post--layout-image-left) .featured-post__card {
			display: flex;
			gap: var(--so-space-lg);
		}
		:where(.featured-post--layout-image-left .featured-post__card) :global(:where(.featured-post__image)) {
			flex: 0 0 calc((100% - var(--so-space-lg)) * var(--featured-split) / 12);
			min-width: 0;
		}
		:where(.featured-post--layout-image-left .featured-post__card > .featured-post__body) {
			flex: 1 1 0;
			min-width: 0;
		}
	}
</style>
