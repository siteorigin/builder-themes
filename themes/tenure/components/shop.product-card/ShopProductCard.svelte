<script>
	/**
	 * Product card: one product from the store (the one chosen, else the one the page's address names) as the runtime's
	 * card, its name in serif at regular weight and its price in Inter tabular figures. Card sets it at the width of
	 * one column of a three-column grid, at the start; Featured, large puts its picture beside a large serif name.
	 * While the store is read, or when it has no such product or cannot be reached, it says so, with a button to try
	 * again.
	 */
	import ShopCard from '../runtime/ShopCard.svelte';
	import ShopNote from '../runtime/ShopNote.svelte';
	import { productCard } from '../runtime/shop.svelte.js';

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

<section
	class={['product-feature', 'so-section', `product-feature--tone-${variant_tone}`, `product-feature--layout-${variant_layout}`, so_o?.root, className]}
	id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}
>
	<div class={['product-feature__inner', so_o?.container]}>
		<ShopNote status={card.status} sampled={card.unreached} retry={card.retry} {loadingMessage} {emptyMessage} {errorMessage} {retryLabel} />
		{#if card.value}
			<ShopCard
				product={card.value}
				heading={headingLevel}
				featured={variant_layout === 'featured'}
				sample={card.sampled}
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
		{/if}
	</div>
</section>

<style>
	/* The ground's colours, weightless, so each tone below overrides them. */
	:where(.product-feature) {
		--product-feature-rule: var(--so-color-border);
		--product-feature-edge: var(--so-color-text);
		--product-feature-mark: var(--so-color-brand);
		--product-feature-soft: var(--so-color-muted);
	}
	.product-feature {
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
		--product-feature-rule: color-mix(in srgb, currentColor 20%, transparent);
		--product-feature-edge: currentColor;
		--product-feature-mark: var(--so-color-accent);
		--product-feature-soft: color-mix(in srgb, var(--so-color-on-inverse) 80%, var(--so-color-inverse));
		background-color: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
	}

	.product-feature__inner {
		display: flex;
		flex-direction: column;
		width: 100%;
		max-width: calc(var(--so-container-content) + 2 * var(--so-container-gutter));
		margin-inline: auto;
		padding-inline: var(--so-container-gutter);
	}
	/* The runtime's cards, in this theme's terms: a serif title at regular weight, square badges. */
	:where(.product-feature__inner) {
		--so-text-card-title-family: var(--so-text-h3-family);
		--so-text-card-title-size: var(--so-text-h3-size);
		--so-text-card-title-line-height: var(--so-text-h3-line-height);
		--so-text-card-title-weight: var(--so-text-h3-weight);
		--so-text-card-title-tracking: var(--so-text-h3-tracking);
		--so-radius-pill: var(--so-radius-sm);
	}
	:where(.product-feature--layout-card .product-feature__inner) :global(.shop-card) {
		max-width: 24rem;
	}
</style>
