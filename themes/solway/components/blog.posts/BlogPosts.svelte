<script>
	/**
	 * A collection’s newest articles in their editorial order. The Builder supplies the entries.
	 * Each card has one link, named by its title. The reading cue belongs to that link.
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
		archiveLabel = '',
		archiveLink = null,
		items = [],
		variant_tone = 'default',
		variant_layout = 'grid',
		showImages = true,
		so_text,
		so_editing,
		so_o = undefined,
		so_id = undefined,
		so_appear = undefined,
		so_stagger = undefined,
		class: className = ''
	} = $props();

	const uid = $props.id();
	// With no section heading, keep its level for the items. Reserve Heading 1 for the page title.
	const itemHeading = $derived(`h${Math.min(Number(/^h([1-6])$/.exec(headingLevel)?.[1] ?? 2) + (has(heading) || headingLevel === 'h1' ? 1 : 0), 6)}`);
	const entries = $derived(items.filter((item) => has(item.pageLink) && has(item.title)));
	const dated = (item) => showDate && has(item.dateLabel);
	const authored = (item) => showAuthor && has(item.byline);
	const pictured = $derived(showImages && variant_layout !== 'text');
	const archive = $derived(has(archiveLabel) && has(archiveLink));
</script>

{#if entries.length || so_editing || (headingLevel === 'h1' && has(heading))}
<section
	class={[
		'posts',
		'so-section',
		`posts--tone-${variant_tone}`,
		`posts--layout-${variant_layout}`,
		`posts--columns-${columns}`,
		so_o?.root,
		className
	]}
	id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}
>
	<div class={['posts__inner', 'so-container', so_o?.container]}>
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
			<ul class={['posts__list', so_o?.list]} data-count={entries.length} data-grid={variant_layout === 'featured' ? entries.length - 1 : entries.length}>
				{#each entries as item (item.id)}
					<li class="posts__item">
						<SoLink card="div" link={item.pageLink} class="posts__target" aria-labelledby={uid + '-' + item.id}>
							<article class={['posts__card', so_o?.card]}>
								{#if pictured && has(item.image)}
									<div class={['posts__frame', so_o?.frame]} data-shape={imageShape}>
										<SoImage image={item.image} sizes="auto, 100vw" class={['posts__image', so_o?.cardImage]} />
									</div>
								{/if}
								<div class={['posts__body', so_o?.cardBody]}>
									{#if showCategories && has(item.category)}
										<p class={['posts__category', so_o?.cardCategory]}>{item.category}</p>
									{/if}
									<svelte:element this={itemHeading} id={uid + '-' + item.id} class={['posts__title', so_o?.cardTitle]}>{item.title}</svelte:element>
									{#if dated(item) || authored(item)}
										<p class={['posts__meta', so_o?.cardMeta]}>
											{#if dated(item)}
												{#if isDate(item.date)}<time datetime={item.date}>{item.dateLabel}</time>{:else}<span>{item.dateLabel}</span>{/if}
											{/if}
											{#if authored(item)}<span>{item.byline}</span>{/if}
										</p>
									{/if}
									{#if showExcerpt && has(item.excerpt)}
										<p class={['posts__text', so_o?.cardText]}>{item.excerpt}</p>
									{/if}
									{#if showReadMore && has(readMoreLabel)}
										<span class={['posts__more', 'so-btn', 'so-btn--text', so_o?.cardReadMore]} aria-hidden="true">{readMoreLabel}</span>
									{/if}
								</div>
							</article>
						</SoLink>
					</li>
				{/each}
			</ul>
		{/if}
		{#if archive}
			<SoLink link={archiveLink} appearance="text" class={['posts__archive', so_o?.archive]} data-so-text={so_text?.('archiveLabel')}>{archiveLabel}</SoLink>
		{/if}
	</div>
</section>
{/if}

<style>
	.posts {
		--article-note: var(--so-color-muted);
		--article-label: var(--so-color-brand);
		padding-block: var(--so-space-section);
		align-content: center;
		background: var(--so-color-background);
		color: var(--so-color-text);
	}
	.posts:where(.posts--tone-muted) {
		background: var(--so-color-surface-alt);
	}
	.posts:where(.posts--tone-inverse) {
		--article-note: color-mix(in srgb, var(--so-color-on-inverse) 84%, var(--so-color-inverse));
		--article-label: var(--so-color-accent);
		background: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
	}
	.posts:where(.posts--tone-opening) {
		--article-note: var(--so-color-on-opening-muted, var(--so-color-muted));
		--article-label: var(--so-color-opening-label, var(--so-color-brand));
		background: var(--so-color-opening, var(--so-color-surface-alt));
		color: var(--so-color-on-opening, var(--so-color-text));
	}
	.posts__inner {
		container-type: inline-size;
		display: flex;
		flex-direction: column;
		gap: var(--so-space-xl);
	}
	.posts__intro {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-xs);
		max-width: var(--so-container-reading);
	}
	.posts__eyebrow, .posts__category {
		color: var(--article-label);
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform, none);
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
		max-width: 27em;
		color: var(--article-note);
		font-family: var(--so-text-lead-family);
		font-size: var(--so-text-lead-size);
		line-height: var(--so-text-lead-line-height);
		font-weight: var(--so-text-lead-weight);
		letter-spacing: var(--so-text-lead-tracking);
		text-transform: var(--so-text-lead-transform, none);
	}

	/* The image and the words share a single focus ring. Zoom stays inside the picture. */
	:global(.posts__target) {
		display: block;
		min-height: max(44px, 2.75rem);
		border-radius: var(--so-radius-md);
		align-content: center;
	}
	:global(.posts__target:where(:focus-visible)) {
		outline: 2px solid var(--so-surface-ink, var(--so-color-focus));
		outline-offset: 4px;
	}
	.posts__card {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-md);
		min-width: 0;
	}
	.posts__frame {
		overflow: hidden;
		min-width: 0;
		border-radius: var(--so-radius-lg);
	}
	:where(.posts__frame) :global(.posts__image) {
		width: 100%;
		aspect-ratio: 3 / 2;
		object-fit: cover;
	}
	:where(.posts__frame[data-shape='16/9'], .posts--layout-standard .posts__frame[data-shape='auto']) :global(.posts__image) {
		aspect-ratio: 16 / 9;
	}
	:where(.posts__frame[data-shape='4/3']) :global(.posts__image) {
		aspect-ratio: 4 / 3;
	}
	:where(.posts__frame[data-shape='1/1']) :global(.posts__image) {
		aspect-ratio: 1;
	}
	:where(.posts__frame[data-shape='3/4']) :global(.posts__image) {
		aspect-ratio: 3 / 4;
	}
	.posts__body {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-xs);
		min-width: 0;
	}
	.posts__title {
		text-wrap: pretty;
		max-width: 23em;
		text-decoration: underline 1px;
		text-underline-offset: 0.18em;
		text-decoration-color: color-mix(in srgb, currentColor 38%, transparent);
		font-family: var(--so-text-h3-family);
		font-size: var(--so-text-h3-size);
		line-height: var(--so-text-h3-line-height);
		font-weight: var(--so-text-h3-weight);
		letter-spacing: var(--so-text-h3-tracking);
		text-transform: var(--so-text-h3-transform, none);
	}
	.posts__meta {
		display: flex;
		flex-wrap: wrap;
		gap: var(--so-space-xs) var(--so-space-md);
		color: var(--article-note);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
	}
	.posts__text {
		color: var(--article-note);
		max-width: 27em;
	}
	.posts__more {
		align-self: start;
		display: block;
		max-width: 100%;
		min-height: 0;
		/* From the text's edge, with the theme's room for the arrow kept at the end. */
		padding-block: 0;
		padding-inline-start: 0;
	}
	@media (hover: hover) {
		:where(.posts__card:hover) .posts__title {
			text-decoration-thickness: 2px;
			text-decoration-color: currentColor;
		}
	}
	@media print {
		.posts__card {
			break-inside: avoid;
		}
	}

	/* With only one entry, keep a reading measure. Give its neighbours their own line. */
	.posts__list {
		--posts-split: 5;
		--posts-base: 26%;
		--posts-columns: 3;
		display: flex;
		flex-direction: column;
		gap: var(--so-space-xl) var(--so-space-lg);
	}
	:where(.posts--columns-2) .posts__list {
		--posts-base: 38%;
		--posts-columns: 2;
	}
	:where(.posts--columns-4) .posts__list {
		--posts-base: 21%;
		--posts-columns: 4;
	}
	/* Four entries sit in two pairs at three across. Five sit in a three and a two
	   at four across. The lead entry, if any, occupies its own row above them. */
	:where(.posts--columns-3) .posts__list:where([data-grid='4']) {
		--posts-base: 38%;
	}
	:where(.posts--columns-4) .posts__list:where([data-grid='5']) {
		--posts-base: 26%;
	}
	.posts__item {
		min-width: 0;
	}
	:where(.posts--layout-grid, .posts--layout-featured) .posts__list {
		flex-flow: row wrap;
	}
	:where(.posts--layout-grid, .posts--layout-featured) .posts__item {
		flex: 1 1 max(min(100%, 15rem), var(--posts-base));
	}
	:where(.posts--layout-featured) .posts__item:where(:first-child) {
		flex-basis: 100%;
	}
	:where(.posts--layout-featured .posts__item:first-child) .posts__title {
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h2-size);
		line-height: var(--so-text-h2-line-height);
		font-weight: var(--so-text-h2-weight);
		letter-spacing: var(--so-text-h2-tracking);
		text-transform: var(--so-text-h2-transform, none);
	}
	:where(.posts--layout-standard, .posts--layout-text) .posts__list,
	:where(.posts--layout-grid, .posts--layout-masonry) .posts__list:where([data-count='1']) {
		max-width: var(--so-container-reading);
	}
	:where(.posts--layout-grid) .posts__item,
	:where(.posts--layout-featured) .posts__item:where(:not(:first-child)) {
		max-width: var(--so-container-reading);
	}
	:where(.posts--layout-text) .posts__list {
		gap: 0;
		border-block-start: 1px solid color-mix(in srgb, currentColor 18%, transparent);
	}
	:where(.posts--layout-text) .posts__item {
		padding-block: var(--so-space-lg);
		border-block-end: 1px solid color-mix(in srgb, currentColor 18%, transparent);
	}
	:where(.posts--layout-masonry) .posts__list {
		display: block;
		columns: var(--posts-columns) 15rem;
	}
	:where(.posts--layout-masonry) .posts__item {
		break-inside: avoid;
		padding-block-end: var(--so-space-xl);
	}
	:where(.posts--layout-masonry .posts__frame[data-shape='auto']) :global(.posts__image) {
		aspect-ratio: auto;
	}
	:global(.posts__archive) {
		align-self: start;
		min-height: max(44px, 2.75rem);
		max-width: 100%;
	}

	/* Preserve a readable column beside each photograph, even at the widest setting. */
	@container (min-width: 40rem) {
		:where(.posts--layout-image-left, .posts--layout-image-right, .posts--layout-alternating, .posts--layout-featured .posts__item:first-child) .posts__card {
			flex-direction: row;
			align-items: center;
			gap: var(--so-space-lg);
		}
		:where(.posts--layout-image-left, .posts--layout-image-right, .posts--layout-alternating, .posts--layout-featured .posts__item:first-child) .posts__frame {
			flex: 0 1 calc((100% - var(--so-space-lg)) * var(--posts-split) / 12);
		}
		:where(.posts--layout-image-left, .posts--layout-image-right, .posts--layout-alternating, .posts--layout-featured .posts__item:first-child) .posts__body {
			flex: 1 0 min(100%, 17rem);
		}
		:where(.posts--layout-image-right, .posts--layout-alternating .posts__item:nth-child(even)) .posts__frame {
			order: 1;
		}
	}
</style>
