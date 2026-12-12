<script>
	/**
	 * Product search: the heading group, then a square search box with its label above, and what it finds: products as
	 * the runtime's cards (serif names, Inter tabular prices, no boxes), or with Suggestions as you type, a ruled list
	 * of links to products and collections after the box, so Tab reaches them. Escape clears the search, a search that
	 * is no longer the one typed is cancelled, and coming back from a product brings the search back. While the store
	 * is read, or when nothing is found or it cannot be reached, it says so, with a button to try again, and how many
	 * were found is announced.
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
	const suggest = $derived(variant_layout === 'suggestions');
	const search = productSearch(() => ({ suggest, count: pageSize }));
	const found = $derived(suggest ? search.suggestions : search.results);
	const products = $derived(found.value?.products ?? found.value?.nodes ?? []);
	const links = $derived(found.value?.collections ?? []);
	const total = $derived(products.length + links.length);
	/** Each card's title sits one level below the section's heading (Heading 6 at most), or at its level without one. */
	const cardLevel = $derived(has(heading) ? `h${Math.min(Number(/^h([1-6])$/.exec(headingLevel)?.[1] ?? 2) + 1, 6)}` : headingLevel);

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

<section
	class={['shop-search', 'so-section', `shop-search--tone-${variant_tone}`, `shop-search--layout-${variant_layout}`, so_o?.root, className]}
	id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}
