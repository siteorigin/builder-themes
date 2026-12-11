<script>
	/**
	 * Product search: searches the store as a visitor types. A search that is no longer the one typed is canceled. Suggestions are
	 * plain links after the box, so Tab reaches them and Escape clears the search.
	 */
	import { onMount } from 'svelte';
	import { has } from '../runtime/util.js';
	import ShopCard from '../runtime/ShopCard.svelte';
	import ShopNote from '../runtime/ShopNote.svelte';
	import { rememberSearch } from '../runtime/search-history.js';
	import { collectionHref, productHref, productSearch } from '../runtime/shop.svelte.js';
	import { fill, visitorText } from '../runtime/visitor-text.js';

	let {
		heading = 'Search our products',
		headingLevel = 'h2',
		lead = '',
		label = '',
		placeholder = '',
		pageSize = 12,
		showVendor = false,
		showBadge = true,
		quickAdd = false,
		quickAddLabel = '',
		emptyMessage = '',
		loadingMessage = '',
		errorMessage = '',
		retryLabel = '',
		variant_tone = 'default',
		variant_layout = 'results',
		so_text,
		so_o = undefined,
		so_id = undefined,
		so_appear = undefined,
		so_stagger = undefined,
		class: className = ''
	} = $props();

	const uid = $props.id();
	const text = visitorText();
	let input;
	const search = productSearch(() => ({ suggest: variant_layout === 'suggestions', count: pageSize }));
	const found = $derived(variant_layout === 'suggestions' ? search.suggestions : search.results);
	const products = $derived(found.value?.products ?? found.value?.nodes ?? []);
	const links = $derived(found.value?.collections ?? []);

	// Back from a product brings the search back, with what it found.
	onMount(() => rememberSearch(input, search.history));

	function submit(event) {
		event.preventDefault();
		search.submit();
	}
	function keydown(event) {
		// Escape while an input method is composing belongs to the input method.
		if (event.isComposing || event.key !== 'Escape' || !search.typed) return;
		event.preventDefault();
		search.clear();
	}
</script>

