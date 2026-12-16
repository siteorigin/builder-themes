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
		quickAddLabel = '',
		emptyMessage = '',
		loadingMessage = '',
		errorMessage = '',
		retryLabel = '',
		imageShape = 'portrait',
		imageFit = 'cover',
		showLabel = false,
		showButton = true,
		buttonLabel = '',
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
	let input = $state();
	const cardLevel = $derived(has(heading) ? `h${Math.min(6, Number(headingLevel.slice(1)) + 1)}` : headingLevel);
	const search = productSearch(() => ({ suggest: variant_layout === 'suggestions', count: pageSize }));
	const found = $derived(variant_layout === 'suggestions' ? search.suggestions : search.results);
	const products = $derived(found.value?.products ?? found.value?.nodes ?? []);
	const links = $derived(found.value?.collections ?? []);

	// Back from a product brings the search back, with what it found.
	onMount(() => input ? rememberSearch(input, search.history) : undefined);

	function submit(event) {
		event.preventDefault();
		if (search.typed.trim().length < 2) {
			input?.focus();
			return;
		}
		search.submit();
	}
	function keydown(event) {
		// Escape while an input method is composing belongs to the input method.
		if (event.isComposing || event.key !== 'Escape' || !search.typed) return;
		event.preventDefault();
		search.clear();
	}
</script>

