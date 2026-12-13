<script>
	/**
	 * Featured post, as the front-page note of a menu: one entry of a collection
	 * shown on its own, its picture on a paper mat beside or above the text, and the text set as a short article
	 * (category in small capitals, the title as the link in the display face, a date in tabular figures with the author,
	 * the excerpt). With no featured picture the text stands alone on the same ruled ground.
	 *
	 * The Builder fills `items` with that one entry, the newest of the collection, category and tag chosen or the one
	 * `entry` pins; the component only draws it. A page title stays even without an entry.
	 */
	import { has, isDate } from '../runtime/util.js';
	import SoImage from '../runtime/Image.svelte';
	import SoLink from '../runtime/Link.svelte';

	let {
		eyebrow = '',
		heading = 'From the kitchen',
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
		showReadMore = false,
		readMoreLabel = 'Read the note',
		items = [],
		so_editing,
		variant_tone = 'default',
		variant_layout = 'image-left',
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
			'featured-post',
			'so-section',
			`featured-post--tone-${variant_tone}`,
			`featured-post--layout-${variant_layout}`,
			`featured-post--shape-${String(imageShape).replace('/', '-')}`,
			so_o?.root,
			className
		]}
		id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}
	>
		<div class={['featured-post__inner', so_o?.container]}>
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
				<SoLink card="div" link={item.pageLink} class="featured-post__link" aria-labelledby={uid + '-' + item.id}>
					<article class={['featured-post__card', picture(item) && 'featured-post__card--pictured', so_o?.card]}>
						{#if picture(item)}
							<div class={['featured-post__frame', so_o?.frame]}>
								<div class="featured-post__crop">
									<SoImage image={item.image} sizes="auto, 100vw" class={['featured-post__image', so_o?.cardImage]} />
								</div>
							</div>
						{/if}
						<div class={['featured-post__body', so_o?.cardBody]}>
							{#if showCategories && has(item.category)}<p class={['featured-post__category', so_o?.cardCategory]}>{item.category}</p>{/if}
							<svelte:element this={itemHeading} id={uid + '-' + item.id} class={['featured-post__title', so_o?.cardTitle]}>{item.title}</svelte:element>
							{#if dated(item) || authored(item)}
								<p class={['featured-post__meta', so_o?.cardMeta]}>
									{#if dated(item)}
										{#if isDate(item.date)}<time datetime={item.date}>{item.dateLabel}</time>{:else}<span>{item.dateLabel}</span>{/if}
									{/if}
									{#if authored(item)}<span>{item.byline}</span>{/if}
								</p>
							{/if}
							{#if showExcerpt && has(item.excerpt)}<p class={['featured-post__text', so_o?.cardText]}>{item.excerpt}</p>{/if}
							{#if showReadMore && has(readMoreLabel)}
								<span class={['featured-post__more', so_o?.cardReadMore]} aria-hidden="true">{readMoreLabel}</span>
							{/if}
						</div>
					</article>
				</SoLink>
			{/each}
		</div>
	</section>
{/if}

<style>
	/* Each tone paints its ground from the core tokens, at no specificity. */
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

	:where(.featured-post) {
		--featured-post-ratio: 3 / 2;
	}
	:where(.featured-post--layout-standard) {
		--featured-post-ratio: 16 / 9;
	}
	:where(.featured-post--shape-16-9) {
		--featured-post-ratio: 16 / 9;
	}
	:where(.featured-post--shape-3-2) {
		--featured-post-ratio: 3 / 2;
	}
	:where(.featured-post--shape-4-3) {
		--featured-post-ratio: 4 / 3;
	}
	:where(.featured-post--shape-1-1) {
		--featured-post-ratio: 1 / 1;
	}
	:where(.featured-post--shape-3-4) {
		--featured-post-ratio: 3 / 4;
	}

	.featured-post {
		align-content: center;
		padding-block: var(--so-space-section);
		overflow-wrap: anywhere;
	}
	.featured-post__inner {
		width: 100%;
		max-width: calc(var(--so-container-content) + 2 * var(--so-container-gutter));
		margin-inline: auto;
		padding-inline: var(--so-container-gutter);
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		row-gap: var(--so-space-xl);
		container-type: inline-size;
	}
	.featured-post__intro {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		gap: var(--so-space-xs);
	}
	.featured-post__eyebrow,
	.featured-post__category {
		margin: 0;
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform);
		color: var(--so-surface-ink, var(--so-color-brand));
	}
	.featured-post__heading {
		margin: 0;
		max-inline-size: 22em;
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h2-size);
		line-height: var(--so-text-h2-line-height);
		font-weight: var(--so-text-h2-weight);
		letter-spacing: var(--so-text-h2-tracking);
		text-wrap: balance;
	}
	.featured-post__lead {
		margin: 0;
		max-inline-size: 34em;
		color: var(--so-color-muted);
		text-wrap: balance;
	}
	:where(.featured-post--tone-inverse) .featured-post__lead {
		color: color-mix(in srgb, currentColor 78%, transparent);
	}
	/* The picture and the reading cue belong to the title's one link. */
	:where(.featured-post) :global(.featured-post__link) {
		display: block;
		min-inline-size: 0;
		color: inherit;
		text-decoration: none;
	}
	@media (hover: hover) {
		:where(.featured-post__card:hover) .featured-post__title,
		:where(.featured-post__card:hover) .featured-post__more {
			text-decoration: underline;
			text-underline-offset: 0.16em;
		}
	}

	.featured-post__frame {
		min-width: 0;
		padding: var(--so-space-mat, var(--so-space-xs));
		background: var(--so-color-surface);
		border: min(1px, var(--so-space-mat, 1px)) solid var(--so-color-border);
		border-radius: var(--so-radius-sm);
	}
	:where(.featured-post--tone-inverse) .featured-post__frame {
		background: color-mix(in srgb, currentColor 6%, transparent);
		border-color: color-mix(in srgb, currentColor 22%, transparent);
	}
	.featured-post__crop {
		overflow: hidden;
	}
	:where(.featured-post__crop) :global(.featured-post__image) {
		display: block;
		inline-size: 100%;
		block-size: auto;
		aspect-ratio: var(--featured-post-ratio);
		object-fit: cover;
	}

	.featured-post__card {
		--featured-split: 6;
		display: flex;
		flex-direction: column;
		gap: var(--so-space-lg);
	}
	:where(.featured-post--layout-standard) .featured-post__card {
		max-inline-size: var(--so-container-menu, var(--so-container-content));
	}
	.featured-post__body {
		display: flex;
		flex-direction: column;
		align-items: flex-start;
		gap: var(--so-space-sm);
		min-width: 0;
	}
	@container (min-width: 44rem) {
		:where(.featured-post--layout-image-left, .featured-post--layout-image-right) .featured-post__card:where(.featured-post__card--pictured) {
			flex-direction: row;
			align-items: center;
			gap: var(--so-space-xl);
		}
		:where(.featured-post--layout-image-right) .featured-post__card:where(.featured-post__card--pictured) {
			flex-direction: row-reverse;
		}
		:where(.featured-post--layout-image-left, .featured-post--layout-image-right) .featured-post__frame {
			flex: 0 0 calc((100% - var(--so-space-xl)) * var(--featured-split) / 12);
		}
		:where(.featured-post--layout-image-left, .featured-post--layout-image-right) .featured-post__body {
			flex: 1 1 0;
		}
	}
	.featured-post__title {
		margin: 0;
		max-inline-size: 24em;
		min-block-size: 2.75rem;
		align-content: center;
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h2-size);
		line-height: var(--so-text-h2-line-height);
		font-weight: var(--so-text-h2-weight);
		letter-spacing: var(--so-text-h2-tracking);
		text-wrap: balance;
	}
	.featured-post__text {
		padding-block-start: var(--so-space-sm);
		border-block-start: 1px dotted color-mix(in srgb, currentColor 40%, transparent);
	}
	.featured-post__meta {
		margin: 0;
		display: flex;
		flex-wrap: wrap;
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		font-variant-numeric: tabular-nums;
		color: var(--so-color-muted);
	}
	:where(.featured-post--tone-inverse) .featured-post__meta {
		color: color-mix(in srgb, currentColor 78%, transparent);
	}
	.featured-post__meta > :where(* + *)::before {
		content: '\00b7' / '';
		margin-inline: var(--so-space-xs);
	}
	.featured-post__text {
		margin: 0;
		max-inline-size: 34em;
		font-size: var(--so-text-body-size);
	}
	.featured-post__more {
		padding-inline-end: calc(var(--so-space-xs) + 1em);
		color: var(--so-surface-ink, var(--so-color-brand));
		font-weight: var(--so-text-eyebrow-weight);
	}
	/* The arrow is a box of its own, so the hover underline stays on the words. It counts no width,
	   so it keeps to the last word's line, and draws in the room the cue keeps at its end. */
	.featured-post__more::after {
		content: '→' / '';
		display: inline-block;
		contain: inline-size;
		white-space: nowrap;
		text-indent: var(--so-space-xs);
	}
	.featured-post__more:where(:dir(rtl))::after {
		content: '←' / '';
	}
	@media (forced-colors: active) {
		.featured-post__title {
			color: LinkText;
			text-decoration: underline;
		}
	}
</style>
