<script>
	/**
	 * An edition finder. A ruled list for suggestions or the same cards as a product grid.
	 * Both keep the store's search history, so Back restores the query and its results.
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
		so_editing = false,
		so_o = undefined,
		so_id = undefined,
		so_appear = undefined,
		so_stagger = undefined,
		class: className = ''
	} = $props();

	const uid = $props.id();
	const text = visitorText();
	const cardLevel = $derived(has(heading) ? `h${Math.min(6, (Number(String(headingLevel).slice(1)) || 2) + 1)}` : headingLevel);
	let input;
	const search = productSearch(() => ({ suggest: variant_layout === 'suggestions', count: pageSize }));
	const found = $derived(variant_layout === 'suggestions' ? search.suggestions : search.results);
	const products = $derived(found.value?.products ?? found.value?.nodes ?? []);
	const links = $derived(found.value?.collections ?? []);

	const count = $derived(products.length + links.length);
	const active = $derived(search.query.length >= 2);
	const short = $derived(search.query.length === 1);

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

<section class={['shop-search', 'so-section', `shop-search--tone-${variant_tone}`, `shop-search--layout-${variant_layout}`, so_editing && 'shop-search--editing', so_o?.root, className]} id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}>
	<div class={['shop-search__inner', so_o?.container]}>
		{#if has(heading) || has(lead)}
			<div class="shop-search__intro">
				{#if has(heading)}<svelte:element data-so-text={so_text?.('heading')} this={headingLevel} class={['shop-search__heading', so_o?.heading]}>{heading}</svelte:element>{/if}
				{#if has(lead)}<p data-so-text={so_text?.('lead')} class={['shop-search__lead', so_o?.lead]}>{lead}</p>{/if}
			</div>
		{/if}
		<form class={['shop-search__form', so_o?.form]} role="search" aria-label={label.trim() || heading.trim() || text().searchButton} onsubmit={submit}>
			<label class="so-visually-hidden" for="{uid}-q">{label.trim() || text().searchLabel}</label>
			<input
				class={['shop-search__field', so_o?.field]} id="{uid}-q" type="search"
				autocomplete="off" maxlength="200" placeholder={placeholder.trim() || text().searchButton}
				bind:this={input} bind:value={search.typed} onkeydown={keydown}
				aria-controls="{uid}-found" aria-describedby="{uid}-status"
			/>
			<button class={['shop-search__submit', 'so-btn', 'so-btn--primary', so_o?.submit]} type="submit" aria-label={text().searchButton}>
				<svg class="shop-search__arrow" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M2 12h19m-8-8 8 8-8 8" /></svg>
			</button>
		</form>
		<!-- Keep both live regions mounted between queries. ShopNote announces errors and empty results. -->
		<p id="{uid}-status" class={short ? 'shop-search__hint' : 'so-visually-hidden'} role="status">
			{#if short}{text().searchShort}
			{:else if active && found.status === 'ready' && count}{fill(count === 1 ? text().browseOne : text().browseMany, { count })}{/if}
		</p>
		<div class={['shop-search__found', !active && 'so-visually-hidden']} id="{uid}-found" aria-busy={active && found.status === 'loading'}>
			<ShopNote
				status={active ? found.status : 'ready'} empty={active && !count} sampled={found.unreached} retry={found.retry}
				loadingMessage={loadingMessage.trim()} emptyMessage={emptyMessage.trim()} errorMessage={errorMessage.trim()} retryLabel={retryLabel.trim()}
			/>
			{#if active && variant_layout === 'suggestions' && count}
				<ul class={['shop-search__suggestions', so_o?.suggestions]} role="list">
					{#each products as item (item.id)}<li><a class="shop-search__link" href={productHref(item.handle)}>{item.title}</a></li>{/each}
					{#each links as item (item.id)}<li><a class="shop-search__link" href={collectionHref(item.handle)}>{item.title}</a></li>{/each}
				</ul>
			{:else if active && products.length}
				<ul class={['shop-search__grid', so_o?.grid]} role="list">
					{#each products as product (product.id)}
						<li class="shop-search__tile">
							<ShopCard
								{product} heading={cardLevel}
								sample={found.sampled} {showVendor} {showBadge}
								quickAddOn={quickAdd} quickAddLabel={quickAddLabel.trim()}
								cardClass={so_o?.card} imageClass={so_o?.cardImage} titleClass={so_o?.cardTitle}
								vendorClass={so_o?.cardVendor} priceClass={so_o?.cardPrice}
								badgeClass={so_o?.cardBadge} actionClass={so_o?.cardAction}
							/>
						</li>
					{/each}
				</ul>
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
		container: product-search / inline-size;
		overflow-wrap: anywhere;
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
		padding-block-start: var(--so-space-md);
		border-block-start: var(--so-space-rule, 2px) solid currentColor;
	}
	.shop-search__intro > * {
		max-width: var(--so-container-reading);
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
	}
	.shop-search__grid {
		display: grid;
		grid-template-columns: repeat(2, minmax(0, 1fr));
		gap: var(--so-space-xl) var(--so-space-md);
		margin: 0;
		padding: 0;
		list-style: none;
	}
	@container product-search (min-width: 39rem) {
		.shop-search__grid {
			grid-template-columns: repeat(3, minmax(0, 1fr));
			column-gap: var(--so-space-lg);
		}
	}
	.shop-search__form {
		display: grid;
		grid-template-columns: minmax(0, 1fr) auto;
		gap: var(--so-space-xs);
		max-width: var(--so-container-reading);
	}
	.shop-search__field {
		box-sizing: border-box;
		width: 100%;
		min-width: 0;
		min-height: 48px;
		padding: var(--so-space-sm) var(--so-space-md);
		border: var(--so-space-rule, 2px) solid currentColor;
		border-radius: 0;
		background: transparent;
		color: inherit;
		font: inherit;
	}
	.shop-search__field::placeholder {
		color: color-mix(in srgb, currentColor 78%, transparent);
		opacity: 1;
	}
	.shop-search__submit {
		align-self: stretch;
		padding: var(--so-space-sm);
		min-inline-size: 48px;
		border-radius: 0;
	}
	.shop-search__arrow {
		inline-size: 1.5rem;
		block-size: 1.5rem;
	}
	.shop-search__arrow:where(:global([dir='rtl'] *)) {
		transform: scaleX(-1);
	}
	.shop-search__hint {
		margin: 0;
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
	}
	.shop-search__suggestions {
		display: flex;
		flex-direction: column;
		max-width: var(--so-container-reading);
		margin: 0;
		padding: 0;
		list-style: none;
	}
	.shop-search__link {
		display: block;
		align-content: center;
		min-block-size: 44px;
		padding-block: var(--so-space-sm);
		border-block-start: var(--so-space-rule, 2px) solid currentColor;
		color: inherit;
		text-decoration: none;
		font-family: var(--so-text-h3-family);
		font-size: var(--so-text-h3-size);
		font-weight: var(--so-text-h3-weight);
		letter-spacing: var(--so-text-h3-tracking);
		line-height: var(--so-text-h3-line-height);
		text-transform: var(--so-text-h3-transform, none);
	}
	.shop-search__link:where(:focus-visible) {
		text-decoration: underline;
		text-underline-offset: 0.16em;
		text-decoration-thickness: 0.07em;
	}
	@media (hover: hover) {
		.shop-search__link:where(:hover) {
			text-decoration: underline;
			text-underline-offset: 0.16em;
			text-decoration-thickness: 0.07em;
		}
	}
	/* The title stays the product's only link. Its target includes the picture, with the
	   separate Quick add button above it. The store still supplies every name, price and state. */
	.shop-search__tile {
		--so-text-card-title-family: var(--so-text-h3-family);
		--so-text-card-title-size: var(--so-text-h3-size);
		--so-text-card-title-weight: var(--so-text-h3-weight);
		--so-text-card-title-line-height: var(--so-text-h3-line-height);
		--so-text-card-title-tracking: var(--so-text-h3-tracking);
		--so-text-card-title-transform: var(--so-text-h3-transform, none);
		min-inline-size: 0;
	}
	:where(.shop-search__tile) :global(.shop-card) {
		position: relative;
		isolation: isolate;
	}
	.shop-search__tile :global(img:where(.shop-card__image)),
	.shop-search__tile :global(div:where(.shop-card__image)) {
		border-radius: 0;
	}
	.shop-search__tile :global(span:where(.shop-card__badge)) {
		border-radius: 0;
		background: var(--so-color-accent);
		color: var(--so-color-inverse);
		max-inline-size: calc(100% - 2 * var(--so-space-xs));
		overflow-wrap: anywhere;
	}
	:where(.shop-search__tile) :global(.shop-card__body) {
		border-block-start: var(--so-space-rule, 2px) solid currentColor;
		padding-block-start: var(--so-space-xs);
	}
	:where(.shop-search__tile) :global(.shop-card__link) {
		display: block;
		min-block-size: 44px;
		min-inline-size: min(44px, 100%);
		align-content: center;
		overflow-wrap: anywhere;
	}
	:where(.shop-search:not(.shop-search--editing) .shop-search__tile) :global(.shop-card__link)::before {
		content: '';
		position: absolute;
		inset: 0;
		z-index: 1;
	}
	:where(.shop-search__tile) :global(.shop-card__add) {
		position: relative;
		z-index: 2;
		max-inline-size: 100%;
		overflow-wrap: anywhere;
	}
	:where(.shop-search__tile) :global(.shop-card__add:where(:disabled)) {
		border-style: dashed;
		cursor: default;
	}
	:where(.shop-search__tile) :global(.shop-price) {
		max-inline-size: 100%;
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		overflow-wrap: anywhere;
	}
	@media (hover: hover) {
		:where(.shop-search__tile) :global(.shop-card__link:where(:hover)) {
			text-decoration-thickness: 0.08em;
		}
	}
	@media (hover: none) {
		:where(.shop-search__tile) :global(.shop-card__link) {
			text-decoration: underline;
			text-underline-offset: 0.16em;
			text-decoration-thickness: 0.055em;
		}
	}
	:where(.shop-search:not(.shop-search--editing) .shop-search__tile) :global(.shop-card__link:where(:focus-visible)) {
		outline: none;
	}
	:where(.shop-search__tile) :global(.shop-card__link:where(:focus-visible))::before {
		outline: 3px solid var(--so-surface-ink, var(--so-color-focus));
		outline-offset: var(--so-space-2xs);
	}
	@container product-search (max-width: 17.49rem) {
		.shop-search__grid {
			grid-template-columns: minmax(0, 1fr);
		}
	}
	@container product-search (max-width: 29.99rem) {
		.shop-search__tile {
			--so-text-card-title-size: var(--so-text-body-size);
		}
	}
</style>
