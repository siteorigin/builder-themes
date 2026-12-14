<script>
	/**
	 * Product search: searches the store as a visitor types. A search that is no longer the one typed is canceled. Suggestions are
	 * plain links after the box, so Tab reaches them and Escape clears the search.
	 * Barrow's search is a labelled box with its Search button beside it; under it, one line says how many products
	 * match, or that nothing does and what to try, and is what a screen reader hears. Results use the catalogue's grid.
	 */
	import { onMount } from 'svelte';
	import { has } from '../runtime/util.js';
	import ShopCard from '../runtime/ShopCard.svelte';
	import ShopNote from '../runtime/ShopNote.svelte';
	import { rememberSearch } from '../runtime/search-history.js';
	import { collectionHref, productHref, productSearch, shopOn } from '../runtime/shop.svelte.js';
	import { fill, visitorText } from '../runtime/visitor-text.js';

	let {
		heading = 'Search the shop',
		headingLevel = 'h2',
		lead = '',
		label = '',
		placeholder = '',
		submitLabel = '',
		pageSize = 12,
		showVendor = false,
		showBadge = true,
		quickAdd = false,
		quickAddLabel = '',
		emptyMessage = '',
		unavailableMessage = '',
		narrowMessage = 'Add a word to narrow the search.',
		loadingMessage = '',
		errorMessage = '',
		retryLabel = '',
		variant_tone = 'default',
		variant_layout = 'results',
		variant_arrangement = 'stacked',
		so_text,
		so_o = undefined,
		so_id = undefined,
		so_appear = undefined,
		so_stagger = undefined,
		class: className = ''
	} = $props();

	const uid = $props.id();
	const text = visitorText();
	let input = $state();
	const search = productSearch(() => ({ suggest: variant_layout === 'suggestions', count: pageSize }));
	const found = $derived(variant_layout === 'suggestions' ? search.suggestions : search.results);
	const products = $derived(found.value?.products ?? found.value?.nodes ?? []);
	const links = $derived(found.value?.collections ?? []);
	const searched = $derived(search.query.length >= 2);
	const settled = $derived(searched && found.status === 'ready' && !found.unreached);
	// How many match. When the store finds more than the page shows, the line says both: "12 of 37 matches".
	const shown = $derived(products.length + links.length);
	const total = $derived(Math.max(shown, Number(found.value?.totalCount) || 0));
	const counted = $derived(total > shown && text().imageCount ? fill(text().imageCount, { index: shown, count: total }) : total);
	// A search of one character is not run; submitted, it says why instead of doing nothing.
	let short = $state(false);
	const outcome = $derived(short ? text().searchShort : !settled ? '' : total === 0 ? emptyMessage.trim() || text().browseNone : total === 1 ? text().browseOne : fill(text().browseMany, { count: counted }));

	// Each result sits one level under the search's own heading, so the outline has no gap; with the heading cleared it
	// takes that heading's place, but is never a page title.
	const cardLevel = $derived(`h${Math.min(6, Math.max(2, Number(headingLevel.slice(1)) + (has(heading) ? 1 : 0)))}`);

	// Back from a product brings the search back, with what it found.
	onMount(() => (input ? rememberSearch(input, search.history) : undefined));

	function submit(event) {
		event.preventDefault();
		short = search.typed.trim().length < 2;
		if (!short) search.submit();
	}
	function keydown(event) {
		// Escape while an input method is composing belongs to the input method.
		if (event.isComposing || event.key !== 'Escape' || !search.typed) return;
		event.preventDefault();
		short = false;
		search.clear();
	}
</script>

