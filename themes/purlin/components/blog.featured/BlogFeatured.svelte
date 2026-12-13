<script>
	/** One chosen job or the latest entry in the collection, linked from the whole feature. */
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
		showImage = true,
		showCategories = true,
		showDate = true,
		showAuthor = true,
		showExcerpt = true,
		showReadMore = false,
		readMoreLabel = 'Read more',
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

	const entries = $derived((items ?? []).filter((item) => has(item.pageLink?.href) && has(item.title)));
	const itemLevel = $derived(has(heading) ? `h${Math.min(6, Number(String(headingLevel).slice(1)) + 1 || 3)}` : headingLevel === 'h1' ? 'h2' : headingLevel);
	const dated = (item) => showDate && has(item.dateLabel);
	const authored = (item) => showAuthor && has(item.byline);
</script>

<!-- Published with no entry to feature, the section leaves nothing behind; the editor keeps it to fill. -->
{#if has(entries) || so_editing}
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
			<SoLink link={item.pageLink} card="div" aria-label={item.title} class="featured-post__link">
				<article class={['featured-post__card', so_o?.card]}>
					{#if showImage && has(item.image)}
						<div class="featured-post__frame">
							<SoImage image={item.image} sizes="auto, 100vw" class={['featured-post__image', so_o?.cardImage]} />
						</div>
					{/if}
					<div class={['featured-post__body', so_o?.cardBody]}>
						{#if showCategories && has(item.category)}<p class={['featured-post__category', so_o?.cardCategory]}>{item.category}</p>{/if}
						<svelte:element this={itemLevel} class="featured-post__name"><span class={['featured-post__title', so_o?.cardTitle]}>{item.title}</span></svelte:element>
						{#if dated(item) || authored(item)}
							<p class={['featured-post__meta', so_o?.cardMeta]}>
								{#if dated(item)}
									{#if isDate(item.date)}<time datetime={item.date}>{item.dateLabel}</time>{:else}<span>{item.dateLabel}</span>{/if}
								{/if}
								{#if authored(item)}<span>{item.byline}</span>{/if}
							</p>
						{/if}
						{#if showExcerpt && has(item.excerpt)}<p class={['featured-post__text', so_o?.cardText]}>{item.excerpt}</p>{/if}
						{#if showReadMore && has(readMoreLabel)}
							<span aria-hidden="true" class={['so-btn', 'so-btn--text', 'featured-post__more', so_o?.cardReadMore]}>{readMoreLabel}</span>
						{/if}
					</div>
				</article>
			</SoLink>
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
		container: featured-post / inline-size;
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
	.featured-post__heading:where(h1) {
		font-family: var(--so-text-h1-family);
		font-size: var(--so-text-h1-size);
		font-weight: var(--so-text-h1-weight);
		line-height: var(--so-text-h1-line-height);
		letter-spacing: var(--so-text-h1-tracking);
		text-transform: var(--so-text-h1-transform, none);
	}
	.featured-post__lead { max-width: 34em; font-size: var(--so-text-lead-size); line-height: var(--so-text-lead-line-height); letter-spacing: var(--so-text-lead-tracking); color: var(--featured-post-quiet); text-wrap: pretty; }

	/* The entry as one ruled feature: a 3:2 picture and the words, between two hairlines. */
	:where(.featured-post__inner) :global(.featured-post__link:where(:not(:first-child))) { margin-block-start: var(--so-space-lg); }
	.featured-post__frame { min-width: 0; overflow: hidden; border-radius: var(--so-radius-sm); }
	.featured-post__name { line-height: 1; }
	:where(.featured-post__body) .featured-post__more { justify-self: start; min-height: 0; padding-block: 0; padding-inline-start: 0; }
	.featured-post__card { --featured-split: 6; position: relative; display: grid; gap: var(--so-space-lg); padding-block: var(--so-space-lg); border-block: 1px solid var(--featured-post-rule); }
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
	:where(.featured-post__body) .featured-post__title {
		display: block;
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
	:where(.featured-post) :global(.featured-post__link) { display: block; min-width: 0; color: inherit; text-decoration: none; }
	:where(.featured-post) :global(.featured-post__link:where(:focus-visible)) { outline: 3px solid var(--so-surface-ink, var(--so-color-focus)); outline-offset: 3px; }
	@media (hover: hover) {
		:where(.featured-post__card:hover) .featured-post__title { text-decoration: underline; text-decoration-thickness: 0.08em; text-underline-offset: 0.14em; }
	}
	@media print { .featured-post__card { break-inside: avoid; } }
	.featured-post__meta { display: flex; flex-wrap: wrap; align-items: center; font-size: var(--so-text-small-size); line-height: var(--so-text-small-line-height); color: var(--featured-post-quiet); }
	.featured-post__meta > * + *::before { content: ''; display: inline-block; width: 0.3em; height: 0.3em; margin-inline: 0.7em; background: currentColor; vertical-align: middle; }

	.featured-post__text { max-width: 36em; margin: 0; font-size: var(--so-text-lead-size); line-height: var(--so-text-lead-line-height); color: var(--featured-post-quiet); text-wrap: pretty; }
	/* The picture's share of the twelve columns beside the text, as the Card's --featured-split sets it: the picture a fixed
	   share of what the gap leaves, the text the rest. */
	@container featured-post (min-width: 48rem) {
		:where(.featured-post:not(.featured-post--layout-standard)) .featured-post__card { display: flex; align-items: center; column-gap: var(--so-space-xl); }
		:where(.featured-post:not(.featured-post--layout-standard)) .featured-post__frame { flex: 0 0 calc((100% - var(--so-space-xl)) * var(--featured-split) / 12); }
		:where(.featured-post--layout-image-right) .featured-post__frame { order: 1; }
		:where(.featured-post:not(.featured-post--layout-standard)) .featured-post__body { flex: 1 1 0; }
	}
	@media (forced-colors: active) { .featured-post__eyebrow::before, .featured-post__category::before { background: Highlight; } }
</style>
