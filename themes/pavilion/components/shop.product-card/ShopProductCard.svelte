<script>
	/** The title and picture open one product. Stock and Quick add follow the store. */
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
		shape = 'portrait',
		fit = 'contain',
		variant_surface = 'panel',
		variant_tone = 'default',
		variant_layout = 'card',
		so_o = undefined,
		so_id = undefined,
		so_appear = undefined,
		so_stagger = undefined,
		class: className = ''
	} = $props();

	const card = productCard(() => ({ product }));
</script>

{#if shopOn}
<section
	class={['product-feature', 'so-section', `product-feature--tone-${variant_tone}`, `product-feature--layout-${variant_layout}`, `product-feature--shape-${shape}`, `product-feature--fit-${fit}`, `product-feature--surface-${variant_surface}`, so_o?.root, className]}
	id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}
>
	<div class={['product-feature__inner', variant_surface === 'panel' && 'so-surface', so_o?.container]}>
		<ShopNote status={card.status} sampled={card.unreached} retry={card.retry} loadingMessage={loadingMessage.trim()} emptyMessage={emptyMessage.trim()} errorMessage={errorMessage.trim()} retryLabel={retryLabel.trim()} />
		{#if card.value}
			<ShopCard
				product={card.value}
				heading={headingLevel}
				featured={variant_layout === 'featured'}
				sample={card.sampled}
				{showVendor}
				{showBadge}
				quickAddOn={quickAdd}
				quickAddLabel={quickAddLabel.trim()}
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
	/* The section: the theme's ground, one inner column at the content width, the intro above it. */
	.product-feature {
		padding-block: var(--so-space-section);
		padding-inline: var(--so-container-gutter);
		background: var(--so-color-background);
		overflow-wrap: anywhere;
		color: var(--so-color-text);
		/* A minimum height set on the section leaves room; the content sits in the middle of it. */
		align-content: center;
	}
	.product-feature:where(.product-feature--tone-muted) {
		background: var(--so-color-surface-alt);
	}
	.product-feature:where(.product-feature--tone-inverse) {
		background: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
	}
	.product-feature__inner {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-xl);
		width: 100%;
		max-width: var(--so-container-content);
		margin-inline: auto;
	}

	/* Cards and controls inside this section: the card title in the heading face, control edges a step stronger than a hairline. */
	.product-feature__inner {
		--so-text-card-title-family: var(--so-text-h3-family);
		--so-text-card-title-size: var(--so-text-body-size);
		--so-text-card-title-line-height: var(--so-text-small-line-height);
		--so-text-card-title-weight: var(--so-text-h3-weight);
		--so-text-card-title-tracking: var(--so-text-h3-tracking);
		--so-color-control-edge: color-mix(in srgb, currentColor 60%, transparent);
	}

	/* The title opens the whole card. The separate order button stays above the link. */
	.product-feature :global(article:where(.shop-card)) {
		position: relative;
		height: 100%;
		gap: var(--so-space-md);
	}
	.product-feature--surface-panel :global(article:where(.shop-card)) {
		padding: var(--so-space-md);
		background: var(--so-color-surface);
		color: var(--so-color-text);
		border: var(--so-border-default);
		border-radius: var(--so-radius-md);
	}
	.product-feature :global(div:where(.shop-card__body)) {
		flex: 1;
		gap: var(--so-space-xs);
	}
	.product-feature :global(div:where(.shop-card__frame)) {
		min-width: 0;
	}
	/* A product without a picture leads with its name, retaining any stock badge. */
	.product-feature :global(div:where(.shop-card__image)),
	.product-feature :global(div:where(.shop-card__frame:not(:has(img, .shop-card__badge)))) {
		display: none;
	}
	.product-feature :global(:where(.shop-card__frame:not(:has(img))) span:where(.shop-card__badge)) {
		position: static;
		display: inline-block;
		border: var(--so-border-default);
	}
	.product-feature :global(span:where(.shop-card__badge)) {
		max-width: calc(100% - 2 * var(--so-space-xs));
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
	}
	.product-feature--shape-square :global(img:where(.shop-card__image)) {
		aspect-ratio: 1;
	}
	.product-feature--shape-wide :global(img:where(.shop-card__image)) {
		aspect-ratio: 3 / 2;
	}
	.product-feature--fit-contain :global(img:where(.shop-card__image)) {
		object-fit: contain;
	}
	.product-feature :global(p:where(.shop-card__vendor, .shop-card__status)) {
		color: inherit;
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
	}
	.product-feature :global(a:where(.shop-card__link)) {
		display: inline-flex;
		align-items: center;
		min-height: 44px;
		min-width: 44px;
		padding-block: 0;
		overflow-wrap: anywhere;
	}
	.product-feature :global(a:where(.shop-card__link)::after) {
		content: '';
		position: absolute;
		inset: 0;
	}
	.product-feature :global(a:where(.shop-card__link:focus-visible)) {
		outline-color: currentColor;
	}
	.product-feature :global(button:where(.shop-card__add)) {
		position: relative;
		z-index: 1;
		margin-block-start: auto;
		width: 100%;
		padding-inline: var(--so-space-md);
	}
	.product-feature :global(button:where(.shop-card__add:focus-visible)) {
		outline-color: currentColor;
	}

	/* Each amount reads in its own direction, including its currency sign. */
	.product-feature :global(span:where(.shop-price__now)),
	.product-feature :global(s:where(.shop-price__was)) {
		unicode-bidi: isolate;
		direction: ltr;
	}
	.product-feature :global(s:where(.shop-price__was)) {
		color: inherit;
		font-size: var(--so-text-small-size);
	}	.product-feature--layout-card :global(article:where(.shop-card)) {
		width: 100%;
		max-width: 24rem;
		margin-inline: auto;
	}
	.product-feature--layout-featured :global(article:where(.shop-card)) {
		gap: var(--so-space-xl);
	}
	.product-feature--layout-featured :global(div:where(.shop-card__body)) {
		flex: none;
		gap: var(--so-space-md);
	}
	.product-feature--layout-featured :global(button:where(.shop-card__add)) {
		width: fit-content;
	}
	.product-feature--layout-featured :global(article:where(.shop-card:not(:has(img)))) {
		display: flex;
		align-items: start;
		max-width: var(--so-container-reading);
		margin-inline: auto;
	}
</style>
