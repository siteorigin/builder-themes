<script>
	/**
	 * Featured entry: one entry of a collection shown large, its details beside the picture. The picture is the
	 * target as well as the title (the title's link covers the whole entry); the details are the title, a caption of
	 * category and date, the excerpt and the author, set from a hairline at the foot of the picture. With the
	 * Standard layout the picture runs across and the details sit under it in two columns.
	 *
	 * The Builder fills `items` with that one entry, the newest of the collection, category and tag chosen or the one
	 * `entry` pins; the component only draws it, and nothing when there is none.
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
		items = [],
		variant_tone = 'default',
		variant_layout = 'image-left',
		so_text,
		so_o = undefined,
		so_id = undefined,
		so_appear = undefined,
		so_stagger = undefined,
		class: className = ''
	} = $props();

	/**
	 * A picture cut to a slot is drawn larger than the slot: a panorama in a square one, three times as wide. So the
	 * width asked for is the whole picture's as it is drawn, from its own shape and the slot's (width over height).
	 */
	const cropped = (image, slot, sizes) => {
		const over = Number(image?.width) / Number(image?.height) / slot;
		return over > 1 ? sizes.replace(/^auto, /, '').replace(/[\d.]+(?=(?:px|vw|rem)(?:,|$))/g, (length) => String(Math.round(Number(length) * over))) : sizes;
	};

	const entries = $derived(items.filter((item) => has(item.pageLink)));
	const hasIntro = $derived(has(eyebrow) || has(heading) || has(lead));
	const split = $derived((has(eyebrow) || has(heading)) && has(lead));
</script>

<section
	class={['featured-post', 'so-section', `featured-post--tone-${variant_tone}`, `featured-post--layout-${variant_layout}`, so_o?.root, className]}
	id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}
