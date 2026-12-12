<script>
	/**
	 * Posts, as a ruled run of notes (a café's seasonal notes, a truck's news): the section head, then
	 * entries that each begin under a dotted rule like a line on a menu. An entry is its picture on a paper mat, the
	 * category in small capitals, the title as the link in the display face, a date in tabular figures with the author,
	 * the excerpt and, when chosen, a Read more cue. The layouts are a column, rows with the picture on either side
	 * or alternating, a grid, a masonry of the pictures' own shapes, a first entry set wide, and a contents list of
	 * text alone with the date in a rail.
	 *
	 * The Builder fills `items` from the collection, category, tag and count chosen; the component only draws them. With
	 * none, the whole section is left out of the page, its heading too, unless that heading is the page's title; the
	 * editor still shows it. The Read more cue follows the title's link too, but is left out of the Tab order and
	 * hidden from screen readers, which hear the title's link once.
	 */
	import { has, isDate } from '../runtime/util.js';
	import SoImage from '../runtime/Image.svelte';
	import SoLink from '../runtime/Link.svelte';

	let {
		eyebrow = '',
		heading = 'Latest notes',
		headingLevel = 'h2',
		lead = '',
		collection = '',
		category = '',
		tag = '',
		count = 3,
		columns = '3',
		imageShape = 'auto',
		showExcerpt = true,
		showDate = true,
		showAuthor = true,
		showCategories = true,
		showReadMore = false,
		readMoreLabel = 'Read the note',
		items = [],
		variant_tone = 'default',
		variant_layout = 'grid',
		so_editing = false,
		so_text,
		so_o = undefined,
		so_id = undefined,
		so_appear = undefined,
		so_stagger = undefined,
		class: className = ''
	} = $props();

	const entries = $derived(items.filter((item) => has(item.pageLink)));
	const pictured = $derived(variant_layout !== 'text');
	const picture = (item) => pictured && has(item.image);
	const dated = (item) => showDate && has(item.dateLabel);
	const authored = (item) => showAuthor && has(item.byline);
</script>

