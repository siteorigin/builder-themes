<script>
	/**
	 * Product card, Cruet's single plate: one product from the store (the one chosen, else the one the page's address names)
	 * as the runtime's card, its picture on a thin paper mat with the name in the menu-item face and the price after
	 * it. Featured sets the picture beside the words in two columns. While the store is read, or when it has no such
	 * product or cannot be reached, it says so, with a button to try again. Its options (tone, and a card or one featured
	 * large) are modifier classes.
	 */
	import { has } from '../runtime/util.js';
	import ShopCard from '../runtime/ShopCard.svelte';
	import ShopNote from '../runtime/ShopNote.svelte';
	import { productCard, shopOn } from '../runtime/shop.svelte.js';

	let {
		product = null,
		headingLevel = 'h3',
		showVendor = false,
		showBadge = true,
		quickAdd = false,
		quickAddLabel = '',
		emptyMessage = '',
		loadingMessage = '',
		errorMessage = '',
		retryLabel = '',
		unavailableMessage = '',
		pictureShape = 'landscape',
		variant_tone = 'default',
		variant_layout = 'card',
		so_text,
		so_o = undefined,
		so_id = undefined,
		so_appear = undefined,
		so_stagger = undefined,
		class: className = ''
	} = $props();

	const card = productCard(() => ({ product }));
	// Samples belong in the editor. A disconnected section on the site needs a message or no space at all.
	const available = $derived(shopOn && card.status !== 'idle');
</script>