{#if shopOn || has(unavailableMessage)}
<section class={['shop-search', 'so-section', `shop-search--tone-${variant_tone}`, `shop-search--layout-${variant_layout}`, `shop-search--arranged-${variant_arrangement}`, so_o?.root, className]} id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}>
	<div class={['shop-search__inner', so_o?.container]}>
		<div class={['shop-search__pair', so_o?.pair]}>
			{#if has(heading) || has(shopOn ? lead : unavailableMessage)}
				<div class={['shop-search__intro', so_o?.intro]}>
					{#if has(heading)}<svelte:element data-so-text={so_text?.('heading')} this={headingLevel} class={['shop-search__heading', so_o?.heading]}>{heading}</svelte:element>{/if}
					{#if shopOn && has(lead)}
						<p data-so-text={so_text?.('lead')} class={['shop-search__lead', so_o?.lead]}>{lead}</p>
					{:else if !shopOn && has(unavailableMessage)}
						<p data-so-text={so_text?.('unavailableMessage')} class={['shop-search__lead', so_o?.lead]}>{unavailableMessage}</p>
					{/if}
				</div>
			{/if}
			{#if shopOn}
				<div class={['shop-search__side', so_o?.searchColumn]}>
					<form class={['shop-search__form', so_o?.form]} role="search" aria-label={has(heading) ? heading : label.trim() || text().searchLabel} onsubmit={submit}>
						<label class="shop-search__label" for="{uid}-q">{label.trim() || text().searchLabel}</label>
						<div class={['shop-search__row', so_o?.searchRow]}>
							<input class={['shop-search__field', so_o?.field]} id="{uid}-q" type="search" autocomplete="off" {placeholder} bind:this={input} bind:value={search.typed} oninput={() => (short = false)} onkeydown={keydown} aria-controls="{uid}-found" />
							<button type="submit" class={['so-btn', 'so-btn--primary', 'shop-search__submit', so_o?.submit]}>{submitLabel.trim() || text().searchButton}</button>
						</div>
					</form>
				</div>
			{/if}
		</div>
		{#if shopOn}
			<div class="shop-search__found" id="{uid}-found">
				<div class={['shop-search__outcome', settled && total === 0 && 'shop-search__outcome--none']}>
					<p class="shop-search__count" role="status">{outcome}</p>
					{#if settled && total === 0}<p class="shop-search__advice">{text().searchAdvice}</p>
					{:else if settled && total > shown && has(narrowMessage)}<p class="shop-search__advice">{narrowMessage}</p>{/if}
				</div>
				{#if searched}
					<ShopNote status={found.status} empty={false} sampled={found.unreached} retry={found.retry} {loadingMessage} {emptyMessage} {errorMessage} {retryLabel} />
					{#if variant_layout === 'suggestions' && (products.length || links.length)}
						<ul role="list" class={['shop-search__suggestions', so_o?.suggestions]}>
							{#each products as item (item.id)}<li><a class="shop-search__link" href={productHref(item.handle)}>{item.title}</a></li>{/each}
							{#each links as item (item.id)}<li><a class="shop-search__link" href={collectionHref(item.handle)}>{item.title}</a></li>{/each}
						</ul>
					{:else if products.length}
						<ul role="list" class={['shop-search__grid', so_o?.grid]}>
							{#each products as product (product.id)}<li><ShopCard {product} heading={cardLevel} sample={found.sampled} {showVendor} {showBadge} quickAddOn={quickAdd} quickAddLabel={quickAddLabel.trim()} cardClass={so_o?.card} imageClass={so_o?.cardImage} titleClass={so_o?.cardTitle} vendorClass={so_o?.cardVendor} priceClass={so_o?.cardPrice} badgeClass={so_o?.cardBadge} actionClass={so_o?.cardAction} /></li>{/each}
						</ul>
					{/if}
				{/if}
			</div>
		{/if}
	</div>
</section>
{/if}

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
	.shop-search:where(.shop-search--tone-campaign) {
		background: var(--so-color-campaign, var(--so-color-surface-alt));
		--so-color-muted: color-mix(in srgb, var(--so-color-text) 86%, var(--so-color-campaign, var(--so-color-surface-alt)));
	}
	.shop-search__inner {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-xl);
		width: 100%;
		max-width: var(--so-container-content);
		margin-inline: auto;
	}
	/* The heading and the search box, as far apart as the container's own gap until they stand side by side. */
	.shop-search__pair {
		--shop-search-split: 4;
		display: flex;
		flex-direction: column;
		gap: inherit;
	}
	.shop-search__intro {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-xs);
		max-width: 47.5rem;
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
	/* In the middle: the title, the box and its count on the page's centre line; what is found keeps the whole width. */
	:where(.shop-search--arranged-centred) .shop-search__intro {
		align-self: center;
		align-items: center;
		text-align: center;
	}
	.shop-search__form:where(.shop-search--arranged-centred *) {
		margin-inline: auto;
	}
	.shop-search__outcome:where(.shop-search--arranged-centred *) {
		align-items: center;
		text-align: center;
	}
	/* Large title, wide box: the shop's sign, and a box eight columns long. */
	:where(.shop-search--arranged-wide) .shop-search__intro {
		max-width: none;
	}
	:where(.shop-search--arranged-wide) .shop-search__heading {
		font-size: var(--so-text-display-size);
		line-height: var(--so-text-display-line-height);
		letter-spacing: var(--so-text-display-tracking);
	}
	.shop-search__form:where(.shop-search--arranged-wide *) {
		max-width: 56rem;
	}
	/* Beside: the title in its share of the row, the box in the rest; what is found runs under both. */
	@media (min-width: 1024px) {
		.shop-search__inner:where(.shop-search--arranged-rail *) {
			display: grid;
			grid-template-columns: minmax(0, 1fr);
		}
		.shop-search__pair:where(.shop-search--arranged-rail *) {
			display: grid;
			grid-template-columns: calc((100% - var(--so-space-2xl)) * var(--shop-search-split) / 12) minmax(0, 1fr);
			align-items: end;
			column-gap: var(--so-space-2xl);
		}
		.shop-search__intro:where(.shop-search--arranged-rail *) {
			max-width: none;
		}
		.shop-search__form:where(.shop-search--arranged-rail *) {
			max-width: none;
		}
		:where(.shop-search--arranged-rail) .shop-search__side:where(:only-child),
		:where(.shop-search--arranged-rail) .shop-search__intro:where(:only-child) {
			grid-column: 1 / -1;
			max-width: 48rem;
		}
	}
	/* One result lies across the row on the grid's own columns, its picture a card's width and its name and price
	   beside it, as in the product grid. */
	.shop-search__grid > :where(li:only-child) {
		grid-column: 1 / -1;
		display: grid;
		grid-template-columns: subgrid;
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
	/* The catalogue's columns: two on a phone, three on a tablet, four wide, so a product is the same size wherever it is
	   listed and a short result keeps its cards at that size. */
	.shop-search__grid {
		gap: var(--so-space-lg) var(--so-space-sm);
	}
	@media (min-width: 768px) {
		.shop-search__grid {
			column-gap: var(--so-space-md);
			row-gap: var(--so-space-xl);
		}
	}
	@media (min-width: 1100px) {
		.shop-search__grid {
			grid-template-columns: repeat(4, minmax(0, 1fr));
			column-gap: var(--so-space-lg);
		}
	}
	.shop-search__form {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-xs);
		max-width: 40rem;
	}
	.shop-search__label {
		font-size: var(--so-text-small-size);
		font-weight: var(--so-text-button-weight);
	}
	/* Longer translations move the button to a line of its own, leaving room to read the query. */
	.shop-search__row {
		display: flex;
		flex-wrap: wrap;
		gap: var(--so-space-xs);
	}
	:where(.shop-search__row) .shop-search__field {
		flex: 999 1 10rem;
		min-width: 0;
	}
	:where(.shop-search__row) .shop-search__submit {
		flex: 1 1 auto;
		max-width: 100%;
		overflow-wrap: anywhere;
		min-height: 48px;
	}
	/* The results sit closer to the box than the box to the heading. Before a search they take no room at all, so the
	   next section follows the box; the line that announces the outcome stays in the page, empty, so it is heard when
	   it fills. */
	.shop-search__found {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-lg);
		margin-block-start: calc(var(--so-space-md) - var(--so-space-xl));
	}
	.shop-search__found:where(:not(:has(.shop-search__count:not(:empty), .shop-search__grid, .shop-search__suggestions, .shop-note:not(.shop-note--silent), .shop-note__retry))) {
		margin-block-start: calc(-1 * var(--so-space-xl));
	}
	/* A silent notice keeps its place for what it will announce, but adds no gap. */
	:where(.shop-search__found) > :global(.shop-note--silent) {
		margin-block-end: calc(-1 * var(--so-space-lg));
	}
	.shop-search__outcome {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-2xs);
	}
	.shop-search__count {
		margin: 0;
		color: var(--so-color-muted);
		font-size: var(--so-text-small-size);
		font-variant-numeric: tabular-nums;
	}
	.shop-search__advice {
		margin: 0;
		color: var(--so-color-muted);
	}
	/* Nothing found: the line is the result, so it is set as one, with what to try under it. */
	:where(.shop-search__outcome--none) .shop-search__count {
		color: inherit;
		font-family: var(--so-text-display-family);
		/* design-lint-allow literal-font-size: one line across the whole page, larger than any token */
		font-size: clamp(2.75rem, 8vw, 7.5rem);
		line-height: 0.96;
		font-weight: var(--so-text-display-weight);
		letter-spacing: var(--so-text-display-tracking);
		text-transform: var(--so-text-display-transform, none);
		text-wrap: balance;
	}
	.shop-search__outcome:where(.shop-search__outcome--none) {
		gap: var(--so-space-md);
		padding-block-start: var(--so-space-md);
	}
	:where(.shop-search--tone-inverse) .shop-search__count,
	:where(.shop-search--tone-inverse) .shop-search__advice {
		color: var(--so-color-on-inverse);
		opacity: 0.78;
	}
	.shop-search__field {
		box-sizing: border-box;
		width: 100%;
		min-height: 48px;
		padding: var(--so-space-sm) var(--so-space-md);
		border: 1px solid var(--so-color-muted);
		border-radius: var(--so-radius-sm);
		background: var(--so-color-surface);
		color: var(--so-color-text);
		caret-color: currentColor;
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
		min-height: 44px;
		padding-block: var(--so-space-sm);
		color: inherit;
	}

	.shop-search__field::placeholder {
		color: var(--so-color-muted);
		opacity: 1;
	}
	/* The browser's own clear button is drawn for a white box and is a few pixels wide: this one takes the box's ink and
	   is a fingertip across, its cross in the middle. Escape clears the box as well. */
	.shop-search__field::-webkit-search-cancel-button {
		appearance: none;
		width: 44px;
		height: 44px;
		margin-block: calc(-1 * var(--so-space-sm));
		margin-inline-end: calc(-1 * var(--so-space-sm));
		background: currentColor;
		mask: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 14 14'%3E%3Cpath d='M1 1l12 12M13 1L1 13' stroke='%23000' stroke-width='1.75' stroke-linecap='round'/%3E%3C/svg%3E") center / 14px no-repeat;
		cursor: pointer;
	}
</style>
