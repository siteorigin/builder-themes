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
	 * editor still shows it. One link per article takes the title as its name. The optional reading cue is for sighted
	 * visitors and adds no extra keyboard stop.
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
		phoneLayout = 'row',
		showExcerpt = true,
		showDate = true,
		showAuthor = true,
		showCategories = true,
		showReadMore = false,
		readMoreLabel = 'Read the note',
		items = [],
		variant_tone = 'default',
		variant_layout = 'grid',
		so_editing,
		so_text,
		so_o = undefined,
		so_id = undefined,
		so_appear = undefined,
		so_stagger = undefined,
		class: className = ''
	} = $props();

	const uid = $props.id();
	const itemHeading = $derived.by(() => {
		const level = Number(/^h([1-6])$/.exec(headingLevel)?.[1] ?? 2);
		return `h${has(heading) ? Math.min(level + 1, 6) : level}`;
	});
	const entries = $derived((items ?? []).filter((item) => has(item.pageLink) && has(item.title)));
	const picture = (item) => variant_layout !== 'text' && has(item.image);
	const dated = (item) => showDate && has(item.dateLabel);
	const authored = (item) => showAuthor && has(item.byline);
</script>

{#if entries.length || so_editing || (headingLevel === 'h1' && has(heading))}
	<section
		class={[
			'posts',
			'so-section',
			`posts--tone-${variant_tone}`,
			`posts--layout-${variant_layout}`,
			`posts--shape-${String(imageShape).replace('/', '-')}`,
			`posts--columns-${Math.min(Number(columns) || 3, Math.max(1, entries.length - (variant_layout === 'featured' ? 1 : 0)))}`,
			phoneLayout === 'row' && 'posts--thumbnails',
			so_o?.root,
			className
		]}
		id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}
	>
		<div class={['posts__inner', so_o?.container]}>
			{#if has(eyebrow) || has(heading) || has(lead)}
				<div class={['posts__intro', so_o?.intro]}>
					{#if has(eyebrow)}<p data-so-text={so_text?.('eyebrow')} class={['posts__eyebrow', so_o?.eyebrow]}>{eyebrow}</p>{/if}
					{#if has(heading)}
						<svelte:element this={headingLevel} data-so-text={so_text?.('heading')} class={['posts__heading', so_o?.heading]}>{heading}</svelte:element>
					{/if}
					{#if has(lead)}<p data-so-text={so_text?.('lead')} class={['posts__lead', so_o?.lead]}>{lead}</p>{/if}
				</div>
			{/if}
			{#if entries.length}
				<ul class={['posts__list', so_o?.list]} role="list">
					{#each entries as item (item.id)}
						<li class="posts__item">
							<SoLink card="div" link={item.pageLink} class="posts__link" aria-labelledby={uid + '-' + item.id}>
								<article class={['posts__card', picture(item) && 'posts__card--pictured', so_o?.card]}>
									{#if picture(item)}
										<div class={['posts__frame', so_o?.frame]}>
											<div class="posts__crop">
												<SoImage image={item.image} sizes="auto, 100vw" class={['posts__image', so_o?.cardImage]} />
											</div>
										</div>
									{/if}
									<div class={['posts__body', so_o?.cardBody]}>
										{#if showCategories && has(item.category)}<p class={['posts__category', so_o?.cardCategory]}>{item.category}</p>{/if}
										<svelte:element this={itemHeading} id={uid + '-' + item.id} class={['posts__title', so_o?.cardTitle]}>{item.title}</svelte:element>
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
											<span class={['posts__more', so_o?.cardReadMore]} aria-hidden="true">{readMoreLabel}</span>
										{/if}
									</div>
								</article>
							</SoLink>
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
	:where(.posts--columns-1) {
		--posts-cols: 1;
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
		overflow-wrap: anywhere;
	}
	.posts__inner {
		width: 100%;
		max-width: calc(var(--so-container-content) + 2 * var(--so-container-gutter));
		margin-inline: auto;
		padding-inline: var(--so-container-gutter);
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		row-gap: var(--so-space-xl);
		container-type: inline-size;
	}
	.posts__intro {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		gap: var(--so-space-xs);
	}
	.posts__eyebrow,
	.posts__category {
		margin: 0;
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform);
		color: var(--so-surface-ink, var(--so-color-brand));
	}
	.posts__heading {
		margin: 0;
		max-inline-size: 22em;
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h2-size);
		line-height: var(--so-text-h2-line-height);
		font-weight: var(--so-text-h2-weight);
		letter-spacing: var(--so-text-h2-tracking);
		text-wrap: balance;
	}
	.posts__lead {
		margin: 0;
		max-inline-size: 34em;
		color: var(--so-color-muted);
		text-wrap: balance;
	}
	:where(.posts--tone-inverse) .posts__lead {
		color: color-mix(in srgb, currentColor 78%, transparent);
	}
	/* The picture and the reading cue belong to the title's one link. */
	:where(.posts) :global(.posts__link) {
		display: block;
		min-inline-size: 0;
		color: inherit;
		text-decoration: none;
	}
	@media (hover: hover) {
		:where(.posts__card:hover) .posts__title,
		:where(.posts__card:hover) .posts__more {
			text-decoration: underline;
			text-underline-offset: 0.16em;
		}
	}

	.posts__frame {
		min-width: 0;
		padding: var(--so-space-mat, var(--so-space-xs));
		background: var(--so-color-surface);
		border: min(1px, var(--so-space-mat, 1px)) solid var(--so-color-border);
		border-radius: var(--so-radius-sm);
	}
	:where(.posts--tone-inverse) .posts__frame {
		background: color-mix(in srgb, currentColor 6%, transparent);
		border-color: color-mix(in srgb, currentColor 22%, transparent);
	}
	.posts__crop {
		overflow: hidden;
	}
	:where(.posts__crop) :global(.posts__image) {
		display: block;
		inline-size: 100%;
		block-size: auto;
		aspect-ratio: var(--posts-ratio);
		object-fit: cover;
	}

	.posts__list {
		--posts-split: 5;
		--posts-thumbnail-scale: 100;
		margin: 0;
		padding: 0;
		list-style: none;
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		gap: var(--so-space-xl);
		container-type: inline-size;
	}
	:where(.posts--layout-standard, .posts--layout-masonry.posts--columns-1) .posts__list {
		max-inline-size: 46rem;
	}
	/* Columns follow the room on this page, up to the number chosen or the number of stories. */
	:where(.posts--layout-grid, .posts--layout-featured) .posts__list {
		grid-template-columns: repeat(auto-fit, minmax(min(100%, max(16rem, (100% - (var(--posts-cols) - 1) * var(--so-space-xl)) / var(--posts-cols))), 1fr));
	}
	:where(.posts--layout-masonry) .posts__list {
		display: block;
		columns: 16rem var(--posts-cols);
	}
	:where(.posts--layout-masonry) .posts__item {
		break-inside: avoid;
		margin-block-end: var(--so-space-xl);
	}
	:where(.posts--layout-featured) .posts__item:where(:first-child) {
		grid-column: 1 / -1;
	}
	.posts__item {
		min-width: 0;
	}
	.posts__card {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		align-content: start;
		gap: var(--so-space-md);
		padding-block-start: var(--so-space-lg);
		border-block-start: 1px dotted color-mix(in srgb, currentColor 40%, transparent);
	}
	.posts__body {
		display: flex;
		flex-direction: column;
		align-items: flex-start;
		gap: var(--so-space-xs);
		min-width: 0;
	}
	.posts__title {
		margin: 0;
		min-block-size: 2.75rem;
		max-inline-size: 26em;
		align-content: center;
		font-family: var(--so-text-h3-family);
		font-size: var(--so-text-h3-size);
		line-height: var(--so-text-h3-line-height);
		font-weight: var(--so-text-h3-weight);
		letter-spacing: var(--so-text-h3-tracking);
		text-wrap: balance;
	}
	:where(.posts--layout-featured .posts__item:first-child) .posts__title {
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h2-size);
		line-height: var(--so-text-h2-line-height);
		font-weight: var(--so-text-h2-weight);
		letter-spacing: var(--so-text-h2-tracking);
	}
	/* Keep a measure for the words at large type sizes. In a very narrow column, use the full width for each. */
	@container (min-width: 18rem) and (max-width: 34.49rem) {
		:where(.posts--layout-grid.posts--thumbnails) .posts__card:where(.posts__card--pictured) {
			grid-template-columns: min(36%, calc(7.5rem * var(--posts-thumbnail-scale) / 100)) minmax(0, 1fr);
			align-items: start;
		}
		:where(.posts--layout-grid.posts--thumbnails .posts__card) :global(.posts__image) {
			aspect-ratio: 1;
		}
	}
	/* A single entry or the first featured one fills the line like a picture row. Divide only the space left
	   after one gutter. Reversing the row keeps each side's share and follows the page direction. */
	@container (min-width: 44rem) {
		:where(.posts--layout-image-left, .posts--layout-image-right, .posts--layout-alternating, .posts--layout-grid.posts--columns-1, .posts--layout-featured .posts__item:first-child) .posts__card:where(.posts__card--pictured) {
			display: flex;
			gap: var(--so-space-xl);
			align-items: center;
		}
		:where(.posts--layout-image-right, .posts--layout-alternating .posts__item:nth-child(even)) .posts__card {
			flex-direction: row-reverse;
		}
		.posts__frame {
			flex: 0 0 calc((100% - var(--so-space-xl)) * var(--posts-split) / 12);
		}
		.posts__body {
			flex: 1 1 0;
		}
	}
	:where(.posts--layout-text) .posts__list {
		gap: 0;
	}
	:where(.posts--layout-text) .posts__card {
		padding-block: var(--so-space-lg);
	}
	.posts__meta {
		margin: 0;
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
	/* Only give a date rail to a story with a date or a byline. */
	@container (min-width: 42rem) {
		:where(.posts--layout-text) .posts__body:where(:has(.posts__meta)) {
			display: grid;
			grid-template-columns: 12rem minmax(0, 1fr);
			justify-items: start;
			column-gap: var(--so-space-lg);
		}
		:where(.posts--layout-text) .posts__meta {
			flex-direction: column;
			grid-column: 1;
			grid-row: 1 / span 4;
		}
		:where(.posts--layout-text .posts__body:has(.posts__meta)) > :where(:not(.posts__meta)) {
			grid-column: 2;
		}
		:where(.posts--layout-text) .posts__meta > :where(* + *)::before {
			content: none;
		}
	}

	.posts__text {
		margin: 0;
		max-inline-size: 34em;
		font-size: var(--so-text-body-size);
	}
	.posts__more {
		padding-inline-end: calc(var(--so-space-xs) + 1em);
		color: var(--so-surface-ink, var(--so-color-brand));
		font-weight: var(--so-text-eyebrow-weight);
	}
	/* The arrow is a box of its own, so the hover underline stays on the words. It counts no width,
	   so it keeps to the last word's line, and draws in the room the cue keeps at its end. */
	.posts__more::after {
		content: '→' / '';
		display: inline-block;
		contain: inline-size;
		white-space: nowrap;
		text-indent: var(--so-space-xs);
	}
	.posts__more:where(:dir(rtl))::after {
		content: '←' / '';
	}
	@media (forced-colors: active) {
		.posts__title {
			color: LinkText;
			text-decoration: underline;
		}
	}
</style>