{#if available || has(unavailableMessage)}
	<section
		class={['product-feature', 'so-section', `product-feature--tone-${variant_tone}`, `product-feature--layout-${variant_layout}`, `product-feature--shape-${pictureShape}`, so_o?.root, className]}
		id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}
	>
		<div class={['product-feature__inner', so_o?.container]}>
			{#if available}
				<ShopNote
					status={card.status}
					sampled={card.unreached}
					retry={card.retry}
					loadingMessage={has(loadingMessage) ? loadingMessage : ''}
					emptyMessage={has(emptyMessage) ? emptyMessage : ''}
					errorMessage={has(errorMessage) ? errorMessage : ''}
					retryLabel={has(retryLabel) ? retryLabel : ''}
				/>
				{#if card.value}
					<ShopCard
						product={card.value}
						heading={headingLevel}
						featured={variant_layout !== 'card'}
						sample={card.sampled}
						{showVendor}
						{showBadge}
						quickAddOn={quickAdd}
						quickAddLabel={has(quickAddLabel) ? quickAddLabel : ''}
						cardClass={so_o?.card}
						imageClass={so_o?.cardImage}
						titleClass={so_o?.cardTitle}
						vendorClass={so_o?.cardVendor}
						priceClass={so_o?.cardPrice}
						badgeClass={so_o?.cardBadge}
						actionClass={so_o?.cardAction}
					/>
				{/if}
			{:else}
				<p data-so-text={so_text?.('unavailableMessage')} class={['product-feature__unavailable', so_o?.unavailable]}>{unavailableMessage}</p>
			{/if}
		</div>
	</section>
{/if}

<style>
	/* The tone's colours, at no weight, so each option below replaces them. */
	:where(.product-feature) {
		--product-feature-quiet: var(--so-color-muted);
		--product-feature-edge: var(--so-color-border);
		--product-feature-ground: var(--so-color-surface);
	}
	:where(.product-feature--tone-inverse) {
		--product-feature-quiet: color-mix(in srgb, var(--so-color-on-inverse) 78%, transparent);
		--product-feature-edge: color-mix(in srgb, var(--so-color-on-inverse) 24%, transparent);
		--product-feature-ground: color-mix(in srgb, var(--so-color-on-inverse) 8%, var(--so-color-inverse));
	}
	/* The band: the tone's ground, the section's room, and an inner column kept to the page's width. */
	.product-feature {
		overflow-wrap: anywhere;
		align-content: center;
		padding-block: var(--so-space-section);
	}
	:where(.product-feature--tone-default) {
		background-color: var(--so-color-background);
		color: var(--so-color-text);
	}
	:where(.product-feature--tone-muted) {
		background-color: var(--so-color-surface-alt);
		color: var(--so-color-text);
	}
	:where(.product-feature--tone-inverse) {
		background-color: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
	}
	.product-feature__inner {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-md);
		inline-size: min(100% - 2 * var(--so-container-gutter), var(--so-container-menu, var(--so-container-content)));
		margin-inline: auto;
	}
	/* A card links from its picture as well as its name. The order button stays a separate target.
	   The runtime scopes its classes, so the section's class puts these rules ahead of those defaults. */
	/* design-lint-allow-component selector-weight: restyle the runtime shop card and keep placement styles ahead */
	.product-feature :global(.shop-card) {
		position: relative;
		isolation: isolate;
		block-size: 100%;
		overflow-wrap: anywhere;
	}
	.product-feature :global(.shop-card__image) {
		aspect-ratio: var(--shelf-shape, 4 / 3);
		padding: var(--so-space-mat, var(--so-space-xs));
		border: min(1px, var(--so-space-mat, 1px)) solid var(--product-feature-edge);
		border-radius: var(--so-radius-sm);
		background: var(--product-feature-ground);
	}
	/* A missing print in a pictured set still lines up with the others. */
	.product-feature :global(div.shop-card__image) {
		display: grid;
		place-items: center;
	}
	.product-feature :global(div.shop-card__image)::before {
		content: '';
		inline-size: 0.8em;
		aspect-ratio: 1;
		rotate: 45deg;
		background: var(--so-surface-ink, var(--so-color-brand));
	}
	.product-feature :global(.shop-card__badge) {
		inset-block-start: var(--so-space-sm);
		inset-inline-start: var(--so-space-sm);
		max-inline-size: calc(100% - 2 * var(--so-space-sm));
		padding: var(--so-space-2xs) var(--so-space-xs);
		border: 1px solid var(--so-color-text);
		border-radius: var(--so-radius-sm);
		background: var(--so-color-surface);
		color: var(--so-color-text);
	}
	.product-feature :global(.shop-card__vendor),
	.product-feature :global(.shop-card__badge) {
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform);
	}
	.product-feature :global(.shop-card__vendor),
	.product-feature :global(.shop-price__was) {
		color: var(--product-feature-quiet);
	}
	.product-feature :global(.shop-card__body) {
		flex: 1;
	}
	.product-feature :global(.shop-card__title),
	.product-feature :global(.shop-card__link),
	.product-feature :global(.shop-price) {
		min-inline-size: 0;
		max-inline-size: 100%;
	}
	.product-feature :global(.shop-card__link) {
		display: inline-flex;
		align-items: center;
		min-block-size: 44px;
		min-inline-size: min(44px, 100%);
	}
	.product-feature :global(.shop-card__link)::after {
		content: '';
		position: absolute;
		inset: 0;
		z-index: 1;
	}
	.product-feature :global(.shop-card__link:focus-visible)::after {
		outline: 2px solid currentColor;
		outline-offset: var(--so-space-2xs);
	}
	.product-feature :global(.shop-card__add) {
		position: relative;
		z-index: 2;
		margin-block-start: auto;
	}
	.product-feature :global(.shop-price) {
		padding-block-end: var(--so-space-xs);
	}
	.product-feature {
		--so-text-card-title-family: var(--so-text-menu-item-family, var(--so-text-h3-family));
		--so-text-card-title-size: var(--so-text-menu-item-size, var(--so-text-h3-size));
		--so-text-card-title-line-height: var(--so-text-menu-item-line-height, var(--so-text-h3-line-height));
		--so-text-card-title-weight: var(--so-text-menu-item-weight, var(--so-text-h3-weight));
		--so-text-card-title-tracking: var(--so-text-menu-item-tracking, var(--so-text-h3-tracking));
	}
	/* A single card keeps a card's width on a wide page; the featured layout takes the whole column. */
	:where(.product-feature--layout-card) .product-feature__inner {
		max-inline-size: 24rem;
	}
	.product-feature__unavailable {
		max-inline-size: 38em;
		margin: 0;
		font-family: var(--so-text-lead-family);
		font-size: var(--so-text-lead-size);
		line-height: var(--so-text-lead-line-height);
		white-space: pre-line;
		overflow-wrap: anywhere;
	}

	.product-feature--shape-square { --shelf-shape: 1; }
	.product-feature--shape-portrait { --shelf-shape: 4 / 5; }
	.product-feature--shape-wide { --shelf-shape: 16 / 9; }
	/* In a text-only list the badge still names sold-out items. */
	.product-feature--shape-none :global(.shop-card__image),
	.product-feature:where(:not(:has(:global(img.shop-card__image)))) :global(.shop-card__image),
	.product-feature--shape-none :global(.shop-card__frame:not(:has(.shop-card__badge))),
	.product-feature:where(:not(:has(:global(img.shop-card__image)))) :global(.shop-card__frame:not(:has(.shop-card__badge))) {
		display: none;
	}
	.product-feature--shape-none :global(.shop-card__badge),
	.product-feature:where(:not(:has(:global(img.shop-card__image)))) :global(.shop-card__badge) {
		position: static;
		display: inline-block;
		max-inline-size: 100%;
	}
	.product-feature__inner {
		container-type: inline-size;
	}
	.product-feature--shape-none :global(.shop-card--featured),
	.product-feature:where(:not(:has(:global(img.shop-card__image)))) :global(.shop-card--featured) {
		display: flex;
	}
	@container (max-width: 36rem) {
		.product-feature :global(.shop-card--featured) {
			display: flex;
		}
	}
	@container (min-width: 36rem) {
		.product-feature:where(:not(.product-feature--shape-none):has(:global(img.shop-card__image))) :global(.shop-card--featured) {
			display: grid;
			grid-template-columns: repeat(2, minmax(0, 1fr));
			gap: var(--so-space-2xl);
			align-items: center;
		}
		.product-feature--layout-featured-end:where(:not(.product-feature--shape-none):has(:global(img.shop-card__image))) :global(.shop-card--featured .shop-card__frame) {
			order: 1;
		}
	}
</style>
