<script>
	/**
	 * Add to cart: the quantity and button of the product around it. Rondo: drawn
	 * by the Builder's shop pieces on the theme's tokens (square corners, ink edges, hairlines), so it needs no look of its own.
	 */
	import ShopHint from '../runtime/ShopHint.svelte';
	import ShopPurchase from '../runtime/ShopPurchase.svelte';
	import { productAround } from '../runtime/shop.svelte.js';

	let {
		showQuantity = true,
		quantityLabel = '',
		buttonLabel = '',
		so_o = undefined,
		so_id = undefined,
		class: className = ''
	} = $props();

	const shop = productAround();
</script>

<div class={['product-purchase', so_o?.root, className]} id={so_id}>
	{#if shop}<ShopPurchase {showQuantity} {quantityLabel} {buttonLabel} rootClass={so_o?.purchase} quantityClass={so_o?.quantity} buttonClass={so_o?.button} stockClass={so_o?.stock} />{:else}<ShopHint needs="Product details" />{/if}
</div>
