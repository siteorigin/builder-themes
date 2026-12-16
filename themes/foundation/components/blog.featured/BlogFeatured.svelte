<script>
	/**
	 * Featured post: the newest entry of a collection, shown large, its picture and words together in the theme's wide
	 * coloured surround. Studio fills `items` with that one entry from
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
		imageShape = 'auto',
		framed = true,
		showExcerpt = true,
		showDate = true,
		showAuthor = true,
		showCategories = true,
		showReadMore = false,
		readMoreLabel = 'Read more',
		showEmpty = false,
		emptyMessage = 'There are no posts here yet.',
		items = [],
		variant_tone = 'default',
		variant_layout = 'image-left',
		so_text,
		so_editing = false,
		so_o = undefined,
		so_id = undefined,
		so_appear = undefined,
		so_stagger = undefined,
		class: className = ''
	} = $props();

	const hasIntro = $derived(has(eyebrow) || has(heading) || has(lead));
	const entries = $derived((items ?? []).filter((item) => has(item?.pageLink) && has(item.title)));
	const empty = $derived(!entries.length && showEmpty);
	const shown = $derived(so_editing || entries.length || (empty && (hasIntro || has(emptyMessage))));
	const itemHeading = $derived(has(heading) ? `h${Math.min(Number(/^h([1-6])$/.exec(headingLevel)?.[1] ?? 2) + 1, 6)}` : headingLevel);
	const beside = $derived(variant_layout === 'image-left' || variant_layout === 'image-right');
	const shape = $derived(imageShape === 'auto' ? (beside ? '3/2' : '16/9') : imageShape);
</script>

{#if shown}
	<section
		class={[
			'featured-post', 'so-section',
			`featured-post--tone-${variant_tone}`,
			`featured-post--layout-${variant_layout}`,
			`featured-post--shape-${shape.replace('/', '-')}`,
			beside && 'featured-post--beside',
			!framed && 'featured-post--plain',
			so_o?.root,
			className
		]}
		id={so_id}
		data-appear={so_appear}
		data-appear-stagger={so_stagger}
	>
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
				<article class={['featured-post__card', framed && 'so-surface', item.title.length > 68 && 'featured-post__card--long', so_o?.card]}>
					{#if variant_layout !== 'text' && has(item.image)}
						<SoImage image={item.image} sizes={beside ? '(min-width: 1280px) 780px, (min-width: 860px) 60vw, 100vw' : '(min-width: 1280px) 1200px, 100vw'} class={['featured-post__image', so_o?.cardImage]} />
					{/if}
					<div class={['featured-post__body', so_o?.cardBody]}>
						{#if showCategories && has(item.category)}<p class={['featured-post__category', so_o?.cardCategory]}>{item.category}</p>{/if}
						<svelte:element class="featured-post__title-heading" this={itemHeading}>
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
							<span aria-hidden="true" class={['featured-post__more', so_o?.cardReadMore]}>{readMoreLabel}</span>
						{/if}
					</div>
				</article>
			{/each}
			{#if empty && has(emptyMessage)}
				<p data-so-text={so_text?.('emptyMessage')} class={['featured-post__notice', so_o?.notice]}>{emptyMessage}</p>
			{/if}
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
		container: story / inline-size;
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
		max-width: var(--so-container-reading);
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
		max-width: 32em;
		font-family: var(--so-text-lead-family);
		font-size: var(--so-text-lead-size);
		line-height: var(--so-text-lead-line-height);
		font-weight: var(--so-text-lead-weight);
		letter-spacing: var(--so-text-lead-tracking);
		text-transform: var(--so-text-lead-transform, none);
		color: var(--so-color-muted);
	}

	/* A card with a split set on it keeps that value even when the layout
	   reverts to the picture above the text. */
	.featured-post__card {
		--featured-split: 6;
		--story-gap: var(--so-space-mat, var(--so-space-xl));
		position: relative;
		isolation: isolate;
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
	:where(.featured-post--shape-16-9 .featured-post__card) :global(.featured-post__image) {
		aspect-ratio: 16/9;
	}
	:where(.featured-post--shape-4-3 .featured-post__card) :global(.featured-post__image) {
		aspect-ratio: 4/3;
	}
	:where(.featured-post--shape-1-1 .featured-post__card) :global(.featured-post__image) {
		aspect-ratio: 1;
	}
	:where(.featured-post--shape-3-4 .featured-post__card) :global(.featured-post__image) {
		aspect-ratio: 3/4;
	}
	:where(.featured-post--shape-original .featured-post__card) :global(.featured-post__image) {
		aspect-ratio: auto;
		height: auto;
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
	.featured-post__title-heading {
		font: inherit;
		color: inherit;
		letter-spacing: inherit;
		text-transform: none;
		text-wrap: balance;
	}
	:where(.featured-post__body) :global(.featured-post__title) {
		font-family: var(--so-text-h1-family);
		font-size: var(--so-text-h1-size);
		line-height: var(--so-text-h1-line-height);
		font-weight: var(--so-text-h1-weight);
		letter-spacing: var(--so-text-h1-tracking);
		text-transform: var(--so-text-h1-transform, none);
	}
	:where(.featured-post__card--long) :global(.featured-post__title) {
		font-size: var(--so-text-h2-size);
		line-height: var(--so-text-h2-line-height);
		letter-spacing: var(--so-text-h2-tracking);
	}
	.featured-post__more {
		font-weight: var(--so-text-button-weight);
		color: var(--so-color-brand);
		text-decoration: underline;
		text-underline-offset: 0.2em;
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
		max-width: 40em;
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

	/* The titles and their pictures stay in the same reading order. Image
	   left and Image right name a physical side even for right-to-left text. */
	@container story (min-width: 46rem) {
		:where(.featured-post--beside) .featured-post__card {
			flex-direction: row;
			align-items: center;
			gap: var(--story-gap);
		}
		:where(.featured-post--layout-image-left) .featured-post__card:where(:dir(rtl)),
		:where(.featured-post--layout-image-right) .featured-post__card:where(:dir(ltr)) {
			flex-direction: row-reverse;
		}
		/* Leave enough for a title even with a wide picture and a narrow container. */
		:where(.featured-post--beside .featured-post__card) :global(.featured-post__image) {
			flex: 0 0 min(calc(100% - var(--story-gap) - 22rem), calc((100% - var(--story-gap)) * var(--featured-split) / 12));
			min-width: 0;
		}
		:where(.featured-post--beside) .featured-post__body {
			flex: 1 1 0;
			min-width: 0;
			padding-block: max(var(--so-space-xs), calc(var(--so-space-xl) - var(--so-space-mat, 100vw)));
		}
	}
	/* A long headline gets the full line sooner than a short one. */
	@container story (46rem <= width < 58rem) {
		:where(.featured-post--beside) .featured-post__card--long {
			flex-direction: column;
			gap: var(--so-space-lg);
		}
		:where(.featured-post__card--long) :global(.featured-post__image),
		:where(.featured-post__card--long) .featured-post__body {
			flex: none;
		}
	}
	@container story (width < 46rem) {
		:where(.featured-post__body) :global(.featured-post__title) {
			font-size: min(var(--so-text-h1-size), max(var(--so-text-h2-size), 6cqi));
		}
	}
	:where(.featured-post--plain) .featured-post__card {
		--story-gap: var(--so-space-xl);
		padding: 0;
		background: none;
		color: inherit;
		border: 0;
		border-radius: 0;
		box-shadow: none;
	}
	:where(.featured-post--plain) .featured-post__body {
		padding: 0;
	}
	:where(.featured-post--plain) .featured-post__meta,
	:where(.featured-post--plain) .featured-post__text {
		color: var(--so-color-muted);
	}
	:where(.featured-post--plain.featured-post--tone-inverse) .featured-post__category,
	:where(.featured-post--plain.featured-post--tone-inverse) .featured-post__more {
		color: var(--so-color-accent);
	}
	:where(.featured-post--plain.featured-post--tone-inverse) .featured-post__meta,
	:where(.featured-post--plain.featured-post--tone-inverse) .featured-post__text {
		color: var(--so-color-on-inverse);
		opacity: 0.78;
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
	/* One destination and one keyboard stop for the picture, title and cue. */
	:where(.featured-post__card) :global(a.featured-post__title:where(.so-stretched-link))::after {
		content: '';
		position: absolute;
		inset: 0;
		z-index: 1;
	}
	@media (hover: hover) {
		/* design-lint-allow selector-weight: heavier than the theme's own hover of a plain link (.so-plain-link:hover), whose underline a heading leaves out (REVIEW.md D12) */
		:where(.featured-post__card) :global(a.featured-post__title:hover) {
			color: var(--so-color-brand);
			text-decoration: none;
		}
		/* design-lint-allow selector-weight: as heavy as the rule above, which it answers on a dark section */
		:where(.featured-post--plain.featured-post--tone-inverse) :global(a.featured-post__title:hover) {
			color: var(--so-color-accent);
		}
	}

	.featured-post__notice {
		max-width: var(--so-container-reading);
		padding-block-start: var(--so-space-md);
		border-block-start: 1px solid color-mix(in srgb, currentColor 14%, transparent);
	}
</style>
