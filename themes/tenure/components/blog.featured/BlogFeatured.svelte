<script>
	/**
	 * The lead insight: one entry of a collection shown large. Its picture stands beside or above its
	 * words, which hang from an ink rule: the topic as an eyebrow, a serif headline, the date and author
	 * in small tabular figures, and the excerpt. Without a picture the words take the whole width, the headline beside
	 * the excerpt. The whole entry is one link (the headline's, stretched over it); hover turns the headline the brand colour.
	 *
	 * The Builder fills the feed. An owner can also choose particular reading in place of it. In either case
	 * each article needs a destination and a title, and has just one link, the headline.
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
		showExcerpt = true,
		showDate = true,
		showAuthor = true,
		showCategories = true,
		showPictures = true,
		handpicked = false,
		selection = [],
		emptyText = '',
		so_editing,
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

	const entries = $derived(((handpicked ? selection : items) ?? []).filter((item) => has(item.pageLink) && has(item.title)).slice(0, 1));
	const empty = $derived(!so_editing && !entries.length && !has(emptyText));
	const itemHeading = $derived.by(() => {
		const level = Number(/^h([1-6])$/.exec(headingLevel)?.[1] ?? 2);
		return `h${Math.min(has(heading) ? level + 1 : level, 6)}`;
	});
	const pictured = (item) => showPictures && variant_layout !== 'letter' && has(item.image);
	const dated = (item) => showDate && has(item.dateLabel);
	const authored = (item) => showAuthor && has(item.byline);
	// A clock range in the text ("16:30–17:30", in any digits, a word written onto it or not) reads from its start time
	// whichever way the page runs: in right-to-left prose the Unicode bidi rules would otherwise show its end time first.
	const CLOCK_RANGE = /(?<![\p{N}:])(\p{Nd}{1,2}:\p{Nd}{2}[ \t\u00a0\u202f]*[–—-][ \t\u00a0\u202f]*\p{Nd}{1,2}:\p{Nd}{2})(?![\p{N}:])/u;
</script>

{#snippet prose(copy)}{#if CLOCK_RANGE.test(copy)}{#each String(copy).split(CLOCK_RANGE) as part, i (i)}{#if i % 2}<bdo dir="ltr">{part}</bdo>{:else}{part}{/if}{/each}{:else}{copy}{/if}{/snippet}

<section
	class={['featured-post', !empty && 'so-section', !empty && `featured-post--tone-${variant_tone}`, `featured-post--layout-${variant_layout}`, so_o?.root, className]}
	hidden={empty} id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}
>
	<div class={['featured-post__inner', so_o?.container]}>
		{#if has(eyebrow)}<p data-so-text={so_text?.('eyebrow')} class={['featured-post__eyebrow', so_o?.eyebrow]}>{eyebrow}</p>{/if}
		{#if has(heading)}
			<svelte:element this={headingLevel} data-so-text={so_text?.('heading')} class={['featured-post__heading', so_o?.heading]}>{heading}</svelte:element>
		{/if}
		{#if has(lead)}<p data-so-text={so_text?.('lead')} class={['featured-post__lead', so_o?.lead]}>{@render prose(lead)}</p>{/if}
		{#each entries as item (item.id)}
			<article class={['featured-post__card', pictured(item) ? 'featured-post__card--pictured' : 'featured-post__card--bare', so_o?.card]}>
				{#if pictured(item)}
					<div class={['featured-post__frame', so_o?.frame]}>
						<SoImage image={item.image} sizes="auto, 100vw" class={['featured-post__image', so_o?.cardImage]} />
					</div>
				{/if}
				<div class={['featured-post__body', so_o?.cardBody]}>
					{#if showCategories && has(item.category)}<p class={['featured-post__category', so_o?.cardCategory]}>{item.category}</p>{/if}
					<svelte:element this={itemHeading} class={['featured-post__title-heading', so_o?.cardTitle]}>
						<SoLink link={item.pageLink} appearance="plain" class="featured-post__title">{item.title}</SoLink>
					</svelte:element>
					{#if dated(item) || authored(item)}
						<p class={['featured-post__meta', so_o?.cardMeta]}>
							{#if dated(item)}
								{#if isDate(item.date)}<time class="featured-post__date" datetime={item.date}>{item.dateLabel}</time>{:else}<span class="featured-post__date">{item.dateLabel}</span>{/if}
							{/if}
							{#if authored(item)}<span class="featured-post__author">{item.byline}</span>{/if}
						</p>
					{/if}
					{#if showExcerpt && has(item.excerpt)}<p class={['featured-post__text', so_o?.cardText]}>{@render prose(item.excerpt)}</p>{/if}
				</div>
			</article>
		{:else}
			{#if has(emptyText)}
				<p class={['featured-post__empty', so_o?.message]} data-so-text={so_text?.('emptyText')}>{emptyText}</p>
			{/if}
		{/each}
	</div>
</section>

<style>
	/* The ground's colours, weightless, so each tone below overrides them. */
	:where(.featured-post) {
		--featured-rule: var(--so-color-text);
		--featured-mark: var(--so-color-brand);
		--featured-soft: var(--so-color-muted);
		--featured-hover: var(--so-color-brand);
	}
	.featured-post {
		container: reading / inline-size;
		overflow-wrap: anywhere;
		align-content: center;
		padding-block: var(--so-space-section);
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
		--featured-rule: currentColor;
		--featured-mark: var(--so-color-accent);
		--featured-soft: color-mix(in srgb, var(--so-color-on-inverse) 80%, var(--so-color-inverse));
		--featured-hover: var(--so-color-accent);
		background-color: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
	}

	.featured-post:where([hidden]) {
		display: none;
	}
	.featured-post__card:where(:has(:global(.featured-post__title:focus-visible))) {
		outline: 2px solid var(--so-surface-ink, var(--so-color-focus));
		outline-offset: var(--so-space-2xs);
	}
	:where(.featured-post__body) :global(.featured-post__title:where(:focus-visible)) {
		outline: none;
	}
	.featured-post__empty {
		margin-block: var(--so-space-md) 0;
		padding-block-start: var(--so-space-md);
		border-block-start: 1px solid currentColor;
		font-family: var(--so-text-body-family);
		font-size: var(--so-text-body-size);
		line-height: var(--so-text-body-line-height);
	}
	.featured-post__lead:where(:first-child) {
		margin-block-start: 0;
	}
	.featured-post__inner {
		display: flex;
		flex-direction: column;
		width: 100%;
		max-width: calc(var(--so-container-content) + 2 * var(--so-container-gutter));
		margin-inline: auto;
		padding-inline: var(--so-container-gutter);
	}
	.featured-post__eyebrow {
		margin-block-end: var(--so-space-xs);
		color: var(--featured-mark);
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		font-weight: var(--so-text-eyebrow-weight);
		line-height: var(--so-text-eyebrow-line-height);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform);
	}
	.featured-post__heading {
		max-width: 18em;
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h2-size);
		font-weight: var(--so-text-h2-weight);
		line-height: var(--so-text-h2-line-height);
		letter-spacing: var(--so-text-h2-tracking);
	}
	.featured-post__lead {
		max-width: 34em;
		margin-block-start: var(--so-space-md);
		font-family: var(--so-text-lead-family);
		font-size: var(--so-text-lead-size);
		font-weight: var(--so-text-lead-weight);
		line-height: var(--so-text-lead-line-height);
		letter-spacing: var(--so-text-lead-tracking);
	}

	/* The entry: picture and words, the headline's link stretched over both. */
	.featured-post__card {
		--featured-split: 7;
		position: relative;
		display: flex;
		flex-direction: column;
		row-gap: var(--so-space-lg);
	}
	:where(.featured-post__eyebrow, .featured-post__heading, .featured-post__lead) + .featured-post__card {
		margin-block-start: var(--so-space-2xl);
	}
	.featured-post__frame {
		min-width: 0;
		overflow: hidden;
		border-radius: var(--so-radius-sm);
	}
	:where(.featured-post__frame) :global(.featured-post__image) {
		display: block;
		width: 100%;
		height: auto;
		aspect-ratio: 3 / 2;
		object-fit: cover;
		border-radius: var(--so-radius-sm);
	}
	:where(.featured-post--layout-standard .featured-post__card) :global(.featured-post__image) {
		aspect-ratio: 2 / 1;
	}
	.featured-post__body {
		display: flex;
		flex-direction: column;
		align-items: flex-start;
		min-width: 0;
		padding-block-start: var(--so-space-md);
		border-block-start: 1px solid var(--featured-rule);
	}
	.featured-post__category {
		margin-block-end: var(--so-space-xs);
		color: var(--featured-mark);
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		font-weight: var(--so-text-eyebrow-weight);
		line-height: var(--so-text-eyebrow-line-height);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform);
	}
	.featured-post__title-heading {
		min-width: 0;
		max-width: min(100%, 16em);
		color: inherit;
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h2-size);
		font-weight: var(--so-text-h2-weight);
		line-height: var(--so-text-h2-line-height);
		letter-spacing: var(--so-text-h2-tracking);
	}
	:where(.featured-post__body) :global(.featured-post__title) {
		--title-inset: max(0px, (2.75rem - 1lh) / 2);
		display: inline-block;
		vertical-align: top;
		min-height: 2.75rem;
		min-width: 2.75rem;
		max-width: 100%;
		margin-block: calc(-1 * var(--title-inset));
		padding-block: var(--title-inset);
		color: inherit;
		text-decoration-thickness: max(1px, 0.05em);
		text-underline-offset: 0.16em;
	}
	:where(.featured-post__body) :global(.featured-post__title::before) {
		content: '';
		position: absolute;
		inset: 0;
	}
	/* The arrow is a box of its own, so the hover underline stays on the words. It counts no width, so it keeps to the
	   last word's line, and draws in the room the title keeps at its end. */
	:where(.featured-post__body) :global(.featured-post__title) {
		/* The arrow's indent and glyph (1.25em) at its 0.75em size. */
		padding-inline-end: calc(1.25em * 0.75);
	}
	:where(.featured-post__body) :global(.featured-post__title::after) {
		content: '\2192' / '';
		display: inline-block;
		contain: inline-size;
		white-space: nowrap;
		text-indent: 0.25em;
		color: var(--featured-mark);
		font-family: var(--so-text-small-family);
		font-size: 0.75em;
	}
	:where(.featured-post__body:dir(rtl)) :global(.featured-post__title::after) {
		content: '\2190' / '';
	}
	@media (prefers-reduced-motion: no-preference) {
		:where(.featured-post__body) :global(.featured-post__title) {
			transition: color 150ms cubic-bezier(0.2, 0, 0, 1);
		}
	}
	@media (hover: hover) {
		:where(.featured-post__card:hover) :global(.featured-post__title) {
			color: var(--featured-hover);
			text-decoration: underline;
		}
	}
	.featured-post__meta {
		display: flex;
		flex-wrap: wrap;
		column-gap: var(--so-space-md);
		margin-block-start: var(--so-space-md);
		color: var(--featured-soft);
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		font-weight: var(--so-text-small-weight);
		line-height: var(--so-text-small-line-height);
		letter-spacing: var(--so-text-small-tracking);
		font-variant-numeric: tabular-nums;
	}
	.featured-post__text {
		max-width: 32em;
		margin-block-start: var(--so-space-md);
		font-family: var(--so-text-body-family);
		font-size: var(--so-text-body-size);
		font-weight: var(--so-text-body-weight);
		line-height: var(--so-text-body-line-height);
		letter-spacing: var(--so-text-body-tracking);
	}

	@container reading (min-width: 48rem) {
		/* The picture takes its share of twelve beside the words, a gutter apart. */
		:where(.featured-post--layout-image-left, .featured-post--layout-image-right) .featured-post__card:where(.featured-post__card--pictured) {
			flex-direction: row;
			align-items: flex-start;
			column-gap: var(--so-grid-gutter);
		}
		:where(.featured-post--layout-image-right) .featured-post__card:where(.featured-post__card--pictured) {
			flex-direction: row-reverse;
		}
		:where(.featured-post--layout-image-left, .featured-post--layout-image-right) .featured-post__frame {
			flex: 0 0 calc((100% - var(--so-grid-gutter)) * var(--featured-split) / 12);
			min-width: 0;
		}
		:where(.featured-post__card--pictured) .featured-post__body {
			flex: 1 1 0;
		}
	}
	@container reading (min-width: 64rem) {
		/* A picture above the headline or no picture: the headline at the start, the date and excerpt beside it. */
		:where(.featured-post--layout-standard, .featured-post__card--bare) .featured-post__body {
			display: grid;
			grid-template-columns: minmax(0, 7fr) minmax(0, 5fr);
			grid-template-areas: 'category category' 'title meta' 'title text' 'title rest';
			grid-template-rows: auto auto auto 1fr;
			column-gap: var(--so-grid-gutter);
			align-items: start;
		}
		.featured-post__body:where(:not(:has(.featured-post__text, .featured-post__meta))) {
			display: flex;
		}
		:where(.featured-post--layout-standard, .featured-post__card--bare) .featured-post__category {
			grid-area: category;
		}
		:where(.featured-post--layout-standard, .featured-post__card--bare) .featured-post__title-heading {
			grid-area: title;
		}
		:where(.featured-post--layout-standard, .featured-post__card--bare) .featured-post__meta {
			grid-area: meta;
			margin-block-start: 0.6em;
		}
		:where(.featured-post--layout-standard, .featured-post__card--bare) .featured-post__text {
			grid-area: text;
		}
	}

	/* A letter hangs from a pair of rules, with the standfirst in the voice of the writer. */
	:where(.featured-post--layout-letter) .featured-post__body {
		max-width: var(--so-container-reading);
		margin-inline: auto;
		display: flex;
		flex-direction: column;
		align-items: flex-start;
		border-block-end: 1px solid var(--featured-rule);
		padding-block: var(--so-space-xl);
	}
	:where(.featured-post--layout-letter) .featured-post__text {
		margin-block-start: var(--so-space-lg);
		font-family: var(--so-text-h3-family);
		font-size: var(--so-text-h3-size);
		font-weight: var(--so-text-h3-weight);
		line-height: var(--so-text-h3-line-height);
		letter-spacing: var(--so-text-h3-tracking);
		font-style: italic;
	}
	:where(.featured-post--layout-letter) .featured-post__meta {
		order: 1;
		margin-block-start: var(--so-space-lg);
	}
	:where(.featured-post--layout-letter) .featured-post__title-heading:where(:only-child) {
		max-width: 100%;
	}
</style>
