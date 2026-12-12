<script>
	/**
	 * Featured post: an eyebrow, a heading and supporting copy, then one entry of a collection shown on its own: its
	 * featured image framed, category, title as the link, date, author and excerpt, hung from a strong rule. The image
	 * sits beside the text or above it; an entry with no image is text alone.
	 *
	 * The Builder fills `items` with that one entry, the newest of the collection, category and tag chosen or the one
	 * `entry` pins; the component only draws it, and `emptyText`, when it is set, until there is one.
	 */
	import { has, isDate } from '../runtime/util.js';
	import SoImage from '../runtime/Image.svelte';
	import SoLink from '../runtime/Link.svelte';

				let {
		eyebrow = 'Latest',
		heading = '',
		headingLevel = 'h2',
		lead = '',
		emptyText = '',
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

	const entries = $derived(items.filter((item) => has(item.pageLink)));
	/** Nothing is published yet and there are words for it: they stand where the supporting text would, which speaks of the entries. */
	const waiting = $derived(entries.length === 0 && has(emptyText));
</script>

<section
	class={['featured-post', 'so-section', `featured-post--tone-${variant_tone}`, `featured-post--layout-${variant_layout}`, so_o?.root, className]}
	id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}
>
	<div class={['featured-post__inner', so_o?.container]}>
		{#if has(eyebrow) || has(heading) || has(lead) || waiting}
			<div class={['featured-post__intro', so_o?.intro]}>
				{#if has(eyebrow)}<p data-so-text={so_text?.('eyebrow')} class="featured-post__eyebrow">{eyebrow}</p>{/if}
				{#if has(heading)}
					<svelte:element this={headingLevel} data-so-text={so_text?.('heading')} class={['featured-post__heading', so_o?.heading]}>{heading}</svelte:element>
				{/if}
				{#if waiting}<p data-so-text={so_text?.('emptyText')} class={['featured-post__lead', so_o?.lead]}>{emptyText}</p>{:else if has(lead)}<p data-so-text={so_text?.('lead')} class={['featured-post__lead', so_o?.lead]}>{lead}</p>{/if}
			</div>
		{/if}
		{#each entries as item (item.id)}
			<article class={['featured-post__card', !has(item.image) && 'featured-post__card--words', so_o?.card]}>
				{#if has(item.image)}<SoImage image={item.image} sizes="auto, 100vw" class={['featured-post__image', so_o?.cardImage]} />{/if}
				<div class={['featured-post__body', so_o?.cardBody]}>
					{#if has(item.category)}<p class={['featured-post__category', so_o?.cardCategory]}>{item.category}</p>{/if}
					<div class="featured-post__title-cell">
						<SoLink link={item.pageLink} appearance="plain" class={['featured-post__title', so_o?.cardTitle]}>{item.title}</SoLink>
					</div>
					{#if has(item.dateLabel) || has(item.byline)}
						<p class={['featured-post__meta', so_o?.cardMeta]}>
							{#if has(item.dateLabel)}
								{#if isDate(item.date)}<time datetime={item.date}>{item.dateLabel}</time>{:else}<span>{item.dateLabel}</span>{/if}
							{/if}
							{#if has(item.byline)}<span>{item.byline}</span>{/if}
						</p>
					{/if}
					{#if has(item.excerpt)}
						<div class="featured-post__text-cell">
							<p class={['featured-post__text', so_o?.cardText]}>{item.excerpt}</p>
						</div>
					{/if}
				</div>
			</article>
		{/each}
	</div>
</section>

<style>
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
		align-content: center;
		padding-block: var(--so-space-section);
	}
	.featured-post__inner {
		display: grid;
		gap: var(--so-space-2xl);
		max-width: calc(var(--so-container-content) + 2 * var(--so-container-gutter));
		margin-inline: auto;
		padding-inline: var(--so-container-gutter);
	}
	.featured-post__intro {
		display: grid;
		align-content: start;
		justify-items: start;
		gap: var(--so-space-sm);
	}
	.featured-post__eyebrow {
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform);
		color: var(--so-color-muted);
	}
	:where(.featured-post--tone-inverse) .featured-post__eyebrow {
		color: var(--so-color-accent);
	}
	.featured-post__heading {
		max-width: 16em;
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h2-size);
		line-height: var(--so-text-h2-line-height);
		font-weight: var(--so-text-h2-weight);
		letter-spacing: var(--so-text-h2-tracking);
		text-transform: var(--so-text-h2-transform);
	}
	.featured-post__lead {
		max-width: 30em;
		font-family: var(--so-text-lead-family);
		font-size: var(--so-text-lead-size);
		line-height: var(--so-text-lead-line-height);
		font-weight: var(--so-text-lead-weight);
		letter-spacing: var(--so-text-lead-tracking);
		color: var(--so-color-muted);
	}
	:where(.featured-post--tone-inverse) .featured-post__lead {
		color: color-mix(in srgb, var(--so-color-on-inverse) 74%, var(--so-color-inverse));
	}
	/*
	 * The newest entry, large: its picture drawn as a frame (one elevation, the section's only), its text beside it
	 * on the page itself, hung from a strong rule. The picture's share is the contract's split.
	 */
	:where(.featured-post) {
		--featured-muted: var(--so-color-muted);
		--featured-rule: color-mix(in srgb, currentColor 16%, transparent);
	}
	:where(.featured-post--tone-inverse) {
		--featured-muted: color-mix(in srgb, var(--so-color-on-inverse) 74%, var(--so-color-inverse));
	}
	.featured-post__card {
		--featured-split: 7;
	}
	.featured-post__card {
		position: relative;
		display: grid;
		gap: var(--so-space-lg);
		padding-block-start: var(--so-space-lg);
		border-block-start: 1px solid currentColor;
	}
	.featured-post__body {
		display: grid;
		align-content: center;
		justify-items: start;
		gap: var(--so-space-sm);
		min-width: 0;
	}
	:where(.featured-post__card) :global(.featured-post__image) {
		display: grid;
		place-items: center;
		width: 100%;
		aspect-ratio: 3 / 2;
		object-fit: cover;
		object-position: top left;
		border: 1px solid var(--featured-rule);
		border-radius: var(--so-radius-lg);
		background-color: var(--so-color-surface-alt);
		box-shadow: var(--so-shadow-md);
	}
	:where(.featured-post--layout-standard .featured-post__card) :global(.featured-post__image) {
		aspect-ratio: 2 / 1;
	}
	.featured-post__category {
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform);
		color: var(--so-color-brand);
	}
	:where(.featured-post--tone-inverse) .featured-post__category {
		color: var(--so-color-accent);
	}
	.featured-post__title-cell,
	.featured-post__text-cell {
		display: flex;
		flex-direction: column;
		align-items: flex-start;
		min-width: 0;
		max-width: 100%;
	}
	:where(.featured-post__card) :global(.featured-post__title) {
		max-width: 20em;
		font-family: var(--so-text-h2-family);
		font-size: max(var(--so-text-h3-size) * 1.5, var(--so-text-h2-size) * 0.75);
		line-height: var(--so-text-h2-line-height);
		font-weight: var(--so-text-h2-weight);
		letter-spacing: var(--so-text-h2-tracking);
		color: inherit;
	}
	/* A 44px target: the title's box pads out and the neighbours' spacing takes it back. */
	:where(.featured-post__card) :global(.featured-post__title) {
		padding-block: var(--so-space-xs);
		margin-block: calc(var(--so-space-xs) * -1);
	}
	/* The whole entry is the link: the title's box stretches over the card. */
	:where(.featured-post__card) :global(.featured-post__title)::after {
		content: '';
		position: absolute;
		inset: 0;
	}
	.featured-post__meta {
		display: flex;
		flex-wrap: wrap;
		gap: 0 var(--so-space-sm);
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		letter-spacing: var(--so-text-eyebrow-tracking);
		font-variant-numeric: tabular-nums;
		color: var(--featured-muted);
	}
	.featured-post__text {
		max-width: 30em;
		font-family: var(--so-text-body-family);
		font-size: var(--so-text-body-size);
		line-height: var(--so-text-body-line-height);
		letter-spacing: var(--so-text-body-tracking);
		color: var(--featured-muted);
	}
	/* A cue that the whole card goes somewhere: muted, as the arrows at the end of a post list's rows are, and in the
	   action colour once the pointer is on the card, so it never reads as a link that lost its words. */
	.featured-post__body::after {
		content: '→';
		content: '→' / '';
		margin-block-start: var(--so-space-xs);
		color: var(--featured-muted);
	}
	@media (hover: hover) {
		.featured-post__body:where(.featured-post__card:hover *)::after {
			color: var(--so-surface-ink, var(--so-color-brand));
		}
	}
	.featured-post__body:where(:dir(rtl))::after {
		content: '←';
		content: '←' / '';
	}
	@media (hover: hover) {
		:where(.featured-post__card:hover) :global(.featured-post__title) {
			color: var(--so-surface-ink, var(--so-color-brand));
		}
	}

	@media (min-width: 768px) {
		:where(.featured-post--layout-image-left) .featured-post__card {
			display: flex;
			align-items: center;
			column-gap: var(--so-space-2xl);
		}
		:where(.featured-post--layout-image-left .featured-post__card) :global(.featured-post__image) {
			flex: 0 0 calc((100% - var(--so-space-2xl)) * var(--featured-split) / 12);
			min-width: 0;
		}
		:where(.featured-post--layout-image-left .featured-post__card > .featured-post__body) {
			flex: 1 1 0;
			min-width: 0;
		}
	}

	/* Product stage: the section opens a page on the theme's stage colour. */
	:where(.featured-post--tone-stage) {
		background-color: var(--so-color-stage, var(--so-color-brand));
		background-image: repeating-radial-gradient(
			circle at 85% 80%,
			transparent 0 calc(var(--so-space-stage-ring, 72px) - 1.5px),
			var(--so-color-stage-line, transparent) calc(var(--so-space-stage-ring, 72px) - 1px) var(--so-space-stage-ring, 72px)
		);
		color: var(--so-color-on-stage, var(--so-color-on-brand));
		--so-surface-ink: var(--so-color-stage-action, var(--so-color-on-brand));
		--so-surface-ink-text: var(--so-color-on-stage-action, var(--so-color-brand-strong));
		--so-surface-ink-hover: color-mix(in srgb, var(--so-color-stage-action, var(--so-color-on-brand)) 88%, var(--so-color-stage, var(--so-color-brand)));
		--so-surface-ink-secondary: currentColor;
		--so-surface-ink-secondary-edge: color-mix(in srgb, currentColor 60%, transparent);
		--featured-muted: color-mix(in srgb, var(--so-color-on-stage, var(--so-color-on-brand)) 84%, var(--so-color-stage, var(--so-color-brand)));
	}
	.featured-post__eyebrow:where(.featured-post--tone-stage *), .featured-post__lead:where(.featured-post--tone-stage *) {
		color: color-mix(in srgb, var(--so-color-on-stage, var(--so-color-on-brand)) 84%, var(--so-color-stage, var(--so-color-brand)));
	}
	/* On the stage the entry is the opening: the section's own heading is the line above it, and the entry's title takes
	   the display size. */
	.featured-post__inner:where(.featured-post--tone-stage *) {
		gap: var(--so-space-lg);
	}
	.featured-post__heading:where(.featured-post--tone-stage *) {
		font-family: var(--so-text-h3-family);
		font-size: var(--so-text-h3-size);
		line-height: var(--so-text-h3-line-height);
		font-weight: var(--so-text-h3-weight);
		letter-spacing: var(--so-text-h3-tracking);
	}
	.featured-post__intro:where(.featured-post--tone-stage *) {
		gap: var(--so-space-2xs);
	}
	.featured-post__lead:where(.featured-post--tone-stage *) {
		font-size: var(--so-text-body-size);
		line-height: var(--so-text-body-line-height);
	}
	.featured-post__card:where(.featured-post--tone-stage *) {
		padding-block-start: var(--so-space-xl);
		border-color: color-mix(in srgb, currentColor 34%, transparent);
	}
	:where(.featured-post--tone-stage .featured-post__card) :global(.featured-post__title) {
		text-wrap: balance;
		font-size: var(--so-text-display-size);
		line-height: var(--so-text-display-line-height);
		letter-spacing: var(--so-text-display-tracking);
		max-width: 16em;
	}
	.featured-post__category:where(.featured-post--tone-stage *) {
		color: currentColor;
	}
	.featured-post__text:where(.featured-post--tone-stage *) {
		font-size: var(--so-text-lead-size);
		line-height: var(--so-text-lead-line-height);
	}
	@media (hover: hover) {
		:where(.featured-post--tone-stage .featured-post__card:hover) :global(.featured-post__title) {
			color: inherit;
			text-decoration: underline;
			text-decoration-thickness: 0.06em;
			text-underline-offset: 0.12em;
		}
	}

	.featured-post__body:where(.featured-post--tone-stage *)::after {
		font-size: var(--so-text-h2-size);
		line-height: 1;
		color: currentColor;
	}
	/* No picture: the title takes the start of the row, larger, and what the entry says takes the end. */
	@media (min-width: 768px) {
		.featured-post__body:where(.featured-post__card--words *) {
			flex: 1;
			grid-template-columns: minmax(0, 7fr) minmax(0, 5fr);
			grid-template-rows: auto auto auto 1fr;
			align-content: start;
			column-gap: var(--so-space-2xl);
		}
		.featured-post__body:where(.featured-post__card--words *) > :where(:not(.featured-post__title-cell)) {
			grid-column: 2;
		}
		.featured-post__title-cell:where(.featured-post__card--words *) {
			grid-column: 1;
			grid-row: 1 / span 4;
			align-self: start;
		}
		:where(.featured-post__card--words) :global(.featured-post__title) {
			font-size: var(--so-text-h1-size);
			line-height: var(--so-text-h1-line-height);
		}
		.featured-post__body:where(.featured-post__card--words *)::after {
			grid-column: 2;
		}
	}
</style>
