<script>
	/**
	 * Featured post: the newest entry of a collection, shown large, its picture and words together in the theme's wide
	 * coloured surround. The Builder fills `items` with that one entry from
	 * the collection, category and tag chosen, or with the entry `entry` pins; the component only draws it.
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

	const hasIntro = $derived(has(eyebrow) || has(heading) || has(lead));
	const entries = $derived(items.filter((item) => has(item.pageLink)));
</script>

<section class={['featured-post', 'so-section', `featured-post--tone-${variant_tone}`, `featured-post--layout-${variant_layout}`, so_o?.root, className]} id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}>
	<div class={['featured-post__inner', so_o?.container]}>
		{#if hasIntro}
			<div class={['featured-post__intro', so_o?.intro]}>
				{#if has(eyebrow)}<p data-so-text={so_text?.('eyebrow')} class="featured-post__eyebrow">{eyebrow}</p>{/if}
				{#if has(heading)}
					<svelte:element data-so-text={so_text?.('heading')} this={headingLevel} class={['featured-post__heading', so_o?.heading]}>{heading}</svelte:element>
				{/if}
				{#if has(lead)}<p data-so-text={so_text?.('lead')} class={['featured-post__lead', so_o?.lead]}>{lead}</p>{/if}
			</div>
		{/if}
		{#each entries as item (item.id)}
			<article class={['featured-post__card', 'so-surface', so_o?.card]}>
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
		max-width: 760px;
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
	.featured-post__heading {
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h2-size);
		line-height: var(--so-text-h2-line-height);
		font-weight: var(--so-text-h2-weight);
		letter-spacing: var(--so-text-h2-tracking);
		text-transform: var(--so-text-h2-transform, none);
	}
	.featured-post__lead {
		margin-block-start: var(--so-space-xs);
		max-width: 620px;
		font-family: var(--so-text-lead-family);
		font-size: var(--so-text-lead-size);
		line-height: var(--so-text-lead-line-height);
		font-weight: var(--so-text-lead-weight);
		letter-spacing: var(--so-text-lead-tracking);
		text-transform: var(--so-text-lead-transform, none);
		color: var(--so-color-muted);
	}

	/* The picture above the text, and beside it from tablets up in Image left (see the end). */
	/* The Card part. Its split is how many of twelve columns the picture takes beside the text in the image-left
	   layout. */
	.featured-post__card {
		--featured-split: 6;
		display: flex;
		flex-direction: column;
		gap: var(--so-space-lg);
		padding: var(--so-space-mat, var(--so-space-lg));
		border: var(--so-border-mat, 0 solid transparent);
		border-radius: var(--so-radius-frame, var(--so-radius-lg));
		background: var(--so-color-mat, var(--so-color-surface-alt));
		box-shadow: var(--so-shadow-frame, var(--so-shadow-md));
		color: var(--so-color-text);
	}
	:where(.featured-post__card) :global(.featured-post__image) {
		width: 100%;
		aspect-ratio: 3/2;
		object-fit: cover;
		border-radius: var(--so-radius-picture, var(--so-radius-sm));
	}
	.featured-post__body {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-md);
		width: 100%;
		/* Where the surround is narrow or gone the words keep a margin of their own. */
		padding: 0 max(0px, calc(var(--so-space-lg) - var(--so-space-mat, 100vw))) max(0px, calc(var(--so-space-lg) - var(--so-space-mat, 100vw)));
	}
	/* With no picture above them they keep the same margin from the top. */
	:where(.featured-post__card) .featured-post__body:where(:first-child) {
		padding-block-start: max(0px, calc(var(--so-space-lg) - var(--so-space-mat, 100vw)));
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
		font-family: var(--so-text-h1-family);
		font-size: var(--so-text-h1-size);
		line-height: var(--so-text-h1-line-height);
		font-weight: var(--so-text-h1-weight);
		letter-spacing: var(--so-text-h1-tracking);
		text-transform: var(--so-text-h1-transform, none);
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

	:where(.featured-post__card) .featured-post__meta,
	:where(.featured-post__card) .featured-post__text {
		color: color-mix(in srgb, var(--so-color-text) 82%, var(--so-color-mat, var(--so-color-surface-alt)));
	}

	:where(.featured-post--tone-inverse) .featured-post__eyebrow {
		color: var(--so-color-accent);
	}
	:where(.featured-post--tone-inverse) .featured-post__lead {
		color: var(--so-color-on-inverse);
		opacity: 0.78;
	}

	/*
	 * Image left: side by side from tablets up, each half the card, the picture on the left whichever way the text runs;
	 * an entry without a picture has its text across the whole card.
	 */
	@media (min-width: 768px) {
		:where(.featured-post--layout-image-left) .featured-post__card {
			flex-direction: row;
			align-items: stretch;
			gap: var(--so-space-mat, var(--so-space-xl));
		}
		:where(.featured-post--layout-image-left) .featured-post__card:where(:dir(rtl)) {
			flex-direction: row-reverse;
		}
		/* The picture takes exactly its share of what the card's gap leaves, and the text the rest, whatever padding the
		   text is given. */
		:where(.featured-post--layout-image-left .featured-post__card) :global(.featured-post__image) {
			flex: 0 0 calc((100% - var(--so-space-mat, var(--so-space-xl))) * var(--featured-split) / 12);
			min-width: 0;
		}
		:where(.featured-post--layout-image-left) .featured-post__body {
			flex: 1 1 0;
			min-width: 0;
			padding-block: max(var(--so-space-xs), calc(var(--so-space-xl) - var(--so-space-mat, 100vw)));
		}
		/* The words end at the picture's foot. */
		:where(.featured-post--layout-image-left) .featured-post__text {
			margin-block-start: auto;
		}
	}
	@media (min-width: 1024px) {
		.featured-post__lead {
			margin-block-start: var(--so-space-md);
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
