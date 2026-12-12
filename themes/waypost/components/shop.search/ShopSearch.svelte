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
	:where(.shop-search--tone-default) {
		background-color: var(--so-color-background);
		color: var(--so-color-text);
		--shop-search-muted: var(--so-color-muted);
		--shop-search-accent: var(--so-color-brand);
		--shop-search-rule: var(--so-color-border);
	}
	:where(.shop-search--tone-muted) {
		background-color: var(--so-color-surface-alt);
		color: var(--so-color-text);
		--shop-search-muted: var(--so-color-muted);
		--shop-search-accent: var(--so-color-brand);
		--shop-search-rule: color-mix(in srgb, var(--so-color-text) 26%, transparent);
	}
	:where(.shop-search--tone-inverse) {
		background-color: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
		--shop-search-muted: color-mix(in srgb, var(--so-color-on-inverse) 76%, var(--so-color-inverse));
		--shop-search-accent: var(--so-color-accent);
		--shop-search-rule: color-mix(in srgb, var(--so-color-on-inverse) 30%, transparent);
	}

	.shop-search {
		padding-block: var(--so-space-section);
		padding-inline: var(--so-container-gutter);
		align-content: center;
	}
	.shop-search__inner {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-md);
		width: 100%;
		max-width: var(--so-container-content);
		margin-inline: auto;
	}
	.shop-search__eyebrow {
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform, none);
		color: var(--shop-search-accent);
	}
	.shop-search__heading {
		max-width: 20ch;
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h2-size);
		line-height: var(--so-text-h2-line-height);
		font-weight: var(--so-text-h2-weight);
		letter-spacing: var(--so-text-h2-tracking);
		text-transform: var(--so-text-h2-transform, none);
	}
	.shop-search__lead {
		max-width: 34em;
		font-family: var(--so-text-lead-family);
		font-size: var(--so-text-lead-size);
		line-height: var(--so-text-lead-line-height);
		font-weight: var(--so-text-lead-weight);
		letter-spacing: var(--so-text-lead-tracking);
		color: var(--shop-search-muted);
	}

	/* A ruled-top grid of cards: two across on a phone, three on a tablet, as the layout says from there. */
	.shop-search__grid {
		display: grid;
		grid-template-columns: repeat(2, minmax(0, 1fr));
		gap: var(--so-space-xl) var(--so-space-md);
		margin: var(--so-space-md) 0 0;
		padding: 0;
		list-style: none;
	}
	@media (min-width: 768px) {
		.shop-search__grid {
			grid-template-columns: repeat(3, minmax(0, 1fr));
			column-gap: var(--so-space-lg);
		}
		:where(.shop-search--layout-two-columns) .shop-search__grid {
			grid-template-columns: repeat(2, minmax(0, 1fr));
		}
	}
	@media (min-width: 1024px) {
		:where(.shop-search--layout-four-columns) .shop-search__grid {
			grid-template-columns: repeat(4, minmax(0, 1fr));
		}
	}

	.shop-search__form {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-xs);
		max-width: var(--so-container-reading);
		margin-block-start: var(--so-space-sm);
	}
	.shop-search__label {
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform, none);
		color: var(--shop-search-muted);
	}
	.shop-search__field {
		min-height: 48px;
		margin: 0;
		padding-block: 0;
		padding-inline: var(--so-space-md);
		border: 1px solid color-mix(in srgb, currentColor 55%, transparent);
		border-radius: var(--so-radius-sm);
		background: var(--so-color-surface);
		color: var(--so-color-text);
		font: inherit;
		/* design-lint-allow literal-font-size: at least 16px, so phones do not zoom in when the box is tapped */
		font-size: max(var(--so-text-body-size), 16px);
	}
	.shop-search__suggestions {
		display: flex;
		flex-direction: column;
		max-width: var(--so-container-reading);
		margin: var(--so-space-sm) 0 0;
		padding: 0;
		list-style: none;
		border-block-start: 1px solid var(--shop-search-rule);
	}
	.shop-search__suggestions li {
		border-block-end: 1px solid var(--shop-search-rule);
	}
	:where(.shop-search__suggestions) a {
		display: flex;
		align-items: center;
		min-height: 44px;
		color: inherit;
	}
</style>
