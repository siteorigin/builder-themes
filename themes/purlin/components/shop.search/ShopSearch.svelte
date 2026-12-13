<script>
	/** Search the store for products or suggest product and collection links as a visitor types. Escape clears the field. */
	import { onMount } from 'svelte';
	import { has } from '../runtime/util.js';
	import ShopCard from '../runtime/ShopCard.svelte';
	import ShopNote from '../runtime/ShopNote.svelte';
	import { rememberSearch } from '../runtime/search-history.js';
	import { collectionHref, productHref, productSearch, shopOn } from '../runtime/shop.svelte.js';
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
		shape = 'portrait',
		wholePicture = false,
		quickAddLabel = '',
		emptyMessage = '',
		loadingMessage = '',
		errorMessage = '',
		retryLabel = '',
		variant_tone = 'default',
		variant_layout = 'results',
		columns = 'three-columns',
		so_text,
		so_editing,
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

	onMount(() => input ? rememberSearch(input, search.history) : undefined);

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

{#if shopOn || so_editing}
<section
	class={['shop-search', 'so-section', `shop-search--tone-${variant_tone}`, `shop-search--layout-${variant_layout}`, `shop-search--shape-${shape}`, wholePicture && 'shop-search--whole', `shop-search--count-${columns}`, so_o?.root, className]}
	id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}
>
	<div class={['shop-search__inner', so_o?.container]}>
		{#if has(heading)}
			<svelte:element this={headingLevel} data-so-text={so_text?.('heading')} class={['shop-search__heading', so_o?.heading]}>{heading}</svelte:element>
		{/if}
		{#if has(lead)}<p data-so-text={so_text?.('lead')} class={['shop-search__lead', so_o?.lead]}>{lead}</p>{/if}
		<form class={['shop-search__form', so_o?.form]} role="search" aria-label={has(heading) ? heading : text().searchLandmark} onsubmit={submit}>
			<label class="shop-search__label" for="{uid}-q">{has(label) ? label : text().searchLabel}</label>
			<input
				class={['shop-search__field', so_o?.field]}
				id="{uid}-q"
				type="search"
				dir="auto"
				enterkeyhint="search"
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
				<ShopNote status={found.status} empty={!total} sampled={found.unreached} retry={found.retry} loadingMessage={loadingMessage?.trim() || ''} emptyMessage={emptyMessage?.trim() || ''} errorMessage={errorMessage?.trim() || ''} retryLabel={retryLabel?.trim() || ''} />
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
									quickAddLabel={quickAddLabel?.trim() || ''}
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
{/if}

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
		container-type: inline-size;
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
	.shop-search__heading:where(h1) {
		font-family: var(--so-text-h1-family);
		font-size: var(--so-text-h1-size);
		font-weight: var(--so-text-h1-weight);
		line-height: var(--so-text-h1-line-height);
		letter-spacing: var(--so-text-h1-tracking);
		text-transform: var(--so-text-h1-transform, none);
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
	@container (max-width: 23rem) {
		.shop-search__grid { grid-template-columns: minmax(0, 1fr); }
	}
	@container (min-width: 768px) {
		.shop-search__grid { grid-template-columns: repeat(3, minmax(0, 1fr)); column-gap: var(--so-space-lg); }
		:where(.shop-search--count-two-columns) .shop-search__grid { grid-template-columns: repeat(2, minmax(0, 1fr)); }
	}
	@container (min-width: 1024px) {
		:where(.shop-search--count-four-columns) .shop-search__grid { grid-template-columns: repeat(4, minmax(0, 1fr)); }
	}
	:where(.shop-search--tone-inverse) .shop-search__field { background: color-mix(in srgb, currentColor 8%, transparent); color: inherit; }
	.shop-search__field::placeholder { color: color-mix(in srgb, currentColor 80%, transparent); opacity: 1; }
	@media (hover: hover) { :where(.shop-search__suggestions) a:where(:hover) { text-decoration: underline; text-underline-offset: 0.17em; } }
	.shop-search__grid:where(:has(> :only-child)) { grid-template-columns: minmax(0, 24rem); }
	@container (min-width: 40rem) {
		.shop-search__grid:where(:has(> :nth-child(2):last-child)) { grid-template-columns: repeat(2, minmax(0, 1fr)); }
	}

	/* Let a visitor tap any part of the item. Buying it is a separate, higher target. */
	:where(.shop-search) :global(.shop-card) { position: relative; min-width: 0; height: 100%; }
	:where(.shop-search) :global(.shop-card__body) { min-width: 0; flex-grow: 1; }
	:where(.shop-search) :global(.shop-card__frame) { overflow: hidden; border-radius: var(--so-radius-md); }
	.shop-search:where(.shop-search--shape-square) :global(img:where(.shop-card__image)) { aspect-ratio: 1; }
	.shop-search:where(.shop-search--shape-wide) :global(img:where(.shop-card__image)) { aspect-ratio: 3 / 2; }
	.shop-search:where(.shop-search--whole) :global(img:where(.shop-card__image)) { object-fit: contain; }
	.shop-search :global(div:where(.shop-card__image)) { display: none; }
	.shop-search :global(:where(.shop-card__frame:not(:has(img))) span:where(.shop-card__badge)) { position: static; display: inline-block; }
	:where(.shop-search) :global(.shop-card__badge) { max-width: calc(100% - 2 * var(--so-space-xs)); }
	:where(.shop-search) :global(.shop-card__link) { display: inline-flex; align-items: center; min-height: 44px; min-width: 0; }
	:where(.shop-search) :global(.shop-card__link)::after { content: ''; position: absolute; inset: 0; z-index: 1; }
	.shop-search :global(button:where(.shop-card__add)) { position: relative; z-index: 2; margin-block-start: auto; }
	:where(.shop-search) :global(.shop-card__link:where(:focus-visible)) { outline: none; }
	:where(.shop-search) :global(.shop-card__link:where(:focus-visible))::after { outline: 3px solid var(--so-surface-ink, var(--so-color-focus)); outline-offset: 3px; }
</style>
