<script>
	/**
	 * Add to cart: the quantity and button of the product around it.
	 */
	import ShopHint from '../runtime/ShopHint.svelte';
	import ShopPurchase from '../runtime/ShopPurchase.svelte';
	import { productAround } from '../runtime/shop.svelte.js';

	let {
		showQuantity = true,
		quantityLabel = '',
		buttonLabel = '',
		variant_layout = 'inline',
		so_o = undefined,
		so_id = undefined,
		class: className = ''
	} = $props();

	const shop = productAround();
</script>

<div class={['product-purchase', `product-purchase--layout-${variant_layout}`, so_o?.root, className]} id={so_id}>
	{#if shop}<ShopPurchase {showQuantity} quantityLabel={quantityLabel?.trim()} buttonLabel={buttonLabel?.trim()} rootClass={so_o?.purchase} quantityClass={so_o?.quantity} buttonClass={so_o?.button} stockClass={so_o?.stock} />{:else}<ShopHint needs="Product details" />{/if}
</div>

<style>
	.product-purchase :global(:where(.shop-buy__button, .shop-buy__quantity)) {
		min-width: 0;
		max-width: 100%;
	}
	.product-purchase :global(:where(.shop-buy__button)) {
		white-space: normal;
		overflow-wrap: anywhere;
	}
	.product-purchase :global(:where(.shop-buy__quantity input)) {
		flex: 1 1 auto;
	}

	/* The runtime and this component each have a scoped class. Keep
	   the rules here local so a style set on the part still wins. */
	@scope (.product-purchase) {
		:scope:where(.product-purchase--layout-stacked) :global(:where(.shop-buy__button)) {
			flex-basis: 100%;
		}
	}
</style>
