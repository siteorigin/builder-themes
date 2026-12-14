<script>
	/**
	 * A collection index or a hand-picked reading list. Ruled rows keep the dates in their
	 * own column where there is room. Grids give every available entry its share of the row.
	 * The title link covers the article. A read-more cue is part of the same target.
	 */
	import { has, isDate } from '../runtime/util.js';
	import SoImage from '../runtime/Image.svelte';
	import SoLink from '../runtime/Link.svelte';

	let {
		eyebrow = '',
		heading = 'Latest articles',
		headingLevel = 'h2',
		lead = '',
		manual = false,
		selection = [],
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
		readMoreLabel = 'Read the article',
		items = [],
		variant_tone = 'default',
		variant_layout = 'standard',
		so_text,
		so_editing,
		so_eager = false,
		so_o = undefined,
		so_id = undefined,
		so_appear = undefined,
		so_stagger = undefined,
		class: className = ''
	} = $props();
	/** The shapes a picture may be cropped to; every layout but Masonry (each picture's own shape) defaults to 3:2. */
	const SHAPES = ['16/9', '3/2', '4/3', '1/1', '3/4'];
	const IN_COLUMNS = ['grid', 'masonry', 'featured'];
	const BESIDE = ['image-left', 'image-right', 'alternating'];

	const hasIntro = $derived(has(eyebrow) || has(heading) || has(lead));
	const entries = $derived((manual ? selection : items).filter((item) =>
		(has(item.title) && has(item.pageLink)) || (manual && so_editing)
	));
	// A title without a section heading above it takes that heading's level.
	const itemHeading = $derived(`h${Math.min(Number(/^h([1-6])$/.exec(headingLevel)?.[1] ?? 2) + (has(heading) ? 1 : 0), 6)}`);
	const pictured = $derived(variant_layout !== 'text');
	const available = $derived(Math.max(1, entries.length - (variant_layout === 'featured' ? 1 : 0)));
	const across = $derived(Math.min(available, ['2', '3', '4'].includes(String(columns)) ? Number(columns) : 3));
	const pictures = $derived(entries.filter((item) => has(item.image)));
	const shape = $derived(SHAPES.includes(imageShape) ? imageShape :
		imageShape === 'original' || variant_layout === 'masonry' ? 'original' : '3/2');
	const more = $derived(showReadMore && has(readMoreLabel));
	/** A hand-picked publication with a title but no destination yet: shown while editing, left off the published page. */
	const unlinked = (item) => manual && so_editing && has(item.title) && !has(item.pageLink);
	const dated = (item) => showDate && has(item.dateLabel);
	const authored = (item) => showAuthor && has(item.byline);
	const sizes = (first) => {
		if (first) return '(min-width: 1280px) 900px, 100vw';
		if (IN_COLUMNS.includes(variant_layout) && across === 1) return '(min-width: 768px) 400px, 100vw';
		if (IN_COLUMNS.includes(variant_layout)) return `(min-width: 1024px) ${Math.ceil(100 / across)}vw, (min-width: 768px) 50vw, 100vw`;
		return BESIDE.includes(variant_layout) ? '(min-width: 768px) 65vw, 100vw' : '(min-width: 768px) 200px, 100vw';
	};
</script>

{#if entries.length > 0 || so_editing}
<section
	class={[
		'posts',
		'so-section',
		`posts--tone-${variant_tone}`,
		`posts--layout-${variant_layout}`,
		`posts--shape-${shape.replace('/', '-')}`,
		IN_COLUMNS.includes(variant_layout) ? 'posts--columns' : 'posts--rows',
		so_o?.root,
		className
	]}
	id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}