{#if so_editing || shopOn}
	<section
		class={[
			'shop-search',
			'so-section',
			`shop-search--tone-${variant_tone}`,
			`shop-search--layout-${variant_layout}`,
			`shop-search--shape-${imageShape}`,
			`shop-search--fit-${imageFit}`,
			so_o?.root,
			className
		]}
		id={so_id}
		data-appear={so_appear}
		data-appear-stagger={so_stagger}
	>
		<div class={['shop-search__inner', so_o?.container]}>
			{#if has(heading) || has(lead)}
				<div class={['shop-search__intro', so_o?.intro]}>
					{#if has(heading)}<svelte:element data-so-text={so_text?.('heading')} this={headingLevel} class={['shop-search__heading', so_o?.heading]}>{heading}</svelte:element>{/if}
					{#if has(lead)}<p data-so-text={so_text?.('lead')} class={['shop-search__lead', so_o?.lead]}>{lead}</p>{/if}
				</div>
			{/if}
			<form class="shop-search__form" role="search" aria-labelledby="{uid}-label" onsubmit={submit}>
				<label class={['shop-search__label', !showLabel && 'so-visually-hidden', so_o?.label]} id="{uid}-label" for="{uid}-q">{has(label) ? label : text().searchLabel}</label>
				<input class={['shop-search__field', so_o?.field]} id="{uid}-q" type="search" minlength="2" maxlength="200" enterkeyhint="search" autocomplete="off" {placeholder} bind:this={input} bind:value={search.typed} onkeydown={keydown} aria-controls="{uid}-found" />
				{#if showButton}
					<button type="submit" class={['so-btn', 'so-btn--primary', 'shop-search__button', so_o?.button]}>{has(buttonLabel) ? buttonLabel : text().searchButton}</button>
				{/if}
			</form>
			<div class="shop-search__found" id="{uid}-found">
				{#if search.query.length >= 2}
					<ShopNote
						status={found.status} empty={!products.length && !links.length}
						sampled={found.unreached}
						retry={found.retry}
						loadingMessage={loadingMessage?.trim()}
						emptyMessage={emptyMessage?.trim()}
						errorMessage={errorMessage?.trim()}
						retryLabel={retryLabel?.trim()}
					/>
					{#if variant_layout === 'suggestions' && (products.length || links.length)}
						<ul class={['shop-search__suggestions', so_o?.suggestions]}>
							{#each products as item (item.id)}<li><a class="shop-search__link" href={productHref(item.handle)}>{item.title}</a></li>{/each}
							{#each links as item (item.id)}<li><a class="shop-search__link" href={collectionHref(item.handle)}>{item.title}</a></li>{/each}
						</ul>
					{:else if products.length}
						<ul class={['shop-search__grid', so_o?.grid]}>
							{#each products as product (product.id)}
								<li>
									<ShopCard
										{product} heading={cardLevel}
										sample={found.sampled} {showVendor} {showBadge}
										quickAddOn={quickAdd} quickAddLabel={quickAddLabel?.trim()}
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
					<p class="so-visually-hidden" role="status">{found.status === 'ready' && products.length + links.length ? fill(products.length + links.length === 1 ? text().browseOne : text().browseMany, { count: products.length + links.length }) : ''}</p>
				{/if}
			</div>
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
		opacity: 0.78;
	}

	.shop-search__found {
		container: shelf / inline-size;
	}
	.shop-search__found:where(:empty) {
		display: none;
	}

	.shop-search__grid {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		gap: var(--so-space-xl) var(--so-space-md);
		margin: 0;
		padding: 0;
		list-style: none;
	}
	.shop-search__grid:where(:has(> :only-child)) {
		max-width: 26rem;
	}
	@container shelf (min-width: 20rem) {
		.shop-search__grid:where(:has(> :nth-child(2))) {
			grid-template-columns: repeat(2, minmax(0, 1fr));
		}
	}
	@container shelf (min-width: 42rem) {
		.shop-search__grid:where(:has(> :nth-child(3))) {
			grid-template-columns: repeat(3, minmax(0, 1fr));
			column-gap: var(--so-space-lg);
		}
	}
	.shop-search__form {
		display: flex;
		flex-wrap: wrap;
		align-items: stretch;
		gap: var(--so-space-sm);
		max-width: var(--so-container-reading);
	}
	.shop-search__label:where(:not(.so-visually-hidden)) {
		width: 100%;
		font-weight: var(--so-text-button-weight);
	}
	.shop-search__button {
		flex: 1 1 auto;
		min-width: 0;
		max-width: 100%;
		justify-content: center;
	}
	.shop-search__field {
		flex: 999 1 16rem;
		min-width: 0;
		box-sizing: border-box;
		width: 100%;
		min-height: 48px;
		padding: var(--so-space-sm) var(--so-space-md);
		/* The field's only boundary, so 3:1 against the ground (WCAG 1.4.11), as the contact form's fields have it. */
		border: 1px solid color-mix(in srgb, currentColor 55%, transparent);
		border-radius: var(--so-radius-md);
		background: transparent;
		color: inherit;
		font: inherit;
	}
	.shop-search__field::placeholder {
		color: color-mix(in srgb, currentColor 78%, transparent);
		opacity: 1;
	}
	/* A column with no gap of its own, so a gap the owner gives the list spaces the suggestions. */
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
		min-height: 44px;
		overflow-wrap: anywhere;
		text-underline-offset: 0.2em;
		border-block-start: 1px solid color-mix(in srgb, currentColor 14%, transparent);
		padding-block: var(--so-space-sm);
		color: inherit;
	}

	/* The runtime and this component each have a scoped class. Keep
	   the rules here local so a style set on the part still wins. */
	@scope (.shop-search) {
		:scope:where(.shop-search--shape-square) :global(:where(.shop-card__image)) {
			aspect-ratio: 1;
		}
		:scope:where(.shop-search--shape-landscape) :global(:where(.shop-card__image)) {
			aspect-ratio: 4 / 3;
		}
		:scope:where(.shop-search--shape-portrait) :global(:where(.shop-card__image)) {
			aspect-ratio: 4 / 5;
		}
		:scope:where(.shop-search--shape-wide) :global(:where(.shop-card__image)) {
			aspect-ratio: 16 / 9;
		}
		:scope:where(.shop-search--shape-original) :global(:where(.shop-card__image)) {
			aspect-ratio: auto;
		}
		:scope:where(.shop-search--fit-contain) :global(:where(.shop-card__image)) {
			object-fit: contain;
		}

		:scope :global(:where(.shop-card)) {
			position: relative;
			isolation: isolate;
			height: 100%;
			overflow-wrap: anywhere;
		}
		:scope :global(:where(.shop-card__body)) {
			flex-grow: 1;
		}
		:scope :global(:where(.shop-card__title, .shop-price, .shop-card__vendor, .shop-card__add)) {
			max-width: 100%;
		}
		:scope :global(:where(.shop-card__badge)) {
			max-width: calc(100% - 2 * var(--so-space-xs));
		}
		/* Keep the sale or sold-out label even without a picture. */
		:scope :global(:where(.shop-card__frame:not(:has(img, .shop-card__badge)), div.shop-card__image)) {
			display: none;
		}
		:scope :global(:where(.shop-card__frame:not(:has(img)) .shop-card__badge)) {
			position: static;
			display: inline-block;
		}
		:scope :global(:where(.shop-card__link)) {
			display: block;
			align-content: center;
		}
		/* One keyboard stop for the title and its picture. The optional
		   purchase action has a separate target above this one. */
		:scope :global(:where(.shop-card__link))::after {
			content: '';
			position: absolute;
			inset: 0;
			z-index: 1;
		}
		:scope :global(:where(.shop-card__add)) {
			position: relative;
			z-index: 2;
			white-space: normal;
		}
		@media (max-width: 767.98px) {
			:scope :global(:where(.shop-card__link)) {
				min-height: 44px;
			}
		}
		@media (hover: hover) {
			/* design-lint-allow selector-weight: heavier than the theme's own hover of a plain link (.so-plain-link:hover), whose underline a name leaves out (REVIEW.md D12) */
			:scope :global(.shop-card__link:hover) {
				color: var(--so-color-brand);
				text-decoration: none;
			}
			/* design-lint-allow selector-weight: as heavy as the rule above, which it answers on a dark section */
			:scope:where(.shop-search--tone-inverse) :global(.shop-card__link:hover) {
				color: var(--so-color-accent);
			}
		}
		:scope :global(:where(.shop-card__add)) {
			margin-block-start: auto;
		}
		:scope :global(:where(.shop-card__body:has(.shop-card__add) .shop-price)) {
			padding-block-end: var(--so-space-xs);
		}
		/* A text card keeps its place among the photographs. */
		:scope :global(:where(.shop-card:not(:has(img)))) {
			padding: min(8%, var(--so-space-xl));
			background: color-mix(in srgb, currentColor 5%, transparent);
			border-radius: var(--so-radius-frame, var(--so-radius-lg));
			justify-content: center;
		}
		:scope :global(:where(.shop-card:not(:has(img)) .shop-card__body)) {
			flex-grow: 0;
		}
		:scope :global(:where(.shop-card:not(:has(img)) .shop-card__title)) {
			font-family: var(--so-text-h3-family);
			font-size: var(--so-text-h3-size);
			line-height: var(--so-text-h3-line-height);
			letter-spacing: var(--so-text-h3-tracking);
		}
	}
</style>
