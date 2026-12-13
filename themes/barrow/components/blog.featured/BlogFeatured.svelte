<script>
	/**
	 * Featured post: the newest entry of a collection, shown large. The Builder fills `items` with that one entry from
	 * the collection, category and tag chosen, or with the pinned article.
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
		fallback = [],
		so_eager = undefined,
		so_px = undefined,
		showCategories = true,
		showExcerpt = true,
		showDate = true,
		showAuthor = true,
		showReadMore = false,
		readMoreLabel = 'Read more',
		variant_tone = 'default',
		variant_layout = 'image-left',
		so_text,
		so_o = undefined,
		so_id = undefined,
		so_appear = undefined,
		so_stagger = undefined,
		class: className = ''
	} = $props();

	const level = $derived(Number(/^h([1-6])$/.exec(headingLevel)?.[1] ?? 2));
	const itemHeading = $derived(`h${has(heading) ? Math.min(level + 1, 6) : level}`);
	// A chosen page can stand in until this feed has an article. The two sources never mix.
	const usable = (rows) => Array.isArray(rows) ? rows.filter((item) => has(item?.pageLink) && has(item.title)) : [];
	const published = $derived(usable(items));
	const entries = $derived(published.length ? published : usable(fallback).slice(0, 1));
</script>

<section class={['featured-post', 'so-section', `featured-post--tone-${variant_tone}`, `featured-post--layout-${variant_layout}`, !entries.length && 'featured-post--empty', so_o?.root, className]} id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}>
	<div class={['featured-post__inner', so_o?.container]}>
		{#if has(heading) || has(eyebrow) || has(lead)}
			<div class={['featured-post__intro', so_o?.intro]}>
				{#if has(eyebrow)}<p class={['featured-post__eyebrow', so_o?.eyebrow]} data-so-text={so_text?.('eyebrow')}>{eyebrow}</p>{/if}
				{#if has(heading)}
					<svelte:element this={headingLevel} class={['featured-post__heading', so_o?.heading]} data-so-text={so_text?.('heading')}>{heading}</svelte:element>
				{/if}
				{#if has(lead)}<p class={['featured-post__lead', so_o?.lead]} data-so-text={so_text?.('lead')}>{lead}</p>{/if}
			</div>
		{/if}
		{#each entries as item (item.id)}
			<article class={['featured-post__card', has(item.image) && 'featured-post__card--pictured', so_o?.card]}>
				{#if has(item.image)}
					<div class={['featured-post__frame', so_o?.frame]}>
						<SoImage image={item.image} eager={so_eager} frame={so_px?.cardImage} sizes={variant_layout !== 'standard' ? '(min-width: 768px) 66vw, 100vw' : '100vw'} class={['featured-post__image', so_o?.cardImage]} />
					</div>
				{/if}
				<div class={['featured-post__body', so_o?.cardBody]}>
					{#if showCategories && has(item.category)}<p class={['featured-post__category', so_o?.cardCategory]}>{item.category}</p>{/if}
					<svelte:element this={itemHeading} class="featured-post__name">
						<SoLink link={item.pageLink} appearance="plain" class={['featured-post__title', 'so-stretched-link', so_o?.cardTitle]}>{item.title}</SoLink>
					</svelte:element>
					{#if (showDate && has(item.dateLabel)) || (showAuthor && has(item.byline))}
						<p class={['featured-post__meta', so_o?.cardMeta]}>
							{#if showDate && has(item.dateLabel)}
								<span>{#if isDate(item.date)}<time datetime={item.date}>{item.dateLabel}</time>{:else}{item.dateLabel}{/if}</span>
							{/if}
							{#if showAuthor && has(item.byline)}<span>{item.byline}</span>{/if}
						</p>
					{/if}
					{#if showExcerpt && has(item.excerpt)}<p class={['featured-post__text', so_o?.cardText]}>{item.excerpt}</p>{/if}
					{#if showReadMore && has(readMoreLabel)}
						<span class={['featured-post__more', so_o?.cardReadMore]} aria-hidden="true">{readMoreLabel}</span>
					{/if}
				</div>
			</article>
		{/each}
	</div>
</section>

<style>
	.featured-post {
		overflow-wrap: anywhere;
		padding-block: var(--so-space-section);
		padding-inline: var(--so-container-gutter);
		align-content: center;
		color: var(--so-color-text);
		background: var(--so-color-background);
	}
	.featured-post:where(.featured-post--tone-muted) {
		background: var(--so-color-surface-alt);
	}
	.featured-post:where(.featured-post--tone-inverse) {
		background: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
	}
	:global(:where(html:not([data-so-editing]))) .featured-post:where(:not(:has(.featured-post__inner > *))) {
		display: none;
	}
	.featured-post__inner {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		gap: var(--so-space-xl);
		width: 100%;
		max-width: var(--so-container-content);
		margin-inline: auto;
		container: article / inline-size;
	}
	.featured-post__intro {
		display: grid;
		gap: var(--so-space-xs);
		max-width: 48rem;
	}
	.featured-post__eyebrow {
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform, none);
		color: var(--so-color-brand);
	}
	:where(.featured-post--tone-inverse) .featured-post__eyebrow {
		color: var(--so-color-accent);
	}
	.featured-post__heading {
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h2-size);
		line-height: var(--so-text-h2-line-height);
		font-weight: var(--so-text-h2-weight);
		letter-spacing: var(--so-text-h2-tracking);
		text-transform: var(--so-text-h2-transform, none);
	}
	.featured-post__lead {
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
		opacity: 0.84;
	}

	/* A single route from the picture, title or cue. The card stays flat on its ground. */
	.featured-post__card {
		--featured-split: 6;
		position: relative;
		isolation: isolate;
		display: flex;
		flex-direction: column;
		gap: var(--so-space-lg);
		min-width: 0;
	}
	.featured-post__frame {
		min-width: 0;
		overflow: clip;
	}
	:where(.featured-post__frame) :global(.featured-post__image) {
		display: block;
		width: 100%;
		height: auto;
		aspect-ratio: 3 / 2;
		object-fit: cover;
		border-radius: var(--so-radius-picture, var(--so-radius-md));
	}
	.featured-post__body {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-sm);
		min-width: 0;
		max-width: 40em;
	}
	.featured-post__name {
		font: inherit;
		letter-spacing: inherit;
	}
	:where(.featured-post__body) :global(.featured-post__title::after) {
		content: '';
		position: absolute;
		inset: 0;
		z-index: 1;
	}
	.featured-post__more {
		margin-block-start: var(--so-space-xs);
		font-weight: var(--so-text-button-weight);
		color: var(--so-color-brand);
		text-decoration: underline;
		text-underline-offset: 0.2em;
	}

	.featured-post__category {
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform, none);
		color: var(--so-color-brand);
	}
	:where(.featured-post__body) :global(.featured-post__title) {
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h2-size);
		line-height: var(--so-text-h2-line-height);
		font-weight: var(--so-text-h2-weight);
		letter-spacing: var(--so-text-h2-tracking);
		text-transform: var(--so-text-h2-transform, none);
	}
	.featured-post__meta {
		display: flex;
		flex-wrap: wrap;
		column-gap: var(--so-space-md);
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		font-weight: var(--so-text-small-weight);
		letter-spacing: var(--so-text-small-tracking);
		text-transform: var(--so-text-small-transform, none);
		color: var(--so-color-muted);
	}
	.featured-post__text {
		font-family: var(--so-text-lead-family);
		font-size: var(--so-text-lead-size);
		line-height: var(--so-text-lead-line-height);
		font-weight: var(--so-text-lead-weight);
		letter-spacing: var(--so-text-lead-tracking);
		text-transform: var(--so-text-lead-transform, none);
		color: var(--so-color-muted);
	}

	:where(.featured-post--tone-inverse) .featured-post__more,
	:where(.featured-post--tone-inverse) .featured-post__category {
		color: var(--so-color-accent);
	}
	:where(.featured-post--tone-inverse) .featured-post__meta,
	:where(.featured-post--tone-inverse) .featured-post__text {
		color: var(--so-color-on-inverse);
		opacity: 0.84;
	}

	/*
	 * Image left: side by side from tablets up, each half the card, the picture on the left whichever way the text runs;
	 * an entry without a picture has its text across the whole card.
	 */

	@media (any-pointer: coarse), (max-width: 767.98px) {
		:where(.featured-post__body) :global(a.featured-post__title) {
			display: block;
			align-content: center;
			min-height: 44px;
		}
	}
	:where(.featured-post--layout-full) .featured-post__inner {
		max-width: none;
	}
	.featured-post:where(.featured-post--layout-full) {
		padding-inline: 0;
	}
	:where(.featured-post--layout-full) .featured-post__intro,
	:where(.featured-post--layout-full) .featured-post__body {
		padding-inline: var(--so-container-gutter);
	}
	:where(.featured-post--layout-full .featured-post__frame) :global(.featured-post__image) {
		aspect-ratio: 4 / 5;
	}
	:where(.featured-post--layout-full .featured-post__body) :global(.featured-post__title) {
		font-family: var(--so-text-display-family);
		font-size: var(--so-text-display-size);
		line-height: var(--so-text-display-line-height);
		letter-spacing: var(--so-text-display-tracking);
		text-wrap: balance;
	}
	@container article (min-width: 45rem) {
		:where(.featured-post:not(.featured-post--layout-standard)) .featured-post__card--pictured {
			flex-direction: row;
			align-items: center;
			gap: var(--so-space-xl);
		}
		:where(.featured-post--layout-image-left) .featured-post__card--pictured:where(:dir(rtl)),
		:where(.featured-post--layout-image-right) .featured-post__card--pictured:where(:dir(ltr)) {
			flex-direction: row-reverse;
		}
		:where(.featured-post:not(.featured-post--layout-standard)) .featured-post__frame {
			flex: 0 0 calc((100% - var(--so-space-xl)) * var(--featured-split) / 12);
		}
		:where(.featured-post:not(.featured-post--layout-standard)) .featured-post__body:where(.featured-post__card--pictured *) {
			flex: 1 1 0;
		}
		:where(.featured-post--layout-full) .featured-post__body:where(.featured-post__card--pictured *) {
			padding-inline-start: 0;
		}
		:where(.featured-post--layout-full .featured-post__frame) :global(.featured-post__image) {
			aspect-ratio: 5 / 4;
		}
		:where(.featured-post--layout-standard .featured-post__frame) :global(.featured-post__image) {
			aspect-ratio: 2 / 1;
		}
	}
	:global(:where(html:not([data-so-editing]))) .featured-post:where(.featured-post--empty) {
		display: none;
	}
</style>
