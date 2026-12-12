<script>
	/**
	 * Product search, plain: a heading and supporting copy, then a search box that searches the store as a visitor
	 * types, and what it finds: products as the runtime's cards, or with Suggestions as you type, plain links to products
	 * and collections after the box, so Tab reaches them. Escape clears the search, a search that is no longer the one
	 * typed is cancelled, and coming back from a product brings the search back. While the store is read, or when
	 * nothing is found or it cannot be reached, it says so, with a button to try again, and how many were found is
	 * announced. Its options (tone, and results or suggestions) are modifier classes for the theme to design. It keeps
	 * the contract and carries no design: redesign it in the theme's own language.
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
	const cardLevel = $derived(has(heading) ? `h${Math.min(Number(/^h([1-6])$/.exec(headingLevel)?.[1] ?? 2) + 1, 6)}` : headingLevel === 'h1' ? 'h2' : headingLevel);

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
	/*
	 * Purlin's product search: a heading and a line of copy, one squared search field at least 48px tall, then the
	 * results as the product grid draws them (a hairline above each card, prices in Archivo) or, as suggestions,
	 * plain hairline-ruled links. The runtime draws the cards on the theme's tokens; the ones it reads are set here so a
	 * card title takes the heading face and a badge is square, not a pill.
	 */
	:where(.shop-search--tone-default) { background-color: var(--so-color-background); color: var(--so-color-text); }
	:where(.shop-search--tone-muted) { background-color: var(--so-color-surface-alt); color: var(--so-color-text); }
	:where(.shop-search--tone-inverse) {
		background-color: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
		--so-surface-ink: var(--so-color-on-inverse);
		--so-surface-ink-text: var(--so-color-inverse);
		--so-surface-ink-hover: color-mix(in srgb, var(--so-color-on-inverse) 88%, var(--so-color-inverse));
		--so-surface-ink-secondary: currentColor;
		--so-surface-ink-secondary-edge: color-mix(in srgb, currentColor 52%, transparent);
	}

	.shop-search {
		align-content: center;
		--so-radius-pill: var(--so-radius-sm);
		--so-text-card-title-family: var(--so-text-h3-family);
		--so-text-card-title-size: var(--so-text-lead-size);
		--so-text-card-title-line-height: 1.25;
		--so-text-card-title-weight: var(--so-text-h3-weight);
		--so-text-card-title-tracking: var(--so-text-h3-tracking);
		padding-block: var(--so-space-section);
	}
	.shop-search__inner {
		display: grid;
		gap: var(--so-space-sm);
		max-width: calc(var(--so-container-content) + 2 * var(--so-container-gutter));
		margin-inline: auto;
		padding-inline: var(--so-container-gutter);
	}
	.shop-search__heading {
		max-width: 22em;
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h2-size);
		font-weight: var(--so-text-h2-weight);
		line-height: var(--so-text-h2-line-height);
		letter-spacing: var(--so-text-h2-tracking);
		text-transform: var(--so-text-h2-transform, none);
		font-stretch: var(--so-container-display-lettering, normal);
		text-wrap: balance;
	}
	.shop-search__lead { max-width: 34em; font-size: var(--so-text-lead-size); line-height: var(--so-text-lead-line-height); color: var(--so-color-muted); }
	:where(.shop-search--tone-inverse) .shop-search__lead { color: color-mix(in srgb, currentColor 82%, transparent); }
	.shop-search__grid {
		display: grid;
		grid-template-columns: repeat(2, minmax(0, 1fr));
		gap: var(--so-space-lg) var(--so-space-md);
		margin: var(--so-space-md) 0 0;
		padding: 0;
		list-style: none;
	}
	.shop-search__grid:where(:first-child) { margin-block-start: 0; }
	.shop-search__grid > li { min-width: 0; padding-block-start: var(--so-space-sm); border-block-start: 1px solid var(--so-color-border); }
	:where(.shop-search--tone-inverse) .shop-search__grid > li { border-block-start-color: color-mix(in srgb, currentColor 22%, transparent); }
	:where(.shop-search__grid) :global(.shop-price) { font-family: var(--so-text-h3-family); letter-spacing: var(--so-text-h3-tracking); }
	:where(.shop-search__grid) :global(.shop-card__image) { border: 1px solid color-mix(in srgb, currentColor 16%, transparent); }
	:where(.shop-search__grid) :global(.shop-card__badge) {
		font-family: var(--so-text-eyebrow-family);
		letter-spacing: var(--so-text-eyebrow-tracking);
		font-stretch: var(--so-container-label-lettering, normal);
		text-transform: var(--so-text-eyebrow-transform);
	}
	.shop-search__form { max-width: 34rem; margin-block-start: var(--so-space-xs); }
	.shop-search__label { display: block; margin-block-end: var(--so-space-2xs); font-family: var(--so-text-h3-family); font-size: var(--so-text-small-size); font-weight: var(--so-text-eyebrow-weight); }
	.shop-search__field {
		display: block;
		width: 100%;
		min-height: 48px;
		padding: var(--so-space-xs) var(--so-space-sm);
		border: 1px solid color-mix(in srgb, currentColor 55%, transparent);
		border-radius: var(--so-radius-md);
		background: var(--so-color-surface);
		color: var(--so-color-text);
		font: inherit;
	}
	.shop-search__field:where(:focus-visible) { outline: 2px solid var(--so-surface-ink, var(--so-color-focus)); outline-offset: 2px; }
	.shop-search__found { display: grid; gap: var(--so-space-sm); min-width: 0; }
	.shop-search__suggestions { display: grid; max-width: 34rem; margin: 0; padding: 0; list-style: none; }
	.shop-search__suggestions > li { border-block-start: 1px solid var(--so-color-border); }
	.shop-search__suggestions > li:where(:last-child) { border-block-end: 1px solid var(--so-color-border); }
	:where(.shop-search--tone-inverse) .shop-search__suggestions > li { border-color: color-mix(in srgb, currentColor 22%, transparent); }
	:where(.shop-search__suggestions) :global(a) { display: flex; align-items: center; min-height: 48px; font-family: var(--so-text-h3-family); color: inherit; text-decoration: none; }
	@media (min-width: 768px) {
		.shop-search__grid { grid-template-columns: repeat(3, minmax(0, 1fr)); column-gap: var(--so-space-lg); }
		:where(.shop-search--layout-two-columns) .shop-search__grid { grid-template-columns: repeat(2, minmax(0, 1fr)); }
	}
	@media (min-width: 1024px) {
		:where(.shop-search--layout-four-columns) .shop-search__grid { grid-template-columns: repeat(4, minmax(0, 1fr)); }
	}
	@media (max-width: 479.98px) {
		.shop-search__more { justify-self: stretch; }
	}
</style>
