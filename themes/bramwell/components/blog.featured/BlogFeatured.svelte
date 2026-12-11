<script>
	/**
	 * Featured post: one entry of a collection shown large, hung from an ink rule. Image left sets a 3:2 picture beside
	 * a large title, with the heading above; Standard puts the heading in the start rail and the picture above the words
	 * in the wide column. The whole entry is the click target, through its title's link.
	 *
	 * The Builder fills `items` with that one entry, the newest of the collection, category and tag chosen or the one
	 * `entry` pins; the component only draws it. With
	 * none the whole section, heading and all, is left out of the page; the editor still shows it, so it can be selected. The Read more cue follows the title's
	 * link: out of the Tab order and hidden from screen readers, which hear the title's link once.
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
		readMoreLabel = '',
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

{#if entries.length > 0 || so_editing}
<section
	class={['featured-post', 'so-section', `featured-post--tone-${variant_tone}`, `featured-post--layout-${variant_layout}`, so_o?.root, className]}
	id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}
>
	<div class={['featured-post__inner', so_o?.container]}>
		{#if hasIntro}
			<div class={['featured-post__intro', so_o?.intro]}>
				{#if has(eyebrow)}<p data-so-text={so_text?.('eyebrow')} class="featured-post__eyebrow">{eyebrow}</p>{/if}
				{#if has(heading)}
					<svelte:element this={headingLevel} data-so-text={so_text?.('heading')} class={['featured-post__heading', so_o?.heading]}>{heading}</svelte:element>
				{/if}
				{#if has(lead)}<p data-so-text={so_text?.('lead')} class={['featured-post__lead', so_o?.lead]}>{lead}</p>{/if}
			</div>
		{/if}
		{#each entries as item (item.id)}
			<article class={['featured-post__card', has(item.image) && 'featured-post__card--pictured', so_o?.card]}>
				{#if has(item.image)}<SoImage image={item.image} sizes="(min-width: 1024px) 600px, 100vw" class={['featured-post__image', so_o?.cardImage]} />{/if}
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
					{#if has(readMoreLabel)}<span data-so-text={so_text?.('readMoreLabel')} class="featured-post__more" aria-hidden="true">{readMoreLabel}</span>{/if}
				</div>
			</article>
		{/each}
	</div>
</section>
{/if}

<style>
	/* Each tone option paints its ground, from the core tokens and at no specificity, so a placement's own colours win. */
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
		--featured-quiet: var(--so-color-muted);
		padding-block: var(--so-space-section);
		padding-inline: var(--so-container-gutter);
		/* A minimum height set on the section leaves room; the content sits in the middle of it. */
		align-content: center;
	}
	.featured-post:where(.featured-post--tone-inverse) {
		--featured-quiet: color-mix(in srgb, var(--so-color-on-inverse) 78%, var(--so-color-inverse));
	}

	/* The Container part. Its split is how many of twelve columns the heading rail takes beside the entry in the
	   Standard layout, from desktop up. */
	.featured-post__inner {
		--featured-rail: 4;
		display: flex;
		flex-direction: column;
		row-gap: var(--so-space-2xl);
		width: 100%;
		max-width: var(--so-container-content);
		margin-inline: auto;
	}
	.featured-post__intro {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-xs);
		min-width: 0;
	}
	.featured-post__eyebrow {
		display: flex;
		align-items: flex-start;
		gap: var(--so-space-xs);
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform, none);
		color: var(--so-color-brand);
	}
	/* The gold mark: a small square before the eyebrow, decoration only. */
	.featured-post__eyebrow::before {
		content: '';
		flex: none;
		width: 7px;
		height: 7px;
		/* Level with the first line, however many lines the eyebrow takes. */
		margin-block: calc((1lh - 7px) / 2);
		background: var(--so-color-accent);
	}
	:where(.featured-post--tone-inverse) .featured-post__eyebrow {
		/* On a dark ground the words take the ground's own ink; gold stays the square's alone. */
		color: inherit;
	}
	.featured-post__heading {
		max-width: 16em;
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h2-size);
		line-height: var(--so-text-h2-line-height);
		font-weight: var(--so-text-h2-weight);
		letter-spacing: var(--so-text-h2-tracking);
		text-transform: var(--so-text-h2-transform, none);
	}
	.featured-post__lead {
		margin-block-start: var(--so-space-xs);
		max-width: 30em;
		font-family: var(--so-text-lead-family);
		font-size: var(--so-text-lead-size);
		line-height: var(--so-text-lead-line-height);
		font-weight: var(--so-text-lead-weight);
		letter-spacing: var(--so-text-lead-tracking);
		color: var(--featured-quiet);
	}

	/* The entry hangs from an ink rule. The Card part's split is how many of twelve columns the picture takes beside the
	   words in Image left, from tablet up. */
	.featured-post__card {
		--featured-split: 6;
		position: relative;
		display: flex;
		flex-direction: column;
		gap: var(--so-space-lg);
		min-width: 0;
		padding-block-start: var(--so-space-lg);
		border-block-start: 1px solid currentColor;
	}
	:where(.featured-post__card) :global(.featured-post__image) {
		width: 100%;
		aspect-ratio: 3 / 2;
		object-fit: cover;
		border-radius: var(--so-radius-md);
	}
	.featured-post__body {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-xs);
		width: 100%;
		min-width: 0;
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
	:where(.featured-post--tone-inverse) .featured-post__category {
		color: var(--so-color-accent);
	}
	:where(.featured-post__body) :global(.featured-post__title) {
		max-width: 20em;
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h2-size);
		line-height: var(--so-text-h2-line-height);
		font-weight: var(--so-text-h2-weight);
		letter-spacing: var(--so-text-h2-tracking);
		text-transform: var(--so-text-h2-transform, none);
		text-wrap: balance;
	}
	/* The title's link covers the whole entry, so a tap or click anywhere on it lands. */
	:where(.featured-post__body) :global(a.featured-post__title)::after {
		content: '';
		position: absolute;
		inset: 0;
	}
	:where(.featured-post__body) :global(.featured-post__title):where(:focus-visible) {
		outline: none;
	}
	:where(.featured-post__body) :global(.featured-post__title):where(:focus-visible)::after {
		outline: 2px solid var(--so-surface-ink, var(--so-color-focus));
		outline-offset: 2px;
	}
	.featured-post__meta {
		display: flex;
		flex-wrap: wrap;
		column-gap: var(--so-space-xs);
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		letter-spacing: var(--so-text-small-tracking);
		font-variant-numeric: tabular-nums;
		color: var(--featured-quiet);
	}
	.featured-post__meta > :where(* + *)::before {
		content: '·';
		margin-inline-end: var(--so-space-xs);
	}
	.featured-post__text {
		max-width: 30em;
		font-family: var(--so-text-lead-family);
		font-size: var(--so-text-lead-size);
		line-height: var(--so-text-lead-line-height);
		font-weight: var(--so-text-lead-weight);
		letter-spacing: var(--so-text-lead-tracking);
		color: var(--featured-quiet);
	}
	.featured-post__more {
		font-family: var(--so-text-button-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		font-weight: var(--so-text-button-weight);
		color: var(--so-surface-ink, var(--so-color-brand));
	}
	.featured-post__more::after {
		content: '→';
		content: '→' / '';
		position: relative;
		inset-inline-start: 0;
		margin-inline-start: var(--so-space-xs);
	}
	.featured-post__more:where(:dir(rtl))::after {
		content: '←';
		content: '←' / '';
	}
	@media (prefers-reduced-motion: no-preference) {
		.featured-post__more::after {
			transition: inset-inline-start 150ms cubic-bezier(0.2, 0, 0, 1);
		}
	}
	@media (hover: hover) {
		:where(.featured-post__card:hover) .featured-post__more::after {
			inset-inline-start: 3px;
		}
		:where(.featured-post__card:hover) :global(a.featured-post__title) {
			text-decoration: underline;
			text-decoration-thickness: 2px;
			text-underline-offset: 0.2em;
		}
	}

	/* Image left: from tablet up the picture takes exactly its share of what the card's gap leaves, and the words the
	   rest, whatever padding they are given. An entry without a picture has its words across the card. */
	@media (min-width: 768px) {
		:where(.featured-post--layout-image-left) .featured-post__card {
			flex-direction: row;
			align-items: center;
		}
		:where(.featured-post--layout-image-left .featured-post__card:dir(rtl)) {
			flex-direction: row-reverse;
		}
		:where(.featured-post--layout-image-left .featured-post__card) :global(.featured-post__image) {
			flex: 0 0 calc((100% - var(--so-space-lg)) * var(--featured-split) / 12);
			min-width: 0;
		}
		:where(.featured-post--layout-image-left) .featured-post__body {
			flex: 1 1 0;
		}
	}

	/* Standard: the heading rail beside the entry from desktop up, the picture above the words. */
	@media (min-width: 1024px) {
		:where(.featured-post--layout-standard) .featured-post__inner {
			flex-direction: row;
			align-items: flex-start;
			column-gap: var(--so-space-2xl);
		}
		:where(.featured-post--layout-standard) .featured-post__intro {
			flex: var(--featured-rail) 1 0;
		}
		:where(.featured-post--layout-standard) .featured-post__card {
			flex: calc(12 - var(--featured-rail)) 1 0;
		}
		:where(.featured-post--layout-standard) .featured-post__card:where(:only-child) {
			flex-basis: 100%;
		}
	}
</style>
