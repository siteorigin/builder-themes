<script>
	/**
	 * The collection feed supplies published entries in order. Keep one link per
	 * article, with a stretched target over the picture and the optional visual cue.
	 * Text rows keep one date rail even when an individual byline is missing.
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
		pictureFit = 'cover',
		pinHeading = false,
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

	const itemHeading = $derived(`h${Math.min(Number(/^h([1-6])$/.exec(headingLevel)?.[1] ?? 2) + 1, 6)}`);
	const entries = $derived(items.slice(skipNewest ? 1 : 0).filter((item) => has(item.pageLink) && has(item.title)));
	const waiting = $derived(entries.length === 0 && has(emptyText));
	const pictured = $derived(variant_layout !== 'text');
	const dated = (item) => showDate && has(item.dateLabel);
	const authored = (item) => showAuthor && has(item.byline);
	const withMeta = $derived(entries.some((item) => dated(item) || authored(item)));
	const panel = $derived(variant_layout === 'grid' || variant_layout === 'featured');
	const offset = $derived(variant_layout === 'featured' ? 1 : 0);
	const total = $derived(entries.length - offset);

	// Complete rows stay at the chosen width. Share the last two when that avoids
	// an orphan, e.g. seven entries in threes become 3 + 2 + 2, five in fours 3 + 2.
	function across(index) {
		const limit = Number(columns);
		if (index < offset || total === 1) return 1;
		const remaining = total % limit;
		const last = entries.length - index;
		if (total < limit) return total;
		if (remaining === 1 && limit > 2 && last <= limit + 1) return last <= 2 ? 2 : limit - 1;
		if (remaining === 2 && limit === 4 && last <= 6) return 3;
		return last <= remaining ? remaining : limit;
	}
</script>

{#if entries.length || waiting || so_editing || (headingLevel === 'h1' && has(heading))}
<section
	class={[
		'posts',
		'so-section',
		`posts--tone-${variant_tone}`,
		`posts--layout-${variant_layout}`,
		withMeta && 'posts--with-meta',
		pinHeading && 'posts--pin',
		phoneRow && entries.length > 1 && variant_layout === 'grid' && 'posts--phone-row',
		pictureFit === 'contain' && 'posts--fit',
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
					{#if has(eyebrow)}<p data-so-text={so_text?.('eyebrow')} class={['posts__eyebrow', so_o?.eyebrow]}>{eyebrow}</p>{/if}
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
					{#each entries as item, index (item.id)}
						<li class={[
							'posts__item', panel && `posts__item--across-${across(index)}`,
							panel && (index < offset || (index === entries.length - 1 && total % 2)) && 'posts__item--wide-tablet',
							so_o?.entry
						]}>
							<article class={['posts__card', !(pictured && has(item.image)) && 'posts__card--bare', so_o?.card]}>
								{#if pictured && has(item.image)}
									<div class={['posts__frame', so_o?.frame]}>
										<SoImage image={item.image} sizes={variant_layout === 'masonry' ? '(min-width: 768px) 50vw, 100vw' : 'auto, 100vw'} class={['posts__image', so_o?.cardImage]} />
									</div>
								{/if}
								<div class={['posts__body', so_o?.cardBody]}>
									{#if showCategories && has(item.category)}<p class={['posts__category', so_o?.cardCategory]}>{item.category}</p>{/if}
									<svelte:element this={itemHeading} class={['posts__title-cell', so_o?.cardTitle]}>
										<SoLink link={item.pageLink} appearance="plain" class="posts__title">{item.title}</SoLink>
									</svelte:element>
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
										<span aria-hidden="true" class={['posts__more', 'so-btn', 'so-btn--text', so_o?.cardReadMore]}>{readMoreLabel}</span>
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
		grid-template-columns: minmax(0, 1fr);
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
		gap: var(--so-space-xs);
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
		grid-template-columns: minmax(0, 1fr);
		align-content: start;
		gap: var(--so-space-md);
		min-width: 0;
	}
	.posts__body {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		align-content: start;
		justify-items: start;
		gap: var(--so-space-xs);
		min-width: 0;
	}

	/* The picture: a small interface frame, cropped from its top start so UI stays readable. */
	.posts__frame {
		overflow: clip;
		min-width: 0;
		border-radius: var(--so-radius-md);
	}
	:where(.posts__card) :global(.posts__image) {
		display: grid;
		place-items: center;
		width: 100%;
		aspect-ratio: var(--posts-ratio);
		object-fit: cover;
		object-position: top left;
		border: 1px solid var(--posts-rule);
		border-radius: inherit;
		background-color: var(--so-color-surface-alt);
	}
	:where(.posts--fit .posts__card) :global(.posts__image) {
		object-position: center;
		object-fit: contain;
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
	.posts__title-cell {
		min-width: 0;
		max-width: 100%;
		font-family: var(--so-text-h3-family);
		font-size: var(--so-text-h3-size);
		line-height: var(--so-text-h3-line-height);
		font-weight: var(--so-text-h3-weight);
		letter-spacing: var(--so-text-h3-tracking);
		color: inherit;
	}
	:where(.posts--layout-standard .posts__card, .posts--layout-image-left .posts__card, .posts--layout-image-right .posts__card, .posts--layout-alternating .posts__card, .posts--layout-featured .posts__item:first-child) .posts__title-cell {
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
		display: inline-flex;
		align-items: center;
		min-height: 44px;
		max-width: 100%;
		padding-block: var(--so-space-xs);
		margin-block: calc(var(--so-space-xs) * -1);
		color: inherit;
	}
	/* The whole entry is the link: the title's box stretches over it. */
	:where(.posts__card) :global(.posts__title)::after {
		content: '';
		position: absolute;
		inset: 0;
		z-index: 1;
	}
	.posts__meta {
		display: flex;
		flex-wrap: wrap;
		gap: 0 var(--so-space-md);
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
	.posts__more {
		margin-block-start: var(--so-space-xs);
	}

	/* Hover and focus only where a click lands: the whole entry. */
	@media (hover: hover) {
		:where(.posts__card:hover) :global(.posts__title) {
			color: var(--so-surface-ink, var(--so-color-brand));
		}
	}

	/* A single hairline panel. The cue lines up at the foot of each row. */
	:where(.posts--layout-grid, .posts--layout-featured) .posts__list {
		border-block-start: 1px solid var(--posts-rule);
		border-inline-start: 1px solid var(--posts-rule);
	}
	:where(.posts--layout-grid, .posts--layout-featured) .posts__item {
		padding: var(--so-space-lg);
		border-block-end: 1px solid var(--posts-rule);
		border-inline-end: 1px solid var(--posts-rule);
	}

	:where(.posts--layout-grid, .posts--layout-featured) .posts__card {
		height: 100%;
		align-content: stretch;
		grid-template-rows: auto 1fr;
	}
	:where(.posts--layout-grid, .posts--layout-featured) .posts__card:where(.posts__card--bare) {
		grid-template-rows: 1fr;
	}
	:where(.posts--layout-grid, .posts--layout-featured) .posts__body {
		display: flex;
		flex-direction: column;
		align-items: start;
	}
	:where(.posts--layout-grid, .posts--layout-featured) .posts__more {
		margin-block-start: auto;
	}
	:where(.posts--layout-grid, .posts--layout-featured) .posts__text-cell:where(:has(+ .posts__more)) {
		padding-block-end: var(--so-space-xs);
	}
	:where(.posts--layout-masonry) .posts__frame { border-radius: 0; }
	/* Grid, as one row on a phone: each entry a card nearly as wide as the screen, its picture from edge to edge so what
	   it shows can be read, and the next one in sight. */
	@media screen and (max-width: 767.98px) {
		.posts__frame:where(.posts--phone-row *) { border-radius: 0; }
		.posts__list:where(.posts--phone-row *) {
			grid-auto-flow: column;
			grid-auto-columns: min(84vw, 24rem);
			gap: var(--so-space-xs);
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
		--so-surface-link: var(--so-color-brand);
		--so-surface-ink: var(--so-color-brand);
		--so-surface-ink-text: var(--so-color-on-brand);
		--so-surface-ink-hover: var(--so-color-brand-strong);
		--so-surface-ink-secondary: currentColor;
		--so-surface-ink-secondary-edge: currentColor;
	}
	:where(.posts--layout-masonry .posts__card) .posts__title-cell {
		color: var(--so-color-text);
	}
	.posts__category:where(.posts--layout-masonry *) {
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
		:where(.posts--layout-image-right .posts__card:not(.posts__card--bare), .posts--layout-alternating .posts__item:nth-child(even) .posts__card:not(.posts__card--bare)) .posts__frame {
			order: 2;
		}
		/* Featured first: the newest entry takes the whole first row, picture beside text. */
		:where(.posts--layout-featured) .posts__item:where(:first-child) {
			grid-column: 1 / -1;
			padding: var(--so-space-xl);
		}
		/* The changelog row: dates hang in their own column at the start. A list with no date or byline on any row (guides)
		   is one reading column: category, title and excerpt together. */
		:where(.posts--layout-text.posts--with-meta) .posts__body {
			grid-template-columns: min(34%, calc(var(--posts-date-rail) * 1rem)) minmax(0, 1fr);
			column-gap: var(--so-space-lg);
		}
		:where(.posts--layout-text.posts--with-meta) .posts__body > * {
			grid-column: 2;
		}
		:where(.posts--layout-text) .posts__meta {
			grid-column: 1;
			grid-row: 1 / span 5;
			flex-direction: column;
			gap: var(--so-space-xs);
		}
	}
	@media (min-width: 768px) and (max-width: 1023.98px) {
		.posts__item:where(.posts__item--wide-tablet) {
			grid-column: 1 / -1;
		}
		.posts__card:where(.posts__item--wide-tablet *):where(:not(.posts__card--bare)) {
			grid-template-rows: auto;
			grid-template-columns: calc((100% - var(--so-space-lg)) * var(--posts-picture-split) / 12) minmax(0, 1fr);
			column-gap: var(--so-space-lg);
			align-items: center;
		}
	}
	@media (min-width: 1024px) {
		:where(.posts--layout-grid, .posts--layout-featured) .posts__list {
			grid-template-columns: repeat(12, minmax(0, 1fr));
		}
		.posts__item:where(.posts__item--across-1) { grid-column: 1 / -1; }
		.posts__item:where(.posts__item--across-2) { grid-column: span 6; }
		.posts__item:where(.posts__item--across-3) { grid-column: span 4; }
		.posts__item:where(.posts__item--across-4) { grid-column: span 3; }
		.posts__card:where(.posts__item--across-1 *):where(:not(.posts__card--bare)) {
			grid-template-rows: auto;
			grid-template-columns: calc((100% - var(--so-space-2xl)) * var(--posts-picture-split) / 12) minmax(0, 1fr);
			column-gap: var(--so-space-2xl);
			align-items: center;
		}
		.posts__title-cell:where(.posts__item--across-1 *) {
			font-size: var(--so-text-h2-size);
			letter-spacing: var(--so-text-h2-tracking);
		}
		.posts__text:where(.posts__item--across-1 *) {
			font-size: var(--so-text-body-size);
			line-height: var(--so-text-body-line-height);
		}
		.posts__heading-column:where(.posts--pin *) {
			position: sticky;
			top: calc(var(--so-header-offset, 0px) + var(--so-space-lg));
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
	:where(.posts--layout-text .posts__card) .posts__title-cell {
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
		:where(:is(.posts--layout-image-left, .posts--layout-image-right, .posts--layout-alternating) .posts__card--bare) .posts__title-cell {
			grid-area: 2 / 1;
		}
		.posts__meta:where(:is(.posts--layout-image-left, .posts--layout-image-right, .posts--layout-alternating) .posts__card--bare *) {
			grid-area: 3 / 1;
		}
		.posts__text-cell:where(:is(.posts--layout-image-left, .posts--layout-image-right, .posts--layout-alternating) .posts__card--bare *) {
			grid-area: 2 / 2;
		}
		:where(:is(.posts--layout-image-left, .posts--layout-image-right, .posts--layout-alternating) .posts__card--bare) .posts__more {
			grid-area: 3 / 2;
		}
	}
	@media print {
		.posts__heading-column:where(.posts--pin *) { position: static; }
		.posts__item { break-inside: avoid; }
	}
</style>
