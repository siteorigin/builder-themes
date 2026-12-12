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
		{#if has(heading) || has(lead)}
			<div class="shop-search__intro">
				{#if has(heading)}
					<svelte:element this={headingLevel} data-so-text={so_text?.('heading')} class={['shop-search__heading', so_o?.heading]}>{heading}</svelte:element>
				{/if}
				{#if has(lead)}<p data-so-text={so_text?.('lead')} class={['shop-search__lead', so_o?.lead]}>{lead}</p>{/if}
			</div>
		{/if}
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
						{#each products as item (item.id)}<li><a class="shop-search__link" href={productHref(item.handle)}>{item.title}</a></li>{/each}
						{#each links as item (item.id)}<li><a class="shop-search__link" href={collectionHref(item.handle)}>{item.title}</a></li>{/each}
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
	/* The section: its tone paints the ground, and prices anywhere in it set in tabular figures. */
	.shop-search {
		padding-block: var(--so-space-section);
		padding-inline: var(--so-container-gutter);
		background: var(--so-color-background);
		color: var(--so-color-text);
		font-variant-numeric: tabular-nums;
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
	/* The heading hangs from one ink rule, as every Bramwell section does. */
	.shop-search__intro {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-xs);
		max-width: 46rem;
		padding-block-start: var(--so-space-md);
		border-block-start: 1px solid currentColor;
	}
	.shop-search__heading {
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h2-size);
		line-height: var(--so-text-h2-line-height);
		font-weight: var(--so-text-h2-weight);
		letter-spacing: var(--so-text-h2-tracking);
		text-transform: var(--so-text-h2-transform, none);
		text-wrap: balance;
	}
	.shop-search__lead {
		color: var(--so-color-muted);
		font-family: var(--so-text-lead-family);
		font-size: var(--so-text-lead-size);
		line-height: var(--so-text-lead-line-height);
		font-weight: var(--so-text-lead-weight);
		letter-spacing: var(--so-text-lead-tracking);
	}
	:where(.shop-search--tone-inverse) .shop-search__lead {
		color: color-mix(in srgb, var(--so-color-on-inverse) 78%, var(--so-color-inverse));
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
		display: flex;
		flex-direction: column;
		gap: var(--so-space-xs);
		max-width: 36rem;
	}
	.shop-search__label {
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		font-weight: var(--so-text-button-weight);
	}
	/* A square field with an edge strong enough to see (3:1), on the white ground fields take. */
	.shop-search__field {
		box-sizing: border-box;
		width: 100%;
		min-height: 48px;
		padding: var(--so-space-sm) var(--so-space-md);
		border: 1px solid color-mix(in srgb, currentColor 62%, transparent);
		border-radius: var(--so-radius-sm);
		background: var(--so-color-surface);
		color: var(--so-color-text);
		font: inherit;
	}
	:where(.shop-search--tone-inverse) .shop-search__field {
		background: color-mix(in srgb, var(--so-color-on-inverse) 7%, var(--so-color-inverse));
		color: var(--so-color-on-inverse);
	}
	@media (hover: hover) {
		.shop-search__field:where(:hover) {
			border-color: currentColor;
		}
	}
	.shop-search__field:where(:focus-visible) {
		outline: 2px solid var(--so-surface-ink, var(--so-color-focus));
		outline-offset: 2px;
	}
	/* Suggestions are ruled rows: a hairline between them, the row the target. A column with no gap of its own, so a gap the owner gives the list spaces them. */
	.shop-search__suggestions {
		display: flex;
		flex-direction: column;
		max-width: 36rem;
		margin: 0;
		padding: 0;
		border-block-start: 1px solid currentColor;
		list-style: none;
	}
	.shop-search__suggestions > li {
		border-block-end: 1px solid color-mix(in srgb, currentColor 14%, transparent);
	}
	.shop-search__link {
		display: block;
		min-height: 44px;
		padding-block: var(--so-space-sm);
		color: inherit;
		text-decoration: underline transparent;
		text-decoration-thickness: 1px;
		text-underline-offset: 0.2em;
	}
	@media (hover: hover) {
		.shop-search__link:where(:hover) {
			text-decoration-color: currentColor;
		}
	}
</style>
