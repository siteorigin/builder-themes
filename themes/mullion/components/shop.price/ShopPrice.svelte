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
		so_o = undefined,
		so_id = undefined,
		class: className = ''
	} = $props();

	const shop = productAround();
</script>

<div class={['product-price', so_o?.root, className]} id={so_id}>
	{#if shop}
		<ShopPrice money={shop.variant?.price} compareAt={shop.variant?.compareAtPrice} {showCompareAt} compareClass={so_o?.compare} />
	{:else}
		<ShopHint needs="Product details" />
	{/if}
</div>

<style>
	.product-price {
		--product-price-muted: var(--so-color-muted);
	}
	:where(.so-surface--inverse, [class*='--tone-inverse']) .product-price {
		--product-price-muted: color-mix(in srgb, var(--so-color-on-inverse) 72%, var(--so-color-inverse));
	}

	:where(.product-price) :global(.shop-price) {
		font-size: var(--so-text-lead-size);
		line-height: var(--so-text-lead-line-height);
	}
	/* design-lint-allow selector-weight: the runtime price's rules weigh a class and its scoping class, so this names the block too */
	.product-price :global(.shop-price__now) {
		font-weight: var(--so-text-body-weight);
	}
	/* design-lint-allow selector-weight: as above */
	.product-price :global(.shop-price__was) {
		color: var(--product-price-muted);
	}
</style>