{#if entries.length > 0 || so_editing || headingLevel === 'h1'}
	<section
		class={[
			'posts',
			'so-section',
			`posts--tone-${variant_tone}`,
			`posts--layout-${variant_layout}`,
			`posts--columns-${columns}`,
			`posts--shape-${String(imageShape).replace('/', '-')}`,
			so_o?.root,
			className
		]}
		id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}
	>
		<div class={['posts__inner', so_o?.container]}>
			{#if has(eyebrow)}<p data-so-text={so_text?.('eyebrow')} class="posts__eyebrow">{eyebrow}</p>{/if}
			{#if has(heading)}
				<svelte:element this={headingLevel} data-so-text={so_text?.('heading')} class={['posts__heading', so_o?.heading]}>{heading}</svelte:element>
			{/if}
			{#if has(lead)}<p data-so-text={so_text?.('lead')} class={['posts__lead', so_o?.lead]}>{lead}</p>{/if}
			{#if entries.length > 0}
				<ul class={['posts__list', so_o?.list]}>
					{#each entries as item (item.id)}
						<li class="posts__item">
							<article class={['posts__card', picture(item) && 'posts__card--pictured', so_o?.card]}>
								{#if picture(item)}<SoImage image={item.image} sizes="auto, 100vw" class={['posts__image', so_o?.cardImage]} />{/if}
								<div class={['posts__body', so_o?.cardBody]}>
									{#if showCategories && has(item.category)}<p class={['posts__category', so_o?.cardCategory]}>{item.category}</p>{/if}
									<SoLink link={item.pageLink} appearance="plain" class={['posts__title', so_o?.cardTitle]}>{item.title}</SoLink>
									{#if dated(item) || authored(item)}
										<p class={['posts__meta', so_o?.cardMeta]}>
											{#if dated(item)}
												{#if isDate(item.date)}<time datetime={item.date}>{item.dateLabel}</time>{:else}<span>{item.dateLabel}</span>{/if}
											{/if}
											{#if authored(item)}<span>{item.byline}</span>{/if}
										</p>
									{/if}
									{#if showExcerpt && has(item.excerpt)}<p class={['posts__text', so_o?.cardText]}>{item.excerpt}</p>{/if}
									{#if showReadMore && has(readMoreLabel)}
										<SoLink link={item.pageLink} appearance="text" tabindex="-1" aria-hidden="true" class={['posts__more', so_o?.cardReadMore]}>{readMoreLabel}</SoLink>
									{/if}
								</div>
							</article>
						</li>
					{/each}
				</ul>
			{/if}
		</div>
	</section>
{/if}

<style>
	/* Each tone paints its ground from the core tokens, at no specificity. */
	:where(.posts--tone-default) {
		background-color: var(--so-color-background);
		color: var(--so-color-text);
	}
	:where(.posts--tone-muted) {
		background-color: var(--so-color-surface-alt);
		color: var(--so-color-text);
	}
	:where(.posts--tone-inverse) {
		background-color: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
	}

	/* The picture's shape and the grid's columns, set by the options: wide for the standard column, 3:2 elsewhere. */
	:where(.posts) {
		--posts-ratio: 3 / 2;
		--posts-cols: 3;
	}
	:where(.posts--layout-standard) {
		--posts-ratio: 16 / 9;
	}
	:where(.posts--shape-16-9) {
		--posts-ratio: 16 / 9;
	}
	:where(.posts--shape-3-2) {
		--posts-ratio: 3 / 2;
	}
	:where(.posts--shape-4-3) {
		--posts-ratio: 4 / 3;
	}
	:where(.posts--shape-1-1) {
		--posts-ratio: 1 / 1;
	}
	:where(.posts--shape-3-4) {
		--posts-ratio: 3 / 4;
	}
	:where(.posts--layout-masonry) {
		--posts-ratio: auto;
	}
	:where(.posts--columns-2) {
		--posts-cols: 2;
	}
	:where(.posts--columns-3) {
		--posts-cols: 3;
	}
	:where(.posts--columns-4) {
		--posts-cols: 4;
	}

	.posts {
		align-content: center;
		padding-block: var(--so-space-section);
	}
	.posts__inner {
		width: 100%;
		max-width: calc(var(--so-container-content) + 2 * var(--so-container-gutter));
		margin-inline: auto;
		padding-inline: var(--so-container-gutter);
	}
	.posts__eyebrow {
		margin-block-end: var(--so-space-xs);
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform);
		color: var(--so-surface-ink, var(--so-color-brand));
	}
	.posts__heading {
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h2-size);
		line-height: var(--so-text-h2-line-height);
		font-weight: var(--so-text-h2-weight);
		letter-spacing: var(--so-text-h2-tracking);
	}
	.posts__lead {
		max-inline-size: 34em;
		margin-block-start: var(--so-space-xs);
		color: var(--so-color-muted);
		text-wrap: balance;
	}
	:where(.posts--tone-inverse) .posts__lead {
		color: color-mix(in srgb, currentColor 78%, transparent);
	}
	:where(.posts__eyebrow, .posts__heading, .posts__lead) ~ .posts__list {
		margin-block-start: var(--so-space-2xl);
	}

	/* The list: one column on a phone; the layouts below set the rest from tablet up. */
	.posts__list {
		--posts-split: 5;
		--posts-thumbnail-scale: 100;
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		gap: var(--so-space-xl);
	}
	:where(.posts--layout-standard .posts__list) {
		max-inline-size: 46rem;
	}
	@media (min-width: 640px) {
		:where(.posts--layout-grid, .posts--layout-featured) .posts__list {
			grid-template-columns: repeat(2, minmax(0, 1fr));
		}
		:where(.posts--layout-masonry) .posts__list {
			display: block;
			columns: 2;
			column-gap: var(--so-space-xl);
		}
		:where(.posts--layout-masonry .posts__item) {
			break-inside: avoid;
			margin-block-end: var(--so-space-xl);
		}
	}
	@media (min-width: 1024px) {
		:where(.posts--layout-grid, .posts--layout-featured) .posts__list {
			grid-template-columns: repeat(var(--posts-cols), minmax(0, 1fr));
		}
		:where(.posts--layout-masonry) .posts__list {
			columns: var(--posts-cols);
		}
	}
	:where(.posts--layout-featured .posts__item:first-child) {
		grid-column: 1 / -1;
	}

	/* An entry: a dotted rule, then its picture and text. */
	.posts__item {
		min-width: 0;
	}
	:where(.posts__card) {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		align-content: start;
		gap: var(--so-space-md);
		padding-block-start: var(--so-space-lg);
		border-block-start: 1px dotted color-mix(in srgb, currentColor 40%, transparent);
	}
	:where(.posts) :global(.posts__image) {
		inline-size: 100%;
		aspect-ratio: var(--posts-ratio);
		padding: var(--so-space-mat, var(--so-space-xs));
		background: var(--so-color-surface);
		border: min(1px, var(--so-space-mat, 1px)) solid var(--so-color-border);
		border-radius: var(--so-radius-sm);
		object-fit: cover;
	}
	:where(.posts--tone-inverse) :global(.posts__image) {
		background: color-mix(in srgb, currentColor 6%, transparent);
		border-color: color-mix(in srgb, currentColor 22%, transparent);
	}

	/* On a phone a pictured grid entry is a row: a small matted picture at the start, its words beside it, so a run of
	   four entries is a list to scan, not four screens of pictures. */
	@media (max-width: 639.98px) {
		:where(.posts--layout-grid .posts__card--pictured) {
			grid-template-columns: calc(7.5rem * var(--posts-thumbnail-scale) / 100) minmax(0, 1fr);
			column-gap: var(--so-space-md);
			align-items: start;
		}
		:where(.posts--layout-grid .posts__card--pictured) :global(.posts__image) {
			aspect-ratio: 1;
		}
	}

	/* Rows: the picture takes its share of twelve columns beside the text (the first entry of Featured first too), on
	   either side, or alternating. Every row takes the same share, which the list sets. */
	@media (min-width: 768px) {
		:where(.posts--layout-image-left .posts__card, .posts--layout-image-right .posts__card, .posts--layout-alternating .posts__card, .posts--layout-featured .posts__item:first-child .posts__card) {
			grid-template-columns: repeat(12, minmax(0, 1fr));
			column-gap: var(--so-space-xl);
			align-items: center;
		}
		:where(.posts--layout-image-left .posts__card--pictured, .posts--layout-image-right .posts__card--pictured, .posts--layout-alternating .posts__card--pictured, .posts--layout-featured .posts__item:first-child .posts__card--pictured) > .posts__body {
			grid-column: calc(var(--posts-split) + 1) / -1;
			grid-row: 1;
		}
		:where(.posts--layout-image-left .posts__card, .posts--layout-image-right .posts__card, .posts--layout-alternating .posts__card, .posts--layout-featured .posts__item:first-child .posts__card):not(:where(.posts__card--pictured)) > .posts__body {
			grid-column: 1 / -1;
		}
		:where(.posts--layout-image-left, .posts--layout-image-right, .posts--layout-alternating) :global(.posts__image),
		:where(.posts--layout-featured .posts__item:first-child) :global(.posts__image) {
			grid-column: 1 / calc(var(--posts-split) + 1);
			grid-row: 1;
		}
		:where(.posts--layout-image-right .posts__card--pictured, .posts--layout-alternating .posts__item:nth-child(even) .posts__card--pictured) > .posts__body {
			grid-column: 1 / calc(13 - var(--posts-split));
		}
		:where(.posts--layout-image-right, .posts--layout-alternating .posts__item:nth-child(even)) :global(.posts__image) {
			grid-column: calc(13 - var(--posts-split)) / -1;
		}
	}

	/* Text only: a contents list, the date and author in a rail beside category, title and excerpt. */
	@media (min-width: 768px) {
		:where(.posts--layout-text) .posts__meta {
			flex-direction: column;
			grid-column: 1;
			grid-row: 1 / span 4;
		}
		:where(.posts--layout-text .posts__meta > * + *)::before {
			content: none;
		}
		:where(.posts--layout-text) :is(.posts__category, .posts__text) {
			grid-column: 2;
		}
		:where(.posts--layout-text) :global(.posts__title),
		:where(.posts--layout-text) :global(.posts__more) {
			grid-column: 2;
		}
	}
	:where(.posts--layout-text) .posts__list {
		gap: 0;
	}
	:where(.posts--layout-text .posts__card) {
		padding-block: var(--so-space-lg);
	}

	.posts__body {
		display: flex;
		flex-direction: column;
		align-items: flex-start;
		gap: var(--so-space-xs);
		min-width: 0;
	}
	@media (min-width: 768px) {
		:where(.posts--layout-text) .posts__body {
			display: grid;
			grid-template-columns: 12rem minmax(0, 1fr);
			justify-items: start;
			align-items: stretch;
		}
	}
	.posts__category {
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform);
		color: var(--so-surface-ink, var(--so-color-brand));
	}
	:where(.posts) :global(.posts__title) {
		display: block;
		min-block-size: 2.75rem;
		align-content: center;
		font-family: var(--so-text-h3-family);
		font-size: var(--so-text-h3-size);
		line-height: var(--so-text-h3-line-height);
		font-weight: var(--so-text-h3-weight);
		letter-spacing: var(--so-text-h3-tracking);
		text-wrap: balance;
	}
	:where(.posts--layout-featured .posts__item:first-child) :global(.posts__title) {
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h2-size);
		line-height: var(--so-text-h2-line-height);
		font-weight: var(--so-text-h2-weight);
		letter-spacing: var(--so-text-h2-tracking);
	}
	.posts__meta {
		display: flex;
		flex-wrap: wrap;
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		font-variant-numeric: tabular-nums;
		color: var(--so-color-muted);
	}
	:where(.posts--tone-inverse) .posts__meta {
		color: color-mix(in srgb, currentColor 78%, transparent);
	}
	.posts__meta > :where(* + *)::before {
		content: '\00b7' / '';
		margin-inline: var(--so-space-xs);
	}
	.posts__text {
		max-inline-size: 34em;
		font-size: var(--so-text-body-size);
	}
	:where(.posts) :global(.posts__more) {
		display: inline-flex;
		align-items: center;
		min-block-size: 2.75rem;
		padding-inline: 0;
	}
</style>