>
	<div class={['shop-search__inner', so_o?.container]}>
		{#if has(heading)}
			<svelte:element this={headingLevel} data-so-text={so_text?.('heading')} class={['shop-search__heading', so_o?.heading]}>{heading}</svelte:element>
		{/if}
		{#if has(lead)}<p data-so-text={so_text?.('lead')} class={['shop-search__lead', so_o?.lead]}>{lead}</p>{/if}
		<form class={['shop-search__form', so_o?.form]} role="search" onsubmit={submit}>
			<label class="shop-search__label" for="{uid}-q">{label || text().searchLabel}</label>
			<input
				class={['shop-search__field', so_o?.field]}
				id="{uid}-q"
				type="search"
				autocomplete="off"
				{placeholder}
				bind:this={input}
				bind:value={search.typed}
				onkeydown={keydown}
				aria-controls="{uid}-found"
			/>
		</form>
		<div class="shop-search__found" id="{uid}-found">
			{#if search.query.length >= 2}
				<ShopNote status={found.status} empty={!total} sampled={found.unreached} retry={found.retry} {loadingMessage} {emptyMessage} {errorMessage} {retryLabel} />
				{#if suggest && total}
					<ul class={['shop-search__suggestions', so_o?.suggestions]}>
						{#each products as item (item.id)}<li><a href={productHref(item.handle)}>{item.title}</a></li>{/each}
						{#each links as item (item.id)}<li><a href={collectionHref(item.handle)}>{item.title}</a></li>{/each}
					</ul>
				{:else if products.length}
					<ul class={['shop-search__grid', so_o?.grid]}>
						{#each products as product (product.id)}
							<li>
								<ShopCard
									{product}
									heading={cardLevel}
									sample={found.sampled}
									{showVendor}
									{showBadge}
									quickAddOn={quickAdd}
									{quickAddLabel}
									cardClass={so_o?.card}
									imageClass={so_o?.cardImage}
									titleClass={so_o?.cardTitle}
									vendorClass={so_o?.cardVendor}
									priceClass={so_o?.cardPrice}
									badgeClass={so_o?.cardBadge}
									actionClass={so_o?.cardAction}
								/>
							</li>
						{/each}
					</ul>
				{/if}
				<p class="so-visually-hidden" role="status">{found.status === 'ready' && total ? fill(total === 1 ? text().browseOne : text().browseMany, { count: total }) : ''}</p>
			{/if}
		</div>
	</div>
</section>

<style>
	/* The ground's colours, weightless, so each tone below overrides them. */
	:where(.shop-search) {
		--shop-search-rule: var(--so-color-border);
		--shop-search-edge: var(--so-color-text);
		--shop-search-mark: var(--so-color-brand);
		--shop-search-soft: var(--so-color-muted);
		--shop-search-hover: var(--so-color-brand);
	}
	.shop-search {
		align-content: center;
		padding-block: var(--so-space-section);
	}
	:where(.shop-search--tone-default) {
		background-color: var(--so-color-background);
		color: var(--so-color-text);
	}
	:where(.shop-search--tone-muted) {
		background-color: var(--so-color-surface-alt);
		color: var(--so-color-text);
	}
	:where(.shop-search--tone-inverse) {
		--shop-search-rule: color-mix(in srgb, currentColor 20%, transparent);
		--shop-search-edge: currentColor;
		--shop-search-mark: var(--so-color-accent);
		--shop-search-soft: color-mix(in srgb, var(--so-color-on-inverse) 80%, var(--so-color-inverse));
		--shop-search-hover: var(--so-color-accent);
		background-color: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
	}
	:where(.shop-search) {
		--shop-search-cols: 3;
	}
	:where(.shop-search--layout-two-columns) {
		--shop-search-cols: 2;
	}
	:where(.shop-search--layout-four-columns) {
		--shop-search-cols: 4;
	}

	.shop-search__inner {
		display: flex;
		flex-direction: column;
		width: 100%;
		max-width: calc(var(--so-container-content) + 2 * var(--so-container-gutter));
		margin-inline: auto;
		padding-inline: var(--so-container-gutter);
	}
	.shop-search__eyebrow {
		margin-block-end: var(--so-space-xs);
		color: var(--shop-search-mark);
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		font-weight: var(--so-text-eyebrow-weight);
		line-height: var(--so-text-eyebrow-line-height);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform);
	}
	.shop-search__heading {
		max-width: 18em;
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h2-size);
		font-weight: var(--so-text-h2-weight);
		line-height: var(--so-text-h2-line-height);
		letter-spacing: var(--so-text-h2-tracking);
	}
	.shop-search__lead {
		max-width: 34em;
		margin-block-start: var(--so-space-md);
		font-family: var(--so-text-lead-family);
		font-size: var(--so-text-lead-size);
		font-weight: var(--so-text-lead-weight);
		line-height: var(--so-text-lead-line-height);
		letter-spacing: var(--so-text-lead-tracking);
	}
	.shop-search__form {
		display: flex;
		flex-direction: column;
		max-width: var(--so-container-reading);
		margin-block-start: var(--so-space-xl);
	}
	.shop-search__label {
		margin-block-end: var(--so-space-xs);
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		font-weight: var(--so-text-eyebrow-weight);
		line-height: var(--so-text-small-line-height);
		letter-spacing: var(--so-text-small-tracking);
	}
	.shop-search__field {
		min-height: 3rem;
		padding-inline: var(--so-space-md);
		border: 1px solid color-mix(in srgb, var(--so-color-text) 45%, transparent);
		border-radius: var(--so-radius-sm);
		background-color: var(--so-color-surface);
		color: var(--so-color-text);
		font-family: var(--so-text-body-family);
		/* design-lint-allow literal-font-size: the box keeps 16px or more, or phones zoom the page when it takes focus */
		font-size: max(var(--so-text-body-size), 16px);
	}
	.shop-search__found {
		margin-block-start: var(--so-space-xl);
	}
	.shop-search__found:where(:empty) {
		display: none;
	}
	/* The runtime's cards, in this theme's terms: a serif title at regular weight, square badges. */
	:where(.shop-search__grid) {
		--so-text-card-title-family: var(--so-text-h3-family);
		--so-text-card-title-size: var(--so-text-h3-size);
		--so-text-card-title-line-height: var(--so-text-h3-line-height);
		--so-text-card-title-weight: var(--so-text-h3-weight);
		--so-text-card-title-tracking: var(--so-text-h3-tracking);
		--so-radius-pill: var(--so-radius-sm);
	}
	.shop-search__grid {
		display: grid;
		grid-template-columns: repeat(2, minmax(0, 1fr));
		gap: var(--so-space-2xl) var(--so-space-lg);
		margin: 0;
		padding: 0;
		list-style: none;
	}
	@media (min-width: 768px) {
		.shop-search__grid {
			column-gap: var(--so-grid-gutter);
		}
	}
	@media (min-width: 1024px) {
		.shop-search__grid {
			grid-template-columns: repeat(var(--shop-search-cols), minmax(0, 1fr));
		}
	}
	/* Suggestions: a ruled list under an ink rule, a row a link. */
	.shop-search__suggestions {
		max-width: var(--so-container-reading);
		margin: 0;
		padding: 0;
		list-style: none;
		border-block-start: 1px solid var(--shop-search-edge);
	}
	.shop-search__suggestions :global(li) {
		border-block-end: 1px solid var(--shop-search-rule);
	}
	.shop-search__suggestions :global(a) {
		display: flex;
		align-items: center;
		min-height: 3rem;
		color: inherit;
		font-family: var(--so-text-h3-family);
		font-size: var(--so-text-body-size);
		font-weight: var(--so-text-h3-weight);
		text-decoration: none;
	}
	@media (hover: hover) {
		.shop-search__suggestions :global(a:where(:hover)) {
			color: var(--shop-search-hover);
			text-decoration: underline;
		}
	}
</style>
