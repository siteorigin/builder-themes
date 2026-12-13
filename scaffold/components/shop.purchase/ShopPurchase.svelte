<script>
	/**
	 * Add to cart, plain: the stock of the options chosen in the Product details section around it, a quantity (unless
	 * it is turned off) and the button that adds them to the cart, with the site's own words wherever a label is left
	 * empty. Outside that section it tells the editor where it belongs and shows visitors nothing. It keeps the contract
	 * and carries no design: redesign it in the theme's own language.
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
	{#if shop}
		<ShopPurchase {showQuantity} quantityLabel={quantityLabel?.trim()} buttonLabel={buttonLabel?.trim()} rootClass={so_o?.purchase} quantityClass={so_o?.quantity} buttonClass={so_o?.button} stockClass={so_o?.stock} />
	{:else}
		<ShopHint needs="Product details" />
	{/if}
</div>
