<script>
	/**
	 * Featured update: the newest entry of a collection (or the one pinned) shown on its own, large: a wide picture
	 * beside its words, or above them, and the words hung from a rule: date and author first in tabular numerals, the
	 * category, the title as one link stretched over the whole entry, and the excerpt. Without a picture the words take
	 * the whole width.
	 *
	 * The Builder fills `items` with that one entry, the newest of the collection, category and tag chosen or the one
	 * `entry` pins; the component only draws it, and nothing when there is none.
	 */
	import { has, isDate } from '../runtime/util.js';
	import SoIcon from '../runtime/Icon.svelte';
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
		fitPictures = false,
		showExcerpt = true,
		showDate = true,
		showAuthor = true,
		showCategories = true,
		showReadMore = false,
		readMoreLabel = 'Read more',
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

	const entries = $derived((items ?? []).filter((item) => has(item.pageLink) && has(item.title)));
	const level = $derived(Number(/^h([1-6])$/.exec(headingLevel)?.[1] ?? 2));
	const itemHeading = $derived(`h${Math.min(6, Math.max(2, has(heading) ? level + 1 : level))}`);
</script>

{#if entries.length || so_editing}
	<section
		class={['featured-post', 'so-section', `featured-post--tone-${variant_tone}`, fitPictures && 'featured-post--fit', `featured-post--layout-${variant_layout}`, so_o?.root, className]}
		id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}
	>
		<div class={['featured-post__inner', so_o?.container]}>
			{#if has(eyebrow) || has(heading) || has(lead)}
				<div class={['featured-post__intro', so_o?.intro]}>
					{#if has(eyebrow)}<p data-so-text={so_text?.('eyebrow')} class={['featured-post__eyebrow', so_o?.eyebrow]}>{eyebrow}</p>{/if}
					{#if has(heading)}
						<svelte:element this={headingLevel} data-so-text={so_text?.('heading')} class={['featured-post__heading', so_o?.heading]}>{heading}</svelte:element>
					{/if}
					{#if has(lead)}<p data-so-text={so_text?.('lead')} class={['featured-post__lead', so_o?.lead]}>{lead}</p>{/if}
				</div>
			{/if}
			{#each entries as item (item.id)}
				{@const pictured = variant_layout !== 'text' && has(item.image)}
				<article class={['featured-post__card', pictured && 'featured-post__card--pictured', so_o?.card]}>
					{#if pictured}
						<div class={['featured-post__frame', so_o?.frame]}>
							<SoImage image={item.image} sizes="auto, 100vw" class={['featured-post__image', so_o?.cardImage]} />
						</div>
					{/if}
					<div class={['featured-post__body', so_o?.cardBody]}>
						{#if showCategories && has(item.category)}<p class={['featured-post__category', so_o?.cardCategory]}>{item.category}</p>{/if}
						<svelte:element this={itemHeading} class="featured-post__headline">
							<SoLink link={item.pageLink} appearance="plain" class={['featured-post__title', so_o?.cardTitle]}>{item.title}</SoLink>
						</svelte:element>
						{#if (showDate && has(item.dateLabel)) || (showAuthor && has(item.byline))}
							<p class={['featured-post__meta', so_o?.cardMeta]}>
								{#if showDate && has(item.dateLabel)}
									{#if isDate(item.date)}<time class="featured-post__date" datetime={item.date}>{item.dateLabel}</time>{:else}<span class="featured-post__date">{item.dateLabel}</span>{/if}
								{/if}
								{#if showAuthor && has(item.byline)}<span class="featured-post__byline">{item.byline}</span>{/if}
							</p>
						{/if}
						{#if showExcerpt && has(item.excerpt)}<p class={['featured-post__text', so_o?.cardText]}>{item.excerpt}</p>{/if}
						{#if showReadMore && has(readMoreLabel)}
							<span aria-hidden="true" class={['featured-post__more', so_o?.cardReadMore]}>{readMoreLabel}<SoIcon name="arrow-right" /></span>
						{/if}
					</div>
				</article>
			{/each}
		</div>
	</section>
{:else if so_id}
	<span id={so_id}></span>
{/if}

<style>
	.featured-post {
		--featured-rule: var(--so-color-border);
		--featured-strong: var(--so-color-text);
		--featured-muted: var(--so-color-muted);
		padding-block: var(--so-space-section);
		padding-inline: var(--so-container-gutter);
		background-color: var(--so-color-background);
		color: var(--so-color-text);
		/* A minimum height set on the section leaves room; the content sits in the middle of it. */
		align-content: center;
		overflow-wrap: anywhere;
	}
	.featured-post:where(.featured-post--tone-muted) {
		background-color: var(--so-color-surface-alt);
		--featured-rule: color-mix(in srgb, var(--so-color-text) 22%, transparent);
	}
	.featured-post:where(.featured-post--tone-inverse) {
		background-color: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
		--featured-rule: color-mix(in srgb, var(--so-color-on-inverse) 26%, transparent);
		--featured-strong: var(--so-color-on-inverse);
		--featured-muted: color-mix(in srgb, var(--so-color-on-inverse) 84%, var(--so-color-inverse));
	}

	.featured-post__inner {
		container-type: inline-size;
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
		max-width: 44rem;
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
		max-width: 34em;
		margin-block-start: var(--so-space-md);
		font-family: var(--so-text-lead-family);
		font-size: var(--so-text-lead-size);
		line-height: var(--so-text-lead-line-height);
		letter-spacing: var(--so-text-lead-tracking);
		color: var(--featured-muted);
	}

	/*
	 * The card split controls how many of twelve columns the picture takes beside the words, from
	 * tablet up. The picture has a fixed basis of its share of what the gap leaves; the words take the rest.
	 */
	.featured-post__card {
		--featured-split: 6;
		--featured-gap: var(--so-space-xl);
		position: relative;
		isolation: isolate;
		display: flex;
		flex-direction: column;
		gap: var(--so-space-lg);
	}
	.featured-post__frame {
		overflow: clip;
		min-inline-size: 0;
	}
	.featured-post__headline {
		max-inline-size: 100%;
	}
	:where(.featured-post__card) :global(.featured-post__image) {
		display: block;
		width: 100%;
		height: auto;
		aspect-ratio: 3 / 2;
		object-fit: cover;
		border-radius: var(--so-radius-sm);
	}
	/* The words hang from a strong rule, date and author first. */
	.featured-post__body {
		display: flex;
		flex-direction: column;
		align-items: flex-start;
		gap: var(--so-space-xs);
		min-width: 0;
		padding-block-start: var(--so-space-lg);
		border-block-start: 1px solid var(--featured-strong);
	}
	.featured-post__meta {
		order: -2;
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		column-gap: var(--so-space-xs);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		color: var(--featured-muted);
	}
	.featured-post__date {
		font-weight: var(--so-text-button-weight);
		font-variant-numeric: lining-nums tabular-nums;
		color: var(--so-color-text);
	}
	:where(.featured-post--tone-inverse) .featured-post__date {
		color: var(--so-color-on-inverse);
	}
	:where(.featured-post__date + .featured-post__byline)::before {
		content: '';
		display: inline-block;
		width: 1px;
		height: 0.9em;
		margin-inline-end: var(--so-space-xs);
		vertical-align: -0.1em;
		background: var(--featured-rule);
	}
	.featured-post__category {
		order: -1;
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform, none);
		color: var(--so-color-brand);
	}
	:where(.featured-post--tone-inverse) .featured-post__category {
		color: var(--so-color-accent);
	}
	/* The title is the entry's one link, stretched over the whole entry. */
	:where(.featured-post__body) :global(.featured-post__title) {
		display: flex;
		align-items: center;
		min-height: 44px;
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h2-size);
		line-height: var(--so-text-h2-line-height);
		font-weight: var(--so-text-h2-weight);
		letter-spacing: var(--so-text-h2-tracking);
		text-decoration: none;
		color: inherit;
	}
	:where(.featured-post__body) :global(.featured-post__title)::after {
		content: '';
		position: absolute;
		inset: 0;
		z-index: 1;
	}
	@media (hover: hover) {
		:where(.featured-post__card:hover) :global(.featured-post__title) {
			text-decoration: underline;
			text-decoration-thickness: max(1px, 0.0625em);
			text-underline-offset: 0.18em;
		}
	}
	.featured-post__text {
		max-width: 36em;
		margin-block-start: var(--so-space-xs);
		font-family: var(--so-text-lead-family);
		font-size: var(--so-text-lead-size);
		line-height: var(--so-text-lead-line-height);
		letter-spacing: var(--so-text-lead-tracking);
		color: var(--featured-muted);
	}


	.featured-post__more {
		display: inline-flex;
		max-inline-size: 100%;
		align-items: center;
		gap: var(--so-space-xs);
		min-block-size: 44px;
		font-family: var(--so-text-button-family);
		font-size: var(--so-text-button-size);
		font-weight: var(--so-text-button-weight);
		line-height: var(--so-text-button-line-height);
		color: var(--so-color-brand);
	}
	:where(.featured-post--tone-inverse) .featured-post__more {
		color: var(--so-color-accent);
	}
	.featured-post__more:where(:dir(rtl)) :global(svg) {
		transform: scaleX(-1);
	}
	@container (min-width: 42rem) {
		:where(.featured-post--layout-image-left, .featured-post--layout-image-right) .featured-post__card:where(.featured-post__card--pictured) {
			flex-direction: row;
			align-items: flex-start;
			gap: var(--featured-gap);
		}
		:where(.featured-post--layout-image-right) .featured-post__card:where(.featured-post__card--pictured) {
			flex-direction: row-reverse;
		}
		:where(.featured-post--layout-image-left, .featured-post--layout-image-right) .featured-post__frame {
			flex: 0 0 calc((100% - var(--featured-gap)) * var(--featured-split) / 12);
			width: auto;
			min-width: 0;
		}
		:where(.featured-post--layout-image-left .featured-post__card--pictured, .featured-post--layout-image-right .featured-post__card--pictured) > .featured-post__body {
			flex: 1 1 0;
		}
		/* Stacked, the picture is a wide band over the words. */
		:where(.featured-post--layout-standard .featured-post__card) :global(.featured-post__image) {
			aspect-ratio: 2 / 1;
		}
	}

	:where(.featured-post--fit .featured-post__frame) :global(.featured-post__image) {
		object-fit: contain;
		background: color-mix(in srgb, currentColor 4%, transparent);
	}
</style>
