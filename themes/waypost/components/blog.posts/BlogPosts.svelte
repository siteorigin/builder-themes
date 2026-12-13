<script>
	/**
	 * Dated updates: a collection's newest entries (news, progress, notes from the owners) as ruled rows, each with its
	 * date in tabular numerals, category, title as the link, author, excerpt and an optional small picture. The layouts
	 * set where the picture sits (end, start, either side in turn) or turn the rows into a grid of pictures over ruled
	 * text, a masonry of pictures in their own shapes, or a lead entry above the rest; Latest beside earlier pictures only
	 * the newest entry and lists the earlier ones beside it (under it on a phone) as dated rows, the shape of a record
	 * kept over time, such as a building's progress; Log sets the newest large beside its picture and the earlier ones
	 * as rows of date, words and a small picture; Text only shows no pictures.
	 * Storeys stacks the entries with nothing between their pictures, the first at the foot: a record of something built.
	 * The whole entry is one link, through its title.
	 *
	 * The Builder fills `items` from the collection, category, tag and count chosen; the component only draws them, and
	 * nothing when there are none. The Read more cue is part of the same target. Each article offers
	 * one link to keyboards and screen readers.
	 */
	import { has, isDate } from '../runtime/util.js';
	import SoIcon from '../runtime/Icon.svelte';
	import SoImage from '../runtime/Image.svelte';
	import SoLink from '../runtime/Link.svelte';

	let {
		eyebrow = '',
		heading = 'Latest updates',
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
		fitPictures = false,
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

	const entries = $derived((items ?? []).filter((item) => has(item.pageLink) && has(item.title)));
	const wideCount = $derived(Math.min(Number(columns), Math.max(1, entries.length - (variant_layout === 'featured' ? 1 : 0))));
	const pictured = $derived(variant_layout !== 'text');
	// Latest pictures its newest entry alone; the earlier ones are rows of words.
	const showsPicture = (item, i) => pictured && has(item.image) && (variant_layout !== 'latest' || i === 0);
	/**
	 * Each entry's title is a heading one level below the section's (Heading 6 at most), so heading navigation reaches
	 * every entry; with no heading shown, the titles take the heading's own level and head the section themselves, never
	 * above Heading 2: an index page's Heading 1 is its title above the list.
	 */
	const itemHeading = $derived(`h${Math.min(Math.max(Number(/^h([1-6])$/.exec(headingLevel)?.[1] ?? 2) + (has(heading) ? 1 : 0), 2), 6)}`);
	const dated = (item) => showDate && has(item.dateLabel);
	const authored = (item) => showAuthor && has(item.byline);
</script>

{#snippet picture(item)}
	<div class="posts__frame">
		<SoImage image={item.image} sizes="auto, 100vw" class={['posts__image', so_o?.cardImage]} />
	</div>
{/snippet}

{#if entries.length || so_editing}
	<section
		class={[
			'posts',
			'so-section',
			`posts--tone-${variant_tone}`, fitPictures && 'posts--fit',
			`posts--layout-${variant_layout}`,
			entries.length === 1 && 'posts--single',
			`posts--shape-${String(imageShape).replace('/', '-')}`,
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
			{#if entries.length > 0}
				<ul class={['posts__list', so_o?.list]} role="list"
					style:--posts-cols={wideCount} style:--posts-rows={Math.max(1, entries.length - 1)}>
					{#each entries as item, i (item.id)}
						<li class="posts__item">
							<article class={['posts__card', showsPicture(item, i) && 'posts__card--pictured', so_o?.card]}>
								{#if showsPicture(item, i) && variant_layout !== 'latest'}{@render picture(item)}{/if}
								<div class={['posts__body', so_o?.cardBody]}>
									{#if dated(item) || authored(item)}
										<p class={['posts__meta', so_o?.cardMeta]}>
											{#if dated(item)}
												{#if isDate(item.date)}<time class="posts__date" datetime={item.date}>{item.dateLabel}</time>{:else}<span class="posts__date">{item.dateLabel}</span>{/if}
											{/if}
											{#if authored(item)}<span class="posts__byline">{item.byline}</span>{/if}
										</p>
									{/if}
									{#if showCategories && has(item.category)}<p class={['posts__category', so_o?.cardCategory]}>{item.category}</p>{/if}
									<svelte:element this={itemHeading} class="posts__headline"><SoLink link={item.pageLink} appearance="plain" class={['posts__title', so_o?.cardTitle]}>{item.title}{#if variant_layout === 'latest' && !(showReadMore && has(readMoreLabel))}<SoIcon name="arrow-right" class="posts__cue" />{/if}</SoLink></svelte:element>
									<!-- Latest reads in the order it shows: date, title, then the newest update's picture and its words. -->
									{#if showsPicture(item, i) && variant_layout === 'latest'}{@render picture(item)}{/if}
									{#if showExcerpt && has(item.excerpt)}<p class={['posts__text', so_o?.cardText]}>{item.excerpt}</p>{/if}
									{#if showReadMore && has(readMoreLabel)}
										<span aria-hidden="true" class={['posts__more', so_o?.cardReadMore]}>{readMoreLabel}<SoIcon name="arrow-right" /></span>
									{/if}
								</div>
							</article>
						</li>
					{/each}
				</ul>
			{/if}
		</div>
	</section>
{:else if so_id}
	<span id={so_id}></span>
{/if}

<style>
	.posts {
		--posts-rule: var(--so-color-border);
		--posts-strong: var(--so-color-text);
		--posts-muted: var(--so-color-muted);
		--posts-shape: 3 / 2;
		--posts-cols: 3;
		--posts-rows: 1;
		padding-block: var(--so-space-section);
		padding-inline: var(--so-container-gutter);
		background-color: var(--so-color-background);
		color: var(--so-color-text);
		/* A minimum height set on the section leaves room; the content sits in the middle of it. */
		align-content: center;
		overflow-wrap: anywhere;
	}
	.posts:where(.posts--tone-muted) {
		background-color: var(--so-color-surface-alt);
		--posts-rule: color-mix(in srgb, var(--so-color-text) 22%, transparent);
	}
	.posts:where(.posts--tone-inverse) {
		background-color: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
		--posts-rule: color-mix(in srgb, var(--so-color-on-inverse) 26%, transparent);
		--posts-strong: var(--so-color-on-inverse);
		--posts-muted: color-mix(in srgb, var(--so-color-on-inverse) 84%, var(--so-color-inverse));
	}
	/* The picture's shape: every picture takes it, and a masonry keeps each picture's own. */
	.posts:where(.posts--shape-16-9) {
		--posts-shape: 16 / 9;
	}
	.posts:where(.posts--shape-4-3) {
		--posts-shape: 4 / 3;
	}
	.posts:where(.posts--shape-1-1) {
		--posts-shape: 1 / 1;
	}
	.posts:where(.posts--shape-3-4) {
		--posts-shape: 3 / 4;
	}
	.posts__inner {
		container-type: inline-size;
		display: flex;
		flex-direction: column;
		gap: var(--so-space-2xl);
		width: 100%;
		max-width: var(--so-container-content);
		margin-inline: auto;
	}

	.posts__intro {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-xs);
		max-width: 44rem;
	}
	.posts__eyebrow {
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform, none);
		color: var(--so-color-brand);
	}
	:where(.posts--tone-inverse) .posts__eyebrow {
		color: var(--so-color-accent);
	}
	.posts__heading {
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h2-size);
		line-height: var(--so-text-h2-line-height);
		font-weight: var(--so-text-h2-weight);
		letter-spacing: var(--so-text-h2-tracking);
		text-transform: var(--so-text-h2-transform, none);
	}
	.posts__lead {
		max-width: 34em;
		margin-block-start: var(--so-space-md);
		font-family: var(--so-text-lead-family);
		font-size: var(--so-text-lead-size);
		line-height: var(--so-text-lead-line-height);
		letter-spacing: var(--so-text-lead-tracking);
		color: var(--posts-muted);
	}

	/* The list is ruled rows by default: one strong rule on top, a hairline under each entry. */
	.posts__list {
		container-type: inline-size;
		--posts-picture-scale: 100;
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		margin: 0;
		padding: 0;
		list-style: none;
		border-block-start: 1px solid var(--posts-strong);
	}
	.posts__item {
		min-width: 0;
		border-block-end: 1px solid var(--posts-rule);
	}
	.posts__card {
		/* Beside the words a picture takes five of twelve columns, or seven when it leads, at the list's picture width. */
		--posts-columns: calc((100% - var(--so-space-xl)) * var(--posts-picture-scale) / 1200);
		--posts-row-picture: calc(var(--posts-columns) * 5);
		--posts-lead-picture: calc(var(--posts-columns) * 7);
		position: relative;
		isolation: isolate;
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		gap: var(--so-space-md);
		padding-block: var(--so-space-lg);
	}
	/* A phone shows the picture above the words. */
	.posts__frame {
		order: -1;
		overflow: clip;
		align-self: start;
		min-inline-size: 0;
		inline-size: 100%;
	}
	:where(.posts__frame) :global(.posts__image) {
		display: block;
		width: 100%;
		height: auto;
		aspect-ratio: var(--posts-shape);
		object-fit: cover;
		border-radius: var(--so-radius-sm);
	}
	.posts__body {
		display: flex;
		flex-direction: column;
		align-items: flex-start;
		gap: var(--so-space-xs);
		min-width: 0;
	}
	/* The date and author lead the entry on a line of their own, above the category and the title. */
	.posts__meta {
		order: -2;
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		column-gap: var(--so-space-xs);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		color: var(--posts-muted);
	}
	.posts__date {
		font-weight: var(--so-text-button-weight);
		font-variant-numeric: lining-nums tabular-nums;
		color: var(--so-color-text);
	}
	:where(.posts--tone-inverse) .posts__date {
		color: var(--so-color-on-inverse);
	}
	:where(.posts__date + .posts__byline)::before {
		content: '';
		display: inline-block;
		width: 1px;
		height: 0.9em;
		margin-inline-end: var(--so-space-xs);
		vertical-align: -0.1em;
		background: var(--posts-rule);
	}
	.posts__category {
		order: -1;
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform, none);
		color: var(--so-color-brand);
	}
	:where(.posts--tone-inverse) .posts__category {
		color: var(--so-color-accent);
	}
	/* The title is the entry's one link, stretched over the whole entry, which is how the entry is one target. */
	/* The heading around the title only names it as one: the link inside sets how it looks. */
	.posts__headline {
		max-width: 100%;
		text-wrap: inherit;
		hyphens: inherit;
	}
	:where(.posts__body) :global(.posts__title) {
		display: flex;
		align-items: center;
		min-height: 44px;
		font-family: var(--so-text-h3-family);
		font-size: var(--so-text-h3-size);
		line-height: var(--so-text-h3-line-height);
		font-weight: var(--so-text-h3-weight);
		letter-spacing: var(--so-text-h3-tracking);
		text-decoration: none;
		color: inherit;
	}
	:where(.posts__body) :global(.posts__title)::after {
		content: '';
		position: absolute;
		inset: 0;
		z-index: 1;
	}
	@media (hover: hover) {
		:where(.posts__card:hover) :global(.posts__title) {
			text-decoration: underline;
			text-decoration-thickness: max(1px, 0.0625em);
			text-underline-offset: 0.18em;
		}
	}
	.posts__text {
		max-width: 38em;
		color: var(--posts-muted);
	}

	.posts__more {
		display: inline-flex;
		max-inline-size: 100%;
		align-items: center;
		gap: var(--so-space-xs);
		min-block-size: 44px;
		font-family: var(--so-text-button-family);
		font-size: var(--so-text-button-size);
		font-weight: var(--so-text-button-weight);
		line-height: var(--so-text-button-line-height);
		color: var(--so-color-brand);
	}
	:where(.posts--tone-inverse) .posts__more {
		color: var(--so-color-accent);
	}
	.posts__more:where(:dir(rtl)) :global(svg) {
		transform: scaleX(-1);
	}

	/* Rows: from tablet the picture sits beside the words. */
	@container (min-width: 42rem) {
		.posts__card {
			gap: var(--so-space-xl);
			padding-block: var(--so-space-xl);
		}
		:where(.posts--layout-standard, .posts--layout-image-right) .posts__card:where(.posts__card--pictured) {
			grid-template-columns: minmax(0, 1fr) minmax(0, calc(15rem * var(--posts-picture-scale) / 100));
		}
		:where(.posts--layout-image-right) .posts__card:where(.posts__card--pictured) {
			grid-template-columns: minmax(0, 1fr) minmax(0, var(--posts-row-picture));
		}
		:where(.posts--layout-image-left) .posts__card:where(.posts__card--pictured) {
			grid-template-columns: minmax(0, var(--posts-row-picture)) minmax(0, 1fr);
		}
		:where(.posts--layout-alternating) .posts__card:where(.posts__card--pictured) {
			grid-template-columns: minmax(0, var(--posts-row-picture)) minmax(0, 1fr);
		}
		/* At the end of the row the picture comes after the words, from tablet up. */
		:where(.posts--layout-standard .posts__card, .posts--layout-image-right .posts__card) .posts__frame {
			order: 1;
		}
		:where(.posts--layout-alternating .posts__item:nth-child(even)) .posts__card:where(.posts__card--pictured) {
			grid-template-columns: minmax(0, 1fr) minmax(0, var(--posts-row-picture));
		}
		:where(.posts--layout-alternating .posts__item:nth-child(even) .posts__card) .posts__frame {
			order: 1;
		}
		:where(.posts__card--pictured) .posts__body {
			align-self: start;
		}
	}

	/* Latest: the newest entry is a picture over ruled words; the earlier ones are ruled rows, beside it from desktop.
	   Every title carries an arrow at its end, so a row of words reads as a way in without a Read more under it. */
	:where(.posts--layout-latest) .posts__list {
		border-block-start: 0;
	}
	:where(.posts--layout-latest) .posts__item:where(:first-child) {
		margin-block-end: var(--so-space-xl);
		border-block-end: 0;
	}
	/* The newest update leads with its date and title, then its picture, then its words: what changed comes first. */
	:where(.posts--layout-latest .posts__item:first-child) .posts__card {
		row-gap: var(--so-space-md);
		padding-block: var(--so-space-md) 0;
		border-block-start: 1px solid var(--posts-strong);
	}
	:where(.posts--layout-latest .posts__item:first-child) .posts__frame {
		order: 1;
		margin-block: var(--so-space-md);
	}
	:where(.posts--layout-latest .posts__item:first-child) .posts__text {
		order: 2;
	}
	:where(.posts--layout-latest .posts__item:first-child) .posts__more {
		order: 3;
	}
	:where(.posts--layout-latest) .posts__item:where(:nth-child(2)) {
		border-block-start: 1px solid var(--posts-strong);
	}
	/* The arrow follows the title's last word, however the title wraps. */
	:where(.posts--layout-latest .posts__body) :global(.posts__title) {
		display: block;
		padding-block: var(--so-space-xs);
	}
	:where(.posts__body :global(.posts__title)) :global(.posts__cue) {
		display: inline-block;
		width: 0.8em;
		height: 0.8em;
		margin-inline-start: var(--so-space-xs);
		vertical-align: -0.05em;
		color: var(--so-color-brand);
	}
	:where(.posts--tone-inverse .posts__body :global(.posts__title)) :global(.posts__cue) {
		color: var(--so-color-accent);
	}
	:where(.posts__body :global(.posts__title:dir(rtl))) :global(.posts__cue) {
		transform: scaleX(-1);
	}
	@container (min-width: 56rem) {
		:where(.posts--layout-latest:not(.posts--single)) .posts__list {
			grid-template-columns: minmax(0, 7fr) minmax(0, 5fr);
			column-gap: var(--so-space-2xl);
			align-items: start;
		}
		:where(.posts--layout-latest) .posts__item:where(:first-child) {
			grid-column: 1;
			grid-row: 1 / span var(--posts-rows);
			margin-block-end: 0;
		}
		:where(.posts--layout-latest) .posts__item:where(:not(:first-child)) {
			grid-column: 2;
		}
		:where(.posts--layout-latest .posts__item:not(:first-child)) .posts__card {
			padding-block: var(--so-space-lg);
		}
	}

	/* Grid, masonry and the featured layout: pictures over ruled words, in columns. */
	:where(.posts--layout-grid, .posts--layout-masonry, .posts--layout-featured) .posts__list {
		gap: var(--so-space-2xl) var(--so-space-xl);
		border-block-start: 0;
	}
	:where(.posts--layout-grid, .posts--layout-masonry, .posts--layout-featured) .posts__item {
		border-block-end: 0;
	}
	:where(.posts--layout-grid, .posts--layout-masonry, .posts--layout-featured) .posts__card {
		gap: var(--so-space-md);
		padding-block: 0;
	}
	:where(.posts--layout-grid, .posts--layout-masonry, .posts--layout-featured) .posts__body {
		padding-block-start: var(--so-space-md);
		border-block-start: 1px solid var(--posts-strong);
	}
	:where(.posts--layout-masonry .posts__card) :global(.posts__image) {
		aspect-ratio: auto;
	}
	@container (min-width: 42rem) {
		:where(.posts--layout-grid, .posts--layout-featured) .posts__list {
			grid-template-columns: repeat(min(2, var(--posts-cols)), minmax(0, 1fr));
		}
		:where(.posts--layout-featured) .posts__item:where(:first-child) {
			grid-column: 1 / -1;
		}
		:where(.posts--layout-masonry) .posts__list {
			display: block;
			column-count: min(2, var(--posts-cols));
			column-gap: var(--so-space-xl);
		}
		:where(.posts--layout-masonry) .posts__item {
			break-inside: avoid;
			margin-block-end: var(--so-space-2xl);
		}
		:where(.posts--layout-grid, .posts--layout-masonry, .posts--layout-featured) .posts__card:where(.posts__card--pictured) {
			grid-template-columns: minmax(0, 1fr);
		}
		:where(.posts--layout-grid .posts__card, .posts--layout-masonry .posts__card, .posts--layout-featured .posts__card) .posts__frame {
			order: -1;
		}
	}
	@container (min-width: 56rem) {
		:where(.posts--layout-grid) .posts__list {
			grid-template-columns: repeat(var(--posts-cols), minmax(0, 1fr));
		}
		:where(.posts--layout-masonry) .posts__list {
			column-count: var(--posts-cols);
		}
		/* A single update takes one balanced row. With exactly two featured entries,
		   give the second one the same measure as the lead. */
		:where(.posts--layout-grid .posts__item:only-child) .posts__card:where(.posts__card--pictured),
		:where(.posts--layout-featured .posts__item:nth-child(2):last-child) .posts__card:where(.posts__card--pictured) {
			grid-template-columns: minmax(0, var(--posts-lead-picture)) minmax(0, 1fr);
			column-gap: var(--so-space-xl);
		}
		/* The newest entry takes the whole first row. */
		:where(.posts--layout-featured) .posts__list {
			grid-template-columns: repeat(var(--posts-cols), minmax(0, 1fr));
		}
		:where(.posts--layout-featured .posts__item:first-child) .posts__card:where(.posts__card--pictured) {
			grid-template-columns: minmax(0, var(--posts-lead-picture)) minmax(0, 1fr);
			column-gap: var(--so-space-xl);
		}
		:where(.posts--layout-featured .posts__item:first-child) .posts__card {
			align-items: start;
		}
	}

	/* Log: the newest entry stands large beside its picture; the earlier ones are rows of date, words and small picture. */
	:where(.posts--layout-log) .posts__item:where(:first-child) {
		border-block-end: 1px solid var(--posts-strong);
	}
	:where(.posts--layout-log .posts__item:first-child) .posts__card {
		padding-block-start: 0;
	}
	:where(.posts--layout-log) .posts__list {
		border-block-start: 0;
	}
	@container (min-width: 18rem) and (max-width: 41.99rem) {
		:where(.posts--layout-log .posts__item:not(:first-child)) .posts__card:where(.posts__card--pictured) {
			grid-template-columns: minmax(0, 1fr) calc(6.5rem * var(--posts-picture-scale) / 100);
			align-items: start;
		}
		:where(.posts--layout-log .posts__item:not(:first-child) .posts__card) .posts__frame {
			order: 1;
		}
	}
	@container (min-width: 42rem) {
		:where(.posts--layout-log .posts__item:not(:first-child)) .posts__card:where(.posts__card--pictured) {
			grid-template-columns: minmax(0, 1fr) minmax(0, calc(15rem * var(--posts-picture-scale) / 100));
		}
		:where(.posts--layout-log .posts__item:not(:first-child) .posts__card) .posts__frame {
			order: 1;
		}
		:where(.posts--layout-log .posts__item:first-child) .posts__card:where(.posts__card--pictured) {
			grid-template-columns: minmax(0, var(--posts-lead-picture)) minmax(0, 1fr);
		}
	}
	@container (min-width: 56rem) {
		/* The date keeps a column of its own, so the log is read down its dates. */
		:where(.posts--layout-log .posts__item:not(:first-child)) .posts__body:where(:has(.posts__meta)) {
			display: grid;
			grid-template-columns: 10rem minmax(0, 1fr);
			align-content: start;
			align-items: baseline;
			column-gap: var(--so-space-xl);
		}
		:where(.posts--layout-log .posts__item:not(:first-child)) .posts__body:where(:has(.posts__meta)) > :where(:not(.posts__meta)) {
			grid-column: 2;
		}
		:where(.posts--layout-log .posts__item:first-child) .posts__body {
			align-self: end;
		}
		:where(.posts--layout-log .posts__item:first-child .posts__body) :global(.posts__title:where(:nth-child(n))) {
			font-family: var(--so-text-h2-family);
			font-size: var(--so-text-h2-size);
			line-height: var(--so-text-h2-line-height);
			letter-spacing: var(--so-text-h2-tracking);
		}
	}

	/* Storeys: newest on top, oldest at the foot, every picture resting on the one before it, down to the ground line. */
	.posts:where(.posts--layout-storeys) {
		padding-inline: 0;
		padding-block: var(--so-space-xl) 0;
	}
	.posts__inner:where(.posts--layout-storeys *) {
		max-width: none;
		gap: var(--so-space-xl);
	}
	.posts__intro:where(.posts--layout-storeys *) {
		inline-size: calc(100% - 2 * var(--so-container-gutter));
		max-width: var(--so-container-content);
		margin-inline: auto;
	}
	.posts__list:where(.posts--layout-storeys *) {
		display: block;
		border-block-end: var(--so-space-xs) solid var(--so-color-accent);
	}
	.posts__item:where(.posts--layout-storeys *) {
		border: 0;
	}
	.posts__card:where(.posts--layout-storeys *):where(:nth-child(n)) {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		gap: 0;
		padding: 0;
		min-block-size: 15rem;
	}
	.posts__card:where(.posts--layout-storeys .posts__card--pictured) {
		grid-template-columns: minmax(0, 1fr) minmax(0, min(100% - 10.5rem, 46% + (var(--posts-picture-scale) - 100) * 0.3%));
	}
	.posts__card:where(.posts--layout-storeys :not(.posts__card--pictured)) {
		min-block-size: 0;
		border-block-start: 1px solid var(--posts-rule);
	}
	:where(.posts--layout-storeys) .posts__frame {
		grid-column: 2;
		grid-row: 1;
		align-self: stretch;
	}
	:where(.posts--layout-storeys .posts__card) :global(.posts__image:where(:nth-child(n))) {
		contain: size;
		inline-size: 100%;
		block-size: 100%;
		aspect-ratio: auto;
		object-fit: cover;
		border-radius: 0;
	}
	.posts__body:where(.posts--layout-storeys *):where(:nth-child(n)) {
		grid-column: 1;
		grid-row: 1;
		align-self: end;
		padding-block: var(--so-space-md);
		padding-inline: var(--so-container-gutter) var(--so-space-xs);
	}
	/* When text is enlarged, let each floor sit above its entry. */
	@container (max-width: 18rem) {
		.posts__card:where(.posts--layout-storeys .posts__card--pictured) {
			grid-template-columns: minmax(0, 1fr);
		}
		:where(.posts--layout-storeys) .posts__frame {
			grid-column: 1;
			aspect-ratio: 3 / 2;
		}
		.posts__body:where(.posts--layout-storeys .posts__card--pictured *) {
			grid-row: 2;
		}
	}
	@container (min-width: 56rem) {
		/* The start of the type stays on the site grid, even on a cinema display. */
		.posts__card:where(.posts--layout-storeys *) {
			--posts-edge: max(var(--so-container-gutter), (100cqi - var(--so-container-content)) / 2);
		}
		.posts__card:where(.posts--layout-storeys .posts__card--pictured) {
			min-block-size: clamp(25rem, 34cqi, 36rem);
			grid-template-columns: minmax(0, 1fr) minmax(0, min(100% - var(--posts-edge) - 16rem, 66.667% + (var(--posts-picture-scale) - 100) * 0.3%));
		}
		.posts__body:where(.posts--layout-storeys *):where(:nth-child(n)) {
			padding-block: var(--so-space-lg);
			padding-inline: var(--posts-edge) var(--so-space-lg);
		}
		:where(.posts--layout-storeys .posts__headline) :global(.posts__title:where(:nth-child(n))) {
			font-size: calc(var(--so-text-h2-size) * 0.86);
			line-height: var(--so-text-h2-line-height);
		}
	}

	:where(.posts--fit .posts__frame) :global(.posts__image) {
		object-fit: contain;
		background: color-mix(in srgb, currentColor 4%, transparent);
	}
</style>
