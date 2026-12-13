<script>
	/**
	 * Product price: the price of the options chosen in the Product details section around it, with the regular price
	 * struck through beside it while they are on sale (unless that is turned off). Outside that section it tells the editor
	 * where it belongs and shows visitors nothing. Mullion sets it in lead type, the regular price struck through and muted.
	 */
	import ShopHint from '../runtime/ShopHint.svelte';
	import ShopPrice from '../runtime/ShopPrice.svelte';
	import { productAround } from '../runtime/shop.svelte.js';

	let {
		showCompareAt = true,
		variant_size = 'default',
		so_o = undefined,
		so_id = undefined,
		class: className = ''
	} = $props();

	const shop = productAround();
</script>

<div class={['product-price', `product-price--size-${variant_size}`, so_o?.root, className]} id={so_id}>
	{#if shop}
		<ShopPrice money={shop.variant?.price} compareAt={shop.variant?.compareAtPrice} {showCompareAt} compareClass={so_o?.compare} />
	{:else}
		<ShopHint needs="Product details" />
	{/if}
</div>

<style>
	.product-price {
		min-width: 0;
		overflow-wrap: anywhere;
		font-family: var(--so-text-lead-family);
		font-weight: var(--so-text-lead-weight);
		font-size: var(--so-text-lead-size);
		line-height: var(--so-text-lead-line-height);
	}
	/* design-lint-allow selector-weight: the runtime price's rules weigh a class and its scoping class, so this names the block too */
	.product-price :global(.shop-price__now) {
		font-weight: var(--so-text-body-weight);
	}
	/* design-lint-allow selector-weight: as above */
	.product-price :global(.shop-price__was) {
		color: inherit;
		opacity: 0.78;
	}
	/* A block outside its product or without any choices takes no space on the page. */
	:global(:where(html:not([data-so-editing]))) .product-price:where(:not(:has(> :global(*)))) {
		display: none;
	}
	.product-price--size-compact {
		font-family: var(--so-text-body-family);
		font-size: var(--so-text-body-size);
		line-height: var(--so-text-body-line-height);
		font-weight: var(--so-text-body-weight);
	}
</style>
