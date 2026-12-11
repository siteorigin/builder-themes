<script>
	/**
	 * Collection grid: the collections chosen, or the store’s own list, each linked to its page.
	 */
	import { has } from '../runtime/util.js';
	import ShopNote from '../runtime/ShopNote.svelte';
	import { collectionHref, collectionList, picture } from '../runtime/shop.svelte.js';

	let {
		heading = 'Collections',
		headingLevel = 'h2',
		lead = '',
		collections = [],
		count = 6,
		emptyMessage = '',
		loadingMessage = '',
		errorMessage = '',
		retryLabel = '',
		variant_tone = 'default',
		variant_layout = 'default',
		so_text,
		so_o = undefined,
		so_id = undefined,
		so_appear = undefined,
		so_stagger = undefined,
		class: className = ''
	} = $props();

	const list = collectionList(() => ({ collections, count }));
	const collections_ = $derived(list.value ?? []);
</script>

<section class={['collection-grid', 'so-section', `collection-grid--tone-${variant_tone}`, `collection-grid--layout-${variant_layout}`, so_o?.root, className]} id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}>
	<div class={['collection-grid__inner', so_o?.container]}>
		{#if has(heading) || has(lead)}
			<div class="collection-grid__intro">
				{#if has(heading)}<svelte:element data-so-text={so_text?.('heading')} this={headingLevel} class={['collection-grid__heading', so_o?.heading]}>{heading}</svelte:element>{/if}
				{#if has(lead)}<p data-so-text={so_text?.('lead')} class={['collection-grid__lead', so_o?.lead]}>{lead}</p>{/if}
			</div>
		{/if}
		<ShopNote status={list.status} empty={!collections_.length} sampled={list.unreached} retry={list.retry} {loadingMessage} {emptyMessage} {errorMessage} {retryLabel} />
		{#if collections_.length}
			<ul class={['collection-grid__grid', so_o?.grid]}>
				{#each collections_ as item (item.id)}
					{@const image = picture(item.image, '(min-width: 1024px) 33vw, 50vw')}
					<li class={['collection-grid__card', so_o?.card]}>
						{#if image}<img class={['collection-grid__image', so_o?.cardImage]} {...image} alt="" loading="lazy" decoding="async" />{:else}<div class={['collection-grid__image', so_o?.cardImage]}></div>{/if}
						<a class={['collection-grid__title', so_o?.cardTitle]} href={collectionHref(item.handle)}>{item.title}<span class="collection-grid__arrow" aria-hidden="true">→</span></a>
					</li>
				{/each}
			</ul>
		{/if}
	</div>
</section>

<style>
	.collection-grid {
		padding-block: var(--so-space-section);
		padding-inline: var(--so-container-gutter);
		background: var(--so-color-background);
		color: var(--so-color-text);
		/* With a minimum height taller than the content, the content sits in the middle. */
		align-content: center;
	}
	.collection-grid:where(.collection-grid--tone-muted) {
		background: var(--so-color-surface-alt);
	}
	.collection-grid:where(.collection-grid--tone-inverse) {
		background: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
	}
	.collection-grid__inner {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-xl);
		width: 100%;
		max-width: var(--so-container-content);
		margin-inline: auto;
	}
	.collection-grid__intro {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-xs);
		max-width: 760px;
	}
	.collection-grid__heading {
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h2-size);
		line-height: var(--so-text-h2-line-height);
		font-weight: var(--so-text-h2-weight);
		letter-spacing: var(--so-text-h2-tracking);
		text-transform: var(--so-text-h2-transform, none);
	}
	.collection-grid__lead {
		font-family: var(--so-text-lead-family);
		font-size: var(--so-text-lead-size);
		line-height: var(--so-text-lead-line-height);
		font-weight: var(--so-text-lead-weight);
		letter-spacing: var(--so-text-lead-tracking);
		text-transform: var(--so-text-lead-transform, none);
		color: var(--so-color-muted);
	}
	:where(.collection-grid--tone-inverse) .collection-grid__lead {
		color: var(--so-color-on-inverse);
		opacity: 0.78;
	}
	.collection-grid__grid {
		display: grid;
		grid-template-columns: repeat(2, minmax(0, 1fr));
		gap: var(--so-space-md) var(--so-space-sm);
		margin: 0;
		padding: 0;
		list-style: none;
	}
	@media (min-width: 768px) {
		.collection-grid__grid {
			grid-template-columns: repeat(3, minmax(0, 1fr));
			gap: var(--so-space-lg) var(--so-space-md);
		}
		:where(.collection-grid--layout-two-columns) .collection-grid__grid {
			grid-template-columns: repeat(2, minmax(0, 1fr));
		}
	}
	@media (min-width: 1100px) {
		.collection-grid__grid {
			grid-template-columns: repeat(4, minmax(0, 1fr));
		}
		:where(.collection-grid--layout-three-columns) .collection-grid__grid {
			grid-template-columns: repeat(3, minmax(0, 1fr));
		}
		:where(.collection-grid--layout-two-columns) .collection-grid__grid {
			grid-template-columns: repeat(2, minmax(0, 1fr));
		}
	}
	.collection-grid__card {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-sm);
	}
	.collection-grid__image {
		display: block;
		width: 100%;
		height: auto;
		aspect-ratio: 1 / 1;
		object-fit: cover;
		border-radius: var(--so-radius-md);
		background: var(--so-color-surface-alt);
	}
	.collection-grid__title {
		color: inherit;
		text-decoration: none;
		font-family: var(--so-text-h3-family);
		font-size: var(--so-text-h3-size);
		line-height: var(--so-text-h3-line-height);
		font-weight: var(--so-text-h3-weight);
		letter-spacing: var(--so-text-h3-tracking);
		text-transform: var(--so-text-h3-transform, none);
	}
	@media (hover: hover) {
		.collection-grid__title:where(:hover) {
			text-decoration: underline;
		}
	}

	/* Barrow's category routes: the whole tile is the way in. The title's link covers the picture too (one link per
	   category, its focus ringed on the picture), and a trailing arrow says the tile goes somewhere, which a product's
	   card, with its price, does not need. On a phone the routes become a compact list, a small square picture beside
	   each name, so the products below them start on the first screen instead of after a second grid. */
	.collection-grid__card {
		position: relative;
	}
	.collection-grid__title {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: var(--so-space-xs);
		font-weight: 500;
	}
	.collection-grid__title::after {
		content: '';
		position: absolute;
		inset: 0;
	}
	.collection-grid__title:where(:focus-visible) {
		outline: none;
	}
	:where(.collection-grid__card:has(.collection-grid__title:focus-visible)) .collection-grid__image {
		outline: 2px solid var(--so-color-focus);
		outline-offset: 2px;
	}
	.collection-grid__arrow {
		flex: none;
		color: var(--so-color-muted);
	}
	@media (hover: hover) {
		.collection-grid__title:where(:hover) {
			text-decoration: none;
		}
		:where(.collection-grid__card:hover) .collection-grid__arrow {
			color: inherit;
			translate: 3px 0;
		}
	}
	@media (hover: hover) and (prefers-reduced-motion: no-preference) {
		.collection-grid__arrow {
			transition: translate 150ms cubic-bezier(0.2, 0, 0, 1), color 150ms cubic-bezier(0.2, 0, 0, 1);
		}
	}
	/* From tablet a route's picture is a little landscape, a band of three shorter than the products below rather
	   than matching them in size (categories are a directory, not merchandise), and not so wide that a tall product
	   loses its top. */
	@media (min-width: 768px) {
		.collection-grid__image {
			aspect-ratio: 4 / 3;
		}
	}
	@media (max-width: 767.98px) {
		.collection-grid__inner {
			gap: var(--so-space-md);
		}
		.collection-grid__grid {
			grid-template-columns: minmax(0, 1fr);
			gap: 0;
			border-block-start: 1px solid var(--so-color-border);
		}
		.collection-grid__card {
			flex-direction: row;
			align-items: center;
			gap: var(--so-space-md);
			padding-block: var(--so-space-sm);
			border-block-end: 1px solid var(--so-color-border);
		}
		.collection-grid__image {
			flex: none;
			width: 64px;
			border-radius: var(--so-radius-sm);
		}
		.collection-grid__title {
			flex: 1 1 auto;
			min-height: 44px;
		}
	}
</style>