>
	<div class={['featured-post__inner', so_o?.container]}>
		{#if hasIntro}
			<div class={['featured-post__intro', split && 'featured-post__intro--split', has(eyebrow) && 'featured-post__intro--eyebrow']}>
				{#if has(eyebrow)}<p data-so-text={so_text?.('eyebrow')} class="featured-post__eyebrow">{eyebrow}</p>{/if}
				{#if has(heading)}
					<svelte:element this={headingLevel} data-so-text={so_text?.('heading')} class={['featured-post__heading', so_o?.heading]}>{heading}</svelte:element>
				{/if}
				{#if has(lead)}<p data-so-text={so_text?.('lead')} class={['featured-post__lead', so_o?.lead]}>{lead}</p>{/if}
			</div>
		{/if}
		{#each entries as item (item.id)}
			<article class={['featured-post__card', so_o?.card]}>
				{#if has(item.image)}<SoImage image={item.image} sizes={cropped(item.image, 3 / 2, variant_layout === 'standard' ? '100vw' : '(min-width: 1024px) 66vw, 100vw')} class={['featured-post__image', so_o?.cardImage]} />{/if}
				<div class={['featured-post__body', so_o?.cardBody]}>
					<div class={['featured-post__words', so_o?.cardTitleColumn]}>
						<SoLink link={item.pageLink} appearance="plain" class={['featured-post__title', so_o?.cardTitle]}>{item.title}</SoLink>
						{#if has(item.category)}<p class={['featured-post__category', so_o?.cardCategory]}>{item.category}</p>{/if}
						{#if has(item.dateLabel) || has(item.byline)}
							<p class={['featured-post__meta', so_o?.cardMeta]}>{#if has(item.dateLabel)}{#if isDate(item.date)}<time datetime={item.date}>{item.dateLabel}</time>{:else}<span>{item.dateLabel}</span>{/if}{/if}{#if has(item.dateLabel) && has(item.byline)},&nbsp;{/if}{#if has(item.byline)}<span>{item.byline}</span>{/if}</p>
						{/if}
					</div>
					{#if has(item.excerpt)}<div class={['featured-post__excerpt', so_o?.cardExcerptColumn]}><p class={['featured-post__text', so_o?.cardText]}>{item.excerpt}</p></div>{/if}
				</div>
			</article>
		{/each}
	</div>
</section>

<style>
	/* Each tone paints its own ground from the core tokens, at no specificity. */
	:where(.featured-post--tone-default) {
		background-color: var(--so-color-background);
		color: var(--so-color-text);
	}
	:where(.featured-post--tone-muted) {
		background-color: var(--so-color-surface-alt);
		color: var(--so-color-text);
	}
	:where(.featured-post--tone-inverse) {
		background-color: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
	}

	.featured-post {
		padding-block: var(--nested-band, var(--so-space-section));
		padding-inline: var(--nested-band, var(--so-container-gutter));
		/* A placement's min height leaves room above and below: the content sits in the middle of it. */
		align-content: center;
	}
	.featured-post__inner {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-2xl);
		width: 100%;
		min-width: 0;
		max-width: var(--so-container-content);
		margin-inline: auto;
	}

	/* The intro hangs from a hairline: the title in the first columns, the lead in the second half of the row. */
	.featured-post__intro {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-xs);
		padding-block-start: var(--so-space-lg);
		border-block-start: 1px solid var(--so-color-border);
	}
	:where(.featured-post--tone-inverse) .featured-post__intro {
		border-color: color-mix(in srgb, currentColor 24%, transparent);
	}
	.featured-post__eyebrow {
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		color: var(--so-color-muted);
	}
	.featured-post__heading {
		max-width: 22ch;
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h2-size);
		line-height: var(--so-text-h2-line-height);
		font-weight: var(--so-text-h2-weight);
		letter-spacing: var(--so-text-h2-tracking);
	}
	.featured-post__lead {
		max-width: 56ch;
		font-family: var(--so-text-lead-family);
		font-size: var(--so-text-lead-size);
		line-height: var(--so-text-lead-line-height);
		font-weight: var(--so-text-lead-weight);
		letter-spacing: var(--so-text-lead-tracking);
		color: var(--so-color-muted);
	}
	:where(.featured-post--tone-inverse) .featured-post__eyebrow,
	:where(.featured-post--tone-inverse) .featured-post__lead,
	:where(.featured-post--tone-inverse) .featured-post__category,
	:where(.featured-post--tone-inverse) .featured-post__meta,
	:where(.featured-post--tone-inverse) .featured-post__text {
		color: var(--so-color-on-inverse);
		opacity: 0.78;
	}

	/*
	 * The entry: stacked on a phone, the picture then its details. The title's link is stretched over the whole entry.
	 * The Card's split, from desktop up in the image-left layout: how many of twelve columns the picture takes beside
	 * the details (the details take the rest); each side its share of what the gap leaves.
	 */
	.featured-post__card {
		--featured-split: 8;
		position: relative;
		display: flex;
		flex-direction: column;
		row-gap: var(--so-space-xs);
	}
	:where(.featured-post__card) :global(.featured-post__image) {
		aspect-ratio: var(--featured-ratio, 3 / 2);
		object-fit: cover;
		object-position: 50% 30%;
		border-radius: var(--so-radius-sm);
	}
	:where(.featured-post--layout-standard) {
		--featured-ratio: 2 / 1;
	}
	/* The Card text's split, from tablet up in the Standard layout: how many of twelve columns the title takes beside the
	   excerpt, the last of them left as air between the two. */
	.featured-post__body {
		--featured-heading-split: 6;
		display: flex;
		flex-wrap: wrap;
		align-content: flex-start;
		min-width: 0;
		max-width: 52ch;
	}
	.featured-post__words {
		flex: 0 0 100%;
		display: flex;
		flex-wrap: wrap;
		align-content: flex-start;
		row-gap: inherit;
		min-width: 0;
	}
	.featured-post__excerpt {
		flex: 0 0 100%;
		min-width: 0;
	}
	:where(.featured-post__body) :global(.featured-post__title) {
		flex: 0 0 100%;
		font-family: var(--so-text-h3-family);
		font-size: var(--so-text-h3-size);
		line-height: var(--so-text-h3-line-height);
		font-weight: var(--so-text-h3-weight);
		letter-spacing: var(--so-text-h3-tracking);
		/* A touch target of 44px or more that takes no more room than the line. */
		padding-block: var(--so-space-sm);
		margin-block: calc(-1 * var(--so-space-sm));
	}
	:where(.featured-post__body) :global(.featured-post__title)::after {
		content: '';
		position: absolute;
		inset: 0;
	}
	.featured-post__category,
	.featured-post__meta {
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		font-weight: var(--so-text-small-weight);
		letter-spacing: var(--so-text-small-tracking);
		color: var(--so-color-muted);
	}
	/* A comma joins the category to the date that follows it. */
	.featured-post__category:where(:has(+ .featured-post__meta))::after {
		content: ',\00a0';
	}
	.featured-post__text {
		margin-block-start: var(--so-space-lg);
		color: var(--so-color-muted);
	}

	/* Under a pointer the picture's tone lowers and the title underlines; nothing moves. */
	@media (hover: hover) {
		:where(.featured-post__card:hover) :global(.featured-post__image) {
			filter: brightness(0.92);
		}
		:where(.featured-post__card:hover) :global(.featured-post__title) {
			text-decoration: underline;
			text-decoration-thickness: 1px;
			text-underline-offset: 0.25em;
		}
	}
	@media (prefers-reduced-motion: no-preference) {
		:where(.featured-post__card) :global(.featured-post__image) {
			transition: filter 200ms ease;
		}
	}
	/* The link's focus ring is round the title; the picture it stands for takes one too. */
	:where(.featured-post__card:has(:global(.featured-post__title):focus-visible)) :global(.featured-post__image) {
		outline: 2px solid var(--so-color-focus);
		outline-offset: 3px;
	}

	@media (min-width: 768px) {
		/* Standard: the details under the picture, the title and caption in the first columns, the excerpt beside. */
		:where(.featured-post--layout-standard) .featured-post__body {
			display: grid;
			grid-template-columns: repeat(12, minmax(0, 1fr));
			column-gap: var(--so-grid-gutter);
			align-content: start;
			max-width: none;
		}
		:where(.featured-post--layout-standard) .featured-post__words {
			display: grid;
			grid-column: 1 / span var(--featured-heading-split);
			grid-row: 1;
			grid-template-columns: subgrid;
		}
		/* Beside a longer excerpt, the title, category and date are spread down its height. */
		:where(.featured-post--layout-standard) .featured-post__words:where(:has(.featured-post__category):has(.featured-post__meta)) {
			align-content: stretch;
		}
		:where(.featured-post--layout-standard .featured-post__body) :global(.featured-post__title),
		:where(.featured-post--layout-standard) .featured-post__category,
		:where(.featured-post--layout-standard) .featured-post__meta {
			grid-column: 1 / -2;
		}
		:where(.featured-post--layout-standard) .featured-post__category:where(:has(+ .featured-post__meta))::after {
			content: none;
		}
		:where(.featured-post--layout-standard) .featured-post__excerpt {
			grid-column: calc(var(--featured-heading-split) + 1) / -1;
			grid-row: 1;
		}
		:where(.featured-post--layout-standard) .featured-post__text {
			margin-block-start: 0;
		}
	}

	@media (min-width: 1024px) {
		:where(.featured-post--layout-image-left) .featured-post__card {
			flex-direction: row;
			align-items: flex-end;
			column-gap: var(--so-grid-gutter);
		}
		:where(.featured-post--layout-image-left .featured-post__card) :global(.featured-post__image) {
			flex: 0 0 calc((100% - var(--so-grid-gutter)) * var(--featured-split) / 12);
			min-width: 0;
		}
		:where(.featured-post--layout-image-left) .featured-post__body {
			flex: 1 1 0;
			padding-block-start: var(--so-space-xs);
			border-block-start: 1px solid var(--so-color-border);
		}
		/* Carry the rule to the edge of the column, keeping the excerpt to its reading width. */
		:where(.featured-post--layout-image-left) .featured-post__body:where(:not(:only-child)) {
			max-width: none;
		}
		:where(.featured-post--layout-image-left) .featured-post__text {
			max-width: 52ch;
		}
		:where(.featured-post--layout-image-left.featured-post--tone-inverse) .featured-post__body {
			border-color: color-mix(in srgb, currentColor 24%, transparent);
		}
		.featured-post__intro {
			display: grid;
			grid-template-columns: repeat(12, minmax(0, 1fr));
			column-gap: var(--so-grid-gutter);
			row-gap: var(--so-space-xs);
			align-items: start;
		}
		.featured-post__eyebrow,
		.featured-post__heading {
			grid-column: 1 / span 5;
		}
		.featured-post__lead {
			grid-column: 1 / span 6;
		}
		:where(.featured-post__intro--split) .featured-post__lead {
			grid-column: 7 / -1;
			grid-row: 1;
			align-self: end;
		}
		:where(.featured-post__intro--eyebrow) .featured-post__lead {
			grid-row: 1 / span 2;
		}
	}
</style>