<section class={['shop-search', 'so-section', `shop-search--tone-${variant_tone}`, `shop-search--layout-${variant_layout}`, so_o?.root, className]} id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}>
	<div class={['shop-search__inner', so_o?.container]}>
		{#if has(heading) || has(lead)}
			<div class="shop-search__intro">
				{#if has(heading)}<svelte:element data-so-text={so_text?.('heading')} this={headingLevel} class={['shop-search__heading', so_o?.heading]}>{heading}</svelte:element>{/if}
				{#if has(lead)}<p data-so-text={so_text?.('lead')} class={['shop-search__lead', so_o?.lead]}>{lead}</p>{/if}
			</div>
		{/if}
		<form class="shop-search__form" role="search" onsubmit={submit}>
			<label class="so-visually-hidden" for="{uid}-q">{label || text().searchLabel}</label>
			<input class={['shop-search__field', so_o?.field]} id="{uid}-q" type="search" autocomplete="off" {placeholder} bind:this={input} bind:value={search.typed} onkeydown={keydown} aria-controls="{uid}-found" />
		</form>
		<div class="shop-search__found" id="{uid}-found">
			{#if search.query.length >= 2}
				<ShopNote status={found.status} empty={!products.length && !links.length} sampled={found.unreached} retry={found.retry} {loadingMessage} {emptyMessage} {errorMessage} {retryLabel} />
				{#if variant_layout === 'suggestions' && (products.length || links.length)}
					<ul class={['shop-search__suggestions', so_o?.suggestions]}>
						{#each products as item (item.id)}<li><a class="shop-search__link" href={productHref(item.handle)}>{item.title}</a></li>{/each}
						{#each links as item (item.id)}<li><a class="shop-search__link" href={collectionHref(item.handle)}>{item.title}</a></li>{/each}
					</ul>
				{:else if products.length}
					<ul class={['shop-search__grid', so_o?.grid]}>
						{#each products as product (product.id)}<li><ShopCard {product} sample={found.sampled} {showVendor} {showBadge} quickAddOn={quickAdd} {quickAddLabel} cardClass={so_o?.card} imageClass={so_o?.cardImage} titleClass={so_o?.cardTitle} vendorClass={so_o?.cardVendor} priceClass={so_o?.cardPrice} badgeClass={so_o?.cardBadge} actionClass={so_o?.cardAction} /></li>{/each}
					</ul>
				{/if}
				<p class="so-visually-hidden" role="status">{found.status === 'ready' && products.length + links.length ? fill(products.length + links.length === 1 ? text().browseOne : text().browseMany, { count: products.length + links.length }) : ''}</p>
			{/if}
		</div>
	</div>
</section>

<style>
	.shop-search {
		padding-block: var(--so-space-section);
		padding-inline: var(--so-container-gutter);
		background: var(--so-color-background);
		color: var(--so-color-text);
		/* With a minimum height taller than the content, the content sits in the middle. */
		align-content: center;
	}
	.shop-search:where(.shop-search--tone-muted) {
		background: var(--so-color-surface-alt);
	}
	.shop-search:where(.shop-search--tone-inverse) {
		background: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
	}
	.shop-search__inner {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-xl);
		width: 100%;
		max-width: var(--so-container-content);
		margin-inline: auto;
	}
	.shop-search__intro {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-xs);
		max-width: 760px;
	}
	.shop-search__heading {
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h2-size);
		line-height: var(--so-text-h2-line-height);
		font-weight: var(--so-text-h2-weight);
		letter-spacing: var(--so-text-h2-tracking);
		text-transform: var(--so-text-h2-transform, none);
	}
	.shop-search__lead {
		font-family: var(--so-text-lead-family);
		font-size: var(--so-text-lead-size);
		line-height: var(--so-text-lead-line-height);
		font-weight: var(--so-text-lead-weight);
		letter-spacing: var(--so-text-lead-tracking);
		text-transform: var(--so-text-lead-transform, none);
		color: var(--so-color-muted);
	}
	:where(.shop-search--tone-inverse) .shop-search__lead {
		color: var(--so-color-on-inverse);
		opacity: 0.78;
	}
	.shop-search__grid {
		display: grid;
		grid-template-columns: repeat(2, minmax(0, 1fr));
		gap: var(--so-space-xl) var(--so-space-md);
		margin: 0;
		padding: 0;
		list-style: none;
	}
	@media (min-width: 768px) {
		.shop-search__grid {
			grid-template-columns: repeat(3, minmax(0, 1fr));
			column-gap: var(--so-space-lg);
		}
	}
	.shop-search__form {
		max-width: 36rem;
	}
	.shop-search__field {
		box-sizing: border-box;
		width: 100%;
		min-height: 48px;
		padding: var(--so-space-sm) var(--so-space-md);
		border: 1px solid color-mix(in srgb, currentColor 45%, transparent);
		border-radius: var(--so-radius-md);
		background: transparent;
		color: inherit;
		font: inherit;
	}
	/* A column with no gap of its own, so a gap the owner gives the list spaces the suggestions. */
	.shop-search__suggestions {
		display: flex;
		flex-direction: column;
		max-width: 36rem;
		margin: 0;
		padding: 0;
		list-style: none;
	}
	.shop-search__link {
		display: block;
		padding-block: var(--so-space-sm);
		color: inherit;
	}

	/* Barrow's search field is the page's one control, so it stands on the surface with the controls' muted edge, like
	   the sort and the quantity, instead of a faint outline on the ground. */
	.shop-search__field {
		border-color: var(--so-color-muted);
		border-radius: var(--so-radius-sm);
		background: var(--so-color-surface);
		color: var(--so-color-text);
		caret-color: var(--so-color-text);
	}
</style>
