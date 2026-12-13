<script>
	/** One item from the shop. The whole card opens it and Quick add keeps its own target. */
	import ShopCard from '../runtime/ShopCard.svelte';
	import ShopNote from '../runtime/ShopNote.svelte';
	import { productCard, shopOn } from '../runtime/shop.svelte.js';

	let {
		product = null,
		headingLevel = 'h3',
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
		variant_layout = 'card',
		so_editing,
		so_o = undefined,
		so_id = undefined,
		so_appear = undefined,
		so_stagger = undefined,
		class: className = ''
	} = $props();

	const card = productCard(() => ({ product }));
</script>

{#if (shopOn && card.status !== 'idle') || so_editing}
<section
	class={['product-feature', 'so-section', `product-feature--tone-${variant_tone}`, `product-feature--layout-${variant_layout}`, `product-feature--shape-${shape}`, wholePicture && 'product-feature--whole', so_o?.root, className]}
	id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}
>
	<div class={['product-feature__inner', so_o?.container]}>
		<ShopNote status={card.status} sampled={card.unreached} retry={card.retry} loadingMessage={loadingMessage?.trim() || ''} emptyMessage={emptyMessage?.trim() || ''} errorMessage={errorMessage?.trim() || ''} retryLabel={retryLabel?.trim() || ''} />
		{#if card.value}
			<ShopCard
				product={card.value}
				heading={headingLevel}
				featured={variant_layout === 'featured'}
				sample={card.sampled}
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
		{/if}
	</div>
</section>
{/if}

<style>
	/*
	 * Purlin's product feature: one product as the runtime's card in the house frame, a hairline above it, the picture
	 * squared and the price in Archivo. The featured layout sets the picture and the copy side by side from
	 * tablet (the runtime's), with the title at heading size. The tokens the card reads are set here so its title takes
	 * the heading face and a badge is square, not a pill.
	 */
	:where(.product-feature--tone-default) { background-color: var(--so-color-background); color: var(--so-color-text); }
	:where(.product-feature--tone-muted) { background-color: var(--so-color-surface-alt); color: var(--so-color-text); }
	:where(.product-feature--tone-inverse) {
		background-color: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
		--so-surface-ink: var(--so-color-on-inverse);
		--so-surface-ink-text: var(--so-color-inverse);
		--so-surface-ink-hover: color-mix(in srgb, var(--so-color-on-inverse) 88%, var(--so-color-inverse));
		--so-surface-ink-secondary: currentColor;
		--so-surface-ink-secondary-edge: color-mix(in srgb, currentColor 52%, transparent);
	}

	.product-feature {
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
	.product-feature__inner {
		display: grid;
		gap: var(--so-space-sm);
		max-width: calc(var(--so-container-content) + 2 * var(--so-container-gutter));
		margin-inline: auto;
		padding-inline: var(--so-container-gutter);
	}
	/* The card's measure is on the card itself, so a width the owner gives the card takes its place. */
	:where(.product-feature--layout-card .product-feature__inner) :global(.shop-card) { max-width: 22rem; padding-block-start: var(--so-space-sm); border-block-start: 1px solid var(--so-color-border); }
	:where(.product-feature--tone-inverse .product-feature__inner) :global(.shop-card) { border-block-start-color: color-mix(in srgb, currentColor 22%, transparent); }
	:where(.product-feature__inner) :global(.shop-price) { font-family: var(--so-text-h3-family); letter-spacing: var(--so-text-h3-tracking); }
	:where(.product-feature__inner) :global(.shop-card__image) { border: 1px solid color-mix(in srgb, currentColor 16%, transparent); }
	:where(.product-feature__inner) :global(.shop-card__badge) {
		font-family: var(--so-text-eyebrow-family);
		letter-spacing: var(--so-text-eyebrow-tracking);
		font-stretch: var(--so-container-label-lettering, normal);
		text-transform: var(--so-text-eyebrow-transform);
	}

	/* Let a visitor tap any part of the item. Buying it is a separate, higher target. */
	:where(.product-feature) :global(.shop-card) { position: relative; min-width: 0; }
	:where(.product-feature) :global(.shop-card__body) { min-width: 0; flex-grow: 1; }
	:where(.product-feature) :global(.shop-card__frame) { overflow: hidden; border-radius: var(--so-radius-md); }
	.product-feature:where(.product-feature--shape-square) :global(img:where(.shop-card__image)) { aspect-ratio: 1; }
	.product-feature:where(.product-feature--shape-wide) :global(img:where(.shop-card__image)) { aspect-ratio: 3 / 2; }
	.product-feature:where(.product-feature--whole) :global(img:where(.shop-card__image)) { object-fit: contain; }
	.product-feature :global(div:where(.shop-card__image)) { display: none; }
	.product-feature :global(:where(.shop-card__frame:not(:has(img))) span:where(.shop-card__badge)) { position: static; display: inline-block; }
	:where(.product-feature) :global(.shop-card__badge) { max-width: calc(100% - 2 * var(--so-space-xs)); }
	:where(.product-feature) :global(.shop-card__link) { display: inline-flex; align-items: center; min-height: 44px; min-width: 0; }
	:where(.product-feature) :global(.shop-card__link)::after { content: ''; position: absolute; inset: 0; z-index: 1; }
	.product-feature :global(button:where(.shop-card__add)) { position: relative; z-index: 2; margin-block-start: auto; }
	:where(.product-feature) :global(.shop-card__link:where(:focus-visible)) { outline: none; }
	:where(.product-feature) :global(.shop-card__link:where(:focus-visible))::after { outline: 3px solid var(--so-surface-ink, var(--so-color-focus)); outline-offset: 3px; }
	@container (max-width: 47.99rem) {
		.product-feature :global(article:where(.shop-card--featured)) { display: flex; flex-direction: column; }
	}
	.product-feature :global(article:where(.shop-card--featured:not(:has(img)))) { grid-template-columns: minmax(0, 1fr); }
</style>
