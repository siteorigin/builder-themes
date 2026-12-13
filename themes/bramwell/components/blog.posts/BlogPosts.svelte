<script>
	/**
	 * Posts: an editorial index. In its standard layout each entry is a ruled row hung from the heading rail: date and
	 * author in a narrow column, then tag, title and excerpt, with an optional 3:2 picture at the end. Image left,
	 * Image right and Alternating set the picture beside the text; Grid, Masonry and Featured first lay ruled entries
	 * in columns; Text only drops the pictures. The whole entry is the click target, through its title's link.
	 *
	 * The Builder fills `items` from the collection, category, tag and count chosen; the component only draws them. With
	 * none (a collection not written yet, or emptied) the whole section, heading and all, is left out of the page; the
	 * editor still shows it, so it can be selected. The Read more cue follows the title's link: it is a plain cue, out of the Tab order
	 * and hidden from screen readers, which hear the title's link once.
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
		variant_layout = 'standard',
		so_text,
		so_editing,
		so_o = undefined,
		so_id = undefined,
		so_appear = undefined,
		so_stagger = undefined,
		class: className = ''
	} = $props();
	/** Each entry's title is a heading one level below the section's, so the page's outline lists the entries. */
	const itemHeading = $derived(`h${Math.min(Number(/^h([1-6])$/.exec(headingLevel)?.[1] ?? 2) + 1, 6)}`);

	/** The shapes a picture may be cropped to; every layout but Masonry (each picture's own shape) defaults to 3:2. */
	const SHAPES = ['16/9', '3/2', '4/3', '1/1', '3/4'];
	const IN_COLUMNS = ['grid', 'masonry', 'featured'];
	const BESIDE = ['image-left', 'image-right', 'alternating'];

	const hasIntro = $derived(has(eyebrow) || has(heading) || has(lead));
	const entries = $derived(items.filter((item) => has(item.pageLink)));
	const pictured = $derived(variant_layout !== 'text');
	const across = $derived(IN_COLUMNS.includes(variant_layout) && ['2', '3', '4'].includes(String(columns)) ? String(columns) : '3');
	const shape = $derived(SHAPES.includes(imageShape) ? imageShape : '3/2');
	const more = $derived(showReadMore && has(readMoreLabel));
	const dated = (item) => showDate && has(item.dateLabel);
	const authored = (item) => showAuthor && has(item.byline);
	const sizes = (first) => (first ? '(min-width: 1024px) 60vw, 100vw' : IN_COLUMNS.includes(variant_layout) ? '(min-width: 1024px) 33vw, (min-width: 768px) 50vw, 100vw' : '(min-width: 768px) 320px, 100vw');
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
				{#if has(eyebrow)}<p data-so-text={so_text?.('eyebrow')} class="posts__eyebrow">{eyebrow}</p>{/if}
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
								first && 'posts__card--lead',
								image && variant_layout === 'alternating' && index % 2 === 1 && 'posts__card--flip',
								image && first && 'posts__card--split',
								so_o?.card
							]}
						>
							{#if image}
								<div class="posts__media">
									<SoImage image={item.image} sizes={sizes(first)} class={['posts__image', so_o?.cardImage]} />
								</div>
							{/if}
							<div class={['posts__body', so_o?.cardBody]}>
								{#if showCategories && has(item.category)}<p class={['posts__category', so_o?.cardCategory]}>{item.category}</p>{/if}
								<svelte:element this={itemHeading} class="posts__heading-item"><SoLink link={item.pageLink} appearance="plain" class={['posts__title', so_o?.cardTitle]}>{item.title}</SoLink></svelte:element>
								{#if dated(item) || authored(item)}
									<p class={['posts__meta', so_o?.cardMeta]}>
										{#if dated(item)}
											{#if isDate(item.date)}<time datetime={item.date}>{item.dateLabel}</time>{:else}<span>{item.dateLabel}</span>{/if}
										{/if}
										{#if authored(item)}<span>{item.byline}</span>{/if}
									</p>
								{/if}
								{#if showExcerpt && has(item.excerpt)}<p class={['posts__text', so_o?.cardText]}>{item.excerpt}</p>{/if}
								{#if more}<span class={['posts__more', so_o?.cardReadMore]} aria-hidden="true">{readMoreLabel}</span>{/if}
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
		--posts-ratio: 3 / 2;
		padding-block: var(--so-space-section);
		padding-inline: var(--so-container-gutter);
		/* A minimum height set on the section leaves room; the content sits in the middle of it. */
		align-content: center;
	}
	.posts:where(.posts--tone-inverse) {
		--posts-quiet: color-mix(in srgb, var(--so-color-on-inverse) 78%, var(--so-color-inverse));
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
	}
	:where(.posts__media) :global(.posts__image) {
		width: 100%;
		aspect-ratio: var(--posts-ratio);
		object-fit: cover;
		border-radius: var(--so-radius-md);
	}
	:where(.posts--layout-masonry) :global(.posts__image) {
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
	}
	:where(.posts__body) :global(.posts__title):where(:focus-visible) {
		outline: none;
	}
	:where(.posts__body) :global(.posts__title):where(:focus-visible)::after {
		outline: 2px solid var(--so-surface-ink, var(--so-color-focus));
		outline-offset: -2px;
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
	}
	.posts__more::after {
		content: '→';
		content: '→' / '';
		position: relative;
		inset-inline-start: 0;
		margin-inline-start: var(--so-space-xs);
	}
	.posts__more:where(:dir(rtl))::after {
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

	@media (min-width: 768px) {
		/* Standard and Text only: the date and author in a narrow column at the start, the words beside it, the picture at the end. */
		:where(.posts--layout-standard, .posts--layout-text) .posts__card--pictured {
			grid-template-columns: minmax(0, 1fr) 11rem;
			column-gap: var(--so-space-lg);
			align-items: start;
		}
		:where(.posts--layout-standard, .posts--layout-text) .posts__media {
			grid-column: 2;
			grid-row: 1;
		}
		:where(.posts--layout-standard, .posts--layout-text) :where(.posts__card--meta) .posts__body {
			display: grid;
			grid-template-columns: 10rem minmax(0, 1fr);
			column-gap: var(--so-space-lg);
			row-gap: var(--so-space-xs);
			align-items: start;
		}
		:where(.posts--layout-standard, .posts--layout-text) :where(.posts__card--meta .posts__body) > * {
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

		/* Picture beside the words: a share of the row each way. */
		:where(.posts--layout-image-left, .posts--layout-image-right, .posts--layout-alternating) .posts__card--pictured {
			grid-template-columns: calc((100% - var(--so-space-lg)) * var(--posts-picture-share) / 12) minmax(0, 1fr);
			column-gap: var(--so-space-lg);
			align-items: start;
		}
		:where(.posts--layout-image-right) .posts__card--pictured,
		:where(.posts--layout-alternating) .posts__card--flip {
			grid-template-columns: minmax(0, 1fr) calc((100% - var(--so-space-lg)) * var(--posts-picture-share) / 12);
		}
		:where(.posts--layout-image-right) .posts__media,
		:where(.posts--layout-alternating .posts__card--flip) .posts__media {
			grid-column: 2;
			grid-row: 1;
		}

		:where(.posts--layout-grid, .posts--layout-featured) .posts__list {
			grid-template-columns: repeat(2, minmax(0, 1fr));
		}
		/* Three entries (or six) in a three-column grid go three across from a tablet, so the third is never left alone
		   beside an empty half. */
		:where(.posts--layout-grid) .posts__list:where(.posts__list--columns-3):where(:has(> :nth-child(3n):last-child)) {
			grid-template-columns: repeat(3, minmax(0, 1fr));
		}
		:where(.posts--layout-masonry) .posts__list {
			column-count: 2;
		}
		:where(.posts--layout-featured) .posts__item--lead {
			grid-column: 1 / -1;
		}
		:where(.posts--layout-featured) .posts__card--split {
			grid-template-columns: calc((100% - var(--so-space-lg)) * var(--posts-featured-picture-share) / 12) minmax(0, 1fr);
			column-gap: var(--so-space-lg);
			align-items: center;
		}
		:where(.posts--layout-featured .posts__card--lead) :global(.posts__title) {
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
		:where(.posts--layout-grid, .posts--layout-featured) .posts__list:where(:not(.posts__list--columns-2)) {
			grid-template-columns: repeat(3, minmax(0, 1fr));
		}
		:where(.posts--layout-grid, .posts--layout-featured) .posts__list:where(.posts__list--columns-4) {
			grid-template-columns: repeat(4, minmax(0, 1fr));
		}
		:where(.posts--layout-masonry) .posts__list:where(:not(.posts__list--columns-2)) {
			column-count: 3;
		}
		:where(.posts--layout-masonry) .posts__list:where(.posts__list--columns-4) {
			column-count: 4;
		}
	}
</style>
