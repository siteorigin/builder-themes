<script>
	/**
	 * A lead article under a single ink rule. Set the picture beside the text or stack it
	 * opposite the heading rail. The title is a real heading and the only tab stop on the card.
	 * Choose a collection (with an optional pin) or link to a publication on another site.
	 */
	import { has, isDate } from '../runtime/util.js';
	import SoImage from '../runtime/Image.svelte';
	import SoLink from '../runtime/Link.svelte';

	let {
		eyebrow = '',
		heading = '',
		headingLevel = 'h2',
		lead = '',
		manual = false,
		selection = [],
		collection = '',
		category = '',
		tag = '',
		entry = '',
		showDate = true,
		showAuthor = true,
		showCategories = true,
		showExcerpt = true,
		imageShape = 'auto',
		readMoreLabel = '',
		items = [],
		variant_tone = 'default',
		variant_layout = 'image-left',
		so_text,
		so_editing,
		so_eager = false,
		so_o = undefined,
		so_id = undefined,
		so_appear = undefined,
		so_stagger = undefined,
		class: className = ''
	} = $props();

	const hasIntro = $derived(has(eyebrow) || has(heading) || has(lead));
	const entries = $derived((manual ? selection : items).filter((item) =>
		(has(item.title) && has(item.pageLink)) || (manual && so_editing)
	).slice(0, 1));
	// A title without a section heading above it takes that heading's level.
	const itemHeading = $derived(`h${Math.min(Number(/^h([1-6])$/.exec(headingLevel)?.[1] ?? 2) + (has(heading) ? 1 : 0), 6)}`);
	const shape = $derived(['16/9', '4/3', '1/1', '3/4', 'original'].includes(imageShape) ? imageShape : '3/2');
	const rail = $derived(variant_layout === 'standard' || variant_layout === 'text');
</script>

{#if entries.length > 0 || so_editing}
<section
	class={['featured-post', 'so-section', `featured-post--tone-${variant_tone}`, `featured-post--layout-${variant_layout}`, `featured-post--shape-${shape.replace('/', '-')}`, rail ? 'featured-post--rail' : 'featured-post--beside', so_o?.root, className]}
	id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}
