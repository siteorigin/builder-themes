<script>
	/**
	 * Posts: an eyebrow, a heading and supporting copy, then a list of a collection's newest entries, each with its
	 * featured image, category, title as the link, date, author, excerpt and a Read more cue, each of those but the
	 * title shown as the placement chooses. Text only is the changelog (a mono date column, the title and summary,
	 * ruled rows); the picture layouts are ruled rows or one hairline-celled panel, never grey cards. An entry with no
	 * picture, category or author simply leaves that part out.
	 *
	 * The Builder fills `items` from the collection, category, tag and count chosen; the component only draws them, and
	 * nothing when there are none, unless `emptyText` says so. The Read more cue follows the title's link too, but is left out of the Tab order and
	 * hidden from screen readers, which hear the title's link once.
	 */
	import { has, isDate } from '../runtime/util.js';
	import SoImage from '../runtime/Image.svelte';
	import SoLink from '../runtime/Link.svelte';

			let {
		eyebrow = '',
		heading = 'Latest articles',
		headingLevel = 'h2',
		lead = '',
		emptyText = '',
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
		readMoreLabel = 'Read more',
		phoneRow = false,
		skipNewest = false,
		items = [],
		so_editing = false,
		variant_tone = 'default',
		variant_layout = 'grid',
		so_text,
		so_o = undefined,
		so_id = undefined,
		so_appear = undefined,
		so_stagger = undefined,
		class: className = ''
	} = $props();

	const entries = $derived(items.filter((item) => has(item.pageLink)).slice(skipNewest ? 1 : 0));
	/** Nothing is published yet and there are words for it: they stand where the supporting text would, which speaks of the entries. */
	const waiting = $derived(entries.length === 0 && has(emptyText));
	const pictured = $derived(variant_layout !== 'text');
	const dated = (item) => showDate && has(item.dateLabel);
	const authored = (item) => showAuthor && has(item.byline);
	/** Whether any row shows a date or byline: the text layout then keeps a date column for every row, so titles share one edge. */
	const withMeta = $derived(entries.some((item) => dated(item) || authored(item)));
</script>

<!-- A collection with no entries yet: a published page leaves the listing out, unless its heading is the page's title or
     it has words for that;
     in Edit it stays, so the placement can be found and its collection chosen. -->
{#if entries.length > 0 || waiting || so_editing || headingLevel === 'h1'}
<section
	class={[
		'posts',
		'so-section',
		`posts--tone-${variant_tone}`,
		`posts--layout-${variant_layout}`,
		withMeta && 'posts--with-meta',
		phoneRow && variant_layout === 'grid' && 'posts--phone-row',
		`posts--columns-${columns}`,
		`posts--shape-${String(imageShape).replace('/', '-')}`,
		so_o?.root,
		className
	]}
	id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}
