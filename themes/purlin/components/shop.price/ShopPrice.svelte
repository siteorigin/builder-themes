<script>
	/** The active variant’s price in the store currency. The former price appears only for a sale. */
	import ShopHint from '../runtime/ShopHint.svelte';
	import ShopPrice from '../runtime/ShopPrice.svelte';
	import { productAround } from '../runtime/shop.svelte.js';

	let {
		showCompareAt = true,
		so_editing,
		so_o = undefined,
		so_id = undefined,
		class: className = ''
	} = $props();

	const shop = productAround();
</script>

{#if shop?.product || so_editing}
<div class={['product-price', so_o?.root, className]} id={so_id}>
	{#if shop}
		<ShopPrice money={shop.variant?.price} compareAt={shop.variant?.compareAtPrice} {showCompareAt} compareClass={so_o?.compare} />
	{:else}
		<ShopHint needs="Product details" />
	{/if}
</div>
{/if}

<style>
	/*
	 * Purlin's price: Archivo at the size of a card heading, figures on tabular digits (the runtime's), the
	 * regular price struck through beside it in the body size and the muted colour.
	 */
	.product-price {
		max-width: 100%;
		font-family: var(--so-text-h3-family);
		font-size: var(--so-text-h3-size);
		line-height: var(--so-text-h3-line-height);
		letter-spacing: var(--so-text-h3-tracking);
		text-transform: var(--so-text-h3-transform, none);
		font-stretch: var(--so-container-label-lettering, normal);
	}
	.product-price :global(s:where(.shop-price__was)) { font-size: var(--so-text-body-size); }
	:where(.product-price) :global(.shop-price) { max-width: 100%; }
</style>