>
	<div class={['featured-post__inner', so_o?.container]}>
		{#if hasIntro}
			<div class={['featured-post__intro', so_o?.intro]}>
				{#if has(eyebrow)}<p data-so-text={so_text?.('eyebrow')} class={['featured-post__eyebrow', so_o?.eyebrow]}>{eyebrow}</p>{/if}
				{#if has(heading)}
					<svelte:element this={headingLevel} data-so-text={so_text?.('heading')} class={['featured-post__heading', so_o?.heading]}>{heading}</svelte:element>
				{/if}
				{#if has(lead)}<p data-so-text={so_text?.('lead')} class={['featured-post__lead', so_o?.lead]}>{lead}</p>{/if}
			</div>
		{/if}
		{#each entries as item (item.id)}
			{@const image = variant_layout !== 'text' && has(item.image)}
			{@const dated = showDate && has(item.dateLabel)}
			{@const authored = showAuthor && has(item.byline)}
			<article class={['featured-post__card', so_o?.card]}>
				{#if image}
					<div class={['featured-post__media', so_o?.frame]}>
						<SoImage image={item.image} eager={so_eager} sizes={rail ? '(min-width: 1280px) 1200px, 100vw' : '(min-width: 768px) 66vw, 100vw'} class={['featured-post__image', so_o?.cardImage]} />
					</div>
				{/if}
				<div class={['featured-post__body', so_o?.cardBody]}>
					{#if showCategories && has(item.category)}
						<p class={['featured-post__category', so_o?.cardCategory]}>
							{#if manual}<span data-so-text={so_text?.('selection.category', item.id)}>{item.category}</span>{:else}{item.category}{/if}
						</p>
					{/if}
					<svelte:element this={itemHeading} class="featured-post__heading-item">
						<SoLink link={item.pageLink} appearance="plain" class={['featured-post__title', so_o?.cardTitle]}>
							{#if manual}<span data-so-text={so_text?.('selection.title', item.id)}>{item.title}</span>{:else}{item.title}{/if}
						</SoLink>
					</svelte:element>
					{#if manual && so_editing && has(item.title) && !has(item.pageLink)}
						<p class="featured-post__note">Choose a link to show this publication on the website.</p>
					{/if}
					{#if dated || authored}
						<p class={['featured-post__meta', so_o?.cardMeta]}>
							{#if dated}
								{#if manual}
									<span data-so-text={so_text?.('selection.dateLabel', item.id)}>{item.dateLabel}</span>
								{:else if isDate(item.date)}
									<time datetime={item.date}>{item.dateLabel}</time>
								{:else}
									<span>{item.dateLabel}</span>
								{/if}
							{/if}
							{#if authored}
								{#if manual}<span data-so-text={so_text?.('selection.byline', item.id)}>{item.byline}</span>{:else}<span>{item.byline}</span>{/if}
							{/if}
						</p>
					{/if}
					{#if showExcerpt && has(item.excerpt)}
						<p class={['featured-post__text', so_o?.cardText]}>
							{#if manual}<span data-so-text={so_text?.('selection.excerpt', item.id)}>{item.excerpt}</span>{:else}{item.excerpt}{/if}
						</p>
					{/if}
					{#if has(item.pageLink) && has(readMoreLabel)}
						<span data-so-text={so_text?.('readMoreLabel')} class={['featured-post__more', so_o?.cardReadMore]} aria-hidden="true">{readMoreLabel}</span>
					{/if}
				</div>
			</article>
		{/each}
	</div>
</section>
{/if}

<style>
	.featured-post__heading-item {
		margin: 0;
		font: inherit;
		letter-spacing: inherit;
	}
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
		--featured-quiet: color-mix(in srgb, var(--so-color-on-inverse) 82%, var(--so-color-inverse));
	}

	/* The Container part. Its split is how many of twelve columns the heading rail takes beside the entry in the
	   rail layouts, from desktop up. */
	.featured-post__inner {
		--featured-rail: 4;
		display: flex;
		flex-direction: column;
		row-gap: var(--so-space-xl);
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
	:where(.featured-post--tone-inverse) .featured-post__eyebrow {
		/* On a dark ground the words take the ground's own ink. */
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
	   words when side by side. */
	.featured-post__card {
		--featured-split: 6;
		position: relative;
		isolation: isolate;
		display: flex;
		flex-direction: column;
		gap: var(--so-space-lg);
		min-width: 0;
		padding-block-start: var(--so-space-lg);
		border-block-start: 1px solid currentColor;
	}
	.featured-post__media {
		overflow: clip;
		border-radius: var(--so-radius-md);
		min-width: 0;
	}
	:where(.featured-post--shape-16-9) { --featured-ratio: 16 / 9; }
	:where(.featured-post--shape-4-3) { --featured-ratio: 4 / 3; }
	:where(.featured-post--shape-1-1) { --featured-ratio: 1; }
	:where(.featured-post--shape-3-4) { --featured-ratio: 3 / 4; }
	:where(.featured-post--shape-original) { --featured-ratio: auto; }
	:where(.featured-post__media) :global(.featured-post__image) {
		display: block;
		width: 100%;
		height: auto;
		aspect-ratio: var(--featured-ratio, 3 / 2);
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
		color: inherit;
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
		z-index: 1;
	}
	:where(.featured-post__body) :global(.featured-post__title:where(:focus-visible)) {
		outline: none;
	}
	:where(.featured-post__body) :global(.featured-post__title:where(:focus-visible))::after {
		outline: 2px solid currentColor;
		outline-offset: 2px;
	}
	/* Only in the editor, under a hand-picked title that has no destination yet. */
	.featured-post__note {
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		letter-spacing: var(--so-text-small-tracking);
		color: var(--featured-quiet);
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
		text-wrap: pretty;
	}
	.featured-post__more::after {
		content: '→';
		content: '→' / '';
		position: relative;
		inset-inline-start: 0;
		margin-inline-start: var(--so-space-xs);
	}
	.featured-post__more:where(:dir(rtl))::after,
	:global(:where(html[dir="rtl"])) .featured-post__more::after {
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

	/* Keep a readable column even at the widest picture setting on a tablet. */
	@media (min-width: 768px) {
		.featured-post__inner {
			row-gap: var(--so-space-2xl);
		}
		:where(.featured-post--beside) .featured-post__card {
			flex-direction: row;
			align-items: center;
		}
		:where(.featured-post--layout-image-right) .featured-post__card {
			flex-direction: row-reverse;
		}
		:where(.featured-post--beside) .featured-post__media {
			flex: 0 0 min(100% - 20rem - var(--so-space-lg), (100% - var(--so-space-lg)) * var(--featured-split) / 12);
		}
		:where(.featured-post--beside) .featured-post__body {
			flex: 1 1 0;
		}
	}

	/* The heading rail beside the entry from desktop up, the optional picture above the words. */
	@media (min-width: 1024px) {
		:where(.featured-post--rail) .featured-post__inner {
			flex-direction: row;
			align-items: flex-start;
			column-gap: var(--so-space-2xl);
		}
		:where(.featured-post--rail) .featured-post__intro {
			flex: 0 0 calc((100% - var(--so-space-2xl)) * var(--featured-rail) / 12);
		}
		:where(.featured-post--rail) .featured-post__card {
			flex: 1 1 0;
			min-width: 0;
		}
		:where(.featured-post--rail) .featured-post__card:where(:only-child) {
			flex-basis: 100%;
		}
	}
</style>