>
	<div class={['posts__inner', so_o?.container]}>
		{#if has(eyebrow) || has(heading) || has(lead) || waiting}
			<div class={['posts__heading-column', so_o?.headingColumn]}>
				<div class={['posts__intro', so_o?.intro]}>
					{#if has(eyebrow)}<p data-so-text={so_text?.('eyebrow')} class="posts__eyebrow">{eyebrow}</p>{/if}
					{#if has(heading)}
						<svelte:element this={headingLevel} data-so-text={so_text?.('heading')} class={['posts__heading', so_o?.heading]}>{heading}</svelte:element>
					{/if}
					{#if waiting}<p data-so-text={so_text?.('emptyText')} class={['posts__lead', so_o?.lead]}>{emptyText}</p>{:else if has(lead)}<p data-so-text={so_text?.('lead')} class={['posts__lead', so_o?.lead]}>{lead}</p>{/if}
				</div>
			</div>
		{/if}
		{#if entries.length > 0}
			<div class={['posts__entries-column', so_o?.entriesColumn]}>
				<ul class={['posts__list', so_o?.list]}>
					{#each entries as item (item.id)}
						<li class={['posts__item', so_o?.entry]}>
							<article class={['posts__card', !(pictured && has(item.image)) && 'posts__card--bare', so_o?.card]}>
								{#if pictured && has(item.image)}<SoImage image={item.image} sizes={variant_layout === 'masonry' ? '(min-width: 768px) 50vw, 100vw' : 'auto, 100vw'} class={['posts__image', so_o?.cardImage]} />{/if}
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
									{#if showExcerpt && has(item.excerpt)}
										<div class="posts__text-cell">
											<p class={['posts__text', so_o?.cardText]}>{item.excerpt}</p>
										</div>
									{/if}
									{#if showReadMore && has(readMoreLabel)}
										<SoLink link={item.pageLink} appearance="text" tabindex="-1" aria-hidden="true" class={['posts__more', so_o?.cardReadMore]}>{readMoreLabel}</SoLink>
									{/if}
								</div>
							</article>
						</li>
					{/each}
				</ul>
			</div>
		{/if}
	</div>
</section>
{/if}

<style>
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
	.posts {
		align-content: center;
		padding-block: var(--so-space-section);
	}
	.posts__inner {
		--posts-heading-split: 4;
		display: grid;
		gap: var(--so-space-2xl);
		max-width: calc(var(--so-container-content) + 2 * var(--so-container-gutter));
		margin-inline: auto;
		padding-inline: var(--so-container-gutter);
	}
	.posts__heading-column,
	.posts__entries-column {
		display: contents;
	}
	.posts__intro {
		display: grid;
		align-content: start;
		justify-items: start;
		gap: var(--so-space-sm);
	}
	.posts__eyebrow {
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform);
		color: var(--so-color-muted);
	}
	:where(.posts--tone-inverse) .posts__eyebrow {
		color: var(--so-color-accent);
	}
	.posts__heading {
		max-width: 16em;
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h2-size);
		line-height: var(--so-text-h2-line-height);
		font-weight: var(--so-text-h2-weight);
		letter-spacing: var(--so-text-h2-tracking);
		text-transform: var(--so-text-h2-transform);
	}
	.posts__lead {
		max-width: 30em;
		font-family: var(--so-text-lead-family);
		font-size: var(--so-text-lead-size);
		line-height: var(--so-text-lead-line-height);
		font-weight: var(--so-text-lead-weight);
		letter-spacing: var(--so-text-lead-tracking);
		color: var(--so-color-muted);
	}
	:where(.posts--tone-inverse) .posts__lead {
		color: color-mix(in srgb, var(--so-color-on-inverse) 74%, var(--so-color-inverse));
	}
	/*
	 * Entries are ruled, not carded: hairlines in the tone's own ink (so they read on every ground), a mono column
	 * for dates and categories, and pictures drawn as small interface frames. Text only is the changelog: date and
	 * author in a mono column, the title and summary beside it.
	 */
	:where(.posts) {
		--posts-muted: var(--so-color-muted);
		--posts-rule: color-mix(in srgb, currentColor 16%, transparent);
		--posts-cols: 3;
		--posts-ratio: 3 / 2;
	}
	:where(.posts--tone-inverse) {
		--posts-muted: color-mix(in srgb, var(--so-color-on-inverse) 74%, var(--so-color-inverse));
	}
	:where(.posts--columns-2) {
		--posts-cols: 2;
	}
	:where(.posts--columns-4) {
		--posts-cols: 4;
	}
	:where(.posts--layout-standard) {
		--posts-ratio: 2 / 1;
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

	.posts__list {
		--posts-picture-split: 6;
		--posts-date-rail: 10;
		--posts-masonry-column-gap: 100;
		--posts-masonry-row-gap: 100;
		display: grid;
		min-width: 0;
	}
	.posts__item {
		min-width: 0;
	}
	.posts__card {
		position: relative;
		display: grid;
		align-content: start;
		gap: var(--so-space-md);
		min-width: 0;
	}
	.posts__body {
		display: grid;
		align-content: start;
		justify-items: start;
		gap: var(--so-space-xs);
		min-width: 0;
	}

	/* The picture: a small interface frame, cropped from its top start so UI stays readable. */
	:where(.posts__card) :global(.posts__image) {
		display: grid;
		place-items: center;
		width: 100%;
		aspect-ratio: var(--posts-ratio);
		object-fit: cover;
		object-position: top left;
		border: 1px solid var(--posts-rule);
		border-radius: var(--so-radius-md);
		background-color: var(--so-color-surface-alt);
	}

	.posts__category {
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform);
		color: var(--so-color-muted);
	}
	:where(.posts--tone-inverse) .posts__category {
		color: color-mix(in srgb, var(--so-color-on-inverse) 74%, var(--so-color-inverse));
	}
	:where(.posts__card) :global(.posts__title) {
		font-family: var(--so-text-h3-family);
		font-size: var(--so-text-h3-size);
		line-height: var(--so-text-h3-line-height);
		font-weight: var(--so-text-h3-weight);
		letter-spacing: var(--so-text-h3-tracking);
		color: inherit;
	}
	:where(.posts--layout-standard .posts__card, .posts--layout-image-left .posts__card, .posts--layout-image-right .posts__card, .posts--layout-alternating .posts__card, .posts--layout-featured .posts__item:first-child) :global(.posts__title) {
		font-size: max(var(--so-text-h3-size) * 1.3, var(--so-text-h2-size) * 0.72);
		letter-spacing: var(--so-text-h2-tracking);
	}
	.posts__text:where(:is(.posts--layout-standard, .posts--layout-image-left, .posts--layout-image-right, .posts--layout-alternating) *, .posts--layout-featured .posts__item:first-child *) {
		font-size: var(--so-text-body-size);
		line-height: var(--so-text-body-line-height);
		letter-spacing: var(--so-text-body-tracking);
	}
	/* A 44px target: the title's box pads out and the neighbours' spacing takes it back. */
	:where(.posts__card) :global(.posts__title) {
		padding-block: var(--so-space-xs);
		margin-block: calc(var(--so-space-xs) * -1);
	}
	/* The whole entry is the link: the title's box stretches over it. */
	:where(.posts__card) :global(.posts__title)::after {
		content: '';
		position: absolute;
		inset: 0;
	}
	.posts__meta {
		display: flex;
		flex-wrap: wrap;
		gap: 0 var(--so-space-sm);
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		letter-spacing: var(--so-text-eyebrow-tracking);
		font-variant-numeric: tabular-nums;
		color: var(--posts-muted);
	}
	.posts__text-cell {
		min-width: 0;
	}
	.posts__text {
		max-width: 36em;
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		letter-spacing: var(--so-text-small-tracking);
		color: var(--posts-muted);
	}
	:where(.posts__card) :global(.posts__more) {
		margin-block-start: var(--so-space-xs);
	}

	/* Hover and focus only where a click lands: the whole entry. */
	@media (hover: hover) {
		:where(.posts__card:hover) :global(.posts__title) {
			color: var(--so-surface-ink, var(--so-color-brand));
		}
	}

	/* Grid and Featured first: one hairline-celled panel, open at its last row's end. */
	:where(.posts--layout-grid, .posts--layout-featured) .posts__list {
		border-block-start: 1px solid var(--posts-rule);
		border-inline-start: 1px solid var(--posts-rule);
	}
	:where(.posts--layout-grid, .posts--layout-featured) .posts__item {
		padding: var(--so-space-lg);
		border-block-end: 1px solid var(--posts-rule);
		border-inline-end: 1px solid var(--posts-rule);
	}

	/* Grid, as one row on a phone: each entry a card nearly as wide as the screen, its picture from edge to edge so what
	   it shows can be read, and the next one in sight. */
	@media (max-width: 767.98px) {
		.posts__list:where(.posts--phone-row *) {
			grid-auto-flow: column;
			grid-auto-columns: min(84vw, 24rem);
			gap: var(--so-space-sm);
			margin-inline: calc(var(--so-container-gutter) * -1);
			/* Room for a focus ring inside the scrolling box. */
			padding: var(--so-space-xs) var(--so-container-gutter);
			border: 0;
			overflow-x: auto;
			overscroll-behavior-x: contain;
			scroll-snap-type: x proximity;
			scroll-padding-inline: var(--so-container-gutter);
			scrollbar-width: thin;
			scrollbar-color: color-mix(in srgb, currentColor 45%, transparent) transparent;
		}
		.posts__item:where(.posts--phone-row *) {
			display: grid;
			padding: 0;
			border: 1px solid var(--posts-rule);
			border-radius: var(--so-radius-lg);
			overflow: clip;
			scroll-snap-align: start;
		}
		.posts__body:where(.posts--phone-row *) {
			padding: 0 var(--so-space-md) var(--so-space-md);
		}
		.posts__body:where(.posts--phone-row .posts__card--bare *) {
			padding-block-start: var(--so-space-md);
		}
		:where(.posts--phone-row .posts__card) :global(.posts__image) {
			border: 0;
			border-block-end: 1px solid var(--posts-rule);
			border-radius: 0;
		}
		.posts__text:where(.posts--phone-row *) {
			font-size: var(--so-text-body-size);
			line-height: var(--so-text-body-line-height);
			letter-spacing: var(--so-text-body-tracking);
		}
	}
	/* Masonry: columns of cards that keep each picture's own shape. */
	:where(.posts--layout-masonry) .posts__list {
		display: block;
		column-gap: calc(var(--so-space-lg) * var(--posts-masonry-column-gap) / 100);
	}
	:where(.posts--layout-masonry) .posts__item {
		break-inside: avoid;
		margin-block-end: calc(var(--so-space-lg) * var(--posts-masonry-row-gap) / 100);
	}
	:where(.posts--layout-masonry) .posts__card {
		gap: 0;
		overflow: hidden;
		border: 1px solid var(--posts-rule);
		border-radius: var(--so-radius-lg);
		background-color: var(--so-color-surface);
		color: var(--so-color-text);
	}
	:where(.posts--layout-masonry) .posts__body {
		padding: var(--so-space-lg);
	}
	:where(.posts--layout-masonry .posts__card) :global(.posts__image) {
		aspect-ratio: auto;
		border: 0;
		border-block-end: 1px solid var(--posts-rule);
		border-radius: 0;
	}
	:where(.posts--layout-masonry .posts__card) {
		--posts-muted: var(--so-color-muted);
	}
	:where(.posts--layout-masonry .posts__card) :global(.posts__title) {
		color: var(--so-color-text);
	}
	:where(.posts--layout-masonry .posts__category) {
		color: var(--posts-muted);
	}

	/* Standard, Image left and right, Alternating: ruled rows. */
	:where(.posts--layout-standard, .posts--layout-image-left, .posts--layout-image-right, .posts--layout-alternating) .posts__item {
		padding-block: var(--so-space-xl);
	}
	:where(.posts--layout-standard, .posts--layout-image-left, .posts--layout-image-right, .posts--layout-alternating) .posts__item:where(:not(:first-child)) {
		border-block-start: 1px solid var(--posts-rule);
	}
	:where(.posts--layout-standard, .posts--layout-image-left, .posts--layout-image-right, .posts--layout-alternating) .posts__item:where(:first-child) {
		padding-block-start: 0;
	}
	:where(.posts--layout-standard, .posts--layout-image-left, .posts--layout-image-right, .posts--layout-alternating) .posts__item:where(:last-child) {
		padding-block-end: 0;
	}
	:where(.posts--layout-standard) .posts__card {
		gap: var(--so-space-lg);
	}

	/* Text only: the changelog. */
	:where(.posts--layout-text) .posts__list {
		border-block-start: 1px solid currentColor;
	}
	:where(.posts--layout-text) .posts__item {
		border-block-end: 1px solid var(--posts-rule);
	}
	:where(.posts--layout-text) .posts__card {
		padding-block: var(--so-space-lg);
		padding-inline-end: var(--so-space-2xl);
	}
	:where(.posts--layout-text) .posts__card::after {
		content: '→';
		content: '→' / '';
		position: absolute;
		inset-block-start: var(--so-space-lg);
		inset-inline-end: 0;
		color: var(--posts-muted);
	}
	:where(.posts--layout-text) .posts__card:where(:dir(rtl))::after {
		content: '←';
		content: '←' / '';
	}
	@media (hover: hover) {
		:where(.posts--layout-text) .posts__card:where(:hover)::after {
			color: var(--so-surface-ink, var(--so-color-brand));
		}
	}

	@media (min-width: 768px) {
		:where(.posts--layout-grid, .posts--layout-featured) .posts__list {
			grid-template-columns: repeat(2, minmax(0, 1fr));
		}
		:where(.posts--layout-masonry) .posts__list {
			column-count: 2;
		}
		:where(.posts--layout-image-left, .posts--layout-image-right, .posts--layout-alternating) .posts__card:where(:not(.posts__card--bare)) {
			grid-template-columns: calc((100% - var(--so-space-2xl)) * var(--posts-picture-split) / 12) minmax(0, 1fr);
			column-gap: var(--so-space-2xl);
			align-items: center;
		}
		.posts__card:where(:not(.posts__card--bare)):where(.posts--layout-image-right *, .posts--layout-alternating .posts__item:nth-child(even) *) {
			grid-template-columns: calc((100% - var(--so-space-2xl)) * (12 - var(--posts-picture-split)) / 12) minmax(0, 1fr);
		}
		:where(.posts--layout-image-right .posts__card:not(.posts__card--bare), .posts--layout-alternating .posts__item:nth-child(even) .posts__card:not(.posts__card--bare)) :global(.posts__image) {
			order: 2;
		}
		/* Featured first: the newest entry takes the whole first row, picture beside text. */
		:where(.posts--layout-featured) .posts__item:where(:first-child) {
			grid-column: 1 / -1;
			padding: var(--so-space-xl);
		}
		.posts__card:where(:not(.posts__card--bare)):where(.posts--layout-featured .posts__item:first-child *) {
			grid-template-columns: calc((100% - var(--so-space-2xl)) * (var(--posts-picture-split) + 1) / 12) minmax(0, 1fr);
			align-items: center;
		}
		/* The changelog row: dates hang in their own column at the start. A list with no date or byline on any row (guides)
		   is one reading column: category, title and excerpt together. */
		:where(.posts--layout-text.posts--with-meta) .posts__body {
			grid-template-columns: calc(var(--posts-date-rail) * 1rem) minmax(0, 1fr);
			column-gap: var(--so-space-lg);
		}
		:where(.posts--layout-text.posts--with-meta) .posts__body > * {
			grid-column: 2;
		}
		:where(.posts--layout-text) .posts__meta {
			grid-column: 1;
			grid-row: 1 / span 5;
			flex-direction: column;
			gap: var(--so-space-2xs);
		}
	}
	/* Two columns on a tablet: an odd last entry takes the whole row, its picture beside its text, rather than sit beside
	   an empty, half-ruled cell. */
	@media (min-width: 768px) and (max-width: 1023.98px) {
		:where(.posts--layout-grid) .posts__item:where(:nth-child(2n + 1):last-child) {
			grid-column: 1 / -1;
		}
		.posts__card:where(:not(.posts__card--bare)):where(.posts--layout-grid .posts__item:nth-child(2n + 1):last-child *) {
			grid-template-columns: calc((100% - var(--so-space-xl)) * (var(--posts-picture-split) - 1) / 12) minmax(0, 1fr);
			column-gap: var(--so-space-xl);
			align-items: start;
		}
	}
	@media (min-width: 1024px) {
		:where(.posts--layout-grid, .posts--layout-featured) .posts__list {
			grid-template-columns: repeat(var(--posts-cols), minmax(0, 1fr));
		}
		:where(.posts--layout-masonry) .posts__list {
			column-count: var(--posts-cols);
		}
		/* A heading rail beside the list, for the layouts that are one long column. */
		.posts__inner:where(.posts--layout-text *, .posts--layout-standard *) {
			--posts-columns: max(2, var(--so-grid-columns));
			--posts-rail: round(max(1, min(var(--posts-columns) - 1, var(--posts-columns) * var(--posts-heading-split) / 12)), 1);
			grid-template-columns: repeat(var(--posts-columns), minmax(0, 1fr));
			column-gap: var(--so-grid-gutter);
			align-items: start;
		}
		.posts__heading-column:where(.posts--layout-text *, .posts--layout-standard *) {
			display: block;
			min-width: 0;
			grid-column: 1 / span var(--posts-rail);
		}
		.posts__entries-column:where(.posts--layout-text *, .posts--layout-standard *) {
			display: block;
			min-width: 0;
			grid-column: calc(var(--posts-rail) + 1) / -1;
		}
		/* With no heading there is no rail: the list starts on the section's start edge, at the same measure. */
		.posts__entries-column:where(.posts--layout-text *, .posts--layout-standard *):where(:first-child) {
			grid-column: 1 / -1;
		}
		:where(.posts--layout-text .posts__entries-column:first-child, .posts--layout-standard .posts__entries-column:first-child) .posts__list {
			max-width: 50rem;
		}
	}
	@media (max-width: 767.98px) {
		:where(.posts--layout-text) .posts__body {
			gap: var(--so-space-xs);
		}
		:where(.posts--layout-text) .posts__meta {
			order: -1;
		}
	}

	/* Opening a page, the heading is the page's title, at the size every other page's title takes. */
	.posts__heading:where(h1) {
		font-family: var(--so-text-h1-family);
		font-size: var(--so-text-h1-size);
		line-height: var(--so-text-h1-line-height);
		font-weight: var(--so-text-h1-weight);
		letter-spacing: var(--so-text-h1-tracking);
	}

	/* Text rows carry the page by themselves, so their words are a size up from a card's. */
	:where(.posts--layout-text .posts__card) :global(.posts__title) {
		font-size: calc(var(--so-text-h3-size) * 1.2);
	}
	.posts__text:where(.posts--layout-text *) {
		font-size: var(--so-text-body-size);
		line-height: var(--so-text-body-line-height);
	}

	/* In the layouts with a picture at the side, a post without one sets its title on one side and its text on the other. */
	@media (min-width: 768px) {
		.posts__body:where(:is(.posts--layout-image-left, .posts--layout-image-right, .posts--layout-alternating) .posts__card--bare *) {
			grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);
			column-gap: var(--so-space-2xl);
		}
		.posts__category:where(:is(.posts--layout-image-left, .posts--layout-image-right, .posts--layout-alternating) .posts__card--bare *) {
			grid-column: 1 / -1;
		}
		:where(:is(.posts--layout-image-left, .posts--layout-image-right, .posts--layout-alternating) .posts__card--bare) :global(.posts__title) {
			grid-area: 2 / 1;
		}
		.posts__meta:where(:is(.posts--layout-image-left, .posts--layout-image-right, .posts--layout-alternating) .posts__card--bare *) {
			grid-area: 3 / 1;
		}
		.posts__text:where(:is(.posts--layout-image-left, .posts--layout-image-right, .posts--layout-alternating) .posts__card--bare *) {
			grid-area: 2 / 2;
		}
		:where(:is(.posts--layout-image-left, .posts--layout-image-right, .posts--layout-alternating) .posts__card--bare) :global(.posts__more) {
			grid-area: 3 / 2;
		}
	}
	/* Exactly four in a grid are two rows of two, never three and a lonely fourth. */
	@media (min-width: 1024px) {
		.posts__list:where(.posts--layout-grid:not(.posts--columns-4) *):where(:has(> :nth-child(4):last-child)) {
			grid-template-columns: repeat(2, minmax(0, 1fr));
		}
	}
</style>