>
	<div class={['posts__inner', so_o?.container]}>
		{#if hasIntro}
			<div class={['posts__intro', so_o?.intro]}>
				{#if has(eyebrow)}<p data-so-text={so_text?.('eyebrow')} class={['posts__eyebrow', so_o?.eyebrow]}>{eyebrow}</p>{/if}
				{#if has(heading)}
					<svelte:element this={headingLevel} data-so-text={so_text?.('heading')} class={['posts__heading', so_o?.heading]}>{heading}</svelte:element>
				{/if}
				{#if has(lead)}<p data-so-text={so_text?.('lead')} class={['posts__lead', so_o?.lead]}>{lead}</p>{/if}
			</div>
		{/if}
		{#if entries.length > 0}
			<ul class={['posts__list', `posts__list--columns-${across}`, so_o?.list]}>
				{#each entries as item, index (item.id)}
					{@const first = variant_layout === 'featured' && index === 0}
					{@const image = pictured && has(item.image)}
					<li class={['posts__item', first && 'posts__item--lead', variant_layout === 'masonry' && so_o?.entry]}>
						<article
							class={[
								'posts__card',
								image && 'posts__card--pictured',
								(dated(item) || authored(item)) && 'posts__card--meta',
								!first && image && across === 1 && 'posts__card--solo',
								image && variant_layout === 'alternating' && pictures.indexOf(item) % 2 === 1 && 'posts__card--flip',
								image && first && 'posts__card--split',
								so_o?.card
							]}
						>
							{#if image}
								<div class="posts__media">
									<SoImage image={item.image} eager={so_eager && index === 0} sizes={sizes(first)} class={['posts__image', so_o?.cardImage]} />
								</div>
							{/if}
							<div class={['posts__body', so_o?.cardBody]}>
								{#if showCategories && has(item.category)}
									<p class={['posts__category', so_o?.cardCategory]}>
										{#if manual}<span data-so-text={so_text?.('selection.category', item.id)}>{item.category}</span>{:else}{item.category}{/if}
									</p>
								{/if}
								<svelte:element this={itemHeading} class="posts__heading-item">
									<SoLink link={item.pageLink} appearance="plain" class={['posts__title', so_o?.cardTitle]}>
										{#if manual}<span data-so-text={so_text?.('selection.title', item.id)}>{item.title}</span>{:else}{item.title}{/if}
									</SoLink>
								</svelte:element>
								{#if unlinked(item)}<p class="posts__note">Choose a link to show this publication on the website.</p>{/if}
								{#if dated(item) || authored(item)}
									<p class={['posts__meta', so_o?.cardMeta]}>
										{#if dated(item)}
											{#if manual}
												<span data-so-text={so_text?.('selection.dateLabel', item.id)}>{item.dateLabel}</span>
											{:else if isDate(item.date)}
												<time datetime={item.date}>{item.dateLabel}</time>
											{:else}
												<span>{item.dateLabel}</span>
											{/if}
										{/if}
										{#if authored(item)}
											{#if manual}<span data-so-text={so_text?.('selection.byline', item.id)}>{item.byline}</span>{:else}<span>{item.byline}</span>{/if}
										{/if}
									</p>
								{/if}
								{#if showExcerpt && has(item.excerpt)}
									<p class={['posts__text', so_o?.cardText]}>
										{#if manual}<span data-so-text={so_text?.('selection.excerpt', item.id)}>{item.excerpt}</span>{:else}{item.excerpt}{/if}
									</p>
								{/if}
								{#if has(item.pageLink) && more}
									<span data-so-text={so_text?.('readMoreLabel')} class={['posts__more', so_o?.cardReadMore]} aria-hidden="true">{readMoreLabel}</span>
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
	/* The heading that holds an entry's title adds nothing of its own: the title link carries the type. */
	.posts__heading-item {
		margin: 0;
		font: inherit;
		letter-spacing: inherit;
	}
	/* Each tone option paints its ground, from the core tokens and at no specificity, so a placement's own colours win. */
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
		--posts-quiet: var(--so-color-muted);
		--posts-hairline: color-mix(in srgb, currentColor 16%, transparent);
		padding-block: var(--so-space-section);
		padding-inline: var(--so-container-gutter);
		/* A minimum height set on the section leaves room; the content sits in the middle of it. */
		align-content: center;
	}
	.posts:where(.posts--tone-inverse) {
		--posts-quiet: color-mix(in srgb, var(--so-color-on-inverse) 82%, var(--so-color-inverse));
	}
	:where(.posts--shape-16-9) {
		--posts-ratio: 16 / 9;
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

	/* The Container part. Its split is how many of twelve columns the heading rail takes beside the entries in the row
	   layouts, from desktop up; the column layouts keep the heading above. */
	.posts__inner {
		--posts-split: 4;
		display: flex;
		flex-direction: column;
		row-gap: var(--so-space-xl);
		width: 100%;
		max-width: var(--so-container-content);
		margin-inline: auto;
	}
	/* On a phone the list starts a step closer to its heading, as the numbered steps do; the full step from a tablet. */
	@media (min-width: 768px) {
		.posts__inner {
			row-gap: var(--so-space-2xl);
		}
	}
	.posts__intro {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-xs);
		min-width: 0;
	}
	.posts__eyebrow {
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
	:where(.posts--tone-inverse) .posts__eyebrow {
		/* On a dark ground the words take the ground's own ink. */
		color: inherit;
	}
	.posts__heading {
		max-width: 16em;
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h2-size);
		line-height: var(--so-text-h2-line-height);
		font-weight: var(--so-text-h2-weight);
		letter-spacing: var(--so-text-h2-tracking);
		text-transform: var(--so-text-h2-transform, none);
	}
	.posts__lead {
		margin-block-start: var(--so-space-xs);
		max-width: 30em;
		font-family: var(--so-text-lead-family);
		font-size: var(--so-text-lead-size);
		line-height: var(--so-text-lead-line-height);
		font-weight: var(--so-text-lead-weight);
		letter-spacing: var(--so-text-lead-tracking);
		color: var(--posts-quiet);
	}

	/* The entries. Rows hang from one ink rule with a hairline under each; columns give each entry a rule of its own. */
	/* The List part. Its shares are how many of twelve columns a picture takes beside its words: in every entry of the
	   picture layouts, and in the first entry of the Featured one. */
	.posts__list {
		--posts-picture-share: 5;
		--posts-featured-picture-share: 7;
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		min-width: 0;
	}
	:where(.posts--rows) .posts__list {
		border-block-start: 1px solid currentColor;
	}
	:where(.posts--rows) .posts__item {
		border-block-end: 1px solid var(--posts-hairline);
	}
	/* Stacked in one column on a phone, the cards' own padding is the gap between them; side by side, the rows breathe. */
	:where(.posts--columns) .posts__list {
		column-gap: var(--so-space-lg);
		row-gap: 0;
	}
	@media (min-width: 768px) {
		:where(.posts--columns) .posts__list {
			row-gap: var(--so-space-xl);
		}
	}
	:where(.posts--columns) .posts__item {
		min-width: 0;
		border-block-start: 1px solid currentColor;
	}

	.posts__card {
		position: relative;
		isolation: isolate;
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		row-gap: var(--so-space-md);
		padding-block: var(--so-space-lg);
	}
	/* Side by side, the cards of a row share one height, and their last lines one baseline. */
	:where(.posts--columns) .posts__card {
		height: 100%;
		grid-template-rows: minmax(0, 1fr);
	}
	:where(.posts--columns) .posts__card--pictured {
		grid-template-rows: auto minmax(0, 1fr);
	}
	:where(.posts--columns) .posts__more {
		margin-block-start: auto;
	}
	.posts__media {
		min-width: 0;
		overflow: clip;
		align-self: start;
		border-radius: var(--so-radius-md);
	}
	:where(.posts__media) :global(.posts__image) {
		width: 100%;
		display: block;
		aspect-ratio: var(--posts-ratio, 3 / 2);
		object-fit: cover;
		border-radius: var(--so-radius-md);
	}
	:where(.posts--shape-original) :global(.posts__image) {
		aspect-ratio: auto;
		height: auto;
	}
	.posts__body {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-xs);
		min-width: 0;
	}
	.posts__category {
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform, none);
		color: var(--so-color-brand);
	}
	/* On a dark ground the category takes the ground's own ink. */
	:where(.posts--tone-inverse) .posts__category {
		color: inherit;
	}
	:where(.posts__body) :global(.posts__title) {
		font-family: var(--so-text-h3-family);
		font-size: var(--so-text-h3-size);
		line-height: var(--so-text-h3-line-height);
		font-weight: var(--so-text-h3-weight);
		letter-spacing: var(--so-text-h3-tracking);
		text-transform: var(--so-text-h3-transform, none);
		text-wrap: balance;
	}
	/* The title's link covers the whole entry, so a tap or click anywhere on it lands. */
	:where(.posts__body) :global(a.posts__title)::after {
		content: '';
		position: absolute;
		inset: 0;
		z-index: 1;
	}
	:where(.posts__body) :global(.posts__title:where(:focus-visible)) {
		outline: none;
	}
	:where(.posts__body) :global(.posts__title:where(:focus-visible))::after {
		outline: 2px solid currentColor;
		outline-offset: 2px;
	}
	.posts__meta {
		display: flex;
		flex-wrap: wrap;
		column-gap: var(--so-space-xs);
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		letter-spacing: var(--so-text-small-tracking);
		font-variant-numeric: tabular-nums;
		color: var(--posts-quiet);
	}
	.posts__meta > :where(* + *)::before {
		content: '·';
		margin-inline-end: var(--so-space-xs);
	}
	/* The summary is what a reader decides on, so it is set at reading size; quiet, but not small print. */
	/* Only in the editor, under a hand-picked title that has no destination yet. */
	.posts__note {
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		letter-spacing: var(--so-text-small-tracking);
		color: var(--posts-quiet);
	}
	.posts__text {
		max-width: 40em;
		font-family: var(--so-text-body-family);
		font-size: var(--so-text-body-size);
		line-height: var(--so-text-body-line-height);
		font-weight: var(--so-text-body-weight);
		letter-spacing: var(--so-text-body-tracking);
		color: var(--posts-quiet);
	}
	.posts__more {
		font-family: var(--so-text-button-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		font-weight: var(--so-text-button-weight);
		color: var(--so-surface-ink, var(--so-color-brand));
		text-wrap: pretty;
	}
	.posts__more::after {
		content: '→';
		content: '→' / '';
		position: relative;
		inset-inline-start: 0;
		margin-inline-start: var(--so-space-xs);
	}
	.posts__more:where(:dir(rtl))::after,
	:global(:where(html[dir="rtl"])) .posts__more::after {
		content: '←';
		content: '←' / '';
	}
	@media (prefers-reduced-motion: no-preference) {
		.posts__more::after {
			transition: inset-inline-start 150ms cubic-bezier(0.2, 0, 0, 1);
		}
	}
	@media (hover: hover) {
		:where(.posts__card:hover) .posts__more::after {
			inset-inline-start: 3px;
		}
		:where(.posts__card:hover) :global(a.posts__title) {
			text-decoration: underline;
			text-decoration-thickness: 2px;
			text-underline-offset: 0.2em;
		}
	}
	/* Masonry: columns of entries of their own heights, filled down one column and then the next. */
	:where(.posts--layout-masonry) .posts__list {
		display: block;
		column-count: 1;
		column-gap: var(--so-space-lg);
	}
	:where(.posts--layout-masonry) .posts__item {
		break-inside: avoid;
		margin-block-end: var(--so-space-xl);
	}

	:where(.posts--rows) .posts__item,
	.posts__item--lead,
	:where(.posts--columns .posts__list--columns-1) .posts__item {
		container-type: inline-size;
	}
	@container (min-width: 32rem) {
		/* A lone story in a grid is a row. In Featured it stays smaller than the lead above it. */
		:where(.posts--columns) .posts__card--solo {
			grid-template-columns: minmax(0, 1fr) min(38%, 25rem);
			grid-template-rows: auto;
			column-gap: var(--so-space-lg);
			align-items: center;
		}
		:where(.posts--columns .posts__card--solo) .posts__media {
			grid-column: 2;
			grid-row: 1;
			align-self: center;
		}
		/* Standard rows put a thumbnail at the end. */
		:where(.posts--layout-standard, .posts--layout-text) .posts__card--pictured {
			grid-template-columns: minmax(0, 1fr) min(30%, 11rem);
			column-gap: var(--so-space-lg);
			align-items: start;
		}
		:where(.posts--layout-standard, .posts--layout-text) .posts__media {
			grid-column: 2;
			grid-row: 1;
		}
		/* Picture beside the words: a share of the row each way. */
		:where(.posts--layout-image-left, .posts--layout-image-right, .posts--layout-alternating) .posts__card--pictured {
			grid-template-columns: min(100% - 17rem - var(--so-space-lg), (100% - var(--so-space-lg)) * var(--posts-picture-share) / 12) minmax(0, 1fr);
			column-gap: var(--so-space-lg);
			align-items: start;
		}
		:where(.posts--layout-image-right) .posts__card--pictured,
		:where(.posts--layout-alternating) .posts__card--flip {
			grid-template-columns: minmax(0, 1fr) min(100% - 17rem - var(--so-space-lg), (100% - var(--so-space-lg)) * var(--posts-picture-share) / 12);
		}
		:where(.posts--layout-image-right) .posts__media,
		:where(.posts--layout-alternating .posts__card--flip) .posts__media {
			grid-column: 2;
			grid-row: 1;
		}
	}

	@container (min-width: 42rem) {
		:where(.posts--layout-standard, .posts--layout-text) :where(.posts__card--meta) .posts__body {
			display: grid;
			grid-template-columns: 10rem minmax(0, 1fr);
			column-gap: var(--so-space-lg);
			row-gap: var(--so-space-xs);
			align-items: start;
		}
		:where(.posts--layout-standard, .posts--layout-text) :where(.posts__card--meta .posts__body) > * {
			min-width: 0;
			grid-column: 2;
		}
		:where(.posts--layout-standard, .posts--layout-text) :where(.posts__card--meta) .posts__meta {
			grid-column: 1;
			grid-row: 1 / span 4;
			flex-direction: column;
		}
		:where(.posts--layout-standard, .posts--layout-text) .posts__meta > :where(* + *)::before {
			content: none;
		}
	}

	@media (min-width: 768px) {
		:where(.posts--layout-grid, .posts--layout-featured) .posts__list:where(:not(.posts__list--columns-1)) {
			grid-template-columns: repeat(2, minmax(0, 1fr));
		}
		/* Three entries (or six) in a three-column grid go three across from a tablet, so the third is never left alone
		   beside an empty half. */
		:where(.posts--layout-grid) .posts__list:where(.posts__list--columns-3):where(:has(> :nth-child(3n):last-child)) {
			grid-template-columns: repeat(3, minmax(0, 1fr));
		}
		:where(.posts--layout-masonry) .posts__list:where(:not(.posts__list--columns-1)) {
			column-count: 2;
		}
		:where(.posts--layout-featured) .posts__item--lead {
			grid-column: 1 / -1;
		}
		:where(.posts--layout-featured) .posts__card--split {
			grid-template-rows: auto;
			grid-template-columns: min(100% - 20rem - var(--so-space-lg), (100% - var(--so-space-lg)) * var(--posts-featured-picture-share) / 12) minmax(0, 1fr);
			column-gap: var(--so-space-lg);
			align-items: center;
		}
		:where(.posts--layout-featured .posts__item--lead) :global(.posts__title) {
			font-size: var(--so-text-h2-size);
			line-height: var(--so-text-h2-line-height);
			letter-spacing: var(--so-text-h2-tracking);
		}
	}

	@media (min-width: 1024px) {
		/* The row layouts hang from the heading rail; the column layouts keep their heading above. */
		:where(.posts--rows) .posts__inner {
			--posts-columns: max(2, var(--so-grid-columns));
			--posts-span: round(max(1, min(var(--posts-columns) - 1, var(--posts-columns) * var(--posts-split) / 12)), 1);
			--posts-line: calc(var(--posts-span) + 1);
			display: grid;
			grid-template-columns: repeat(var(--posts-columns), minmax(0, 1fr));
			align-items: start;
			column-gap: var(--so-grid-gutter);
		}
		:where(.posts--rows) .posts__intro {
			grid-column: 1 / var(--posts-line);
		}
		:where(.posts--rows) .posts__list {
			grid-column: var(--posts-line) / -1;
		}
		:where(.posts--rows) .posts__intro:where(:only-child),
		:where(.posts--rows) .posts__list:where(:only-child) {
			grid-column: 1 / -1;
		}
		:where(.posts--layout-grid, .posts--layout-featured) .posts__list:where(.posts__list--columns-3) {
			grid-template-columns: repeat(3, minmax(0, 1fr));
		}
		:where(.posts--layout-grid, .posts--layout-featured) .posts__list:where(.posts__list--columns-4) {
			grid-template-columns: repeat(4, minmax(0, 1fr));
		}
		:where(.posts--layout-masonry) .posts__list:where(.posts__list--columns-3) {
			column-count: 3;
		}
		:where(.posts--layout-masonry) .posts__list:where(.posts__list--columns-4) {
			column-count: 4;
		}
	}
</style>
