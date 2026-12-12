<script>
	/**
	 * A list of a collection's newest entries at a calm, editorial rhythm: each a picture, category, title as the link,
	 * date, author, excerpt and an optional Read more cue. Layouts: a grid of two to four columns, a single standard
	 * column, rows with the picture on either side or alternating, a featured first entry above a grid, a masonry flow
	 * and a text-only list. The picture's shape is the Image shape option.
	 *
	 * The Builder fills `items` from the collection, category, tag and count chosen; the component only draws them, and
	 * nothing when there are none. The Read more cue follows the title's link too, but is left out of the Tab order and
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
		items = [],
		variant_tone = 'default',
		variant_layout = 'grid',
		so_text,
		so_o = undefined,
		so_id = undefined,
		so_appear = undefined,
		so_stagger = undefined,
		class: className = ''
	} = $props();

	const entries = $derived(items.filter((item) => has(item.pageLink)));
	const pictured = $derived(variant_layout !== 'text');
	const dated = (item) => showDate && has(item.dateLabel);
	const authored = (item) => showAuthor && has(item.byline);
</script>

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
	<div class={['posts__inner', 'so-container', so_o?.container]}>
		{#if has(eyebrow) || has(heading) || has(lead)}
			<div class={['posts__intro', so_o?.intro]}>
				{#if has(eyebrow)}<p data-so-text={so_text?.('eyebrow')} class="posts__eyebrow">{eyebrow}</p>{/if}
				{#if has(heading)}
					<svelte:element this={headingLevel} data-so-text={so_text?.('heading')} class={['posts__heading', so_o?.heading]}>{heading}</svelte:element>
				{/if}
				{#if has(lead)}<p data-so-text={so_text?.('lead')} class={['posts__lead', so_o?.lead]}>{lead}</p>{/if}
			</div>
		{/if}
		{#if entries.length > 0}
			<ul class={['posts__list', so_o?.list]}>
				{#each entries as item (item.id)}
					<li class="posts__item">
						<article class={['posts__card', so_o?.card]}>
							{#if pictured && has(item.image)}<SoImage image={item.image} sizes="auto, 100vw" class={['posts__image', so_o?.cardImage]} />{/if}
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

<style>
	/* Each tone paints its ground; the quiet text, hairline and panel ground follow it. */
	:where(.posts) {
		--sx-quiet: var(--so-color-muted);
		--sx-rule: var(--so-color-border);
		--sx-panel: var(--so-color-surface);
	}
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
		--sx-quiet: color-mix(in srgb, var(--so-color-on-inverse) 80%, var(--so-color-inverse));
		--sx-rule: color-mix(in srgb, var(--so-color-on-inverse) 22%, transparent);
		--sx-panel: color-mix(in srgb, var(--so-color-on-inverse) 7%, transparent);
	}
	.posts {
		align-content: center;
		padding-block: var(--so-space-section);
	}

	/* The intro: a sentence-case eyebrow, a modest heading, one orienting sentence. */
	.posts__intro {
		display: grid;
		gap: var(--so-space-xs);
		max-width: 40rem;
		margin-block-end: var(--so-space-2xl);
	}
	.posts__eyebrow {
		color: var(--so-surface-ink, var(--so-color-brand));
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform);
	}
	.posts__heading {
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h2-size);
		line-height: var(--so-text-h2-line-height);
		font-weight: var(--so-text-h2-weight);
		letter-spacing: var(--so-text-h2-tracking);
		text-transform: var(--so-text-h2-transform);
	}
	.posts__lead {
		max-width: 34em;
		color: var(--sx-quiet);
		font-family: var(--so-text-lead-family);
		font-size: var(--so-text-lead-size);
		line-height: var(--so-text-lead-line-height);
		font-weight: var(--so-text-lead-weight);
		letter-spacing: var(--so-text-lead-tracking);
	}
	.posts__list {
		--posts-split: 5;
		display: grid;
		gap: var(--so-space-xl) var(--so-space-lg);
	}
	.posts__item {
		min-width: 0;
	}
	.posts__card {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		gap: var(--so-space-md);
		align-content: start;
	}
	:where(.posts__card) :global(.posts__image) {
		width: 100%;
		aspect-ratio: 3 / 2;
		object-fit: cover;
		border-radius: var(--so-radius-lg);
	}
	:where(.posts--shape-16-9) :global(.posts__image) {
		aspect-ratio: 16 / 9;
	}
	:where(.posts--shape-3-2) :global(.posts__image) {
		aspect-ratio: 3 / 2;
	}
	:where(.posts--shape-4-3) :global(.posts__image) {
		aspect-ratio: 4 / 3;
	}
	:where(.posts--shape-1-1) :global(.posts__image) {
		aspect-ratio: 1;
	}
	:where(.posts--shape-3-4) :global(.posts__image) {
		aspect-ratio: 3 / 4;
	}
	.posts__body {
		display: grid;
		gap: var(--so-space-xs);
		align-content: start;
		min-width: 0;
	}
	.posts__category {
		color: var(--so-surface-ink, var(--so-color-brand));
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
	}
	:global(.posts__title) {
		display: block;
		min-height: 44px;
		align-content: center;
		padding-block: var(--so-space-xs);
		font-family: var(--so-text-h3-family);
		font-size: var(--so-text-h3-size);
		line-height: var(--so-text-h3-line-height);
		font-weight: var(--so-text-h3-weight);
		letter-spacing: var(--so-text-h3-tracking);
		overflow-wrap: anywhere;
	}
	.posts__meta {
		display: flex;
		flex-wrap: wrap;
		gap: var(--so-space-xs) var(--so-space-md);
		color: var(--sx-quiet);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
	}
	.posts__text {
		color: var(--sx-quiet);
	}
	:global(.posts__more) {
		display: inline-flex;
		align-items: center;
		min-height: 2.75rem;
	}
	/* Text only: a hairline list of titles, with no pictures. */
	:where(.posts--layout-text) .posts__list {
		gap: 0;
		max-width: 44rem;
		border-block-start: 1px solid var(--sx-rule);
	}
	:where(.posts--layout-text) .posts__item {
		padding-block: var(--so-space-md);
		border-block-end: 1px solid var(--sx-rule);
	}
	/* Standard: a single column at a reading width. */
	:where(.posts--layout-standard) .posts__list {
		max-width: 44rem;
	}
	/* Masonry: columns that flow, so cards of different heights sit snug. */
	:where(.posts--layout-masonry) .posts__list {
		display: block;
		column-gap: var(--so-space-lg);
		columns: 1;
	}
	:where(.posts--layout-masonry) .posts__item {
		break-inside: avoid;
		margin-block-end: var(--so-space-xl);
	}

	@media (min-width: 768px) {
		:where(.posts--layout-grid, .posts--layout-featured, .posts--layout-standard) .posts__list:where(:not(:empty)) {
			grid-template-columns: repeat(2, minmax(0, 1fr));
		}
		:where(.posts--layout-standard) .posts__list {
			grid-template-columns: minmax(0, 1fr);
		}
		:where(.posts--layout-masonry) .posts__list {
			columns: 2;
		}
		:where(.posts--layout-image-left, .posts--layout-image-right, .posts--layout-alternating) .posts__card {
			grid-template-columns: calc((100% - var(--so-space-lg)) * var(--posts-split) / 12) minmax(0, 1fr);
			gap: var(--so-space-lg);
			align-items: center;
		}
		:where(.posts--layout-image-right .posts__card) :global(.posts__image) {
			order: 1;
		}
		:where(.posts--layout-image-right) .posts__card {
			grid-template-columns: calc((100% - var(--so-space-lg)) * (12 - var(--posts-split)) / 12) minmax(0, 1fr);
		}
		:where(.posts--layout-alternating .posts__item:nth-child(even)) .posts__card {
			grid-template-columns: calc((100% - var(--so-space-lg)) * (12 - var(--posts-split)) / 12) minmax(0, 1fr);
		}
		:where(.posts--layout-alternating .posts__item:nth-child(even) .posts__card) :global(.posts__image) {
			order: 1;
		}
		/* Featured: the first entry spans the row, picture beside text. */
		:where(.posts--layout-featured) .posts__item:where(:first-child) {
			grid-column: 1 / -1;
		}
		:where(.posts--layout-featured .posts__item:first-child) .posts__card {
			grid-template-columns: calc((100% - var(--so-space-lg)) * min(9, var(--posts-split) + 2) / 12) minmax(0, 1fr);
			gap: var(--so-space-lg);
			align-items: center;
		}
	}
	@media (min-width: 1024px) {
		:where(.posts--layout-grid) .posts__list:where(:not(:empty)) {
			grid-template-columns: repeat(var(--posts-cols, 3), minmax(0, 1fr));
		}
		:where(.posts--layout-featured) .posts__list:where(:not(:empty)) {
			grid-template-columns: repeat(3, minmax(0, 1fr));
		}
		:where(.posts--layout-masonry) .posts__list {
			columns: var(--posts-cols, 3);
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
	}
</style>
