<script>
	/**
	 * Featured post, plain: an eyebrow, a heading and supporting copy, then one entry of a collection shown on its own:
	 * its featured image, category, title as the link, date, author and excerpt. Its options (tone, and the image beside
	 * the text or above it) are modifier classes for the theme to design. It keeps the contract and carries no design:
	 * redesign it in the theme's own language.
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

<!-- Published with no entry to feature, the section leaves nothing behind; the editor keeps it to fill. -->
{#if has(entries) || so_text}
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
{/if}

<style>
	/*
	 * Purlin's featured note: the newest entry as one ruled feature between two hairlines. A 3:2 picture beside the words
	 * (the Card's --featured-split sets its share) or above them: category with the highlight marker, the title as the link,
	 * the date and byline, and the excerpt. The whole feature is the link's target.
	 */
	:where(.featured-post--tone-default) { background-color: var(--so-color-background); color: var(--so-color-text); }
	:where(.featured-post--tone-muted) { background-color: var(--so-color-surface-alt); color: var(--so-color-text); }
	:where(.featured-post--tone-inverse) { background-color: var(--so-color-inverse); color: var(--so-color-on-inverse); }
	:where(.featured-post) {
		--featured-post-rule: var(--so-color-border);
		--featured-post-quiet: var(--so-color-muted);
		--featured-post-field: var(--so-color-surface);
	}
	.featured-post {
		align-content: center;
		padding-block: var(--so-space-section);
	}
	:where(.featured-post--tone-inverse) {
		--featured-post-rule: color-mix(in srgb, currentColor 26%, transparent);
		--featured-post-quiet: color-mix(in srgb, currentColor 80%, transparent);
		--featured-post-field: color-mix(in srgb, currentColor 8%, transparent);
	}

	.featured-post__inner {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		gap: var(--so-space-sm);
		max-width: calc(var(--so-container-content) + 2 * var(--so-container-gutter));
		margin-inline: auto;
		padding-inline: var(--so-container-gutter);
	}
	.featured-post__eyebrow {
		display: flex;
		align-items: center;
		gap: var(--so-space-xs);
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		font-weight: var(--so-text-eyebrow-weight);
		line-height: var(--so-text-eyebrow-line-height);
		letter-spacing: var(--so-text-eyebrow-tracking);
		font-stretch: var(--so-container-label-lettering, normal);
		text-transform: var(--so-text-eyebrow-transform);
		color: var(--so-surface-ink, var(--so-color-brand));
	}
	.featured-post__eyebrow::before { content: ''; flex: none; width: 0.6em; height: 0.6em; background: var(--so-eyebrow-mark, var(--so-color-accent)); }
	.featured-post__heading {
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h2-size);
		font-weight: var(--so-text-h2-weight);
		line-height: var(--so-text-h2-line-height);
		letter-spacing: var(--so-text-h2-tracking);
		text-transform: var(--so-text-h2-transform, none);
		font-stretch: var(--so-container-display-lettering, normal);
		text-wrap: balance;
	}
	.featured-post__lead { max-width: 34em; font-size: var(--so-text-lead-size); line-height: var(--so-text-lead-line-height); letter-spacing: var(--so-text-lead-tracking); color: var(--featured-post-quiet); text-wrap: pretty; }

	/* The entry as one ruled feature: a 3:2 picture and the words, between two hairlines. */
	.featured-post__card { --featured-split: 6; position: relative; display: grid; gap: var(--so-space-lg); margin-block-start: var(--so-space-lg); padding-block: var(--so-space-lg); border-block: 1px solid var(--featured-post-rule); }
	:where(.featured-post__card) :global(.featured-post__image) { display: block; width: 100%; aspect-ratio: 3 / 2; object-fit: cover; border-radius: var(--so-radius-sm); }
	:where(.featured-post--layout-standard) :global(.featured-post__image) { aspect-ratio: 16 / 9; }
	:where(.featured-post__card) :global(.so-img--placeholder) { min-height: 0; align-content: center; border-radius: var(--so-radius-sm); }
	.featured-post__body { display: grid; align-content: center; gap: var(--so-space-sm); min-width: 0; grid-template-columns: minmax(0, 44rem); }
	.featured-post__category {
		display: flex;
		align-items: center;
		gap: var(--so-space-xs);
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		font-stretch: var(--so-container-label-lettering, normal);
		text-transform: var(--so-text-eyebrow-transform);
		color: var(--so-surface-ink, var(--so-color-brand));
	}
	.featured-post__category::before { content: ''; flex: none; width: 0.6em; height: 0.6em; background: var(--so-eyebrow-mark, var(--so-color-accent)); }
	:where(.featured-post__body) :global(.featured-post__title) {
		justify-self: start;
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h2-size);
		font-weight: var(--so-text-h2-weight);
		line-height: var(--so-text-h2-line-height);
		letter-spacing: var(--so-text-h2-tracking);
		text-transform: var(--so-text-h2-transform, none);
		font-stretch: var(--so-container-display-lettering, normal);
		color: inherit;
		text-decoration: none;
		text-wrap: balance;
	}
	/* The whole feature is the target: the title's link stretches over it. */
	:where(.featured-post__card) :global(.featured-post__title)::after { content: ''; position: absolute; inset: 0; }
	@media (hover: hover) { :where(.featured-post__card:hover) :global(.featured-post__title) { text-decoration: underline; text-decoration-thickness: 2px; text-underline-offset: 5px; } }
	.featured-post__meta { display: flex; flex-wrap: wrap; align-items: center; font-size: var(--so-text-small-size); line-height: var(--so-text-small-line-height); color: var(--featured-post-quiet); }
	.featured-post__meta > * + *::before { content: ''; display: inline-block; width: 0.3em; height: 0.3em; margin-inline: 0.7em; background: currentColor; vertical-align: middle; }

	.featured-post__text { max-width: 36em; margin: 0; font-size: var(--so-text-lead-size); line-height: var(--so-text-lead-line-height); color: var(--featured-post-quiet); text-wrap: pretty; }
	/* The picture's share of the twelve columns beside the text, as the Card's --featured-split sets it: the picture a fixed
	   share of what the gap leaves, the text the rest. */
	@media (min-width: 768px) {
		:where(.featured-post--layout-image-left) .featured-post__card { display: flex; align-items: center; column-gap: var(--so-space-xl); }
		:where(.featured-post--layout-image-left .featured-post__card) :global(:where(.featured-post__image)) { flex: 0 0 calc((100% - var(--so-space-xl)) * var(--featured-split) / 12); min-width: 0; }
		:where(.featured-post--layout-image-left .featured-post__card > .featured-post__body) { flex: 1 1 0; min-width: 0; }
	}
	@media (forced-colors: active) { .featured-post__eyebrow::before { background: Highlight; } }
</style>
