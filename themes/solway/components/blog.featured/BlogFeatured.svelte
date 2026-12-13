<script>
	/**
	 * One pinned or recent article. The Builder supplies the entries.
	 * Each card has one link, named by its title. The reading cue belongs to that link.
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
		imageShape = 'auto',
		showExcerpt = true,
		showDate = true,
		showAuthor = true,
		showCategories = true,
		showReadMore = true,
		readMoreLabel = 'Read more',
		items = [],
		variant_tone = 'default',
		variant_layout = 'image-left',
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
</script>

{#if entries.length || so_editing || (headingLevel === 'h1' && has(heading))}
<section
	class={['featured-post', 'so-section', `featured-post--tone-${variant_tone}`, `featured-post--layout-${variant_layout}`, so_o?.root, className]}
	id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}
>
	<div class={['featured-post__inner', 'so-container', so_o?.container]}>
		{#if has(eyebrow) || has(heading) || has(lead)}
			<div class={['featured-post__intro', so_o?.intro]}>
				{#if has(eyebrow)}<p data-so-text={so_text?.('eyebrow')} class={['featured-post__eyebrow', so_o?.eyebrow]}>{eyebrow}</p>{/if}
				{#if has(heading)}
					<svelte:element this={headingLevel} data-so-text={so_text?.('heading')} class={['featured-post__heading', so_o?.heading]}>{heading}</svelte:element>
				{/if}
				{#if has(lead)}<p data-so-text={so_text?.('lead')} class={['featured-post__lead', so_o?.lead]}>{lead}</p>{/if}
			</div>
		{/if}
		{#each entries as item (item.id)}
			<SoLink card="div" link={item.pageLink} class="featured-post__target" aria-labelledby={uid + '-' + item.id}>
				<article class={['featured-post__card', so_o?.card]}>
					{#if showImages && has(item.image)}
						<div class={['featured-post__frame', so_o?.frame]} data-shape={imageShape}>
							<SoImage image={item.image} sizes="auto, 100vw" class={['featured-post__image', so_o?.cardImage]} />
						</div>
					{/if}
					<div class={['featured-post__body', so_o?.cardBody]}>
						{#if showCategories && has(item.category)}
							<p class={['featured-post__category', so_o?.cardCategory]}>{item.category}</p>
						{/if}
						<svelte:element this={itemHeading} id={uid + '-' + item.id} class={['featured-post__title', so_o?.cardTitle]}>{item.title}</svelte:element>
						{#if dated(item) || authored(item)}
							<p class={['featured-post__meta', so_o?.cardMeta]}>
								{#if dated(item)}
									{#if isDate(item.date)}<time datetime={item.date}>{item.dateLabel}</time>{:else}<span>{item.dateLabel}</span>{/if}
								{/if}
								{#if authored(item)}<span>{item.byline}</span>{/if}
							</p>
						{/if}
						{#if showExcerpt && has(item.excerpt)}
							<p class={['featured-post__text', so_o?.cardText]}>{item.excerpt}</p>
						{/if}
						{#if showReadMore && has(readMoreLabel)}
							<span class={['featured-post__more', 'so-btn', 'so-btn--text', so_o?.cardReadMore]} aria-hidden="true">{readMoreLabel}</span>
						{/if}
					</div>
				</article>
			</SoLink>
		{/each}
	</div>
</section>
{/if}

<style>
	.featured-post {
		--article-note: var(--so-color-muted);
		--article-label: var(--so-color-brand);
		padding-block: var(--so-space-section);
		align-content: center;
		background: var(--so-color-background);
		color: var(--so-color-text);
	}
	.featured-post:where(.featured-post--tone-muted) {
		background: var(--so-color-surface-alt);
	}
	.featured-post:where(.featured-post--tone-inverse) {
		--article-note: color-mix(in srgb, var(--so-color-on-inverse) 84%, var(--so-color-inverse));
		--article-label: var(--so-color-accent);
		background: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
	}
	.featured-post:where(.featured-post--tone-opening) {
		--article-note: var(--so-color-on-opening-muted, var(--so-color-muted));
		--article-label: var(--so-color-opening-label, var(--so-color-brand));
		background: var(--so-color-opening, var(--so-color-surface-alt));
		color: var(--so-color-on-opening, var(--so-color-text));
	}
	.featured-post__inner {
		container-type: inline-size;
		display: flex;
		flex-direction: column;
		gap: var(--so-space-xl);
	}
	.featured-post__intro {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-xs);
		max-width: var(--so-container-reading);
	}
	.featured-post__eyebrow, .featured-post__category {
		color: var(--article-label);
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform, none);
	}
	.featured-post__heading {
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h2-size);
		line-height: var(--so-text-h2-line-height);
		font-weight: var(--so-text-h2-weight);
		letter-spacing: var(--so-text-h2-tracking);
		text-transform: var(--so-text-h2-transform, none);
	}
	.featured-post__lead {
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
	:global(.featured-post__target) {
		display: block;
		min-height: max(44px, 2.75rem);
		border-radius: var(--so-radius-md);
		align-content: center;
	}
	:global(.featured-post__target:where(:focus-visible)) {
		outline: 2px solid var(--so-surface-ink, var(--so-color-focus));
		outline-offset: 4px;
	}
	.featured-post__card {
		--featured-split: 6;
		display: flex;
		flex-direction: column;
		gap: var(--so-space-md);
		min-width: 0;
	}
	.featured-post__frame {
		overflow: hidden;
		min-width: 0;
		border-radius: var(--so-radius-lg);
	}
	:where(.featured-post__frame) :global(.featured-post__image) {
		width: 100%;
		aspect-ratio: 3 / 2;
		object-fit: cover;
	}
	:where(.featured-post__frame[data-shape='16/9'], .featured-post--layout-standard .featured-post__frame[data-shape='auto']) :global(.featured-post__image) {
		aspect-ratio: 16 / 9;
	}
	:where(.featured-post__frame[data-shape='4/3']) :global(.featured-post__image) {
		aspect-ratio: 4 / 3;
	}
	:where(.featured-post__frame[data-shape='1/1']) :global(.featured-post__image) {
		aspect-ratio: 1;
	}
	:where(.featured-post__frame[data-shape='3/4']) :global(.featured-post__image) {
		aspect-ratio: 3 / 4;
	}
	.featured-post__body {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-xs);
		min-width: 0;
	}
	.featured-post__title {
		text-wrap: pretty;
		max-width: 23em;
		text-decoration: underline 1px;
		text-underline-offset: 0.18em;
		text-decoration-color: color-mix(in srgb, currentColor 38%, transparent);
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h2-size);
		line-height: var(--so-text-h2-line-height);
		font-weight: var(--so-text-h2-weight);
		letter-spacing: var(--so-text-h2-tracking);
		text-transform: var(--so-text-h2-transform, none);
	}
	.featured-post__meta {
		display: flex;
		flex-wrap: wrap;
		gap: var(--so-space-xs) var(--so-space-md);
		color: var(--article-note);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
	}
	.featured-post__text {
		font-size: var(--so-text-lead-size);
		line-height: var(--so-text-lead-line-height);
		color: var(--article-note);
		max-width: 27em;
	}
	.featured-post__more {
		align-self: start;
		display: block;
		max-width: 100%;
		min-height: 0;
		/* From the text's edge, with the theme's room for the arrow kept at the end. */
		padding-block: 0;
		padding-inline-start: 0;
	}
	@media (hover: hover) {
		:where(.featured-post__card:hover) .featured-post__title {
			text-decoration-thickness: 2px;
			text-decoration-color: currentColor;
		}
	}
	@media print {
		.featured-post__card {
			break-inside: avoid;
		}
	}
	:where(.featured-post--layout-standard) :global(.featured-post__target) {
		max-width: var(--so-container-reading);
	}
	@container (min-width: 42rem) {
		:where(.featured-post--layout-image-left, .featured-post--layout-image-right) .featured-post__card {
			flex-direction: row;
			align-items: center;
			column-gap: var(--so-space-lg);
		}
		:where(.featured-post--layout-image-left, .featured-post--layout-image-right) .featured-post__frame {
			flex: 0 0 calc((100% - var(--so-space-lg)) * var(--featured-split) / 12);
		}
		:where(.featured-post--layout-image-right) .featured-post__frame {
			order: 1;
		}
		:where(.featured-post--layout-image-left, .featured-post--layout-image-right) .featured-post__body {
			flex: 1 1 0;
		}
	}
</style>
